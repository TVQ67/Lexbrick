/**
 * @summary Giao diện chờ (Loading UI) khi đang tải trang hồ sơ cá nhân.
 * @purpose Hiển thị khung xương dạng danh sách (ListSkeleton) gồm 4 dòng trong lúc server tải thông tin người dùng, từ riêng và báo cáo.
 * @role Loading UI (Next.js File Convention `loading.tsx`)
 * @usedIn /profile
 * @flow Next.js tự động hiển thị component này làm fallback cho route `/profile`.
 */

import { ListSkeleton } from "@/components/skeletons/list-skeleton";

// Component loading mặc định cho trang hồ sơ cá nhân
export default function Loading() {
  return (
    <div>
      {/* Hiển thị 4 hàng khung xương mô phỏng nội dung trang hồ sơ */}
      <ListSkeleton rows={4} />
    </div>
  );
}
