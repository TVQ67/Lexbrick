import { Badge } from "@/components/ui/badge";
import type { Definition } from "@/lib/definitions";

// Sense: một nghĩa của từ, gồm giải nghĩa tiếng Việt, giải nghĩa tiếng Anh và các ví dụ
export function Sense({ def, number }: { def: Definition; number: number }) {
  return (
    <li className="flex gap-4 p-5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-sm font-heading">
        {number}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        {def.definition_vi && (
          <p className="flex items-start gap-2">
            <Badge variant="neutral" className="mt-0.5 shrink-0">
              VI
            </Badge>
            <span>{def.definition_vi}</span>
          </p>
        )}
        {def.definition_en && <p className="text-sm text-foreground/70">{def.definition_en}</p>}
        {def.examples.map((example, i) => (
          <div key={i} className="mt-1 border-t-2 border-dashed border-border/35 pt-2.5 text-sm first:mt-1">
            {example.sentence_en && <p className="font-heading">{example.sentence_en}</p>}
            {example.sentence_vi && <p className="mt-1 border-l-4 border-main pl-2.5 text-foreground/85">{example.sentence_vi}</p>}
          </div>
        ))}
      </div>
    </li>
  );
}
