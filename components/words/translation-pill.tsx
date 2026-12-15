import { Badge } from "@/components/ui/badge";

export function TranslationPill({ translations }: { translations: string[] }) {
  if (translations.length === 0) return null;
  return (
    <p className="flex w-fit max-w-full items-center gap-3 rounded-base border-2 border-border bg-main px-4 py-2 text-lg font-heading shadow-shadow">
      <Badge variant="neutral">VI</Badge>

      <span className="min-w-0 break-words">{translations.join(", ")}</span>
    </p>
  );
}
