/**
 * @summary Chứa toàn bộ Server Action xác thực tài khoản: đăng nhập, đăng ký, đăng xuất, đổi mật khẩu, quên mật khẩu và đặt lại mật khẩu.
 * @purpose Tách riêng logic xử lý form xác thực phía máy chủ, kiểm tra dữ liệu đầu vào bằng Zod và giao tiếp với Better Auth.
 * @role Server Actions (Mutation)
 * @usedIn components/auth/login-form.tsx, components/auth/register-form.tsx, components/auth/forgot-password-form.tsx, components/auth/reset-password-form.tsx, components/layout/app-sidebar.tsx, components/profile/password-form.tsx
 * @flow Nhận FormData từ form -> Zod parse thẳng Object.fromEntries(formData) (schema tự trim/chuẩn hóa) -> Gọi API Better Auth tương ứng -> Xử lý lỗi (nếu có) -> Trả State về form hoặc redirect sang trang mới.
 */

// "use server": Directive của Next.js đánh dấu mọi hàm export trong file là Server Action, chỉ thực thi trên máy chủ để bảo mật mật khẩu và cookie.
"use server";

// z (Zod): Thư viện kiểm tra và xác thực kiểu dữ liệu đầu vào (validation) trước khi xử lý.
import { z } from "zod";
// headers: Đọc HTTP headers (cookie phiên đăng nhập) của request hiện tại.
import { headers } from "next/headers";
// redirect: Hàm của Next.js dùng để chuyển hướng người dùng sang trang khác sau khi xử lý xong.
import { redirect } from "next/navigation";
// APIError: Kiểu lỗi riêng do Better Auth ném ra khi nghiệp vụ xác thực thất bại (sai mật khẩu, email trùng, token hết hạn...).
import { APIError } from "better-auth/api";
// auth: Đối tượng Better Auth đã cấu hình sẵn kết nối DB và plugin cookie.
import { auth } from "@/lib/auth";
// State: Kiểu trả về chuẩn cho hook useActionState ở phía Client Component.
import type { State } from "@/lib/definitions";
// requireUser: Kiểm tra người dùng đã đăng nhập chưa; nếu chưa thì chặn lại.
import { requireUser } from "@/lib/session";
// Tiện ích dùng chung (lib/utils.ts): safeRedirectPath
import { safeRedirectPath } from "@/lib/utils";

// Email: Cắt khoảng trắng, chuyển chữ thường (tránh lỗi hoa/thường khi so khớp) rồi kiểm tra đúng định dạng email.
const Email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Email không hợp lệ.").max(100, "Email tối đa 100 ký tự."));

// NewPassword: Hai ô mật khẩu mới + nhập lại, dùng chung cho đăng ký, đổi và đặt lại mật khẩu.
// Mật khẩu không trim vì có thể cố ý chứa dấu cách; tối đa 72 ký tự là giới hạn an toàn phổ biến của thuật toán băm.
const NewPassword = {
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự.").max(72, "Mật khẩu tối đa 72 ký tự."),
  confirm: z.string(),
};
// passwordsMatch: Quy tắc kiểm tra chéo — ô nhập lại phải trùng mật khẩu mới, lỗi gắn vào ô "confirm".
const passwordsMatch = (data: { password: string; confirm: string }) => data.password === data.confirm;
const passwordsMismatch = { message: "Mật khẩu nhập lại không trùng khớp.", path: ["confirm"] };

// LoginSchema: Bộ quy tắc Zod kiểm tra dữ liệu form đăng nhập (mật khẩu chỉ cần không rỗng).
const LoginSchema = z.object({
  email: Email,
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

// authenticate: Server Action xử lý đăng nhập tại trang /login (dùng chung với hook useActionState).
export async function authenticate(_prev: State, formData: FormData): Promise<State> {
  const raw = Object.fromEntries(formData);
  // Giữ lại email để điền sẵn vào ô nhập nếu đăng nhập thất bại, giúp người dùng không phải gõ lại.
  const values = { email: String(raw.email ?? "") };

  // safeParse kiểm tra dữ liệu theo LoginSchema mà không ném ngoại lệ; trả về { success, data | error }.
  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) {
    // flattenError gom các thông báo lỗi theo từng tên ô nhập: { email: [...], password: [...] }.
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng nhập đúng email và mật khẩu.", values };
  }
  const { email, password } = parsed.data;

  try {
    // Gọi Better Auth đăng nhập bằng email và mật khẩu; plugin nextCookies sẽ tự động gắn cookie phiên vào response.
    await auth.api.signInEmail({ body: { email, password } });
  } catch (error) {
    // Nếu là lỗi xác thực từ Better Auth, trả về thông báo chung để không lộ tài khoản nào đang tồn tại.
    if (error instanceof APIError) return { message: "Email hoặc mật khẩu không đúng.", values };
    // Các lỗi hệ thống khác (mất mạng, lỗi DB...) ném tiếp để Next.js hiển thị trang error.tsx.
    throw error;
  }

  // Đăng nhập thành công: chuyển hướng về trang người dùng định vào trước đó (hoặc trang chủ "/" nếu không có).
  redirect(safeRedirectPath(formData.get("callbackUrl")));
}

// RegisterSchema: Bộ quy tắc Zod kiểm tra dữ liệu form đăng ký tài khoản mới.
const RegisterSchema = z
  .object({
    // Tên hiển thị từ 2 đến 50 ký tự.
    name: z.string().trim().min(2, "Tên hiển thị cần ít nhất 2 ký tự.").max(50, "Tên hiển thị tối đa 50 ký tự."),
    email: Email,
    ...NewPassword,
  })
  .refine(passwordsMatch, passwordsMismatch);

// register: Server Action xử lý đăng ký tài khoản mới tại trang /register.
export async function register(_prev: State, formData: FormData): Promise<State> {
  const raw = Object.fromEntries(formData);
  // Chỉ giữ lại name và email để điền lại form khi có lỗi; tuyệt đối không trả lại mật khẩu về client.
  const values = { name: String(raw.name ?? ""), email: String(raw.email ?? "") };

  // Kiểm tra dữ liệu đầu vào bằng RegisterSchema (schema tự trim tên và chuẩn hóa email).
  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập.", values };
  }
  const { name, email, password } = parsed.data;

  try {
    // Tạo tài khoản mới trong DB; Better Auth mặc định tự tạo luôn phiên đăng nhập sau khi đăng ký thành công.
    await auth.api.signUpEmail({ body: { name, email, password } });
  } catch (error) {
    if (error instanceof APIError) {
      // Kiểm tra mã lỗi bắt đầu bằng USER_ALREADY_EXISTS để báo rõ email đã có người đăng ký.
      if (String(error.body?.code ?? "").startsWith("USER_ALREADY_EXISTS")) {
        return { errors: { email: ["Email đã được sử dụng."] }, message: "Không thể tạo tài khoản.", values };
      }
      return { message: "Không thể tạo tài khoản. Vui lòng thử lại.", values };
    }
    throw error;
  }

  // Đăng ký thành công thì chuyển thẳng về trang chủ.
  redirect("/");
}

