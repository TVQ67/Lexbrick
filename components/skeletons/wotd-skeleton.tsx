import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// WotdSkeleton: giữ chỗ cho khối "Từ của ngày" ở trang chủ
export function WotdSkeleton() {
  return (
    <Card role="status" aria-label="Đang tải từ của ngày" className="grid gap-0 overflow-hidden py-0 lg:grid-cols-12">
      <div className="flex min-h-40 flex-col justify-between gap-8 border-b-2 border-border bg-main p-6 lg:col-span-4 lg:border-r-2 lg:border-b-0">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-16 w-20" />
      </div>
      <div className="flex flex-col gap-4 p-6 sm:p-8 lg:col-span-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-10 w-2/3" />
      </div>
    </Card>
  );
}
