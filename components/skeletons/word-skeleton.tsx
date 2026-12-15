/**
 * @summary Khung chờ (Skeleton Loading) cho toàn bộ trang chi tiết một từ vựng.
 * @purpose Mô phỏng bố cục gồm thẻ đầu từ (chữ bên trái + ảnh bên phải) và thẻ danh sách nghĩa bên dưới trong khi trang đang tải.
 * @role Server Component (UI Skeleton)
 * @usedIn `app/word/[headword]/loading.tsx`
 * @flow Render thẻ trên chứa các thanh giữ chỗ từ/phiên âm/nghĩa + `PanelSkeleton` cho ảnh, và thẻ dưới giữ chỗ cho định nghĩa.
 */

// PanelSkeleton: khung chờ riêng cho phần ảnh minh họa bên phải
import { PanelSkeleton } from "@/components/skeletons/panel-skeleton";
// Card, CardContent: khung thẻ chuẩn của shadcn/ui
import { Card, CardContent } from "@/components/ui/card";
// Skeleton: khối chữ nhật giữ chỗ
import { Skeleton } from "@/components/ui/skeleton";

// WordSkeleton: giữ chỗ cho toàn bộ trang chi tiết một từ
export function WordSkeleton() {
  return (
    // Bố cục cột dọc, khoảng cách lớn giữa thẻ đầu từ và thẻ nghĩa
    <div role="status" aria-label="Đang tải từ vựng" className="flex flex-col gap-8">
      {/* Thẻ trên: chia 2 cột trên màn hình md+ (phần chữ tự giãn 1fr, phần ảnh vừa nội dung auto) */}
      <Card className="grid gap-0 overflow-hidden py-0 md:grid-cols-[1fr_auto]">
        {/* Cột trái: giữ chỗ cho loại từ, từ khóa lớn, phiên âm và nghĩa chính */}
        <div className="flex flex-col gap-4 p-8">
          {/* Nhãn loại từ */}
          <Skeleton className="h-6 w-24" />
          {/* Từ vựng chính (headword) cỡ chữ lớn */}
          <Skeleton className="h-16 w-1/2" />
          {/* Dòng phiên âm và nút phát âm */}
          <Skeleton className="h-8 w-1/3" />
          {/* Dòng nghĩa tiếng Việt ngắn */}
          <Skeleton className="h-10 w-2/3" />
        </div>
        {/* Cột phải: đường kẻ phân cách (ngang trên mobile, dọc trên md+) bao bọc khung ảnh */}
        <div className="border-t-2 border-border md:w-72 md:border-t-0 md:border-l-2 lg:w-80">
          <PanelSkeleton />
        </div>
      </Card>
      {/* Thẻ dưới: giữ chỗ cho danh sách nghĩa chi tiết và câu ví dụ */}
      <Card>
        <CardContent className="flex flex-col gap-3">
          {/* Tiêu đề nhóm loại từ */}
          <Skeleton className="h-6 w-24" />
          {/* Hai dòng định nghĩa và ví dụ */}
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </CardContent>
      </Card>
    </div>
  );
}