// logout: Server Action xử lý nút Đăng xuất trên thanh điều hướng.
export async function logout(): Promise<void> {
  // Gửi headers chứa cookie để Better Auth biết phiên nào cần hủy và xóa cookie trên trình duyệt.
  await auth.api.signOut({ headers: await headers() });
  // Sau khi đăng xuất, đưa người dùng về trang chủ.
  redirect("/");
}

// ChangePasswordSchema: Bộ quy tắc Zod cho form đổi mật khẩu ở trang hồ sơ cá nhân.
const ChangePasswordSchema = z
  .object({
    // Mật khẩu cũ không được để trống.
    current: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
    ...NewPassword,
  })
  .refine(passwordsMatch, passwordsMismatch);

// changePassword: Server Action xử lý đổi mật khẩu tại trang /profile.
export async function changePassword(_prev: State, formData: FormData): Promise<State> {
  // Bắt buộc người dùng phải đang đăng nhập mới được đổi mật khẩu.
  await requireUser();

  // Kiểm tra dữ liệu các ô mật khẩu bằng ChangePasswordSchema.
  const parsed = ChangePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }

  try {
    // Better Auth tự đối chiếu mật khẩu hiện tại với bản băm trong DB, đúng mới cập nhật mật khẩu mới.
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.current, newPassword: parsed.data.password },
      // Truyền headers (chứa cookie) để xác định người dùng đang thực hiện đổi mật khẩu.
      headers: await headers(),
    });
  } catch (error) {
    // Nếu Better Auth báo lỗi APIError thì nguyên nhân là mật khẩu hiện tại nhập sai.
    if (error instanceof APIError)
      return { errors: { current: ["Mật khẩu hiện tại không chính xác."] }, message: "Không thể đổi mật khẩu." };
    throw error;
  }

  // Trả về thông báo thành công để hiển thị trên giao diện.
  return { success: "Đã thay đổi mật khẩu thành công!" };
}

// ForgotSchema: Quy tắc Zod kiểm tra email ở form quên mật khẩu.
const ForgotSchema = z.object({ email: Email });

// requestReset: Server Action gửi email chứa liên kết đặt lại mật khẩu khi người dùng quên mật khẩu.
export async function requestReset(_prev: State, formData: FormData): Promise<State> {
  const raw = Object.fromEntries(formData);
  // Kiểm tra định dạng email (schema tự trim và chuyển chữ thường).
  const parsed = ForgotSchema.safeParse(raw);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values: { email: String(raw.email ?? "") } };
  const { email } = parsed.data;

  try {
    // Yêu cầu Better Auth tạo token đặt lại mật khẩu và gửi mail dẫn về trang /reset-password.
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: `${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/reset-password` },
    });
  } catch {
    // Cố tình nuốt lỗi để luôn trả về cùng một thông báo, tránh kẻ xấu dò xem email nào đã đăng ký trong hệ thống.
  }
  return { success: "Nếu email này có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu. Hãy kiểm tra hộp thư của bạn." };
}

// ResetSchema: Quy tắc Zod kiểm tra mật khẩu mới ở trang đặt lại mật khẩu (từ link trong email).
const ResetSchema = z.object(NewPassword).refine(passwordsMatch, passwordsMismatch);

// resetPassword: Server Action xác nhận token từ email và lưu mật khẩu mới vào DB.
export async function resetPassword(token: string, _prev: State, formData: FormData): Promise<State> {
  // Kiểm tra mật khẩu mới và ô nhập lại có hợp lệ và khớp nhau không.
  const parsed = ResetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };

  try {
    // Gửi token kèm mật khẩu mới lên Better Auth để xác minh token còn hạn và cập nhật mật khẩu.
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token } });
  } catch (error) {
    // Token sai hoặc quá hạn sẽ rơi vào APIError.
    if (error instanceof APIError) return { message: "Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới." };
    throw error;
  }
  // Đặt lại mật khẩu thành công thì chuyển về trang đăng nhập.
  redirect("/login");
}
