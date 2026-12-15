import { ListSkeleton } from "@/components/skeletons/list-skeleton";

export default function Loading() {
  return (
    <div>
      <ListSkeleton rows={4} />
    </div>
  );
}
