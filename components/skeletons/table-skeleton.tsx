/**
 * @summary Khung chờ (Skeleton Loading) cho các trang hiển thị bảng dữ liệu.
 * @purpose Hiển thị thanh tiêu đề bảng và các dòng giữ chỗ trong lúc dữ liệu bảng (lịch sử, người dùng, báo cáo) đang tải từ server.
 * @role Server Component (UI Skeleton)
 * @usedIn `app/history/loading.tsx`, `app/admin/users/loading.tsx`, `app/admin/reports/loading.tsx`
 * @flow Nhận prop `rows` (mặc định 8 dòng) -> Render 1 thanh tiêu đề cao `h-8` và `rows` dòng nội dung cao `h-6`.
 */

// Skeleton: khối chữ nhật xám giữ chỗ cho dòng bảng
import { Skeleton } from "@/components/ui/skeleton";

// TableSkeleton: giữ chỗ cho giao diện bảng dữ liệu (rows là số dòng dữ liệu giả lập, mặc định 8)
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    // Khung bao ngoài tạo viền và bóng đổ cứng giống phong cách bảng Neobrutalism của ứng dụng
    <div
      role="status"
      aria-label="Đang tải bảng"
      className="flex flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow"
    >
      {/* Hàng tiêu đề bảng (header) cao hơn một chút */}
      <Skeleton className="h-8 w-full" />
      {/* Lặp tạo `rows` dòng dữ liệu giữ chỗ */}
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-6 w-full" />
      ))}
    </div>
  );
}
