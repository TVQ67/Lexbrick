// Link: liên kết chuyển trang
import Link from "next/link";
// biểu tượng dấu hỏi của lucide-react
import { CircleHelp } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// NotFound: Next hiện trang này khi địa chỉ không tồn tại hoặc khi gọi notFound()
export default function NotFound() {
  return (
    <Card className="mx-auto my-auto max-w-xl">
      <CardContent className="flex flex-col items-center gap-4 p-2 text-center sm:p-4">
        {/* biểu tượng dấu hỏi */}
        <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
          <CircleHelp className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl">404 - Không tìm thấy trang</h1>
        <p>Trang bạn mở không tồn tại hoặc đã bị xóa.</p>
        <Link href="/" className={buttonVariants()}>
          Về trang chủ
        </Link>
      </CardContent>
    </Card>
  );
}
