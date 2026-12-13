import path from "node:path";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BrickIllustration } from "@/components/layout/brick-illustration";
import { WotdSkeleton } from "@/components/skeletons/wotd-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchBox } from "@/components/words/search-box";
import { WordOfTheDay } from "@/components/words/word-of-the-day";

export const dynamic = "force-dynamic";

// DICTIONARY_FILE: đường dẫn tệp từ điển SQLite; chỉ cần nhắc tới ở đây để Next đóng gói tệp .db cho riêng route "/" (xem next.config.ts)
const DICTIONARY_FILE = path.join(process.cwd(), "data", "dictionary_en_vi.db");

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

      <Card>
        <CardContent className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl">Có từ riêng muốn thêm?</h2>
            <p className="mt-1 text-sm text-foreground/85">Thêm từ kèm nghĩa tiếng Việt và ví dụ vào danh sách từ của bạn.</p>
          </div>
          <Link href="/words/new" className={buttonVariants({ className: "shrink-0" })}>
            <Plus />
            Thêm từ mới
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
