"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ChartColumn, Clock, Flag, House, Plus, User, Users, type LucideIcon } from "lucide-react";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const groups: { title: string | null; admin?: boolean; links: NavItem[] }[] = [
  { title: null, links: [{ href: "/", label: "Trang chủ", icon: House, exact: true }] },
  {
    title: "Của tôi",
    links: [
      { href: "/words/new", label: "Thêm từ mới", icon: Plus, exact: true },
      { href: "/saved", label: "Từ đã lưu", icon: Bookmark },
      { href: "/history", label: "Lịch sử tra cứu", icon: Clock },
      { href: "/profile", label: "Hồ sơ của tôi", icon: User },
    ],
  },
  {
    title: "Quản trị",
    admin: true,
    links: [
      { href: "/admin", label: "Dashboard", icon: ChartColumn, exact: true },
      { href: "/admin/users", label: "Người dùng", icon: Users },
      { href: "/admin/reports", label: "Báo lỗi nghĩa", icon: Flag },
    ],
  },
];

export function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  // setOpenMobile: đóng thanh bên trên điện thoại sau khi bấm một liên kết
  const { setOpenMobile } = useSidebar();

  return (
    <nav aria-label="Điều hướng chính">
      {groups
        .filter((group) => !group.admin || isAdmin)
        .map((group) => (
          <SidebarGroup key={group.title ?? "main"}>
            {group.title && <SidebarGroupLabel>{group.title}</SidebarGroupLabel>}
            <SidebarMenu>
              {group.links.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      render={<Link href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpenMobile(false)} />}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
    </nav>
  );
}
