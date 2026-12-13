"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function WordThumb({
  src,
  headword,
  size = "lg",
}: {
  src: string | null;
  headword: string;
  size?: "sm" | "lg" | "square" | "panel";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const panel = size === "panel";
  const box = panel
    ? "h-full min-h-56 w-full"
    : cn(
        "shrink-0 overflow-hidden rounded-base border-2 border-border shadow-shadow",
        size === "square" ? "aspect-square w-full max-w-44 sm:max-w-none" : size === "lg" ? "size-28 sm:size-36" : "size-14",
      );

  if (!src || failedSrc === src) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          box,
          "flex items-center justify-center bg-main font-heading",
          panel ? "text-9xl" : size === "square" || size === "lg" ? "text-5xl" : "text-2xl",
        )}
      >
        {headword.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    // ảnh đến từ Wikipedia (tên miền bên ngoài) nên dùng thẻ img thay cho next/image
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Hình minh họa cho từ ${headword}`}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={cn(box, "bg-secondary-background object-cover")}
    />
  );
}
