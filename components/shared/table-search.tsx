/**
 * @summary Ô tìm kiếm/lọc dữ liệu dùng chung cho các trang danh sách và bảng quản trị.
 * @purpose Cập nhật tham số ?query= trên URL khi người dùng gõ từ khóa, sử dụng kỹ thuật debounce để tránh gọi lại server liên tục theo từng phím bấm.
 * @role Client Component (dùng hook useSearchParams, usePathname, useRouter và useDebouncedCallback)
 * @usedIn app/saved/page.tsx, app/history/page.tsx, app/admin/users/page.tsx, app/admin/reports/page.tsx
 * @flow Người dùng gõ vào ô Input -> Chờ 300ms ngừng gõ (debounce) -> Đặt lại page=1, cập nhật hoặc xóa query trong URL -> Gọi replace() để Server Component tải lại dữ liệu mới.
 */

// "use client": cần thiết để dùng các hook điều hướng của Next.js và xử lý sự kiện onChange trên trình duyệt
"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
// useDebouncedCallback: trì hoãn việc thực thi hàm cho đến khi người dùng ngừng gõ một khoảng thời gian (300ms)
import { useDebouncedCallback } from "use-debounce";
import { Input } from "@/components/ui/input";

export function TableSearch({ placeholder }: { placeholder: string }) {
  // Đọc query string hiện tại từ URL
  const searchParams = useSearchParams();
  // Lấy đường dẫn hiện tại (ví dụ "/saved")
  const pathname = usePathname();
  // Lấy hàm replace để thay đổi URL mà không tạo thêm lịch sử nút Back của trình duyệt
  const { replace } = useRouter();

  // Hàm xử lý tìm kiếm, chỉ chạy sau khi người dùng ngừng gõ 300 mili-giây
  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    // Luôn đưa về trang 1 khi thay đổi từ khóa tìm kiếm để tránh bị kẹt ở trang không có dữ liệu
    params.set("page", "1");
    if (term) params.set("query", term);
    else params.delete("query");
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    /* relative max-w-md: làm khung tham chiếu để đặt icon kính lúp (absolute) vào bên trong ô nhập */
    <div className="relative max-w-md">
      {/* sr-only: ẩn nhãn trên màn hình nhưng vẫn giữ cho trình đọc màn hình đọc được */}
      <label htmlFor="query" className="sr-only">
        Tìm kiếm
      </label>
      <Input
        id="query"
        placeholder={placeholder}
        // Đồng bộ giá trị ban đầu của ô nhập với tham số ?query= trên URL (nếu người dùng tải lại trang)
        defaultValue={searchParams.get("query") ?? ""}
        onChange={(event) => handleSearch(event.target.value)}
        // pl-10: chừa khoảng trống bên trái để chữ không đè lên icon kính lúp
        className="pl-10"
      />
      {/* pointer-events-none: để người dùng bấm vào icon vẫn focus được vào ô Input phía dưới */}
      <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-foreground/60" />
    </div>
  );
}
