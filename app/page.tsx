/**
 * @summary Trang chủ của từ điển Lexbrick.
 * @purpose Cung cấp thanh tìm kiếm từ vựng trung tâm, hiển thị "Từ của ngày" (Word of the Day) và lời kêu gọi người dùng đóng góp từ mới.
 * @role Next.js Page (Server Component)
 * @usedIn /
 * @flow Render phần Hero (tiêu đề + ô tìm kiếm + hình minh họa) -> tải bất đồng bộ `WordOfTheDay` trong `<Suspense>` để không chặn hiển thị khung trang -> hiển thị thẻ thêm từ mới.
 */

// path: mô-đun Node.js xử lý đường dẫn tệp (chỉ chạy trên server)
import path from "node:path";
// Suspense: cho phép hiển thị giao diện chờ (skeleton) trong lúc component con đang tải dữ liệu từ DB
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { WotdSkeleton } from "@/components/skeletons/wotd-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchBox } from "@/components/words/search-box";
import { WordOfTheDay } from "@/components/words/word-of-the-day";

// Ép Next.js luôn render trang này động ở mỗi request (không cache tĩnh) vì WordOfTheDay đọc DB và đổi theo ngày/phiên
export const dynamic = "force-dynamic";

// DICTIONARY_FILE: đường dẫn tệp từ điển SQLite; chỉ cần nhắc tới ở đây để Next đóng gói tệp .db cho riêng route "/" (xem next.config.ts)
const DICTIONARY_FILE = path.join(process.cwd(), "dictionary_en_vi.db");

// HomePage: component trang chủ mặc định tại route "/"
export default function HomePage() {
  // Đánh dấu biến đã sử dụng để TypeScript/ESLint không báo lỗi unused, giữ cho bộ đóng gói (tracer) của Next nhận diện tệp .db
  void DICTIONARY_FILE;

  return (
    <div className="flex flex-col gap-12">
      {/* Phần Hero: bố cục lưới 12 cột gồm ô tìm kiếm bên trái và hình minh họa viên gạch bên phải */}
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          <h1 className="text-5xl leading-[1.05] tracking-tight sm:text-6xl">
            Tra từ nhanh.
            <br />
            {/* Điểm nhấn màu Cyan cho khẩu hiệu */}
            <mark className="mt-2 inline-block rounded-base border-2 border-border bg-main px-3 py-1 text-main-foreground">
              Nhớ từ lâu.
            </mark>
          </h1>
          <p className="max-w-[46ch] text-lg">Từ điển Anh–Việt có phiên âm, ví dụ song ngữ và ảnh minh hoạ cho từng từ.</p>
          {/* Thanh tìm kiếm cỡ lớn (variant="hero") hỗ trợ gợi ý từ vựng */}
          <SearchBox variant="hero" className="w-full max-w-[640px]" />
        </div>
        {/* Hình minh họa viên gạch Lexbrick, ẩn trên màn hình nhỏ để ưu tiên không gian cho ô tìm kiếm */}
        <div className="hidden justify-center lg:col-span-4 lg:flex">
          <Image
            src="/icon.svg"
            width={240}
            height={240}
            alt="Lexbrick"
          />
        </div>
      </section>

      {/* Phần Từ của ngày: bọc trong Suspense để hiện WotdSkeleton trong khi đang truy vấn cơ sở dữ liệu */}
      <section aria-label="Từ của ngày">
        <Suspense fallback={<WotdSkeleton />}>
          <WordOfTheDay />
        </Suspense>
      </section>

      {/* Thẻ kêu gọi hành động (CTA) dẫn sang trang tạo từ vựng mới */}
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
