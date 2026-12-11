import { ListSkeleton } from "@/app/ui/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl">
      <ListSkeleton rows={4} />
    </div>
  );
}
