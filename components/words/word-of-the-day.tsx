import Link from "next/link";
import { Sun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { AudioButton } from "@/components/words/audio-button";
import { TranslationPill } from "@/components/words/translation-pill";
import { WordThumb } from "@/components/words/word-thumb";
import { getWordDetail } from "@/lib/data/word-detail";
import { ensureImage } from "@/lib/data/word-image";
import { findOrImportWord } from "@/lib/data/word-import";
import { getWordOfTheDay } from "@/lib/data/words";
import { vietnamToday } from "@/lib/date";

// WordOfTheDay: khối "Từ của ngày" ở trang chủ; async nên được bọc Suspense ở trang
export async function WordOfTheDay() {
  const today = vietnamToday();
  const headword = await getWordOfTheDay(today.day);
  const found = headword ? await findOrImportWord(headword, 0) : null;

  if (!found) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>Hôm nay chưa có từ của ngày. Hãy thử tra một từ ở ô tìm kiếm phía trên.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const [word, detail] = await Promise.all([ensureImage(found), getWordDetail(found.id)]);
  const pronunciation = detail.pronunciations[0];
  const firstDefVi = detail.groups.flatMap((g) => g.definitions).find((d) => d.definition_vi)?.definition_vi;

  return (
    <Card className="grid gap-0 overflow-hidden py-0 lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-8 border-b-2 border-border bg-main p-6 lg:col-span-4 lg:border-r-2 lg:border-b-0">
        <Badge variant="neutral" className="w-fit gap-1.5">
          <Sun className="size-3.5" />
          Từ của ngày
        </Badge>
        <div>
          <p className="text-7xl leading-none font-heading tracking-tighter">{today.day}</p>
          <p className="mt-3 text-lg font-heading">{today.weekday}</p>
          <p className="text-sm">
            Tháng {today.month}, {today.year}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
        <div className="grid gap-6 sm:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-3 sm:col-span-8">
            <h2 className="text-4xl leading-[1.05] break-words sm:text-5xl">{word.headword}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <AudioButton text={word.headword} />
              {pronunciation && (
                <Badge variant="neutral" className="font-mono">
                  {pronunciation.ipa}
                </Badge>
              )}
            </div>
            <TranslationPill translations={detail.translations} />
            {firstDefVi && <p className="text-sm leading-relaxed sm:text-base">{firstDefVi}</p>}
          </div>
          <div className="sm:col-span-4">
            <WordThumb src={word.image_url} headword={word.headword} size="square" />
          </div>
        </div>

        <div>
          <Link href={`/word/${encodeURIComponent(word.headword)}`} className={buttonVariants()}>
            Xem chi tiết →
          </Link>
        </div>
      </div>
    </Card>
  );
}
