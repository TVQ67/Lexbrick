/**
 * @summary Thanh bên (sidebar) chính của ứng dụng Lexbrick, hiển thị logo, ô tìm kiếm từ vựng, menu điều hướng và thông tin tài khoản.
 * @purpose Cung cấp khung điều hướng cố định cho toàn bộ ứng dụng, tự động thay đổi nội dung chân trang tùy theo trạng thái đăng nhập của người dùng.
 * @role Server Component (sử dụng async/await để lấy thông tin phiên đăng nhập trực tiếp trên máy chủ)
 * @usedIn app/layout.tsx (hoặc layout chung của ứng dụng)
 * @flow Gọi getSessionUser() trên server -> Hiển thị Header (BrandLogo) -> Content (SearchBox + NavLinks theo quyền admin) -> Footer (hiện tên/role + nút đăng xuất nếu đã đăng nhập, ngược lại hiện nút Đăng nhập / Đăng ký).
 */

import Link from "next/link";
import { LogIn, LogOut, UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { NavLinks } from "@/components/layout/nav-links";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "@/components/ui/sidebar";
import { SearchBox } from "@/components/words/search-box";
import { logout } from "@/lib/actions/auth";
import { getSessionUser } from "@/lib/session";

// AppSidebar: thanh bên gồm logo, ô tìm kiếm, các liên kết và khu vực tài khoản; trên điện thoại nó mở ra từ nút ở MobileHeader
export async function AppSidebar() {
  // Lấy thông tin người dùng hiện tại từ session cookie (chạy trên Server nên rất an toàn)
  const user = await getSessionUser();

  return (
    <Sidebar>
      {/* Phần đầu thanh bên: chứa logo thương hiệu dẫn về trang chủ */}
      <SidebarHeader>
        <Link href="/" aria-label="Lexbrick - Trang chủ" className="inline-block w-fit p-1 ">
          <BrandLogo />
        </Link>
      </SidebarHeader>

      {/* Phần thân thanh bên: chứa ô tìm kiếm nhanh và danh sách các đường dẫn điều hướng */}
      <SidebarContent>
        <div className="px-2 pt-0">
          {/* Biến thể sidebar giúp ô tìm kiếm gọn gàng, vừa vặn với chiều rộng thanh bên */}
          <SearchBox variant="sidebar" />
        </div>
        {/* Truyền cờ isAdmin để NavLinks biết có hiển thị nhóm menu Quản trị hay không */}
        <NavLinks isAdmin={user?.role === "admin"} />
      </SidebarContent>

      {/* Phần chân thanh bên: hiển thị trạng thái tài khoản */}
      <SidebarFooter>
        {user ? (
          /* Trường hợp ĐÃ đăng nhập: hiện tên, huy hiệu vai trò và nút đăng xuất */
          <div className="flex items-center justify-between gap-2">
            {/* min-w-0 kết hợp truncate giúp tên dài không làm vỡ bố cục flex */}
            <div className="min-w-0">
              <p className="truncate text-sm font-heading">{user.name}</p>
              <Badge variant={user.role === "admin" ? "default" : "neutral"} className="mt-1">
                {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
              </Badge>
            </div>
            {/* Dùng form + Server Action logout để đăng xuất an toàn mà không cần JS phía client */}
            <form action={logout}>
              <Button type="submit" variant="neutral" size="icon" aria-label="Đăng xuất" title="Đăng xuất">
                <LogOut />
              </Button>
            </form>
          </div>
        ) : (
          /* Trường hợp CHƯA đăng nhập: hiện hai nút dẫn sang trang Đăng nhập và Đăng ký */
          <div className="flex flex-col gap-2">
            {/* buttonVariants tạo class CSS của Button để áp dụng trực tiếp lên thẻ Link */}
            <Link href="/login" className={buttonVariants({ className: "w-full" })}>
              <LogIn />
              Đăng nhập
            </Link>
            <Link href="/register" className={buttonVariants({ variant: "neutral", className: "w-full" })}>
              <UserPlus />
              Đăng ký
            </Link>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
