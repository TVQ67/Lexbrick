import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// DashboardSkeleton: giữ chỗ cho dashboard quản trị
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Đang tải dashboard" className="flex flex-col gap-6">
      {/* 4 ô số liệu */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} size="sm">
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
      {/* biểu đồ và tỷ lệ */}
      <div className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardContent>
            <Skeleton className="mb-4 h-6 w-48" />
            <Skeleton className="h-52 w-full" />
          </CardContent>
        </Card>
        <Card className="xl:col-span-4">
          <CardContent>
            <Skeleton className="mb-4 h-6 w-36" />
            <Skeleton className="mb-4 h-12 w-24" />
            <Skeleton className="h-6 w-full" />
          </CardContent>
        </Card>
      </div>
      {/* 3 danh sách */}
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i}>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-6 w-32" />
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
