/**
 * @summary Thanh phân trang (Pagination) dùng chung cho các danh sách và bảng dữ liệu trong ứng dụng.
 * @purpose Cho phép chuyển qua lại giữa các trang kết quả mà vẫn giữ nguyên các tham số tìm kiếm/bộ lọc hiện có trên URL.
 * @role Client Component (dùng hook usePathname và useSearchParams để đọc và tạo URL mới)
 * @usedIn app/saved/page.tsx, app/history/page.tsx, app/admin/users/page.tsx, app/admin/reports/page.tsx, app/search/page.tsx
 * @flow Nhận page và totalPages -> Nếu totalPages <= 1 thì ẩn -> Tạo hàm pageUrl() giữ nguyên searchParams cũ và cập nhật ?page= -> Render nút Trước, các số trang (có dấu ... nếu dài) và nút Sau.
 */

// "use client": cần thiết để sử dụng usePathname và useSearchParams của Next.js
"use client";

// usePathname: lấy đường dẫn hiện tại; useSearchParams: đọc các tham số query trên URL (như ?query=abc&page=2)
import { usePathname, useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
// generatePagination: tính mảng số trang và dấu "..." (xem lib/utils.ts)
import { generatePagination } from "@/lib/utils";

// ListPagination: thanh chuyển trang dùng chung cho các danh sách; giữ nguyên các tham số khác trên địa chỉ (ví dụ ?query=)
export function ListPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Nếu chỉ có 1 trang (hoặc 0 trang) thì không cần hiển thị thanh phân trang
  if (totalPages <= 1) return null;

  // Hàm tạo URL mới bằng cách sao chép toàn bộ tham số hiện tại và chỉ thay đổi giá trị "page"
  const pageUrl = (number: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(number));
    return `${pathname}?${params.toString()}`;
  };

  return (
    <Pagination>
      {/* flex-wrap giúp các nút tự xuống dòng nếu màn hình điện thoại quá hẹp */}
      <PaginationContent className="flex-wrap justify-center gap-2">
        {/* Nút quay lại trang trước (mờ đi và không bấm được khi đang ở trang 1) */}
        <PaginationItem>
          <PaginationPrevious href={pageUrl(page - 1)} aria-disabled={page <= 1} />
        </PaginationItem>

        {/* generatePagination trả về mảng gồm số trang và dấu "..." (ví dụ [1, "...", 4, 5, 6, "...", 10]) */}
        {generatePagination(page, totalPages).map((item, index) => (
          <PaginationItem key={`${item}-${index}`}>
            {item === "..." ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink href={pageUrl(item)} isActive={item === page}>
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        {/* Nút đi tới trang sau (mờ đi và không bấm được khi đang ở trang cuối) */}
        <PaginationItem>
          <PaginationNext href={pageUrl(page + 1)} aria-disabled={page >= totalPages} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
