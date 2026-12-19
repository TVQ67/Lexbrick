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
        <div className="px-2 pt-0">
          <SearchBox variant="sidebar" />
        </div>

        <NavLinks isAdmin={user?.role === "admin"} />
      </SidebarContent>

      <SidebarFooter>
        {user ? (
          <div className="pt-3">
            <div className="flex items-center gap-2 rounded-base border-2 border-border bg-secondary-background p-2 shadow-shadow group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:shadow-none">
              <Link
                href="/profile"
                aria-label={`Hồ sơ của ${user.name}`}
                title={user.name}
                className="group min-w-0 flex-1 rounded-base p-1 transition-colors hover:bg-main focus-visible:outline-2 focus-visible:outline-border group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:p-0"
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-lg font-heading group-data-[collapsible=icon]:size-8"
                  >
                    {user.name.trim().charAt(0).toUpperCase() || "?"}
                  </span>
                  <span className="flex min-w-0 flex-col items-start group-data-[collapsible=icon]:hidden">
                    <span className="max-w-full truncate text-sm leading-tight font-heading">{user.name}</span>
                    <Badge variant={user.role === "admin" ? "default" : "neutral"} className="mt-1">
                      {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
                    </Badge>
                  </span>
                </span>
              </Link>

              <form action={logout}>
                <Button
                  type="submit"
                  variant="neutral"
                  size="icon"
                  className="size-9 group-data-[collapsible=icon]:size-8"
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                >
                  <LogOut />
                </Button>
              </form>
            </div>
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
