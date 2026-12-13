import type { ReactNode } from "react";
import Link from "next/link";
import { Bookmark, SquarePen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AudioButton } from "@/components/words/audio-button";
import { DefinitionGroups } from "@/components/words/definition-groups";
import { RelatedWords } from "@/components/words/related-words";
import { ReportButton } from "@/components/words/report-button";
import { SaveButton } from "@/components/words/save-button";
import { TranslationPill } from "@/components/words/translation-pill";
import type { Word, WordDetail } from "@/lib/definitions";

// WordCard: trang chi tiết một từ; thumb là ảnh minh họa (tải sau nên được truyền vào từ trang)
export function WordCard({
  word,
  detail,
  saved,
  currentUserId,
  canEdit,
  thumb,
}: {
  word: Word;
  detail: WordDetail;
  saved: boolean;
  currentUserId: number | null;
  canEdit: boolean;
  thumb: ReactNode;
}) {
  const isOwner = currentUserId !== null && word.created_by === currentUserId;
  const source = word.created_by === null ? "Từ điển" : isOwner ? "Từ của bạn" : "Từ của quản trị viên";

  return (
    <div className="flex flex-col gap-8">
      <Card className="grid gap-0 overflow-hidden py-0 md:grid-cols-[1fr_auto]">
        <div className="flex min-w-0 flex-col gap-4 p-6 sm:p-8">
          <Badge variant="neutral" className="w-fit">
            {source}
          </Badge>
          <h1 className="text-6xl break-words sm:text-7xl">{word.headword}</h1>

          <div className="flex flex-wrap items-center gap-2">
            <AudioButton text={word.headword} />
            {detail.pronunciations.map((pron, i) => (
              <Badge key={i} variant="neutral" className="font-mono">
                {pron.ipa}
                {pron.region && ` · ${pron.region}`}
              </Badge>
            ))}
          </div>

          <TranslationPill translations={detail.translations} />

          <div className="flex flex-wrap items-start gap-3">
            {currentUserId !== null ? (
              <SaveButton wordId={word.id} saved={saved} />
            ) : (
              <Link href="/login" className={buttonVariants({ variant: "neutral" })}>
                <Bookmark />
                Đăng nhập để lưu từ
              </Link>
            )}
            {canEdit && (
              <Link href={`/words/${word.id}/edit`} className={buttonVariants({ variant: "neutral" })}>
                <SquarePen />
                Chỉnh sửa
              </Link>
            )}
            {currentUserId !== null && !canEdit && <ReportButton wordId={word.id} />}
          </div>
        </div>

        <div className="border-t-2 border-border md:w-72 md:border-t-0 md:border-l-2 lg:w-80">{thumb}</div>
      </Card>

      <DefinitionGroups groups={detail.groups} />

      {detail.relations.length > 0 && <RelatedWords relations={detail.relations} />}
    </div>
  );
}
