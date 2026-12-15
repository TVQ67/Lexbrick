/**
 * @summary Khung chờ (Skeleton Loading) cho trang tổng quan quản trị (Admin Dashboard).
 * @purpose Hiển thị các khối giữ chỗ giống hệt bố cục 4 thẻ KPI, biểu đồ tuần + tỷ lệ tìm thấy, và 3 danh sách xếp hạng trong lúc server đang truy vấn số liệu.
 * @role Server Component (UI Skeleton)
 * @usedIn `app/admin/page.tsx` (làm `fallback` cho `<Suspense>`)
 * @flow Khi admin mở `/admin` -> Next.js hiển thị ngay `DashboardSkeleton` -> Tự động thay bằng `AdminDashboard` khi dữ liệu tải xong.
 */

// Card, CardContent: khung thẻ bao ngoài của shadcn/ui
import { Card, CardContent } from "@/components/ui/card";
// Skeleton: khối chữ nhật xám giữ chỗ cho văn bản, số liệu và biểu đồ
import { Skeleton } from "@/components/ui/skeleton";

// DashboardSkeleton: giữ chỗ cho bố cục trang dashboard quản trị
export function DashboardSkeleton() {
  return (
    // role="status" và aria-label giúp trình đọc màn hình (Accessibility) thông báo trạng thái đang tải
    <div role="status" aria-label="Đang tải dashboard" className="flex flex-col gap-6">
      {/* Hàng 1: 4 thẻ số liệu KPI (2 cột trên tablet, 4 cột trên màn hình lớn xl) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Array.from tạo mảng tạm 4 phần tử để lặp hiển thị 4 thẻ giữ chỗ */}
        {Array.from({ length: 4 }, (_, i) => (
          // key={i} giúp React nhận diện từng thẻ trong danh sách; size="sm" giảm padding
          <Card key={i} size="sm">
            <CardContent className="flex flex-col gap-3">
              {/* Khung giữ chỗ cho nhãn KPI */}
              <Skeleton className="h-4 w-24" />
              {/* Khung giữ chỗ cho con số KPI */}
              <Skeleton className="h-9 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
      {/* Hàng 2: Biểu đồ lượt tra (8/12 cột) và thẻ tỷ lệ tìm thấy (4/12 cột) */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Cột biểu đồ bên trái */}
        <Card className="xl:col-span-8">
          <CardContent>
            {/* Tiêu đề biểu đồ */}
            <Skeleton className="mb-4 h-6 w-48" />
            {/* Vùng thân biểu đồ cao h-52 */}
            <Skeleton className="h-52 w-full" />
          </CardContent>
        </Card>
        {/* Cột tỷ lệ tìm thấy bên phải */}
        <Card className="xl:col-span-4">
          <CardContent>
            {/* Tiêu đề thẻ */}
            <Skeleton className="mb-4 h-6 w-36" />
            {/* Con số phần trăm lớn */}
            <Skeleton className="mb-4 h-12 w-24" />
            {/* Thanh tiến trình ngang */}
            <Skeleton className="h-6 w-full" />
          </CardContent>
        </Card>
      </div>
      {/* Hàng 3: 3 thẻ danh sách xếp hạng (3 cột trên màn hình lg trở lên) */}
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i}>
            <CardContent className="flex flex-col gap-3">
              {/* Tiêu đề danh sách */}
              <Skeleton className="h-6 w-32" />
              {/* 3 dòng mục giữ chỗ có độ dài khác nhau cho tự nhiên */}
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-5/6" />
              <Skeleton className="h-5 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
