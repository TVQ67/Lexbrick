import { Skeleton } from "@/components/ui/skeleton";

// PanelSkeleton: giữ chỗ cho khung ảnh minh họa của trang từ
export function PanelSkeleton() {
  return <Skeleton aria-hidden="true" className="h-full min-h-48 w-full rounded-none border-0" />;
}
