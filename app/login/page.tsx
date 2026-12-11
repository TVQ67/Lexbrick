// Metadata: kiểu thông tin trang
import type { Metadata } from "next";
// safeRedirectPath: chỉ nhận đường dẫn nội bộ cho callbackUrl
import { safeRedirectPath } from "@/app/lib/utils";
// LoginForm: form đăng nhập (chạy trên trình duyệt)
import LoginForm from "@/app/ui/login-form";

// tiêu đề tab trình duyệt
export const metadata: Metadata = { title: "Đăng nhập" };

// LoginPage: trang đăng nhập; đọc ?callbackUrl= do proxy.ts thêm vào khi chặn trang cần đăng nhập
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams; // chờ tham số địa chỉ
  return <LoginForm callbackUrl={safeRedirectPath(callbackUrl)} />;
}
