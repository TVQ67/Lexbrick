// clsx: ghép tên class
import clsx from "clsx";
import Link from "next/link";
// biểu tượng của Heroicons
import { BookOpenIcon, GlobeAltIcon } from "@heroicons/react/24/outline";
// BrandLogo: logo; Badge: chip công nghệ
import { BrandLogo } from "@/app/ui/brand-logo";
import { Badge } from "@/components/ui/neobrutalism";

// các màu của dải gạch cyan, lặp lại theo vòng (10 viên xen kẽ rộng/hẹp)
const brickTones = ["bg-main", "bg-secondary-background", "bg-cyan-mid", "bg-cyan-soft", "bg-cyan-deep"];

const footerLinks = [
  { href: "/", label: "Trang chủ" },
  { href: "/words/new", label: "Thêm từ mới" },
  { href: "/saved", label: "Từ đã lưu" },
  { href: "/history", label: "Lịch sử tra cứu" },
  { href: "/profile", label: "Hồ sơ của tôi" },
  { href: "/about", label: "Giới thiệu & nguồn dữ liệu" },
];

const techStack = ["Next.js", "React", "PostgreSQL", "Tailwind CSS", "Better Auth"];

// class chung của hai thẻ nguồn trong chân trang
const sourceCard =
  "flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-2.5 text-foreground shadow-[4px_4px_0_var(--main)] hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-[2px_2px_0_var(--main)] focus-visible:bg-cyan-soft focus-visible:outline-none";

// Footer: chân trang gồm dải gạch cyan, 3 cột thông tin và dòng bản quyền
export default function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-border bg-foreground text-secondary-background">
      {/* dải gạch cyan trang trí, 10 ô xen kẽ độ rộng */}
      <div aria-hidden="true" className="flex h-[30px] border-b-2 border-secondary-background">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={clsx(
              "border-r-2 border-foreground last:border-r-0",
              i % 2 === 1 ? "flex-[2]" : "flex-1",
              brickTones[i % brickTones.length],
            )}
          />
        ))}
      </div>

      <div className="mx-auto max-w-[1200px] px-4 pb-6 pt-10 sm:px-6 lg:px-12">
        <div className="grid gap-8 md:grid-cols-12">
          {/* cột trái: logo, mô tả và khẩu hiệu */}
          <div className="flex flex-col gap-3 md:col-span-12 lg:col-span-5">
            <Link href="/" aria-label="Lexbrick - Trang chủ" className="w-fit">
              <BrandLogo dark />
            </Link>
            <p className="max-w-md text-sm text-secondary-background/85">
              Từ điển Anh–Việt xây vốn từ từng viên gạch: phiên âm, nghĩa gom theo từ loại, ví dụ song ngữ và ảnh minh hoạ cho từng từ.
            </p>
            <p className="text-sm font-heading">Tra từ nhanh. Nhớ từ lâu.</p>
          </div>

          {/* cột giữa: điều hướng */}
          <nav aria-label="Điều hướng chân trang" className="md:col-span-5 lg:col-span-3">
            <h2 className="mb-3 text-xs font-heading uppercase tracking-wider text-main">Điều hướng</h2>
            <ul className="flex flex-col gap-1.5">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-0.5 text-sm font-heading text-secondary-background underline-offset-4 hover:underline focus-visible:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* cột phải: hai thẻ nguồn xếp dọc với hộp biểu tượng bên trái */}
          <div className="flex flex-col gap-3 md:col-span-7 lg:col-span-4">
            <h2 className="text-xs font-heading uppercase tracking-wider text-main">Nguồn dữ liệu</h2>
            <a href="https://github.com/skypediacode/english-vietnamese-dictionary" target="_blank" rel="noreferrer" className={sourceCard}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground">
                <BookOpenIcon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-sm">
                <strong className="block truncate font-heading">skypediacode/en-vi</strong>
                <span className="block text-xs text-foreground/75">Nghĩa, phiên âm · CC BY-SA 4.0</span>
              </span>
            </a>
            <a href="https://www.wikipedia.org" target="_blank" rel="noreferrer" className={sourceCard}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground">
                <GlobeAltIcon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-sm">
                <strong className="block font-heading">Wikipedia</strong>
                <span className="block text-xs text-foreground/75">Ảnh minh hoạ cho từ vựng</span>
              </span>
            </a>
          </div>
        </div>

        {/* dòng bản quyền và công nghệ sử dụng */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-secondary-background/80 pt-5 text-xs">
          <span className="text-secondary-background/80">© {new Date().getFullYear()} Lexbrick · Dự án học tập</span>
          <ul className="flex flex-wrap gap-2" aria-label="Công nghệ sử dụng">
            {techStack.map((tech) => (
              <li key={tech}>
                <Badge tone="white">{tech}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
