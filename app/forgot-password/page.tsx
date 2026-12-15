/**
 * @summary Trang yêu cầu đặt lại mật khẩu khi người dùng quên mật khẩu.
 * @purpose Hiển thị biểu mẫu nhập email để hệ thống gửi liên kết đặt lại mật khẩu qua Better Auth / Resend.
 * @role Next.js Page (Server Component bọc Client Form)
 * @usedIn /forgot-password
 * @flow Render trực tiếp Client Component `ForgotPasswordForm`.
 */

import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

// Tiêu đề hiển thị trên tab trình duyệt
export const metadata: Metadata = { title: "Quên mật khẩu" };

// ForgotPasswordPage: trang quên mật khẩu
export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
