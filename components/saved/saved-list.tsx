import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { SaveButton } from "@/components/words/save-button";
import { WordThumb } from "@/components/words/word-thumb";
import { listSaved } from "@/lib/data/saved";

export async function SavedList({ uid, query, page }: { uid: number; query: string; page: number }) {
  const words = await listSaved(uid, query, page);

  if (words.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>
            {query
              ? "Không có từ đã lưu nào khớp với từ khóa."
              : "Bạn chưa lưu từ nào. Mở một từ bất kỳ và bấm “Lưu từ” để thêm vào danh sách này."}
          </EmptyDescription>
        </EmptyHeader>
        {!query && (
          <EmptyContent>
            <Link href="/" className={buttonVariants()}>
              Tra từ ngay
            </Link>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {words.map((word) => {
        const sourceBadge =
          word.created_by === null ? (
            <Badge variant="neutral">Từ điển</Badge>
          ) : word.created_by === uid ? (
            <Badge className="bg-main">Của tôi</Badge>
          ) : (
            <Badge>Quản trị viên</Badge>
          );

        return (
          <li key={word.id}>
            <Card size="sm" className="h-full">
              <CardContent className="flex items-center gap-3.5">
                <WordThumb src={word.image_url} headword={word.headword} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link href={`/word/${encodeURIComponent(word.headword)}`} className="block truncate text-lg font-heading hover:underline">
                    {word.headword}
                  </Link>
                  <p className="truncate text-sm text-foreground/75">{word.translation || "Chưa có bản dịch"}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {sourceBadge}
                    {word.pos_vi && <Badge variant="neutral">{word.pos_vi}</Badge>}
                  </div>
                </div>
                <SaveButton wordId={word.id} saved compact headword={word.headword} />
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
