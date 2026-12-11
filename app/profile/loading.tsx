import { ListSkeleton } from "@/app/ui/skeletons";

export default function Loading() {
  return (
    <div>
      <ListSkeleton rows={4} />
    </div>
  );
}
