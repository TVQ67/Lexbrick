/**
 * @summary Khung chờ (Skeleton Loading) cho khối "Từ của ngày" ở trang chủ.
 * @purpose Giữ chỗ đúng kích thước của thẻ "Từ của ngày" (cột màu cyan bên trái + nội dung từ bên phải) trong lúc server chọn từ ngẫu nhiên theo ngày.
 * @role Server Component (UI Skeleton)
 * @usedIn `app/page.tsx` (làm `fallback` cho `<Suspense>` bọc `WordOfTheDay`)
 * @flow Render thẻ chia 12 cột: 4 cột trái nền màu nhấn (`bg-main`) cho nhãn/ngày, 8 cột phải cho từ, phiên âm và nghĩa.
 */

// Card: khung thẻ bao ngoài của shadcn/ui
import { Card } from "@/components/ui/card";
// Skeleton: khối giữ chỗ
import { Skeleton } from "@/components/ui/skeleton";

// WotdSkeleton: giữ chỗ cho khối "Từ của ngày" (Word of the Day) ở trang chủ
export function WotdSkeleton() {
  return (
    // Chia lưới 12 cột trên màn hình lg+; overflow-hidden để bo góc cắt gọn cả phần nền màu bên trái
    <Card role="status" aria-label="Đang tải từ của ngày" className="grid gap-0 overflow-hidden py-0 lg:grid-cols-12">
      {/* Cột trái (4/12): nền màu nhấn cyan, đường viền dưới trên mobile và viền phải trên màn hình lớn */}
      <div className="flex min-h-40 flex-col justify-between gap-8 border-b-2 border-border bg-main p-6 lg:col-span-4 lg:border-r-2 lg:border-b-0">
        {/* Nhãn "Từ của ngày" */}
        <Skeleton className="h-6 w-28" />
        {/* Con số ngày trong tháng */}
        <Skeleton className="h-16 w-20" />
      </div>
      {/* Cột phải (8/12): nội dung từ vựng */}
      <div className="flex flex-col gap-4 p-6 sm:p-8 lg:col-span-8">
        {/* Từ tiếng Anh */}
        <Skeleton className="h-10 w-1/2" />
        {/* Phiên âm */}
        <Skeleton className="h-8 w-1/3" />
        {/* Nghĩa tiếng Việt */}
        <Skeleton className="h-10 w-2/3" />
      </div>
    </Card>
  );
}
