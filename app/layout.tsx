// ReactNode: kiểu của nội dung con; Metadata: kiểu thông tin trang (tiêu đề, mô tả)
import type { ReactNode } from "react";
import type { Metadata } from "next";
// tệp CSS toàn trang (Tailwind và các biến màu)
import "./globals.css";
// hai phông chữ của dự án
import { spaceGrotesk, spaceMono } from "@/app/ui/fonts";
// các phần của khung trang
import Footer from "@/app/ui/footer";
import SideNav from "@/app/ui/sidenav";
// Toaster: nơi hiện thông báo nổi
import { Toaster } from "@/components/ui/confirm-action";
import { buttonClass } from "@/components/ui/neobrutalism";

// thông tin mặc định của mọi trang
export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: {
    default: "Lexbrick - Từ điển Anh-Việt", // tiêu đề khi trang không đặt riêng
    template: "%s | Lexbrick", // trang con có tiêu đề riêng thì thêm đuôi | Lexbrick
  },
  description: "Lexbrick là từ điển Anh-Việt: tra nghĩa, phiên âm, ví dụ, nghe phát âm, lưu từ và xem lại lịch sử tra cứu.",
};

// RootLayout: khung chung của mọi trang
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // lang="vi" báo đây là trang tiếng Việt; hai biến phông chữ gắn vào thẻ html
    <html lang="vi" className={`${spaceGrotesk.variable} ${spaceMono.variable}`}>
      <body>
        <a
          href="#main-content"
          className={buttonClass({ className: "fixed left-3 top-3 z-50 -translate-y-[300%] focus:translate-y-0" })}
        >
          Bỏ qua tới nội dung
        </a>
        <div className="flex min-h-dvh flex-col lg:flex-row">
          <SideNav />
          <div className="flex min-w-0 flex-1 flex-col">
            <main
              id="main-content"
              tabIndex={-1}
              className="mx-auto flex min-h-[calc(100dvh-3.75rem)] w-full max-w-[1200px] flex-1 flex-col px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-12"
            >
              {children}
            </main>
            <Footer />
          </div>
        </div>
        {/* thông báo nổi */}
        <Toaster />
      </body>
    </html>
  );
}
