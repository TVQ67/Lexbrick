import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { Relation } from "@/lib/definitions";

// RelatedWords: từ đồng nghĩa, trái nghĩa và liên quan, gom theo loại quan hệ
export function RelatedWords({ relations }: { relations: Relation[] }) {
  const byType = new Map<string, string[]>();
  for (const relation of relations) {
    byType.set(relation.type_vi, [...(byType.get(relation.type_vi) ?? []), relation.related_word]);
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl">Từ liên quan</h2>
      {[...byType.entries()].map(([type, words]) => (
        <div key={type} className="flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-sm text-foreground/70">{type}</span>
          {words.map((word) => (
            <Link
              key={word}
              href={`/word/${encodeURIComponent(word)}?from=search`}
              prefetch={false}
              className={buttonVariants({ variant: "neutral", size: "sm" })}
            >
              {word}
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
