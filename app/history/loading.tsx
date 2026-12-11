import { TableSkeleton } from "@/app/ui/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl">
      <TableSkeleton />
    </div>
  );
}
