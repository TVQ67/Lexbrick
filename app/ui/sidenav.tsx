import Link from "next/link";
import { ArrowRightEndOnRectangleIcon, ArrowRightStartOnRectangleIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { logout } from "@/app/lib/actions";
import { getSessionUser } from "@/app/lib/session";
import { BrandLogo } from "@/app/ui/brand-logo";
import MobileNav from "@/app/ui/mobile-nav";
import NavLinks from "@/app/ui/nav-links";
import { SearchBox } from "@/app/ui/search";
import { Badge, Button, Card, buttonClass } from "@/components/ui/neobrutalism";

export default async function SideNav() {
  const user = await getSessionUser();

  const content = (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <Link href="/" aria-label="Lexbrick - Trang chủ" className="w-fit">
        <BrandLogo />
      </Link>

      <SearchBox variant="sidebar" />

      <NavLinks isAdmin={user?.role === "admin"} />

      <div className="mt-auto flex flex-col gap-2">
        {user ? (
          <Card tone="soft" className="flex flex-col gap-3 p-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-lg font-heading"
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-heading">{user.name}</p>
                <Badge tone="white">{user.role === "admin" ? "Quản trị viên" : "Thành viên"}</Badge>
              </div>
            </div>
            <form action={logout}>
              <Button type="submit" variant="neutral" size="sm" className="w-full">
                <ArrowRightStartOnRectangleIcon />
                Đăng xuất
              </Button>
            </form>
          </Card>
        ) : (
          <>
            <Link href="/login" className={buttonClass({ className: "w-full" })}>
              <ArrowRightEndOnRectangleIcon />
              Đăng nhập
            </Link>
            <Link href="/register" className={buttonClass({ variant: "neutral", className: "w-full" })}>
              <UserPlusIcon />
              Đăng ký
            </Link>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <MobileNav>{content}</MobileNav>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r-2 border-border bg-secondary-background md:block">{content}</aside>
    </>
  );
}
