/**
 * @summary Component hiển thị một nghĩa đơn lẻ (sense) của từ vựng cùng các câu ví dụ minh họa.
 * @purpose Tách phần trình bày từng nghĩa (số thứ tự, nghĩa tiếng Việt, nghĩa tiếng Anh, câu ví dụ song ngữ) để tái sử dụng trong `DefinitionGroups`.
 * @role Server Component
 * @usedIn components/words/definition-groups.tsx
 * @flow Nhận đối tượng `def` (Definition) và số thứ tự `number` -> render ô số thứ tự bên trái -> render nghĩa tiếng Việt (gắn nhãn VI), nghĩa tiếng Anh (nếu có) và danh sách các ví dụ Anh-Việt bên phải.
 */
import { Badge } from "@/components/ui/badge";
import type { Definition } from "@/lib/definitions";

// Sense: một nghĩa của từ, gồm giải nghĩa tiếng Việt, giải nghĩa tiếng Anh và các ví dụ
export function Sense({ def, number }: { def: Definition; number: number }) {
  return (
    <li className="flex gap-4 p-5">
      {/* Ô vuông đánh số thứ tự của nghĩa (1, 2, 3...) */}
      <span className="flex size-7 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-sm font-heading">
        {number}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        {/* Nghĩa tiếng Việt (nếu có), đi kèm huy hiệu "VI" */}
        {def.definition_vi && (
          <p className="flex items-start gap-2">
            <Badge variant="neutral" className="mt-0.5 shrink-0">
              VI
            </Badge>
            <span>{def.definition_vi}</span>
          </p>
        )}
        {/* Giải nghĩa gốc bằng tiếng Anh (nếu có) hiển thị chữ nhỏ hơn bên dưới */}
        {def.definition_en && <p className="text-sm text-foreground/70">{def.definition_en}</p>}
        {/* Danh sách các câu ví dụ minh họa cho nghĩa này */}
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
