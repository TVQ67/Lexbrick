/**
 * @summary Trang đăng nhập tài khoản Lexbrick.
 * @purpose Đọc tham số `callbackUrl` từ URL (nếu có) và truyền an toàn vào biểu mẫu đăng nhập `LoginForm`.
 * @role Next.js Page (Server Component)
 * @usedIn /login
 * @flow `await searchParams` lấy `callbackUrl` -> kiểm tra tính hợp lệ qua `safeRedirectPath` -> render `LoginForm`.
 */

// Metadata: kiểu thông tin trang SEO của Next.js
import type { Metadata } from "next";
// LoginForm: biểu mẫu đăng nhập (Client Component)
import { LoginForm } from "@/components/auth/login-form";
// Tiện ích dùng chung (lib/utils.ts): safeRedirectPath
import { safeRedirectPath } from "@/lib/utils";

// tiêu đề tab trình duyệt
export const metadata: Metadata = { title: "Đăng nhập" };

// LoginPage: trang đăng nhập; đọc ?callbackUrl= do proxy.ts thêm vào khi chặn trang cần đăng nhập
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  // Bắt buộc await searchParams trước khi đọc thuộc tính bên trong (quy chuẩn Next.js 16)
  const { callbackUrl } = await searchParams;
  // Lọc callbackUrl qua safeRedirectPath để đảm bảo đăng nhập xong chỉ chuyển hướng về trang trong hệ thống
  return <LoginForm callbackUrl={safeRedirectPath(callbackUrl)} />;
}
