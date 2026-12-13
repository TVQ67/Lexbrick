// "use client": error.tsx của Next.js bắt buộc chạy trên trình duyệt
"use client";

// useEffect: ghi lỗi ra console một lần khi trang lỗi hiện ra
import { useEffect } from "react";
// Link: liên kết chuyển trang
import Link from "next/link";
// biểu tượng cảnh báo của lucide-react
import { TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// ErrorPage: Next hiện trang này khi có lỗi chưa được bắt; reset thử vẽ lại trang
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // ghi lỗi ra console để người làm đồ án xem
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card className="mx-auto my-auto max-w-xl">
      <CardContent className="flex flex-col items-center gap-4 p-2 text-center sm:p-4">
        {/* biểu tượng cảnh báo */}
        <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
          <TriangleAlert className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl">Đã xảy ra lỗi</h1>
        <p>Hệ thống không thể xử lý yêu cầu này. Hãy thử lại hoặc quay về trang chủ.</p>
        {/* mã lỗi do Next tạo, dùng để tìm trong nhật ký máy chủ */}
        {error.digest && <p className="font-mono text-xs text-foreground/60">Mã lỗi: {error.digest}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={reset}>
            Thử lại
          </Button>
          <Link href="/" className={buttonVariants({ variant: "neutral" })}>
            Về trang chủ
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
