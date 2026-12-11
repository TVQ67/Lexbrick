import Link from "next/link";
import { ArrowRightEndOnRectangleIcon, ArrowRightStartOnRectangleIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { logout } from "@/app/lib/actions";
import { getSessionUser } from "@/app/lib/session";
import { BrandLogo } from "@/app/ui/brand-logo";
import MobileNav from "@/app/ui/mobile-nav";
import NavLinks from "@/app/ui/nav-links";
import { SearchBox } from "@/app/ui/search";
import { Badge, Button, buttonClass } from "@/components/ui/neobrutalism";

export default async function SideNav() {
  const user = await getSessionUser();

  const body = (
    <>
      <div className="px-4 pt-3">
        <SearchBox variant="sidebar" />
      </div>

      <div className="nb-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
        <NavLinks isAdmin={user?.role === "admin"} />
      </div>

      <div className="border-t-2 border-border bg-background p-4">
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-heading">{user.name}</p>
              <Badge tone={user.role === "admin" ? "default" : "white"} className="mt-1">
                {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
              </Badge>
            </div>
            <form action={logout}>
              <Button type="submit" variant="neutral" size="icon" aria-label="Đăng xuất" title="Đăng xuất">
                <ArrowRightStartOnRectangleIcon />
              </Button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link href="/login" className={buttonClass({ className: "w-full" })}>
              <ArrowRightEndOnRectangleIcon />
              Đăng nhập
            </Link>
            <Link href="/register" className={buttonClass({ variant: "neutral", className: "w-full" })}>
              <UserPlusIcon />
              Đăng ký
            </Link>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      <MobileNav>{body}</MobileNav>
      <aside className="sticky top-0 hidden h-dvh w-[290px] shrink-0 border-r-2 border-border bg-secondary-background lg:flex lg:flex-col">
        <div className="border-b-2 border-border px-4 py-3">
          <Link href="/" aria-label="Lexbrick - Trang chủ" className="inline-block w-fit">
            <BrandLogo />
          </Link>
        </div>
        {body}
      </aside>
    </>
  );
}
