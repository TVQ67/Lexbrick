/**
 * @summary Khung giao diện gốc (Root Layout) bọc toàn bộ các trang trong ứng dụng Lexbrick.
 * @purpose Cung cấp cấu trúc HTML chuẩn, nạp CSS toàn cục, phông chữ, thanh điều hướng (Sidebar/MobileHeader), chân trang (Footer) và hệ thống thông báo nổi (Toaster).
 * @role Layout (Next.js App Router Root Layout - Server Component)
 * @usedIn Mọi route trong ứng dụng (/, /word/[headword], /saved, /admin, v.v.)
 * @flow Next.js tự động bọc nội dung của từng trang con vào prop `children` bên trong thẻ `<main>`.
 */

// ReactNode: kiểu dữ liệu đại diện cho nội dung React con; Metadata: kiểu dữ liệu SEO của Next.js (tiêu đề, mô tả)
import type { ReactNode } from "react";
import type { Metadata } from "next";
// Space_Grotesk, Space_Mono: bộ tải phông chữ tối ưu của Next.js (tự tải về khi build để trang chạy nhanh và không bị giật chữ)
import { Space_Grotesk, Space_Mono } from "next/font/google";
// tệp CSS toàn trang (Tailwind và các biến màu)
import "./globals.css";
// các phần của khung trang
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Footer } from "@/components/layout/footer";
import { MobileHeader } from "@/components/layout/mobile-header";
import { buttonVariants } from "@/components/ui/button";
import { SidebarProvider } from "@/components/ui/sidebar";
// Toaster: bọc cả trang và là nơi hiện thông báo nổi
import { Toaster } from "@/components/ui/toast";

// Phông chữ không chân (Space Grotesk): chỉ hỗ trợ độ đậm tối đa 700 nên tiêu đề đậm dùng nét 700; chỉ tải hai độ đậm cần dùng để giảm dung lượng
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext", "vietnamese"], // Tải đầy đủ bảng chữ cái tiếng Việt có dấu
  weight: ["500", "700"],
  variable: "--font-space-grotesk", // Tên biến CSS để Tailwind sử dụng
  display: "swap", // Hiển thị font hệ thống tạm thời trong lúc chờ tải xong để người dùng đọc được ngay
});

// Phông chữ đơn cách (Space Mono) dùng cho phiên âm IPA, mã số, hoặc các nhãn kỹ thuật
const spaceMono = Space_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

// thông tin metadata mặc định cho toàn bộ trang web (Next.js tự chèn vào thẻ <head>)
export const metadata: Metadata = {
  // URL gốc dùng để tạo đường dẫn tuyệt đối cho ảnh OpenGraph/chia sẻ mạng xã hội
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: {
    default: "Lexbrick - Từ điển Anh-Việt", // tiêu đề khi trang không đặt riêng
    template: "%s | Lexbrick", // trang con có tiêu đề riêng thì thêm đuôi | Lexbrick
  },
  description: "Lexbrick là từ điển Anh-Việt: tra nghĩa, phiên âm, ví dụ, nghe phát âm, lưu từ và xem lại lịch sử tra cứu.",
};

// RootLayout: khung chung của mọi trang, nhận `children` là trang con đang được truy cập
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // lang="vi" báo cho trình duyệt và công cụ tìm kiếm đây là trang tiếng Việt; hai biến phông chữ gắn vào thẻ html
    <html lang="vi" className={`${spaceGrotesk.variable} ${spaceMono.variable}`}>
      <body>
        {/* Liên kết ẩn hỗ trợ người dùng bàn phím/trình đọc màn hình nhảy thẳng tới nội dung chính */}
        <a
          href="#main-content"
          className={buttonVariants({ className: "fixed top-3 left-3 z-50 -translate-y-[300%] focus:translate-y-0" })}
        >
          Bỏ qua tới nội dung
        </a>
        {/* Toaster cung cấp ngữ cảnh hiển thị thông báo popup (toast) cho toàn bộ ứng dụng */}
        <Toaster>
          {/* SidebarProvider quản lý trạng thái đóng/mở thanh bên trên desktop và mobile */}
          <SidebarProvider>
            {/* Thanh điều hướng bên trái (hiển thị cố định trên màn hình lớn) */}
            <AppSidebar />
            {/* Cột nội dung chính bên phải gồm header mobile, main và footer */}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* Thanh tiêu đề chỉ hiện trên màn hình nhỏ (mobile) */}
              <MobileHeader />
              {/* Vùng chứa nội dung riêng của từng route */}
              <main
                id="main-content"
                tabIndex={-1}
                className="mx-auto flex min-h-[calc(100dvh-3.75rem)] w-full max-w-[1200px] flex-1 flex-col px-4 py-8 sm:px-6 md:min-h-dvh lg:px-12"
              >
                {children}
              </main>
              {/* Chân trang hiển thị ở dưới cùng */}
              <Footer />
            </div>
          </SidebarProvider>
        </Toaster>
      </body>
    </html>
  );
}
