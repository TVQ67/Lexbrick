// "use server": mọi hàm export trong tệp này là Server Action, chỉ chạy trên máy chủ
"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
// APIError: kiểu lỗi mà Better Auth ném ra (sai mật khẩu, email đã tồn tại, ...)
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import type { State } from "@/lib/definitions";
import { getText } from "@/lib/forms";
import { requireUser } from "@/lib/session";
import { safeRedirectPath } from "@/lib/url";

// quy tắc kiểm tra ô đăng nhập
const LoginSchema = z.object({
  email: z.email("Email không hợp lệ."), // phải đúng dạng email
  password: z.string().min(1, "Vui lòng nhập mật khẩu."), // không để trống
});

// authenticate: Server Action của trang /login (dùng với useActionState)
export async function authenticate(_prev: State, formData: FormData): Promise<State> {
  const email = getText(formData, "email").toLowerCase(); // email chuyển sang chữ thường
  const password = String(formData.get("password") ?? ""); // mật khẩu giữ nguyên, không cắt khoảng trắng
  const values = { email }; // giữ lại email để điền lại vào form

  // kiểm tra dữ liệu bằng zod
  const parsed = LoginSchema.safeParse({ email, password });
  if (!parsed.success) {
    // flattenError gom lỗi theo từng ô: { email: [...], password: [...] }
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng nhập đúng email và mật khẩu.", values };
  }

  try {
    // đăng nhập bằng Better Auth, plugin nextCookies tự ghi cookie
    await auth.api.signInEmail({ body: { email, password } });
  } catch (error) {
    // thông báo chung, không cho biết email hay mật khẩu sai
    if (error instanceof APIError) return { message: "Email hoặc mật khẩu không đúng.", values };
    throw error; // lỗi khác (ví dụ mất kết nối cơ sở dữ liệu) để error.tsx xử lý
  }

  // đăng nhập xong thì quay lại trang đang muốn vào (mặc định là trang chủ)
  redirect(safeRedirectPath(formData.get("callbackUrl")));
}

// quy tắc kiểm tra ô đăng ký
const RegisterSchema = z
  .object({
    name: z.string().min(2, "Tên hiển thị cần ít nhất 2 ký tự.").max(50, "Tên hiển thị tối đa 50 ký tự."), // tên hiển thị
    email: z.email("Email không hợp lệ.").max(100, "Email tối đa 100 ký tự."), // email
    password: z
      .string()
      .min(6, "Mật khẩu phải có ít nhất 6 ký tự.") // tối thiểu 6 ký tự
      .max(72, "Mật khẩu tối đa 72 ký tự."), // tối đa 72 ký tự
    confirm: z.string(), // ô nhập lại mật khẩu
  })
  // hai ô mật khẩu phải giống nhau, lỗi gắn vào ô confirm
  .refine((data) => data.password === data.confirm, {
    message: "Mật khẩu nhập lại không trùng khớp.",
    path: ["confirm"],
  });

// register: Server Action của trang /register
export async function register(_prev: State, formData: FormData): Promise<State> {
  const name = getText(formData, "name"); // tên hiển thị
  const email = getText(formData, "email").toLowerCase(); // email chữ thường
  const password = String(formData.get("password") ?? ""); // mật khẩu
  const confirm = String(formData.get("confirm") ?? ""); // nhập lại mật khẩu
  const values = { name, email }; // giữ lại để điền lại form (không giữ mật khẩu)

  // kiểm tra dữ liệu bằng zod
  const parsed = RegisterSchema.safeParse({ name, email, password, confirm });
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập.", values };
  }

  try {
    // tạo tài khoản và tự đăng nhập luôn (mặc định của Better Auth)
    await auth.api.signUpEmail({ body: { name, email, password } });
  } catch (error) {
    if (error instanceof APIError) {
      // mã lỗi bắt đầu bằng USER_ALREADY_EXISTS nghĩa là email đã có người dùng
      if (String(error.body?.code ?? "").startsWith("USER_ALREADY_EXISTS")) {
        return { errors: { email: ["Email đã được sử dụng."] }, message: "Không thể tạo tài khoản.", values };
      }
      return { message: "Không thể tạo tài khoản. Vui lòng thử lại.", values };
    }
    throw error; // lỗi khác để error.tsx xử lý
  }

  redirect("/"); // đăng ký xong về trang chủ
}

// logout: Server Action của nút Đăng xuất
export async function logout(): Promise<void> {
  await auth.api.signOut({ headers: await headers() }); // xóa phiên đăng nhập
  redirect("/"); // về trang chủ
}

// quy tắc kiểm tra form đổi mật khẩu
const ChangePasswordSchema = z
  .object({
    current: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."), // mật khẩu cũ
    password: z
      .string()
      .min(6, "Mật khẩu mới phải có ít nhất 6 ký tự.") // tối thiểu 6 ký tự
      .max(72, "Mật khẩu mới tối đa 72 ký tự."), // tối đa 72 ký tự
    confirm: z.string(), // nhập lại mật khẩu mới
  })
  // hai ô mật khẩu mới phải giống nhau
  .refine((data) => data.password === data.confirm, {
    message: "Mật khẩu nhập lại không trùng khớp.",
    path: ["confirm"],
  });

// changePassword: Server Action của form đổi mật khẩu ở /profile
export async function changePassword(_prev: State, formData: FormData): Promise<State> {
  await requireUser(); // phải đăng nhập

  // kiểm tra dữ liệu bằng zod
  const parsed = ChangePasswordSchema.safeParse({
    current: String(formData.get("current") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }

  try {
    // Better Auth tự kiểm tra mật khẩu hiện tại rồi đổi sang mật khẩu mới
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.current, newPassword: parsed.data.password }, // mật khẩu cũ và mới
      headers: await headers(), // cookie cho biết ai đang đổi
    });
  } catch (error) {
    if (error instanceof APIError)
      return { errors: { current: ["Mật khẩu hiện tại không chính xác."] }, message: "Không thể đổi mật khẩu." };
    throw error; // lỗi khác để error.tsx xử lý
  }

  return { success: "Đã thay đổi mật khẩu thành công!" };
}

const ForgotSchema = z.object({ email: z.email("Email không hợp lệ.") });

export async function requestReset(_prev: State, formData: FormData): Promise<State> {
  const email = getText(formData, "email").toLowerCase();
  const parsed = ForgotSchema.safeParse({ email });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values: { email } };

  try {
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: `${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/reset-password` },
    });
  } catch {
    // luôn hiện cùng một thông báo, không cho biết email có tồn tại hay không
  }
  return { success: "Nếu email này có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu. Hãy kiểm tra hộp thư của bạn." };
}

const ResetSchema = z
  .object({
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự.").max(72, "Mật khẩu tối đa 72 ký tự."),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, { message: "Mật khẩu nhập lại không trùng khớp.", path: ["confirm"] });

export async function resetPassword(token: string, _prev: State, formData: FormData): Promise<State> {
  const parsed = ResetSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };

  try {
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token } });
  } catch (error) {
    if (error instanceof APIError) return { message: "Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới." };
    throw error;
  }
  redirect("/login");
}
