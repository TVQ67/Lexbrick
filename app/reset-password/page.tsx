import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;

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

  return <ResetPasswordForm token={token} />;
}
