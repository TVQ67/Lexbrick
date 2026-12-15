/**
 * @summary Component hiển thị logo thương hiệu Lexbrick gồm biểu tượng viên gạch SVG và dòng chữ LEX[BRICK].
 * @purpose Tái sử dụng nhận diện thương hiệu đồng nhất trên thanh bên, thanh tiêu đề di động, chân trang và các trang xác thực.
 * @role Server Component (không sử dụng state hay hook phía client)
 * @usedIn AppSidebar, MobileHeader, Footer, các trang auth (login, register...)
 * @flow Nhận props tùy chỉnh CSS (className, textClassName) và chế độ nền tối (dark) -> Render SVG viên gạch chữ L + chữ LEXBRICK phong cách neobrutalism.
 */

import { cn } from "@/lib/utils";

// BrandLogo: biểu tượng viên gạch + chữ LEX[BRICK]; dark dùng trên nền tối chân trang
// Props: className (tùy chỉnh khung ngoài), textClassName (tùy chỉnh chữ), dark (bật viền sáng khi đặt trên nền tối)
export function BrandLogo({ className, textClassName, dark = false }: { className?: string; textClassName?: string; dark?: boolean }) {
  return (
    // cn() giúp gộp các class Tailwind mặc định với className truyền từ ngoài vào
    <span className={cn("inline-flex items-center gap-2.5 tracking-tight", className)}>
      {/* biểu tượng vẽ bằng SVG, aria-hidden vì chữ bên cạnh đã đủ nghĩa cho trình đọc màn hình */}
      <svg
        viewBox="0 0 32 32"
        // shrink-0 giữ icon không bị bóp méo khi nằm trong flex container hẹp; nếu dark=true thì thêm viền sáng để nổi bật trên nền tối
        className={cn("size-9 shrink-0", dark && "rounded-base border-2 border-secondary-background bg-main p-0.5")}
        aria-hidden="true"
      >
        {/* nền vuông bo góc */}
        <rect x="1" y="1" width="30" height="30" rx="7" strokeWidth="2" className="fill-main stroke-border" />
        {/* hình viên gạch xếp chữ L */}
        <path d="M10 7h6v11h7v7H10z" strokeWidth="2" strokeLinejoin="round" className="fill-secondary-background stroke-border" />
        {/* hai chấm tròn trên viên gạch */}
        <circle cx="13" cy="11" r="1.5" className="fill-foreground" />
        <circle cx="20" cy="21.5" r="1.5" className="fill-foreground" />
      </svg>
      {/* tên website kiểu LEX[BRICK] */}
      <span className={cn("inline-flex items-center text-xl font-heading tracking-tight", textClassName)}>
        <span>LEX</span>
        {/* Chữ BRICK được đóng khung viền đen (border-border) và tô màu chính (bg-main) tạo điểm nhấn neobrutalism */}
        <span className="ml-0.5 rounded-base border-2 border-border bg-main px-1.5 py-0 text-main-foreground">BRICK</span>
      </span>
    </span>
  );
}
