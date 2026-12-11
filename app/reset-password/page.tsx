import type { Metadata } from "next";
import Link from "next/link";
import ResetPasswordForm from "@/app/ui/reset-password-form";
import { Card, buttonClass } from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <Card tone="soft" className="mx-auto mt-4 flex max-w-md flex-col items-start gap-4 p-6 sm:mt-10">
        <h1 className="text-3xl">Liên kết không hợp lệ</h1>
        <p>Liên kết đặt lại mật khẩu đã hết hạn hoặc không đúng. Hãy yêu cầu liên kết mới.</p>
        <Link href="/forgot-password" className={buttonClass()}>
          Yêu cầu liên kết mới
        </Link>
      </Card>
    );
  }

  return <ResetPasswordForm token={token} />;
}
