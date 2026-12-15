/**
 * @summary Trang báo lỗi 404 mặc định khi đường dẫn không tồn tại.
 * @purpose Hiển thị thông báo thân thiện và nút quay về trang chủ khi người dùng truy cập URL sai hoặc tài nguyên không tồn tại.
 * @role Next.js Page (Server Component - tệp quy ước `not-found.tsx`)
 * @usedIn Tự động kích hoạt cho mọi URL không khớp route hoặc khi Server Component gọi hàm `notFound()`.
 * @flow Người dùng vào URL không tồn tại hoặc server gọi `notFound()` -> Next.js render component này với mã trạng thái HTTP 404.
 */

// Link: liên kết chuyển trang tối ưu của Next.js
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
        {/* biểu tượng dấu hỏi nằm trong khung vuông Neobrutalism */}
        <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
          <CircleHelp className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl">404 - Không tìm thấy trang</h1>
        <p>Trang bạn mở không tồn tại hoặc đã bị xóa.</p>
        {/* Nút dẫn người dùng quay lại trang chủ */}
        <Link href="/" className={buttonVariants()}>
          Về trang chủ
        </Link>
      </CardContent>
    </Card>
  );
}
