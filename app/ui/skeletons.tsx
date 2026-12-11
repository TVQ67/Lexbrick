// clsx: ghép tên class
import clsx from "clsx";
// Card: khung có viền
import { Card } from "@/components/ui/neobrutalism";

// Skeleton: một khối xám nhấp nháy giữ chỗ cho nội dung đang tải (không hoạt ảnh theo thiết kế của dự án)
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx("rounded-base border-2 border-border/20 bg-cyan-mid/70", className)} />;
}

// ThumbSkeleton: giữ chỗ cho ảnh minh họa
export function ThumbSkeleton() {
  return <Skeleton className="size-28 shrink-0 sm:size-36" />;
}

// WotdSkeleton: giữ chỗ cho thẻ Từ của ngày
export function WotdSkeleton() {
  return (
    <Card tone="soft" role="status" aria-label="Đang tải từ của ngày" className="p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        <ThumbSkeleton />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>
      </div>
    </Card>
  );
}

// WordSkeleton: giữ chỗ cho trang chi tiết từ
export function WordSkeleton() {
  return (
    <Card role="status" aria-label="Đang tải từ vựng" className="mx-auto max-w-4xl p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        <ThumbSkeleton />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-8 w-2/3" />
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 border-t-2 border-border pt-6">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    </Card>
  );
}

// ListSkeleton: giữ chỗ cho danh sách thẻ (rows là số dòng)
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Đang tải danh sách" className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <Card key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="size-14 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </Card>
      ))}
    </div>
  );
}

// TableSkeleton: giữ chỗ cho bảng (rows là số dòng)
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Đang tải bảng"
      className="flex flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow"
    >
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-6 w-full" />
      ))}
    </div>
  );
}

// DashboardSkeleton: giữ chỗ cho dashboard quản trị
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Đang tải dashboard" className="flex flex-col gap-6">
      {/* 4 ô số liệu */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} tone="soft" className="flex flex-col gap-3 p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-20" />
          </Card>
        ))}
      </div>
      {/* biểu đồ */}
      <Card className="p-5">
        <Skeleton className="mb-4 h-6 w-48" />
        <Skeleton className="h-48 w-full" />
      </Card>
      {/* 3 danh sách */}
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i} className="flex flex-col gap-3 p-5">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-2/3" />
          </Card>
        ))}
      </div>
    </div>
  );
}
