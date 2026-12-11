"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BookmarkIcon, ChartBarIcon, ClockIcon, FlagIcon, HomeIcon, PlusIcon, UserIcon, UsersIcon } from "@heroicons/react/24/outline";

type NavItem = { href: string; label: string; icon: typeof HomeIcon };

const groups: { title: string | null; admin?: boolean; links: NavItem[] }[] = [
  { title: null, links: [{ href: "/", label: "Trang chủ", icon: HomeIcon }] },
  {
    title: "Của tôi",
    links: [
      { href: "/words/new", label: "Thêm từ mới", icon: PlusIcon },
      { href: "/saved", label: "Từ đã lưu", icon: BookmarkIcon },
      { href: "/history", label: "Lịch sử tra cứu", icon: ClockIcon },
      { href: "/profile", label: "Hồ sơ của tôi", icon: UserIcon },
    ],
  },
  {
    title: "Quản trị",
    admin: true,
    links: [
      { href: "/admin", label: "Dashboard", icon: ChartBarIcon },
      { href: "/admin/users", label: "Người dùng", icon: UsersIcon },
      { href: "/admin/reports", label: "Báo lỗi nghĩa", icon: FlagIcon },
    ],
  },
];

export default function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng chính" className="flex flex-col gap-5">
      {groups
        .filter((group) => !group.admin || isAdmin)
        .map((group) => (
          <div key={group.title ?? "main"} className="flex flex-col gap-1">
            {group.title && <p className="px-3 text-xs uppercase tracking-wider text-foreground/60">{group.title}</p>}
            {group.links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "flex items-center gap-3 rounded-base px-3 py-2 text-sm focus-visible:bg-cyan-deep",
                    active ? "bg-main font-heading text-main-foreground" : "hover:bg-cyan-soft",
                  )}
                >
                  <Icon className="size-5 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
    </nav>
  );
}
