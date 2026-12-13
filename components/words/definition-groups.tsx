import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Sense } from "@/components/words/sense";
import type { DefinitionGroup } from "@/lib/definitions";

// số nghĩa hiện sẵn của mỗi từ loại, các nghĩa còn lại nằm trong phần "Xem thêm"
const SHOWN_SENSES = 3;

// DefinitionGroups: các nghĩa gom theo từ loại (danh từ, động từ, ...)
export function DefinitionGroups({ groups }: { groups: DefinitionGroup[] }) {
  if (groups.length === 0) {
    return <p className="text-sm text-foreground/70">Từ này chưa có phần giải nghĩa.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const hidden = group.definitions.slice(SHOWN_SENSES);
        return (
          <section key={group.pos_en} aria-label={group.pos_vi} className="flex flex-col gap-3">
            <h2 className="flex items-center gap-3 text-xl">
              {group.pos_vi}
              <Badge variant="neutral">{group.pos_en}</Badge>
            </h2>
            <Card className="gap-0 py-0">
              <ol className="divide-y-2 divide-border">
                {group.definitions.slice(0, SHOWN_SENSES).map((def, index) => (
                  <Sense key={def.id} def={def} number={index + 1} />
                ))}
              </ol>
              {hidden.length > 0 && (
                <details className="border-t-2 border-border">
                  <summary className="cursor-pointer p-4 font-heading focus-visible:bg-main">Xem thêm {hidden.length} nghĩa</summary>
                  <ol className="divide-y-2 divide-border border-t-2 border-border">
                    {hidden.map((def, index) => (
                      <Sense key={def.id} def={def} number={SHOWN_SENSES + index + 1} />
                    ))}
                  </ol>
                </details>
              )}
            </Card>
          </section>
        );
      })}
    </div>
  );
}
