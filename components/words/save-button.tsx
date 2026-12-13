"use client";

import { useOptimistic, useTransition } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { toggleSaveAction } from "@/lib/actions/saved";
import type { State } from "@/lib/definitions";
import { cn } from "@/lib/utils";

export function SaveButton({
  wordId,
  saved,
  compact = false,
  headword,
}: {
  wordId: number;
  saved: boolean;
  compact?: boolean;
  headword?: string;
}) {
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(saved);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      setOptimisticSaved(!optimisticSaved);
      const formData = new FormData();
      formData.set("wordId", String(wordId));
      const result = (await toggleSaveAction(formData)) as State | undefined;
      if (result?.message) toast.add({ title: result.message, type: "error" });
      else if (result?.success) toast.add({ title: result.success, type: "success" });
    });
  }

  if (compact) {
    return (
      <Button
        type="button"
        variant="neutral"
        size="icon"
        disabled={pending}
        aria-label={headword ? `Bỏ lưu từ ${headword}` : "Bỏ lưu từ"}
        title="Bỏ lưu"
        onClick={toggle}
      >
        <Trash2 />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={optimisticSaved ? "default" : "neutral"}
      disabled={pending}
      aria-pressed={optimisticSaved}
      onClick={toggle}
    >
      <Bookmark className={cn(optimisticSaved && "fill-current")} />
      {optimisticSaved ? "Đã lưu" : "Lưu từ"}
    </Button>
  );
}
