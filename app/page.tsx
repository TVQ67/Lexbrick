import path from "node:path";

import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { WotdSkeleton } from "@/components/skeletons/wotd-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchBox } from "@/components/words/search-box";
import { WordOfTheDay } from "@/components/words/word-of-the-day";

export const dynamic = "force-dynamic";

const DICTIONARY_FILE = path.join(process.cwd(), "dictionary_en_vi.db");

export default function HomePage() {
  void DICTIONARY_FILE;

  return (
    <div className="flex flex-col gap-12">
      <section className="flex min-w-0 flex-col gap-5 lg:items-center lg:text-center">
        <Link href="/" aria-label="Lexbrick - Trang chủ" className="w-fit lg:mx-auto">
          <BrandLogo className="gap-4 [&>svg]:size-16" textClassName="text-4xl" />
        </Link>
        <h1 className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:flex-nowrap lg:justify-center xl:text-6xl">
          <span className="whitespace-nowrap">Tra từ nhanh.</span>
          <mark className="inline-block whitespace-nowrap rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground">Nhớ từ lâu.</mark>
        </h1>
        <p className="max-w-[66ch] text-lg lg:mx-auto">Từ điển Anh–Việt có phiên âm, ví dụ song ngữ và ảnh minh hoạ cho từng từ.</p>

        <SearchBox variant="hero" className="w-full max-w-[640px] lg:mx-auto" />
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
