/**
 * @summary Khối "Từ của ngày" (Word of the Day) hiển thị nổi bật trên trang chủ.
 * @purpose Chọn một từ vựng cố định theo ngày hiện tại (múi giờ Việt Nam) để khuyến khích người dùng học một từ mới mỗi ngày.
 * @role Async Server Component
 * @usedIn `app/page.tsx` (được bọc trong `<Suspense fallback={<WotdSkeleton />}>`)
 * @flow Lấy ngày hiện tại giờ VN (`vietnamToday`) -> Lấy từ khóa theo ngày (`getWordOfTheDay`) -> Tìm/nhập từ (`findOrImportWord`) -> Tải song song ảnh (`ensureImage`) và chi tiết (`getWordDetail`) -> Hiển thị thẻ 12 cột.
 */

// Link: điều hướng sang trang chi tiết của từ
import Link from "next/link";
// Sun: biểu tượng mặt trời đại diện cho "Từ của ngày"
import { Sun } from "lucide-react";
// Các thành phần UI nền tảng từ shadcn/ui
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
// Các component hiển thị từ vựng dùng chung
import { AudioButton } from "@/components/words/audio-button";
import { TranslationPill } from "@/components/words/translation-pill";
import { WordThumb } from "@/components/words/word-thumb";
// Các hàm truy vấn dữ liệu trên server
import { getWordDetail } from "@/lib/data/word-detail";
import { ensureImage } from "@/lib/data/word-image";
import { findOrImportWord } from "@/lib/data/word-import";
import { getWordOfTheDay } from "@/lib/data/words";
// Tiện ích dùng chung (lib/utils.ts): vietnamToday
import { vietnamToday } from "@/lib/utils";

// WordOfTheDay: Server Component bất đồng bộ (async), nên luôn được bọc <Suspense> ở trang cha
export async function WordOfTheDay() {
  // Lấy thông tin ngày hôm nay theo giờ Việt Nam
  const today = vietnamToday();
  // Chọn từ khóa của ngày dựa trên số ngày trong tháng
  const headword = await getWordOfTheDay(today.day);
  // Tìm từ trong PostgreSQL (hoặc tự nhập từ SQLite nếu chưa có); dùng uid=0 vì là từ chung
  const found = headword ? await findOrImportWord(headword, 0) : null;

  // Nếu cơ sở dữ liệu chưa có từ nào cho hôm nay, hiển thị thông báo rỗng thân thiện
  if (!found) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>Hôm nay chưa có từ của ngày. Hãy thử tra một từ ở ô tìm kiếm phía trên.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  // Tải song song ảnh minh họa (Wikipedia) và chi tiết định nghĩa/phiên âm để giảm thời gian chờ
  const [word, detail] = await Promise.all([ensureImage(found), getWordDetail(found.id)]);
  // Lấy phiên âm đầu tiên (nếu có) để hiển thị gọn
  const pronunciation = detail.pronunciations[0];
  // Lấy câu giải nghĩa tiếng Việt đầu tiên trong tất cả các nhóm loại từ
  const firstDefVi = detail.groups.flatMap((g) => g.definitions).find((d) => d.definition_vi)?.definition_vi;

  return (
    // Thẻ chia lưới 12 cột trên màn hình lg+ (4 cột lịch ngày bên trái + 8 cột nội dung bên phải)
    <Card className="grid gap-0 overflow-hidden py-0 lg:grid-cols-12">
      {/* Cột trái màu cyan nổi bật hiển thị nhãn và ngày tháng */}
      <div className="flex flex-col justify-between gap-8 border-b-2 border-border bg-main p-6 lg:col-span-4 lg:border-r-2 lg:border-b-0">
        <Badge variant="neutral" className="w-fit gap-1.5">
          <Sun className="size-3.5" />
          Từ của ngày
        </Badge>
        <div>
          {/* Số ngày cỡ lớn giống tờ lịch */}
          <p className="text-7xl leading-none font-heading tracking-tighter">{today.day}</p>
          {/* Thứ trong tuần */}
          <p className="mt-3 text-lg font-heading">{today.weekday}</p>
          {/* Tháng và năm */}
          <p className="text-sm">
            Tháng {today.month}, {today.year}
          </p>
        </div>
      </div>

      {/* Cột phải hiển thị thông tin tóm tắt của từ vựng và ảnh minh họa */}
      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
        <div className="grid gap-6 sm:grid-cols-12">
          {/* Phần chữ (8/12 cột) */}
          <div className="flex min-w-0 flex-col gap-3 sm:col-span-8">
            <h2 className="text-4xl leading-[1.05] break-words sm:text-5xl">{word.headword}</h2>
            {/* Nút nghe phát âm và badge phiên âm IPA */}
            <div className="flex flex-wrap items-center gap-2">
              <AudioButton text={word.headword} />
              {pronunciation && (
                <Badge variant="neutral" className="font-mono">
                  {pronunciation.ipa}
                </Badge>
              )}
            </div>
            {/* Khung nổi bật nghĩa tiếng Việt ngắn */}
            <TranslationPill translations={detail.translations} />
            {/* Câu giải nghĩa tiếng Việt đầu tiên nếu có */}
            {firstDefVi && <p className="text-sm leading-relaxed sm:text-base">{firstDefVi}</p>}
          </div>
          {/* Phần ảnh minh họa vuông (4/12 cột) */}
          <div className="sm:col-span-4">
            <WordThumb src={word.image_url} headword={word.headword} size="square" />
          </div>
        </div>

        {/* Nút liên kết sang trang chi tiết từ (không gắn ?from=search để không ghi vào lịch sử tra cứu) */}
        <div>
          <Link href={`/word/${encodeURIComponent(word.headword)}`} className={buttonVariants()}>
            Xem chi tiết →
          </Link>
        </div>
      </div>
    </Card>
  );
}
