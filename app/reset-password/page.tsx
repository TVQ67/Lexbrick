/**
 * @summary Trang đặt lại mật khẩu mới từ liên kết khôi phục gửi qua email.
 * @purpose Kiểm tra sự tồn tại của mã xác thực (`token`) trên URL; nếu hợp lệ thì hiển thị form nhập mật khẩu mới, ngược lại báo liên kết không hợp lệ.
 * @role Next.js Page (Server Component)
 * @usedIn /reset-password?token=...
 * @flow `await searchParams` để lấy `token` -> nếu thiếu `token` thì hiện thẻ báo lỗi kèm nút yêu cầu liên kết mới -> nếu có `token` thì render `ResetPasswordForm`.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// Tiêu đề hiển thị trên tab trình duyệt
export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

// ResetPasswordPage nhận `searchParams` dạng Promise để đọc `?token=...` trên URL
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  // Bắt buộc await searchParams trước khi truy cập `token`
  const { token } = await searchParams;

  // Nếu URL không có token (người dùng tự gõ URL hoặc liên kết bị cắt), hiển thị thông báo lỗi
  if (!token) {
    return (
      <Card className="mx-auto mt-4 max-w-md sm:mt-10">
        <CardContent className="flex flex-col items-start gap-4">
          <h1 className="text-3xl">Liên kết không hợp lệ</h1>
          <p>Liên kết đặt lại mật khẩu đã hết hạn hoặc không đúng. Hãy yêu cầu liên kết mới.</p>
          <Link href="/forgot-password" className={buttonVariants()}>
            Yêu cầu liên kết mới
          </Link>
        </CardContent>
      </Card>
    );
  }

  // Truyền token vào form đặt lại mật khẩu để gửi kèm khi người dùng xác nhận mật khẩu mới
  return <ResetPasswordForm token={token} />;
}
