/**
 * @summary Giao diện chờ (Loading UI) khi đang tải trang quản lý báo lỗi nghĩa.
 * @purpose Hiển thị khung xương dạng bảng (TableSkeleton) giúp người dùng biết trang đang tải dữ liệu thay vì màn hình trống.
 * @role Loading UI (Next.js File Convention `loading.tsx`)
 * @usedIn /admin/reports
 * @flow Next.js tự động bọc route `/admin/reports` trong Suspense với fallback là component `Loading` này.
 */

import { TableSkeleton } from "@/components/skeletons/table-skeleton";

// Component mặc định được Next.js hiển thị trong lúc Server Component trang báo lỗi đang chờ dữ liệu
export default function Loading() {
  return (
    <div>
      {/* Khung xương mô phỏng bảng danh sách báo lỗi */}
      <TableSkeleton />
    </div>
  );
}
