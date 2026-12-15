/**
 * @summary Trang đăng ký tài khoản mới cho người dùng Lexbrick.
 * @purpose Hiển thị biểu mẫu tạo tài khoản mới (`RegisterForm`).
 * @role Next.js Page (Server Component bọc Client Form)
 * @usedIn /register
 * @flow Render trực tiếp Client Component `RegisterForm`.
 */

// Metadata: kiểu thông tin trang SEO của Next.js
import type { Metadata } from "next";
// RegisterForm: biểu mẫu đăng ký (chạy trên trình duyệt)
import { RegisterForm } from "@/components/auth/register-form";

// tiêu đề tab trình duyệt
export const metadata: Metadata = { title: "Đăng ký" };

// RegisterPage: trang đăng ký tài khoản
export default function RegisterPage() {
  return <RegisterForm />;
}
