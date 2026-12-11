"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BookmarkIcon, ChartBarIcon, ClockIcon, FlagIcon, HomeIcon, PlusIcon, UserIcon, UsersIcon } from "@heroicons/react/24/outline";

type NavItem = { href: string; label: string; icon: typeof HomeIcon; exact?: boolean };

const groups: { title: string | null; admin?: boolean; links: NavItem[] }[] = [
  { title: null, links: [{ href: "/", label: "Trang chủ", icon: HomeIcon, exact: true }] },
  {
    title: "Của tôi",
    links: [
      { href: "/words/new", label: "Thêm từ mới", icon: PlusIcon, exact: true },
      { href: "/saved", label: "Từ đã lưu", icon: BookmarkIcon },
      { href: "/history", label: "Lịch sử tra cứu", icon: ClockIcon },
      { href: "/profile", label: "Hồ sơ của tôi", icon: UserIcon },
    ],
  },
  {
    title: "Quản trị",
    admin: true,
    links: [
      { href: "/admin", label: "Dashboard", icon: ChartBarIcon, exact: true },
      { href: "/admin/users", label: "Người dùng", icon: UsersIcon },
      { href: "/admin/reports", label: "Báo lỗi nghĩa", icon: FlagIcon },
    ],
  },
];

export default function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng chính" className="flex flex-col gap-4">
      {groups
        .filter((group) => !group.admin || isAdmin)
        .map((group) => (
          <div key={group.title ?? "main"} className="flex flex-col gap-1">
            {group.title && <p className="mb-0.5 px-1 text-xs font-heading uppercase tracking-wider text-foreground/70">{group.title}</p>}
            {group.links.map((item) => {
              const Icon = item.icon;
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-base border-2 px-3 py-2 text-sm font-heading focus-visible:bg-cyan-deep",
                    active
                      ? "border-border bg-main text-main-foreground shadow-shadow"
                      : "border-transparent text-foreground hover:border-border hover:bg-background",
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
