/**
 * @summary Trang báo lỗi 404 riêng cho luồng chỉnh sửa từ vựng (`/words/[id]/edit`).
 * @purpose Thông báo rõ ràng khi người dùng truy cập vào ID từ không tồn tại hoặc cố chỉnh sửa từ không thuộc quyền sở hữu của họ.
 * @role Not Found UI (Next.js App Router convention: `not-found.tsx`)
 * @usedIn Route `/words/[id]/edit` khi `page.tsx` gọi hàm `notFound()`
 * @flow `EditWordPage` không tìm thấy từ hoặc thiếu quyền -> gọi `notFound()` -> Next.js hiển thị component này kèm nút quay về `/profile`.
 */

// Link: điều hướng nội bộ của Next.js không tải lại toàn trang
import Link from "next/link";
// buttonVariants: helper tạo class CSS cho liên kết trông giống nút bấm
import { buttonVariants } from "@/components/ui/button";
// Card, CardContent: khung thẻ giao diện chuẩn của shadcn/ui
import { Card, CardContent } from "@/components/ui/card";

// Component hiển thị giao diện 404 cục bộ cho nhánh /words/[id]/edit
export default function NotFound() {
  return (
    // Khung thẻ căn giữa với chiều rộng tối đa cỡ xl
    <Card className="mx-auto max-w-xl">
      {/* Bố cục cột dọc, các phần tử căn trái và cách nhau đều */}
      <CardContent className="flex flex-col items-start gap-4">
        {/* Tiêu đề thông báo không tìm thấy */}
        <h1 className="text-3xl">Không tìm thấy từ</h1>
        {/* Mô tả nguyên nhân dễ hiểu cho người dùng */}
        <p>Từ này không tồn tại hoặc không phải từ do bạn thêm.</p>
        {/* Nút liên kết quay về trang hồ sơ cá nhân */}
        <Link href="/profile" className={buttonVariants()}>
          Về hồ sơ
        </Link>
      </CardContent>
    </Card>
  );
}
