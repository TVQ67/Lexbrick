/**
 * @summary Giao diện chờ (Loading UI) khi đang tải trang danh sách từ đã lưu.
 * @purpose Hiển thị khung xương dạng danh sách (ListSkeleton) trong lúc server kiểm tra đăng nhập và tải các từ đã lưu.
 * @role Loading UI (Next.js File Convention `loading.tsx`)
 * @usedIn /saved
 * @flow Next.js tự động hiển thị component này làm fallback cho route `/saved`.
 */

import { ListSkeleton } from "@/components/skeletons/list-skeleton";

// Component loading mặc định cho trang từ đã lưu
export default function Loading() {
  return (
    <div>
      {/* Khung xương mô phỏng danh sách từ đã lưu */}
      <ListSkeleton />
    </div>
  );
}
