// "use client": cần usePathname để biết đang ở trang nào, nên chạy trên trình duyệt
"use client";

// Link: liên kết chuyển trang của Next.js; usePathname: đường dẫn hiện tại
import Link from "next/link";
import { usePathname } from "next/navigation";
// clsx: ghép tên class (giống khóa học)
import clsx from "clsx";
// các biểu tượng của Heroicons (khóa học dùng thư viện này)
import {
  BookmarkIcon,
  ChartBarIcon,
  ClockIcon,
  FlagIcon,
  HomeIcon,
  PlusIcon,
  UserIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

// một mục trong menu
interface NavItem {
  href: string; // đường dẫn
  label: string; // chữ hiển thị
  icon: typeof HomeIcon; // biểu tượng
}

// nhóm liên kết ai cũng thấy
const publicLinks: NavItem[] = [{ href: "/", label: "Trang chủ", icon: HomeIcon }];

// nhóm liên kết chỉ thành viên đã đăng nhập thấy
const memberLinks: NavItem[] = [
  { href: "/saved", label: "Từ đã lưu", icon: BookmarkIcon },
  { href: "/history", label: "Lịch sử tra cứu", icon: ClockIcon },
  { href: "/words/new", label: "Thêm từ mới", icon: PlusIcon },
  { href: "/profile", label: "Hồ sơ của tôi", icon: UserIcon },
];

// nhóm liên kết chỉ quản trị viên thấy
const adminLinks: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: ChartBarIcon },
  { href: "/admin/users", label: "Người dùng", icon: UsersIcon },
  { href: "/admin/reports", label: "Báo lỗi nghĩa", icon: FlagIcon },
];

// NavLinks: menu điều hướng; trên điện thoại chỉ hiện biểu tượng theo hàng ngang như khóa học
export default function NavLinks({ isLoggedIn, isAdmin }: { isLoggedIn: boolean; isAdmin: boolean }) {
  const pathname = usePathname(); // đường dẫn đang mở, dùng để tô sáng mục hiện tại

  // các nhóm cần hiện theo vai trò
  const groups = [{ title: "Tra cứu", links: publicLinks }];
  if (isLoggedIn) groups.push({ title: "Cá nhân", links: memberLinks });
  if (isAdmin) groups.push({ title: "Quản trị", links: adminLinks });

  return (
    // hàng ngang trên điện thoại (cuộn ngang nếu quá chật), cột dọc từ màn hình vừa trở lên
    <nav aria-label="Điều hướng chính" className="flex min-w-0 flex-1 flex-row items-center gap-1 overflow-x-auto md:flex-col md:items-stretch md:gap-5 md:overflow-visible">
      {groups.map((group) => (
        <div key={group.title} className="flex shrink-0 flex-row gap-1 md:flex-col md:gap-1.5">
          {/* tiêu đề nhóm chỉ hiện từ màn hình vừa trở lên */}
          <p className="hidden px-3 text-xs text-foreground/60 md:block">{group.title}</p>
          {group.links.map((item) => {
            const Icon = item.icon; // biểu tượng của mục này
            const active = pathname === item.href; // mục này có đang mở không
            return (
              <Link
                key={item.href} // khóa riêng cho từng mục
                href={item.href} // đường dẫn tới
                aria-label={item.label} // nhãn cho trình đọc màn hình khi chữ bị ẩn
                aria-current={active ? "page" : undefined} // báo trang hiện tại
                title={item.label} // gợi ý khi rê chuột
                className={clsx(
                  "flex items-center justify-center gap-3 rounded-base border-2 p-2 text-sm font-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:justify-start md:px-3",
                  active
                    ? "border-border bg-main text-main-foreground shadow-shadow" // mục đang mở: nền cyan và bóng đổ
                    : "border-transparent hover:border-border hover:bg-cyan-soft", // mục khác: hiện viền khi rê chuột
                )}
              >
                <Icon className="size-5 shrink-0" />
                {/* chữ chỉ hiện từ màn hình vừa trở lên */}
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
