import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// ListSkeleton: giữ chỗ cho danh sách thẻ 2 cột (rows là số thẻ)
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Đang tải danh sách" className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: rows }, (_, i) => (
        <Card key={i} size="sm">
          <CardContent className="flex items-center gap-3.5">
            <Skeleton className="size-14 shrink-0" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
