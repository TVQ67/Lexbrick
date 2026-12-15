/**
 * @summary Component ô tìm kiếm từ vựng thông minh có gợi ý tự động (autocomplete) và điều hướng bàn phím.
 * @purpose Hỗ trợ người dùng tra từ tiếng Anh (kèm danh sách gợi ý từ `/api/suggest`) hoặc tìm ngược theo nghĩa tiếng Việt (`/search`).
 * @role Client Component (sử dụng `"use client"`, `useRouter`, `useDebouncedCallback`, `fetch`, `useRef`, `useState`)
 * @usedIn app/page.tsx (biến thể `hero`), thanh điều hướng/sidebar (biến thể `sidebar`)
 * @flow Người dùng gõ chữ -> nếu có dấu tiếng Việt thì không gọi gợi ý, khi submit sẽ chuyển sang `/search?q=...` -> nếu là tiếng Anh thì debounce 300ms rồi gọi `fetch('/api/suggest')` lấy danh sách gợi ý -> hỗ trợ phím mũi tên lên/xuống/Escape/Enter để chọn và chuyển tới `/word/[keyword]?from=search`.
 */
"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// Tiện ích dùng chung (lib/utils.ts): cn, cleanKeyword, hasVietnamese
import { cn, cleanKeyword, hasVietnamese } from "@/lib/utils";

// Tạo đường dẫn tra từ kèm `?from=search` để trang đích biết cần ghi nhận vào lịch sử tìm kiếm
const wordHref = (keyword: string) => `/word/${encodeURIComponent(keyword)}?from=search`;

// `variant`: "sidebar" (gọn) hoặc "hero" (ô tìm kiếm lớn ở trang chủ)
export function SearchBox({ variant = "sidebar", className }: { variant?: "sidebar" | "hero"; className?: string }) {
  // useRouter dùng để điều hướng trang bằng code (programmatic navigation) khi người dùng nhấn Enter hoặc nút Tra từ
  const router = useRouter();
  // useId tạo ID duy nhất để liên kết thuộc tính `aria-controls` của input với `id` của danh sách gợi ý
  const listId = useId();
  const [value, setValue] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  // Vị trí mục gợi ý đang được chọn bằng phím mũi tên (-1 nghĩa là chưa chọn mục nào)
  const [active, setActive] = useState(-1);
  // useRef lưu từ khóa mới nhất đang gõ, giúp tránh lỗi race condition (kết quả API cũ trả về đè lên từ khóa mới)
  const latest = useRef("");
  const hero = variant === "hero";

  // useDebouncedCallback trì hoãn gọi API 300ms sau khi người dùng ngừng gõ để giảm tải cho server
  const fetchSuggestions = useDebouncedCallback(async (keyword: string) => {
    // Chỉ gợi ý khi từ khóa có ít nhất 2 ký tự
    if (keyword.length < 2) {
      setItems([]);
      return;
    }
    try {
      const res = await fetch(`/api/suggest?q=${encodeURIComponent(keyword)}`);
      // Bỏ qua nếu response lỗi hoặc người dùng đã gõ sang từ khóa khác (`keyword !== latest.current`)
      if (!res.ok || keyword !== latest.current) return;
      setItems((await res.json()) as string[]);
      setActive(-1);
    } catch {}
  }, 300);

  // Xử lý mỗi khi nội dung ô nhập thay đổi
  function onChange(text: string) {
    setValue(text);
    setOpen(true);
    // Nếu người dùng gõ tiếng Việt có dấu (tra Việt -> Anh), xóa danh sách gợi ý tiếng Anh và không gọi API
    if (hasVietnamese(text)) {
      latest.current = "";
      setItems([]);
      return;
    }
    // Chuẩn hóa từ khóa tiếng Anh rồi gọi hàm gợi ý đã debounce
    latest.current = cleanKeyword(text);
    fetchSuggestions(latest.current);
  }

  // Điều hướng tới trang kết quả phù hợp với ngôn ngữ của từ khóa
  function go(keyword: string) {
    // Nếu có tiếng Việt -> chuyển sang trang tìm kiếm nghĩa tiếng Việt `/search`
    if (hasVietnamese(keyword)) {
      setOpen(false);
      router.push(`/search?q=${encodeURIComponent(keyword.trim())}`);
      return;
    }
    const cleaned = cleanKeyword(keyword);
    if (!cleaned) return;
    setOpen(false);
    router.push(wordHref(cleaned));
  }

  // Khi người dùng nhấn Enter hoặc bấm nút "Tra từ"
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Nếu đang chọn một dòng gợi ý bằng bàn phím (`active >= 0`) thì tra dòng đó, ngược lại tra nội dung đang gõ
    go(active >= 0 && items[active] ? items[active] : value);
  }

  // Hỗ trợ điều hướng danh sách gợi ý bằng phím Escape, Mũi tên xuống, Mũi tên lên
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "ArrowDown" && items.length > 0) {
      event.preventDefault();
      setOpen(true);
      // Di chuyển xuống dòng tiếp theo, đến cuối thì quay lại đầu (modulo `% items.length`)
      setActive((index) => (index + 1) % items.length);
    } else if (event.key === "ArrowUp" && items.length > 0) {
      event.preventDefault();
      setOpen(true);
      // Di chuyển lên dòng trên, đang ở đầu thì vòng xuống cuối danh sách
      setActive((index) => (index <= 0 ? items.length - 1 : index - 1));
    }
  }

  // Chỉ hiện hộp gợi ý khi trạng thái đang mở và có ít nhất 1 kết quả
  const showList = open && items.length > 0;

  return (
    // onBlur trên container: chỉ đóng danh sách gợi ý khi focus thực sự rời ra ngoài toàn bộ SearchBox (không đóng khi bấm vào Link gợi ý bên trong)
    <div
      className={className}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <form role="search" onSubmit={onSubmit} className="flex items-stretch gap-2">
        <div className="relative min-w-0 flex-1">
          <Input
            type="text"
            value={value}
            autoComplete="off"
            spellCheck={false}
            placeholder={hero ? "Nhập từ hoặc nghĩa tiếng Việt, ví dụ: hello" : "Nhập từ, ví dụ: hello"}
            aria-label="Tra từ tiếng Anh hoặc nghĩa tiếng Việt"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className={cn(hero && "h-14 px-4 text-lg")}
          />
          {/* Danh sách gợi ý xổ xuống phía dưới ô input */}
          {showList && (
            <ul
              id={listId}
              role="listbox"
              className="absolute z-40 mt-2 max-h-80 w-full overflow-y-auto rounded-base border-2 border-border bg-secondary-background py-1 shadow-shadow"
            >
              {items.map((item, index) => (
                <li key={item} role="option" aria-selected={index === active}>
                  {/* Bắt buộc `prefetch={false}` vì URL có `?from=search` để tránh ghi nhầm lịch sử tra cứu */}
                  <Link
                    href={wordHref(item)}
                    prefetch={false}
                    onClick={() => setOpen(false)}
                    className={cn("block px-4 py-2 text-sm hover:bg-background focus-visible:bg-main", index === active && "bg-main")}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* Ở chế độ hero nút có chữ "Tra từ", ở sidebar chỉ hiện icon kính lúp */}
        <Button type="submit" size={hero ? "default" : "icon"} aria-label="Tra từ" className={hero ? "h-14 px-6 text-base" : undefined}>
          <Search />
          {hero && "Tra từ"}
        </Button>
      </form>
    </div>
  );
}
