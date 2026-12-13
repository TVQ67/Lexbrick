import { PanelSkeleton } from "@/components/skeletons/panel-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// WordSkeleton: giữ chỗ cho trang chi tiết một từ
export function WordSkeleton() {
  return (
    <div role="status" aria-label="Đang tải từ vựng" className="flex flex-col gap-8">
      <Card className="grid gap-0 overflow-hidden py-0 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-4 p-8">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-16 w-1/2" />
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
        </div>
        <div className="border-t-2 border-border md:w-72 md:border-t-0 md:border-l-2 lg:w-80">
          <PanelSkeleton />
        </div>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </CardContent>
      </Card>
    </div>
  );
}
