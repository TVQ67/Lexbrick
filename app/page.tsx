import path from "node:path";
import { Suspense } from "react";
import Link from "next/link";
import { SunIcon } from "@heroicons/react/24/outline";
import { ensureImage, findOrImportWord, getWordDetail, getWordOfTheDay } from "@/app/lib/data";
import { vietnamToday } from "@/app/lib/utils";
import { BrickIllustration } from "@/app/ui/brick-illustration";
import { SearchBox } from "@/app/ui/search";
import { WotdSkeleton } from "@/app/ui/skeletons";
import { AudioButton, TranslationPill, WordThumb } from "@/app/ui/word-view";
import { Badge, Card, buttonClass } from "@/components/ui/neobrutalism";

export const dynamic = "force-dynamic";

const DICTIONARY_FILE = path.join(process.cwd(), "dictionary_en_vi.db");

async function WordOfTheDay() {
  const today = vietnamToday();
  const headword = await getWordOfTheDay(today.day);
  const found = headword ? await findOrImportWord(headword, 0) : null;

  if (!found) {
    return (
      <Card tone="soft" className="p-6">
        <p>Hôm nay chưa có từ của ngày. Hãy thử tra một từ ở ô tìm kiếm phía trên.</p>
      </Card>
    );
  }

  const [word, detail] = await Promise.all([ensureImage(found), getWordDetail(found.id)]);
  const pronunciation = detail.pronunciations[0];

  return (
    <Card className="grid overflow-hidden md:grid-cols-[14rem_1fr]">
      <div className="flex flex-col justify-between gap-8 border-b-2 border-border bg-cyan-mid p-6 md:border-b-0 md:border-r-2">
        <Badge tone="white" className="w-fit gap-1.5">
          <SunIcon className="size-3.5" />
          Từ của ngày
        </Badge>
        <div>
          <p className="text-7xl font-heading leading-none">{today.day}</p>
          <p className="mt-3 font-heading">{today.weekday}</p>
          <p className="text-sm">
            Tháng {today.month}, {today.year}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-6 sm:flex-row sm:justify-between">
        <div className="flex min-w-0 flex-col gap-4">
          <h2 className="break-words text-4xl sm:text-5xl">{word.headword}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <AudioButton text={word.headword} />
            {pronunciation && (
              <Badge tone="white" className="font-mono">
                {pronunciation.ipa}
              </Badge>
            )}
          </div>
          <TranslationPill translations={detail.translations} />
          <div>
            <Link href={`/word/${encodeURIComponent(word.headword)}`} className={buttonClass({ variant: "neutral", size: "sm" })}>
              Xem chi tiết →
            </Link>
          </div>
        </div>
        <WordThumb src={word.image_url} headword={word.headword} size="lg" />
      </div>
    </Card>
  );
}

export default function HomePage() {
  void DICTIONARY_FILE;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex items-center justify-between gap-10">
        <div className="flex min-w-0 flex-col gap-5">
          <h1 className="text-5xl sm:text-6xl">
            Tra từ nhanh.
            <br />
            <span className="mt-2 inline-block rounded-base border-2 border-border bg-main px-3 shadow-shadow">Nhớ từ lâu.</span>
          </h1>
          <p className="max-w-xl text-lg">Từ điển Anh–Việt có phiên âm, ví dụ song ngữ và ảnh minh hoạ cho từng từ.</p>
          <SearchBox variant="hero" className="w-full max-w-xl" />
        </div>
        <BrickIllustration className="hidden size-60 shrink-0 lg:block" />
      </section>

      <section aria-label="Từ của ngày">
        <Suspense fallback={<WotdSkeleton />}>
          <WordOfTheDay />
        </Suspense>
      </section>
    </div>
  );
}
