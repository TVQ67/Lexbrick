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
    <ul className="flex flex-col gap-3">
      {words.map((word) => (
        <li key={word.id}>
          <Card className="flex flex-wrap items-center gap-4 p-4">
            <WordThumb src={word.image_url} headword={word.headword} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/word/${encodeURIComponent(word.headword)}`} className="break-words text-xl font-heading hover:underline">
                  {word.headword}
                </Link>
                {word.pos_vi && <Badge tone="soft">{word.pos_vi}</Badge>}
              </div>
              {word.translation && <p className="text-sm text-foreground/80">{word.translation}</p>}
            </div>
            <SaveButton wordId={word.id} saved />
          </Card>
        </li>
      ))}
    </ul>
  );
}
