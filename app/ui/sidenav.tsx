// Link: liên kết chuyển trang của Next.js
import Link from "next/link";
// biểu tượng đăng nhập và đăng xuất của Heroicons
import { ArrowRightEndOnRectangleIcon, ArrowRightStartOnRectangleIcon } from "@heroicons/react/24/outline";
// logout: Server Action đăng xuất
import { logout } from "@/app/lib/actions";
// getSessionUser: đọc người dùng đang đăng nhập (SideNav là Server Component nên gọi trực tiếp được)
import { getSessionUser } from "@/app/lib/session";
// BrandLogo: logo; NavLinks: menu điều hướng
import { BrandLogo } from "@/app/ui/brand-logo";
import NavLinks from "@/app/ui/nav-links";
// các thành phần giao diện neobrutalism
import { Badge, Button, Card, buttonClass } from "@/components/ui/neobrutalism";

// SideNav: thanh bên (cột dọc trên máy tính, hàng ngang trên điện thoại)
export default async function SideNav() {
  const user = await getSessionUser(); // người dùng hiện tại, null nếu chưa đăng nhập

  return (
    // trên điện thoại là một hàng, từ màn hình vừa trở lên là một cột cao đủ màn hình
    <div className="flex flex-row items-center gap-2 p-2 md:h-full md:flex-col md:items-stretch md:gap-6 md:p-4">
      {/* logo dẫn về trang chủ; chữ chỉ hiện từ màn hình vừa trở lên */}
      <Link
        href="/"
        aria-label="Lexbrick - Trang chủ"
        className="w-fit shrink-0 rounded-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <BrandLogo textClassName="hidden md:inline" />
      </Link>

      {/* menu điều hướng theo vai trò */}
      <NavLinks isLoggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      {user ? (
        // đã đăng nhập: thẻ thông tin tài khoản và nút đăng xuất
        <Card tone="soft" className="flex shrink-0 flex-row items-center gap-2 p-2 md:flex-col md:items-stretch md:gap-3 md:p-3">
          {/* tên và vai trò chỉ hiện từ màn hình vừa trở lên */}
          <div className="hidden items-center gap-3 md:flex">
            {/* ô tròn chứa chữ cái đầu của tên */}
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
          {/* form đăng xuất gọi trực tiếp Server Action logout */}
          <form action={logout}>
            <Button type="submit" variant="neutral" size="sm" aria-label="Đăng xuất" className="w-full">
              <ArrowRightStartOnRectangleIcon className="size-5" />
              <span className="hidden md:inline">Đăng xuất</span>
            </Button>
          </form>
        </Card>
      ) : (
        // chưa đăng nhập: nút đăng nhập (và đăng ký trên màn hình lớn)
        <div className="flex shrink-0 flex-row gap-2 md:flex-col">
          <Link href="/login" aria-label="Đăng nhập" className={buttonClass({ className: "w-full" })}>
            <ArrowRightEndOnRectangleIcon className="size-5" />
            <span className="hidden md:inline">Đăng nhập</span>
          </Link>
          <Link href="/register" className={buttonClass({ variant: "neutral", className: "hidden w-full md:inline-flex" })}>
            Tạo tài khoản
          </Link>
        </div>
      )}
    </div>
  );
}
