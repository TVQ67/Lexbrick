// "use client": error.tsx của Next.js bắt buộc chạy trên trình duyệt
"use client";

// useEffect: ghi lỗi ra console một lần khi trang lỗi hiện ra
import { useEffect } from "react";
// Link: liên kết chuyển trang
import Link from "next/link";
// biểu tượng cảnh báo của Heroicons
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
// các thành phần giao diện neobrutalism
import { Button, Card, buttonClass } from "@/components/ui/neobrutalism";

// ErrorPage: Next hiện trang này khi có lỗi chưa được bắt; reset thử vẽ lại trang
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // ghi lỗi ra console để người làm đồ án xem
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card tone="soft" className="mx-auto my-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      {/* biểu tượng cảnh báo trong ô đỏ */}
      <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-status-danger shadow-shadow">
        <ExclamationTriangleIcon className="size-8" aria-hidden="true" />
      </span>
      <h1 className="text-3xl">Đã xảy ra lỗi</h1>
      <p>Hệ thống không thể xử lý yêu cầu này. Hãy thử lại hoặc quay về trang chủ.</p>
      {/* mã lỗi do Next tạo, dùng để tìm trong nhật ký máy chủ */}
      {error.digest && <p className="font-mono text-xs text-foreground/60">Mã lỗi: {error.digest}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset}>
          Thử lại
        </Button>
        <Link href="/" className={buttonClass({ variant: "neutral" })}>
          Về trang chủ
        </Link>
      </div>
    </Card>
  );
}
