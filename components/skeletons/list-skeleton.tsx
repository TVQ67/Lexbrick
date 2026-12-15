/**
 * @summary Khung chờ (Skeleton Loading) cho danh sách thẻ dạng lưới 2 cột.
 * @purpose Giữ chỗ cho danh sách từ đã lưu hoặc từ do người dùng tạo trong lúc server đang đọc dữ liệu từ PostgreSQL.
 * @role Server Component (UI Skeleton)
 * @usedIn `app/saved/loading.tsx`, `app/profile/loading.tsx`, `app/search/page.tsx`
 * @flow Nhận prop `rows` (mặc định 6 thẻ) -> Lặp tạo `rows` thẻ `Card` có ô ảnh vuông và 2 dòng chữ giả lập.
 */

// Card, CardContent: khung thẻ bao ngoài của shadcn/ui
import { Card, CardContent } from "@/components/ui/card";
// Skeleton: khối chữ nhật xám giữ chỗ cho ảnh và văn bản
import { Skeleton } from "@/components/ui/skeleton";

// ListSkeleton: giữ chỗ cho danh sách thẻ 2 cột (rows là số lượng thẻ muốn hiển thị, mặc định 6)
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    // role="status" + aria-label thông báo cho công cụ hỗ trợ người khiếm thị
    // grid-cols-1 mặc định trên mobile, lên md chia thành 2 cột đều nhau
    <div role="status" aria-label="Đang tải danh sách" className="grid gap-4 md:grid-cols-2">
      {/* Tạo mảng tạm độ dài `rows` để render đủ số lượng thẻ chờ */}
      {Array.from({ length: rows }, (_, i) => (
        <Card key={i} size="sm">
          {/* Căn ngang ô ảnh và khối chữ cạnh nhau */}
          <CardContent className="flex items-center gap-3.5">
            {/* Ô giữ chỗ ảnh thu nhỏ (thumbnail) 56x56px, shrink-0 để không bị bóp méo */}
            <Skeleton className="size-14 shrink-0" />
            {/* Khối chứa 2 dòng chữ chiếm toàn bộ chiều rộng còn lại (flex-1) */}
            <div className="flex flex-1 flex-col gap-2">
              {/* Dòng từ vựng (ngắn hơn, chiếm 1/3 chiều rộng) */}
              <Skeleton className="h-5 w-1/3" />
              {/* Dòng nghĩa tiếng Việt (dài hơn, chiếm 2/3 chiều rộng) */}
              <Skeleton className="h-4 w-2/3" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
