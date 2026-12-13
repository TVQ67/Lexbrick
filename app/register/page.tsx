// Metadata: kiểu thông tin trang
import type { Metadata } from "next";
// RegisterForm: form đăng ký (chạy trên trình duyệt)
import { RegisterForm } from "@/components/auth/register-form";

// tiêu đề tab trình duyệt
export const metadata: Metadata = { title: "Đăng ký" };

// RegisterPage: trang đăng ký
export default function RegisterPage() {
  return <RegisterForm />;
}
