"use server";

import { z } from "zod";

import { headers } from "next/headers";

import { redirect } from "next/navigation";

import { APIError } from "better-auth/api";

import { auth } from "@/lib/auth";

import type { State } from "@/lib/definitions";

import { requireUser } from "@/lib/session";

import { safeRedirectPath } from "@/lib/utils";

const Email = z.string().trim().toLowerCase().pipe(z.email("Email không hợp lệ.").max(100, "Email tối đa 100 ký tự."));

const NewPassword = {
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự.").max(72, "Mật khẩu tối đa 72 ký tự."),
  confirm: z.string(),
};

const passwordsMatch = (data: { password: string; confirm: string }) => data.password === data.confirm;
const passwordsMismatch = { message: "Mật khẩu nhập lại không trùng khớp.", path: ["confirm"] };

const LoginSchema = z.object({
  email: Email,
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

export async function authenticate(_prev: State, formData: FormData): Promise<State> {
  const raw = Object.fromEntries(formData);

  const values = { email: String(raw.email ?? "") };

  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng nhập đúng email và mật khẩu.", values };
  }
  const { email, password } = parsed.data;

  try {
    await auth.api.signInEmail({ body: { email, password } });
  } catch (error) {
    if (error instanceof APIError) return { message: "Email hoặc mật khẩu không đúng.", values };
    return { message: "Không thể đăng nhập lúc này. Kiểm tra kết nối và thử lại.", values };
  }

  redirect(safeRedirectPath(formData.get("callbackUrl")));
}

const RegisterSchema = z
  .object({
    name: z.string().trim().min(2, "Tên hiển thị cần ít nhất 2 ký tự.").max(50, "Tên hiển thị tối đa 50 ký tự."),
    email: Email,
    ...NewPassword,
  })
  .refine(passwordsMatch, passwordsMismatch);

export async function register(_prev: State, formData: FormData): Promise<State> {
  const raw = Object.fromEntries(formData);

  const values = { name: String(raw.name ?? ""), email: String(raw.email ?? "") };

  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập.", values };
  }
  const { name, email, password } = parsed.data;

  try {
    await auth.api.signUpEmail({ body: { name, email, password } });
  } catch (error) {
    if (error instanceof APIError) {
      if (String(error.body?.code ?? "").startsWith("USER_ALREADY_EXISTS")) {
        return { errors: { email: ["Email đã được sử dụng."] }, message: "Không thể tạo tài khoản.", values };
      }
      return { message: "Không thể tạo tài khoản. Vui lòng thử lại.", values };
    }
    return { message: "Không thể tạo tài khoản. Kiểm tra kết nối và thử lại.", values };
  }

  redirect("/");
}

export async function logout(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });

  redirect("/");
}

const ChangePasswordSchema = z
  .object({
    current: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
    ...NewPassword,
  })
  .refine(passwordsMatch, passwordsMismatch);

export async function changePassword(_prev: State, formData: FormData): Promise<State> {
  await requireUser();

  const parsed = ChangePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }

  try {
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.current, newPassword: parsed.data.password },

      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError)
      return { errors: { current: ["Mật khẩu hiện tại không chính xác."] }, message: "Không thể đổi mật khẩu." };
    return { message: "Không thể đổi mật khẩu. Kiểm tra kết nối và thử lại." };
  }

  return { success: "Đã thay đổi mật khẩu thành công!" };
}

const ForgotSchema = z.object({ email: Email });

export async function requestReset(_prev: State, formData: FormData): Promise<State> {
  const raw = Object.fromEntries(formData);

  const parsed = ForgotSchema.safeParse(raw);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values: { email: String(raw.email ?? "") } };
  const { email } = parsed.data;

  try {
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: `${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/reset-password` },
    });
  } catch {
    // Cố tình nuốt lỗi để luôn trả về cùng một thông báo, tránh kẻ xấu dò xem email nào đã đăng ký trong hệ thống.
  }
  return { success: "Nếu email này có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu. Hãy kiểm tra hộp thư của bạn." };
}

const ResetSchema = z.object(NewPassword).refine(passwordsMatch, passwordsMismatch);

export async function resetPassword(token: string, _prev: State, formData: FormData): Promise<State> {
  const parsed = ResetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };

  try {
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token } });
  } catch (error) {
    if (error instanceof APIError) return { message: "Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới." };
    return { message: "Không thể đặt lại mật khẩu. Kiểm tra kết nối và thử lại." };
  }

  redirect("/login");
}
