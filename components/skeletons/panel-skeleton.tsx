/**
 * @summary Khung chờ (Skeleton Loading) cho vùng ảnh minh họa của trang chi tiết từ.
 * @purpose Lấp đầy khung ảnh bên phải (hoặc bên dưới trên mobile) trong khi server đang gọi API lấy ảnh từ Wikipedia.
 * @role Server Component (UI Skeleton)
 * @usedIn `app/word/[headword]/page.tsx` (làm `fallback` cho `<Suspense>` bọc `WordImage`), `components/skeletons/word-skeleton.tsx`
 * @flow Render một khối `Skeleton` lấp đầy toàn bộ khung chứa (không viền, không bo góc để khớp khít với `Card`).
 */

// Skeleton: khối chữ nhật xám giữ chỗ
import { Skeleton } from "@/components/ui/skeleton";

// PanelSkeleton: giữ chỗ cho khung ảnh minh họa của trang từ
export function PanelSkeleton() {
  // aria-hidden="true" để trình đọc màn hình bỏ qua vì đây chỉ là hình trang trí giữ chỗ
  // rounded-none và border-0 giúp khối chờ khớp sát viền của Card cha
  return <Skeleton aria-hidden="true" className="h-full min-h-48 w-full rounded-none border-0" />;
}
