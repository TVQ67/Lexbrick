/**
 * @summary Giao diện chờ (Loading UI) khi đang tải trang quản lý người dùng.
 * @purpose Hiển thị khung xương dạng bảng (TableSkeleton) trong lúc server truy vấn danh sách tài khoản.
 * @role Loading UI (Next.js File Convention `loading.tsx`)
 * @usedIn /admin/users
 * @flow Next.js tự động hiển thị component này làm fallback cho route `/admin/users`.
 */

import { TableSkeleton } from "@/components/skeletons/table-skeleton";

// Component loading mặc định cho route quản lý người dùng
export default function Loading() {
  return (
    <div>
      {/* Khung xương mô phỏng bảng người dùng */}
      <TableSkeleton />
    </div>
  );
}
