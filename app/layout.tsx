import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";

import { Space_Grotesk, Space_Mono } from "next/font/google";

import "./globals.css";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { Footer } from "@/components/layout/footer";
import { MobileHeader } from "@/components/layout/mobile-header";
import { buttonVariants } from "@/components/ui/button";
import { SidebarProvider } from "@/components/ui/sidebar";

import { Toaster } from "@/components/ui/toast";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: {
    default: "Lexbrick - Từ điển Anh-Việt",
    template: "%s | Lexbrick",
  },
  description: "Lexbrick là từ điển Anh-Việt: tra nghĩa, phiên âm, ví dụ, nghe phát âm, lưu từ và xem lại lịch sử tra cứu.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${spaceGrotesk.variable} ${spaceMono.variable}`}>
      <body>
        <a
          href="#main-content"
          className={buttonVariants({ className: "fixed top-3 left-3 z-50 -translate-y-[300%] focus:translate-y-0" })}
        >
          Bỏ qua tới nội dung
        </a>

        <Toaster>
          <SidebarProvider>
            <AppSidebar />

            <div className="flex min-w-0 flex-1 flex-col">
              <MobileHeader />

              <main
                id="main-content"
                tabIndex={-1}
                className="mx-auto flex min-h-[calc(100dvh-3.75rem)] w-full max-w-[1200px] flex-1 flex-col px-3 py-6 sm:px-6 sm:py-8 md:min-h-dvh lg:px-12"
              >
                {children}
              </main>

              <Footer />
            </div>
          </SidebarProvider>
        </Toaster>
      </body>
    </html>
  );
}
