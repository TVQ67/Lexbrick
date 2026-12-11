// path: ghép đường dẫn tệp từ điển để Next đóng gói tệp vào route này
import path from "node:path";
// Suspense: hiện khung chờ trong lúc Từ của ngày đang tải
import { Suspense } from "react";
// Link: liên kết chuyển trang
import Link from "next/link";
// các hàm lấy dữ liệu từ vựng
import { ensureImage, findOrImportWord, getWordDetail, getWordOfTheDay } from "@/app/lib/data";
// getSessionUser: người dùng hiện tại; vietnamToday: ngày theo giờ Việt Nam
import { getSessionUser } from "@/app/lib/session";
import { vietnamToday } from "@/app/lib/utils";
// khung chờ, ô tìm kiếm và các phần của thẻ từ
import { WotdSkeleton } from "@/app/ui/skeletons";
import { SearchBox } from "@/app/ui/search";
import { AudioButton, WordThumb } from "@/app/ui/word-view";
// các thành phần giao diện neobrutalism
import { Badge, Card, buttonClass } from "@/components/ui/neobrutalism";

// luôn chạy mới mỗi lần vì phụ thuộc đăng nhập và ngày
export const dynamic = "force-dynamic";

// Khai báo đường dẫn để Next đóng gói dictionary_en_vi.db vào route "/" (Từ của ngày); xem giải thích trong next.config.ts
const DICTIONARY_FILE = path.join(process.cwd(), "dictionary_en_vi.db");

// WordOfTheDay: thẻ Từ của ngày
async function WordOfTheDay({ day }: { day: number }) {
  const headword = await getWordOfTheDay(day); // từ của ngày hôm nay
  // Từ của ngày luôn là từ chung nên tra với tư cách khách (mã 0)
  const found = headword ? await findOrImportWord(headword, 0) : null;

  // chưa có từ của ngày
  if (!found) {
    return (
      <Card tone="soft" className="p-6">
        <p>Hôm nay chưa có từ của ngày. Hãy thử tra một từ ở ô tìm kiếm phía trên.</p>
      </Card>
    );
  }

  // lấy ảnh và chi tiết cùng lúc
  const [word, detail] = await Promise.all([ensureImage(found), getWordDetail(found.id)]);
  const firstDefinition = detail.groups[0]?.definitions[0]; // nghĩa đầu tiên
  const firstPronunciation = detail.pronunciations[0]; // phiên âm đầu tiên

  return (
    <Card tone="soft" className="p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        {/* ảnh minh họa */}
        <WordThumb src={word.image_url} headword={word.headword} size="lg" />

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {/* từ và nút nghe phát âm */}
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="break-words text-4xl">{word.headword}</h2>
            <AudioButton text={word.headword} />
          </div>

          {/* phiên âm đầu tiên nếu có */}
          {firstPronunciation && <p className="font-mono text-sm">{firstPronunciation.ipa}</p>}

          {/* các nghĩa ngắn */}
          {detail.translations.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {detail.translations.map((translation) => (
                <Badge key={translation} className="text-sm">
                  {translation}
                </Badge>
              ))}
            </div>
          )}

          {/* nghĩa đầu tiên */}
          {firstDefinition && <p className="text-sm">{firstDefinition.definition_vi ?? firstDefinition.definition_en}</p>}

          {/* liên kết sang trang chi tiết */}
          <div>
            <Link href={`/word/${encodeURIComponent(word.headword)}`} className={buttonClass({ variant: "neutral" })}>
              Xem chi tiết
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}

// HomePage: trang chủ
export default async function HomePage() {
  void DICTIONARY_FILE; // chỉ để Next thấy đường dẫn tệp khi đóng gói, không dùng giá trị
  const today = vietnamToday(); // ngày hôm nay theo giờ Việt Nam
  const user = await getSessionUser(); // người dùng hiện tại
  // nhãn ngày dạng "Thứ Hai, 01/12/2026"
  const dateLabel = `${today.weekday}, ${String(today.day).padStart(2, "0")}/${String(today.month).padStart(2, "0")}/${today.year}`;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10">
      <section className="flex flex-col gap-5">
        {/* lời chào: có tên khi đã đăng nhập */}
        <h1 className="text-4xl sm:text-5xl">{user ? `Chào ${user.name}, hôm nay tra từ gì?` : "Tra từ nhanh, nhớ từ lâu"}</h1>
        <p className="max-w-2xl text-lg">Nghĩa tiếng Việt, phiên âm, ví dụ và hình minh họa cho từng từ tiếng Anh.</p>
        <SearchBox size="lg" autoFocus />
      </section>

      <section aria-labelledby="wotd-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="wotd-title" className="text-2xl">
            Từ của ngày
          </h2>
          <Badge tone="white">{dateLabel}</Badge>
        </div>

        {/* hiện khung chờ trong lúc thẻ Từ của ngày đang tải */}
        <Suspense fallback={<WotdSkeleton />}>
          <WordOfTheDay day={today.day} />
        </Suspense>
      </section>
    </div>
  );
}
