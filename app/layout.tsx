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
import TopBar from "@/app/ui/topbar";
// Toaster: nơi hiện thông báo nổi
import { Toaster } from "@/components/ui/confirm-action";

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
        {/* điện thoại: thanh bên nằm trên; màn hình vừa trở lên: thanh bên nằm trái */}
        <div className="flex min-h-dvh flex-col md:flex-row">
          {/* thanh bên: dính ở trên cùng, từ màn hình vừa trở lên thì cao đủ màn hình và cố định */}
          <aside className="sticky top-0 z-40 w-full flex-none border-b-2 border-border bg-secondary-background md:h-dvh md:w-64 md:border-b-0 md:border-r-2">
            <SideNav />
          </aside>
          {/* cột nội dung: thanh tìm kiếm, nội dung trang và chân trang */}
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar />
            <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
            <Footer />
          </div>
        </div>
        {/* thông báo nổi */}
        <Toaster />
      </body>
    </html>
  );
}
