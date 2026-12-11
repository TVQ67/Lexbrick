// "use client": cần usePathname để ẩn ô tìm kiếm ở trang chủ
"use client";

// usePathname: đường dẫn hiện tại
import { usePathname } from "next/navigation";
// SearchBox: ô tìm kiếm có gợi ý
import { SearchBox } from "@/app/ui/search";

// TopBar: thanh phía trên nội dung, chứa ô tìm kiếm; ẩn ở trang chủ vì trang chủ đã có ô tìm kiếm lớn
export default function TopBar() {
  const pathname = usePathname(); // đường dẫn đang mở
  if (pathname === "/") return null; // trang chủ thì không vẽ gì

  return (
    // chỉ dính ở đầu trang khi cuộn từ màn hình vừa trở lên; trên điện thoại thanh bên đã dính ở đầu nên thanh này cuộn theo trang
    <header className="z-30 border-b-2 border-border bg-background px-4 py-3 sm:px-6 md:sticky md:top-0">
      <SearchBox className="w-full max-w-xl" />
    </header>
  );
}
