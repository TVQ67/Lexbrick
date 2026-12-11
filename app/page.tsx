import path from "node:path";
import { Suspense } from "react";
import Link from "next/link";
import { PlusIcon, SunIcon } from "@heroicons/react/24/outline";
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
  const firstDefVi = detail.groups.flatMap((g) => g.definitions).find((d) => d.definition_vi)?.definition_vi;

  return (
    <Card className="grid overflow-hidden lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-8 border-b-2 border-border bg-cyan-mid p-6 lg:col-span-4 lg:border-b-0 lg:border-r-2">
        <Badge tone="white" className="w-fit gap-1.5">
          <SunIcon className="size-3.5" />
          Từ của ngày
        </Badge>
        <div>
          <p className="text-7xl font-heading leading-none tracking-tighter">{today.day}</p>
          <p className="mt-3 text-lg font-heading">{today.weekday}</p>
          <p className="text-sm">
            Tháng {today.month}, {today.year}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
        <div className="grid gap-6 sm:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-3 sm:col-span-8">
            <h2 className="break-words text-4xl leading-[1.05] sm:text-5xl">{word.headword}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <AudioButton text={word.headword} />
              {pronunciation && (
                <Badge tone="white" className="font-mono">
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
          <Link href={`/word/${encodeURIComponent(word.headword)}`} className={buttonClass({ variant: "default" })}>
            Xem chi tiết →
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default function HomePage() {
  void DICTIONARY_FILE;

  return (
    <div className="flex flex-col gap-12">
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          <h1 className="text-5xl leading-[1.05] tracking-tight sm:text-6xl">
            Tra từ nhanh.
            <br />
            <mark className="mt-2 inline-block rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground">
              Nhớ từ lâu.
            </mark>
          </h1>
          <p className="max-w-[46ch] text-lg">Từ điển Anh–Việt có phiên âm, ví dụ song ngữ và ảnh minh hoạ cho từng từ.</p>
          <SearchBox variant="hero" className="w-full max-w-[640px]" />
        </div>
        <div className="hidden justify-center lg:col-span-4 lg:flex">
          <BrickIllustration className="w-full max-w-[240px]" />
        </div>
      </section>

      <section aria-label="Từ của ngày">
        <Suspense fallback={<WotdSkeleton />}>
          <WordOfTheDay />
        </Suspense>
      </section>

      <Card tone="dark" className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl">Có từ riêng muốn thêm?</h2>
          <p className="mt-1 text-sm text-secondary-background/85">
            Thêm từ kèm nghĩa tiếng Việt và ví dụ vào danh sách từ của bạn.
          </p>
        </div>
        <Link href="/words/new" className={buttonClass({ className: "shrink-0" })}>
          <PlusIcon />
          Thêm từ mới
        </Link>
      </Card>
    </div>
  );
}
