/**
 * @summary Giao diện chờ (Loading UI) khi đang tải trang lịch sử tra cứu.
 * @purpose Hiển thị khung xương dạng bảng (TableSkeleton) trong lúc server kiểm tra đăng nhập và tải danh sách lịch sử.
 * @role Loading UI (Next.js File Convention `loading.tsx`)
 * @usedIn /history
 * @flow Next.js tự động hiển thị component này làm fallback cho route `/history`.
 */

import { TableSkeleton } from "@/components/skeletons/table-skeleton";

// Component loading mặc định cho trang lịch sử tra cứu
export default function Loading() {
  return (
    <div>
      {/* Khung xương mô phỏng bảng lịch sử */}
      <TableSkeleton />
    </div>
  );
}
