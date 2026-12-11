// clsx: ghép tên class
import clsx from "clsx";
import Link from "next/link";
// biểu tượng liên kết ra ngoài của Heroicons
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
// BrandLogo: logo
import { BrandLogo } from "@/app/ui/brand-logo";

// các màu của dải gạch cyan, lặp lại theo vòng
const brickTones = ["bg-cyan-soft", "bg-cyan-mid", "bg-main", "bg-cyan-deep"];

// class chung của hai thẻ nguồn trong chân trang
const sourceCard =
  "flex flex-col gap-1 rounded-base border-2 border-main bg-cyan-soft p-4 text-foreground shadow-[2px_2px_0px_0px_var(--main)] hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main";

// Footer: chân trang gồm dải gạch cyan, hai thẻ nguồn dữ liệu và dòng bản quyền
export default function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-border bg-foreground text-secondary-background">
      {/* dải gạch cyan trang trí, 16 ô */}
      <div aria-hidden="true" className="flex h-7 border-b-2 border-secondary-background/20">
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} className={clsx("flex-1 border-r-2 border-foreground last:border-r-0", brickTones[i % brickTones.length])} />
        ))}
      </div>

      <div className="mx-auto grid max-w-5xl gap-6 p-6 md:grid-cols-2">
        {/* cột trái: logo và mô tả ngắn */}
        <div className="flex flex-col gap-3">
          <BrandLogo />
          <p className="max-w-sm text-sm text-secondary-background/80">
            Từ điển Anh–Việt cho người mới học: tra nghĩa, nghe phát âm, lưu từ và xem lại lịch sử tra cứu.
          </p>
          <Link href="/about" className="w-fit text-sm underline underline-offset-4">
            Giới thiệu và nguồn dữ liệu
          </Link>
        </div>

        {/* cột phải: hai thẻ nguồn */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* nguồn dữ liệu từ điển */}
          <a href="https://github.com/skypediacode/english-vietnamese-dictionary" target="_blank" rel="noreferrer" className={sourceCard}>
            <span className="flex items-center justify-between gap-2 text-sm font-heading">
              Dữ liệu từ điển
              <ArrowTopRightOnSquareIcon className="size-4 shrink-0" />
            </span>
            <span className="break-all text-xs">skypediacode/english-vietnamese-dictionary</span>
          </a>
          {/* nguồn hình minh họa */}
          <a href="https://www.wikipedia.org" target="_blank" rel="noreferrer" className={sourceCard}>
            <span className="flex items-center justify-between gap-2 text-sm font-heading">
              Hình minh họa
              <ArrowTopRightOnSquareIcon className="size-4 shrink-0" />
            </span>
            <span className="text-xs">Wikipedia</span>
          </a>
        </div>
      </div>

      {/* dòng bản quyền với năm hiện tại */}
      <p className="px-6 pb-6 text-center text-xs text-secondary-background/60">
        © {new Date().getFullYear()} Lexbrick · Dự án học tập
      </p>
    </footer>
  );
}
