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
  const user = await getSessionUser();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" aria-label="Lexbrick - Trang chủ" className="inline-block w-fit p-1">
          <BrandLogo />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <div className="px-2 pt-2">
          <SearchBox variant="sidebar" />
        </div>
        <NavLinks isAdmin={user?.role === "admin"} />
      </SidebarContent>

      <SidebarFooter>
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-heading">{user.name}</p>
              <Badge variant={user.role === "admin" ? "default" : "neutral"} className="mt-1">
                {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
              </Badge>
            </div>
            <form action={logout}>
              <Button type="submit" variant="neutral" size="icon" aria-label="Đăng xuất" title="Đăng xuất">
                <LogOut />
              </Button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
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
