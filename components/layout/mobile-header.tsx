/**
 * @summary Thanh tiêu đề trên cùng dành riêng cho màn hình điện thoại (mobile), chứa nút mở sidebar và logo.
 * @purpose Giúp người dùng trên thiết bị nhỏ dễ dàng mở menu điều hướng (AppSidebar) vì thanh bên mặc định bị ẩn trên màn hình hẹp.
 * @role Server Component (nút SidebarTrigger bên trong tự xử lý tương tác client)
 * @usedIn app/layout.tsx (hoặc layout chính của ứng dụng)
 * @flow Ẩn trên màn hình từ kích thước md trở lên (md:hidden) -> Trên mobile dính cố định ở trên cùng (sticky top-0) -> Bấm SidebarTrigger để mở ngăn kéo menu.
 */

import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SidebarTrigger } from "@/components/ui/sidebar";

// MobileHeader: thanh trên cùng trên điện thoại, chứa nút mở thanh bên và logo
export function MobileHeader() {
  return (
    /* sticky top-0 z-40: ghim thanh này ở đỉnh màn hình khi cuộn trang; md:hidden: ẩn hoàn toàn từ màn hình tablet/desktop trở lên */
    <header className="sticky top-0 z-40 flex h-[3.75rem] items-center gap-3 border-b-2 border-border bg-secondary-background px-4 md:hidden">
      {/* Nút hamburger kích hoạt mở/đóng thanh bên dạng ngăn kéo (drawer) trên điện thoại */}
      <SidebarTrigger className="size-10" />
      <Link href="/" aria-label="Lexbrick - Trang chủ">
        <BrandLogo />
      </Link>
    </header>
  );
}
