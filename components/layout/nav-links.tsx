/**
 * @summary Danh sách các đường dẫn điều hướng chính trong thanh bên, tự động tô sáng trang đang xem và ẩn/hiện mục Quản trị theo quyền.
 * @purpose Giúp người dùng di chuyển giữa các khu vực (Trang chủ, Từ đã lưu, Lịch sử, Hồ sơ, Admin) và tự đóng menu trên điện thoại sau khi bấm.
 * @role Client Component (cần hook usePathname để biết URL hiện tại và useSidebar để đóng menu mobile)
 * @usedIn AppSidebar (components/layout/app-sidebar.tsx)
 * @flow Nhận prop isAdmin -> Lọc nhóm menu phù hợp -> So sánh pathname với từng link để gắn trạng thái active -> Bấm link sẽ chuyển trang và gọi setOpenMobile(false).
 */

"use client";

import Link from "next/link";
// usePathname: hook của Next.js trả về đường dẫn URL hiện tại (ví dụ: "/saved", "/admin/users")
import { usePathname } from "next/navigation";
import { Bookmark, ChartColumn, Clock, Flag, House, Plus, User, Users, type LucideIcon } from "lucide-react";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

// Kiểu dữ liệu cho một mục menu: exact=true nghĩa là phải khớp chính xác đường dẫn mới tính là đang active
type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

// Cấu hình các nhóm menu: nhóm chung, nhóm "Của tôi", và nhóm "Quản trị" (chỉ dành cho admin)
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

// NavLinks nhận prop isAdmin từ Server Component AppSidebar truyền xuống
export function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  // setOpenMobile: đóng thanh bên trên điện thoại sau khi bấm một liên kết
  const { setOpenMobile } = useSidebar();

  return (
    <nav aria-label="Điều hướng chính">
      {groups
        // Lọc bỏ nhóm quản trị nếu người dùng hiện tại không phải admin
        .filter((group) => !group.admin || isAdmin)
        .map((group) => (
          <SidebarGroup key={group.title ?? "main"}>
            {/* Chỉ hiển thị tiêu đề nhóm nếu group.title khác null */}
            {group.title && <SidebarGroupLabel>{group.title}</SidebarGroupLabel>}
            <SidebarMenu>
              {group.links.map((item) => {
                // Kiểm tra xem mục này có đang là trang hiện tại không:
                // - Nếu exact=true (như "/" hay "/admin") thì phải khớp hoàn toàn
                // - Ngược lại chỉ cần URL bắt đầu bằng item.href (ví dụ "/admin/users/123" vẫn active mục "/admin/users")
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    {/* render prop dùng để bọc nút menu thành thẻ Link của Next.js giúp chuyển trang mượt không tải lại */}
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
