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

export function PanelSkeleton() {
  return <Skeleton className="h-full min-h-48 w-full rounded-none border-0" />;
}

export function WotdSkeleton() {
  return (
    <Card role="status" aria-label="Đang tải từ của ngày" className="grid overflow-hidden lg:grid-cols-12">
      <div className="flex min-h-40 flex-col justify-between gap-8 border-b-2 border-border bg-cyan-mid p-6 lg:col-span-4 lg:border-b-0 lg:border-r-2">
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

export function WordSkeleton() {
  return (
    <div role="status" aria-label="Đang tải từ vựng" className="flex flex-col gap-8">
      <Card className="grid overflow-hidden md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-4 p-8">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-16 w-1/2" />
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
        </div>
        <div className="border-t-2 border-border md:w-72 md:border-l-2 md:border-t-0 lg:w-80">
          <PanelSkeleton />
        </div>
      </Card>
      <Card className="flex flex-col gap-3 p-6">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
      </Card>
    </div>
  );
}

// ListSkeleton: giữ chỗ cho danh sách thẻ 2 cột (rows là số thẻ)
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Đang tải danh sách" className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: rows }, (_, i) => (
        <Card key={i} className="flex items-center gap-3.5 p-3.5">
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
      {/* biểu đồ và tỷ lệ */}
      <div className="grid gap-4 xl:grid-cols-12">
        <Card className="p-6 xl:col-span-8">
          <Skeleton className="mb-4 h-6 w-48" />
          <Skeleton className="h-52 w-full" />
        </Card>
        <Card className="p-6 xl:col-span-4">
          <Skeleton className="mb-4 h-6 w-36" />
          <Skeleton className="mb-4 h-12 w-24" />
          <Skeleton className="h-6 w-full" />
        </Card>
      </div>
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
