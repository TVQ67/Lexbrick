/**
 * @summary Chân trang (Footer) của ứng dụng Lexbrick, hiển thị dải gạch trang trí, giới thiệu, liên kết nhanh, nguồn dữ liệu và công nghệ sử dụng.
 * @purpose Cung cấp thông tin bản quyền, trích dẫn nguồn từ điển/ảnh minh họa và điều hướng phụ ở cuối mỗi trang.
 * @role Server Component (nội dung tĩnh, không cần state phía client)
 * @usedIn app/layout.tsx (hoặc layout chính của ứng dụng)
 * @flow Render dải gạch 10 ô màu -> Bố cục 3 cột (thương hiệu, danh sách link điều hướng, thẻ nguồn dữ liệu) -> Thanh bản quyền + các Badge công nghệ.
 */

import Link from "next/link";
// biểu tượng của lucide-react
import { BookOpen, Globe } from "lucide-react";
// BrandLogo: logo; Badge: chip công nghệ
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// các màu của dải gạch, lặp lại theo vòng (10 viên xen kẽ rộng/hẹp)
const brickTones = ["bg-main", "bg-secondary-background", "bg-background"];

// Danh sách các đường dẫn nội bộ hiển thị ở cột giữa chân trang
const footerLinks = [
  { href: "/", label: "Trang chủ" },
  { href: "/words/new", label: "Thêm từ mới" },
  { href: "/saved", label: "Từ đã lưu" },
  { href: "/history", label: "Lịch sử tra cứu" },
  { href: "/profile", label: "Hồ sơ của tôi" },
  { href: "/about", label: "Giới thiệu & nguồn dữ liệu" },
];

// Danh sách công nghệ hiển thị dưới dạng thẻ Badge ở dòng cuối cùng
const techStack = ["Next.js", "React", "PostgreSQL", "Tailwind CSS", "Better Auth"];

// class chung của hai thẻ nguồn trong chân trang (dùng bóng đổ màu cyan var(--main) và hiệu ứng nhấn xuống khi hover)
const sourceCard =
  "flex items-center gap-3 rounded-base border-2 border-border bg-secondary-background p-2.5 text-foreground shadow-[4px_4px_0_var(--main)] hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-[2px_2px_0_var(--main)] focus-visible:bg-background focus-visible:outline-none";

// Footer: chân trang gồm dải gạch, 3 cột thông tin và dòng bản quyền
export function Footer() {
  return (
    /* mt-auto giúp chân trang luôn đẩy xuống đáy màn hình khi nội dung trang ngắn */
    <footer className="mt-auto border-t-2 border-border bg-foreground text-secondary-background">
      {/* dải gạch cyan trang trí, 10 ô xen kẽ độ rộng (flex-[2] rộng gấp đôi flex-1) */}
      <div aria-hidden="true" className="flex h-[30px] border-b-2 border-secondary-background">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={cn(
              "border-r-2 border-foreground last:border-r-0",
              i % 2 === 1 ? "flex-[2]" : "flex-1",
              // Toán tử chia lấy dư (%) giúp lặp vòng 3 màu trong brickTones
              brickTones[i % brickTones.length],
            )}
          />
        ))}
      </div>

      {/* Khung chứa nội dung chính, căn giữa với độ rộng tối đa 1200px */}
      <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-6 sm:px-6 lg:px-12">
        {/* Lưới 12 cột responsive: trên màn hình vừa/lớn chia tỷ lệ cho 3 cột */}
        <div className="grid gap-8 md:grid-cols-12">
          {/* cột trái: logo, mô tả và khẩu hiệu */}
          <div className="flex flex-col gap-3 md:col-span-12 lg:col-span-5">
            <Link href="/" aria-label="Lexbrick - Trang chủ" className="w-fit">
              {/* Truyền prop dark để logo có viền sáng nổi bật trên nền tối */}
              <BrandLogo dark />
            </Link>
            <p className="max-w-md text-sm text-secondary-background/85">
              Từ điển Anh–Việt xây vốn từ từng viên gạch: phiên âm, nghĩa gom theo từ loại, ví dụ song ngữ và ảnh minh hoạ cho từng từ.
            </p>
            <p className="text-sm font-heading">Tra từ nhanh. Nhớ từ lâu.</p>
          </div>

          {/* cột giữa: điều hướng */}
          <nav aria-label="Điều hướng chân trang" className="md:col-span-5 lg:col-span-3">
            <h2 className="mb-3 text-xs font-heading tracking-wider text-main uppercase">Điều hướng</h2>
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
            <h2 className="text-xs font-heading tracking-wider text-main uppercase">Nguồn dữ liệu</h2>
            {/* Thẻ nguồn 1: kho dữ liệu từ điển Anh-Việt mở; rel="noreferrer" để bảo mật khi mở tab mới */}
            <a href="https://github.com/skypediacode/english-vietnamese-dictionary" target="_blank" rel="noreferrer" className={sourceCard}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-sm">
                <strong className="block truncate font-heading">skypediacode/en-vi</strong>
                <span className="block text-xs text-foreground/75">Nghĩa, phiên âm · CC BY-SA 4.0</span>
              </span>
            </a>
            {/* Thẻ nguồn 2: Wikipedia cung cấp hình ảnh minh họa tự động cho từ vựng */}
            <a href="https://www.wikipedia.org" target="_blank" rel="noreferrer" className={sourceCard}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-main-foreground">
                <Globe className="size-5" aria-hidden="true" />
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
          {/* Tự động lấy năm hiện tại bằng JavaScript */}
          <span className="text-secondary-background/80">© {new Date().getFullYear()} Lexbrick · Dự án học tập</span>
          <ul className="flex flex-wrap gap-2" aria-label="Công nghệ sử dụng">
            {techStack.map((tech) => (
              <li key={tech}>
                <Badge variant="neutral">{tech}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
