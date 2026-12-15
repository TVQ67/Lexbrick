/**
 * @summary Trang hiển thị khi có lỗi runtime chưa được xử lý trong ứng dụng.
 * @purpose Bắt lỗi ở cấp độ route (Error Boundary) để người dùng không thấy màn hình trắng và có nút thử lại hoặc quay về trang chủ.
 * @role Error Boundary (Client Component bắt buộc theo quy ước của Next.js)
 * @usedIn Tự động kích hoạt cho mọi trang con nếu xảy ra lỗi không mong muốn.
 * @flow Khi có lỗi xảy ra -> Next.js render ErrorPage -> ghi log lỗi ra console -> hiển thị thông báo kèm nút `reset()` để thử tải lại phần bị lỗi.
 */

// "use client": error.tsx của Next.js bắt buộc chạy trên trình duyệt (Client Component) để dùng hook và hàm reset()
"use client";

// useEffect: ghi lỗi ra console một lần khi trang lỗi hiện ra
import { useEffect } from "react";
// Link: liên kết chuyển trang phía client của Next.js
import Link from "next/link";
// biểu tượng cảnh báo của lucide-react
import { TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// ErrorPage: Next hiện trang này khi có lỗi chưa được bắt; `error` chứa thông tin lỗi, `reset` là hàm thử vẽ lại đoạn giao diện bị lỗi
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // ghi lỗi ra console trình duyệt mỗi khi đối tượng `error` thay đổi để lập trình viên dễ kiểm tra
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
        {/* mã lỗi (digest) do Next.js tự tạo cho lỗi trên server, dùng để đối chiếu trong nhật ký máy chủ */}
        {error.digest && <p className="font-mono text-xs text-foreground/60">Mã lỗi: {error.digest}</p>}
        {/* Cụm nút hành động: thử tải lại trang hiện tại hoặc quay về trang chủ */}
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
