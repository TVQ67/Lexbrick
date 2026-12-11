// Link: liên kết chuyển trang
import Link from "next/link";
// biểu tượng dấu hỏi của Heroicons
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
// các thành phần giao diện neobrutalism
import { Card, buttonClass } from "@/components/ui/neobrutalism";

// NotFound: Next hiện trang này khi địa chỉ không tồn tại hoặc khi gọi notFound()
export default function NotFound() {
  return (
    <Card tone="soft" className="mx-auto my-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      {/* biểu tượng dấu hỏi trong ô cyan */}
      <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
        <QuestionMarkCircleIcon className="size-8" aria-hidden="true" />
      </span>
      <h1 className="text-3xl">404 - Không tìm thấy trang</h1>
      <p>Trang bạn mở không tồn tại hoặc đã bị xóa.</p>
      <Link href="/" className={buttonClass()}>
        Về trang chủ
      </Link>
    </Card>
  );
}
