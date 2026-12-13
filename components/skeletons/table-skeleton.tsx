import { Skeleton } from "@/components/ui/skeleton";

// TableSkeleton: giữ chỗ cho bảng (rows là số dòng)
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Đang tải bảng"
      className="flex flex-col gap-3 rounded-base border-2 border-border bg-background p-4 shadow-shadow"
    >
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-6 w-full" />
      ))}
    </div>
  );
}
