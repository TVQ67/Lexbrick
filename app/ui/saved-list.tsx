import Link from "next/link";
import { listSaved } from "@/app/lib/data";
import { SaveButton, WordThumb } from "@/app/ui/word-view";
import { Badge, Card, buttonClass } from "@/components/ui/neobrutalism";

export default async function SavedList({ uid, query, page }: { uid: number; query: string; page: number }) {
  const words = await listSaved(uid, query, page);

  if (words.length === 0) {
    return (
      <Card tone="soft" className="flex flex-col items-start gap-4 p-6">
        <p>{query ? "Không có từ đã lưu nào khớp với từ khóa." : "Bạn chưa lưu từ nào. Mở một từ bất kỳ và bấm “Lưu từ” để thêm vào danh sách này."}</p>
        {!query && (
          <Link href="/" className={buttonClass()}>
            Tra từ ngay
          </Link>
        )}
      </Card>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {words.map((word) => {
        const sourceBadge =
          word.created_by === null ? (
            <Badge tone="white">Từ điển</Badge>
          ) : word.created_by === uid ? (
            <Badge tone="ok">Của tôi</Badge>
          ) : (
            <Badge>Quản trị viên</Badge>
          );

        return (
          <li key={word.id}>
            <Card className="flex h-full items-center gap-3.5 p-3.5">
              <WordThumb src={word.image_url} headword={word.headword} size="sm" />
              <div className="min-w-0 flex-1">
                <Link href={`/word/${encodeURIComponent(word.headword)}`} className="block truncate text-lg font-heading hover:underline">
                  {word.headword}
                </Link>
                <p className="truncate text-sm text-foreground/75">{word.translation || "Chưa có bản dịch"}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {sourceBadge}
                  {word.pos_vi && <Badge tone="soft">{word.pos_vi}</Badge>}
                </div>
              </div>
              <SaveButton wordId={word.id} saved compact headword={word.headword} />
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
