// "use client": ô tìm kiếm có state và sự kiện bàn phím nên chạy trên trình duyệt
"use client";

// các hook của React: useId (mã aria), useRef (nhớ từ khóa mới nhất), useState (giá trị đang gõ, danh sách gợi ý)
import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
// Link: liên kết chuyển trang; useRouter: chuyển trang bằng mã
import Link from "next/link";
import { useRouter } from "next/navigation";
// useDebouncedCallback: chỉ gọi hàm sau khi người dùng ngừng gõ một lúc (như khóa học)
import { useDebouncedCallback } from "use-debounce";
// biểu tượng kính lúp
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
// clsx: ghép tên class
import clsx from "clsx";
// cleanKeyword: làm sạch từ khóa, dùng chung với máy chủ (không còn viết trùng ở đây)
import { cleanKeyword, hasVietnamese } from "@/app/lib/utils";
// Button: nút Tra từ
import { Button } from "@/components/ui/neobrutalism";

// wordHref: địa chỉ trang từ; ?from=search để trang từ ghi lịch sử
const wordHref = (keyword: string) => `/word/${encodeURIComponent(keyword)}?from=search`;

// SearchBox: ô tìm kiếm có danh sách gợi ý khi gõ
export function SearchBox({
  size = "default", // "lg" cho ô lớn ở trang chủ
  autoFocus = false, // có tự đưa con trỏ vào ô không
  className, // class thêm
}: {
  size?: "default" | "lg";
  autoFocus?: boolean;
  className?: string;
}) {
  const router = useRouter(); // dùng để chuyển trang khi bấm Tra từ
  const listId = useId(); // mã của danh sách gợi ý, dùng cho aria-controls
  const [value, setValue] = useState(""); // chữ người dùng đang gõ
  const [items, setItems] = useState<string[]>([]); // danh sách từ gợi ý
  const [open, setOpen] = useState(false); // danh sách gợi ý đang mở hay đóng
  const [active, setActive] = useState(-1); // gợi ý đang được chọn bằng phím mũi tên (-1 là chưa chọn)
  const latest = useRef(""); // từ khóa mới nhất, để bỏ kết quả của lần gõ cũ trả về muộn

  // fetchSuggestions: hỏi /api/suggest sau khi ngừng gõ 300 mili giây
  const fetchSuggestions = useDebouncedCallback(async (keyword: string) => {
    // gõ chưa đủ 2 ký tự thì không gợi ý
    if (keyword.length < 2) {
      setItems([]);
      return;
    }
    try {
      const res = await fetch(`/api/suggest?q=${encodeURIComponent(keyword)}`); // gọi API gợi ý
      if (!res.ok || keyword !== latest.current) return; // lỗi hoặc đã gõ tiếp thì bỏ kết quả này
      setItems((await res.json()) as string[]); // lưu danh sách gợi ý
      setActive(-1); // bỏ chọn
    } catch {
      // lỗi mạng: giữ nguyên danh sách cũ
    }
  }, 300);

  // onChange: chạy mỗi khi người dùng gõ
  function onChange(text: string) {
    setValue(text); // lưu chữ đang gõ
    setOpen(true); // mở danh sách gợi ý
    if (hasVietnamese(text)) {
      // chữ tiếng Việt thì tìm theo nghĩa, không có gợi ý khi gõ
      latest.current = "";
      setItems([]);
      return;
    }
    latest.current = cleanKeyword(text); // nhớ từ khóa đã làm sạch
    fetchSuggestions(latest.current); // hỏi gợi ý (đã debounce)
  }

  // go: chuyển tới trang của từ khóa
  function go(keyword: string) {
    if (hasVietnamese(keyword)) {
      setOpen(false);
      router.push(`/search?q=${encodeURIComponent(keyword.trim())}`);
      return;
    }
    const cleaned = cleanKeyword(keyword); // làm sạch
    if (!cleaned) return; // rỗng thì thôi
    setOpen(false); // đóng danh sách
    router.push(wordHref(cleaned)); // chuyển trang
  }

  // onSubmit: bấm Enter hoặc nút Tra từ
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // không để form tải lại trang
    go(active >= 0 && items[active] ? items[active] : value); // có chọn gợi ý thì dùng gợi ý, không thì dùng chữ đã gõ
  }

  // onKeyDown: xử lý phím Esc và hai phím mũi tên
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false); // Esc đóng danh sách
    } else if (event.key === "ArrowDown" && items.length > 0) {
      event.preventDefault(); // không để con trỏ nhảy trong ô
      setOpen(true);
      setActive((index) => (index + 1) % items.length); // xuống một dòng, hết thì quay về đầu
    } else if (event.key === "ArrowUp" && items.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index <= 0 ? items.length - 1 : index - 1)); // lên một dòng, ở đầu thì xuống cuối
    }
  }

  const showList = open && items.length > 0; // chỉ hiện danh sách khi đang mở và có gợi ý

  return (
    <div
      className={clsx("relative", className)}
      onBlur={(event) => {
        // khi tiêu điểm rời khỏi cả ô tìm kiếm thì đóng danh sách
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <form role="search" onSubmit={onSubmit} className="relative">
        {/* kính lúp nằm bên trái ô nhập */}
        <MagnifyingGlassIcon
          aria-hidden="true"
          className={clsx(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-foreground/60",
            size === "lg" ? "left-4 size-5" : "left-3 size-4",
          )}
        />
        <input
          type="text"
          value={value}
          autoFocus={autoFocus}
          autoComplete="off" // tắt gợi ý có sẵn của trình duyệt
          spellCheck={false} // tắt gạch chân chính tả
          placeholder="Nhập từ tiếng Anh hoặc nghĩa tiếng Việt..."
          aria-label="Tra từ tiếng Anh"
          role="combobox" // ô nhập kèm danh sách gợi ý
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={clsx(
            "w-full rounded-base border-2 border-border bg-secondary-background font-base text-foreground shadow-shadow placeholder:text-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            size === "lg" ? "h-14 pl-12 pr-32 text-lg" : "h-11 pl-10 pr-24 text-sm",
          )}
        />
        {/* nút Tra từ nằm bên phải ô nhập */}
        <div className="absolute inset-y-0 right-2 flex items-center">
          <Button type="submit" size="sm">
            Tra từ
          </Button>
        </div>
      </form>

      {/* danh sách gợi ý */}
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-40 mt-2 max-h-80 w-full overflow-y-auto rounded-base border-2 border-border bg-secondary-background py-1 shadow-shadow"
        >
          {items.map((item, index) => (
            <li key={item} role="option" aria-selected={index === active}>
              {/* prefetch tắt vì liên kết có ?from=search sẽ ghi lịch sử nếu tải trước */}
              <Link
                href={wordHref(item)}
                prefetch={false}
                onClick={() => setOpen(false)}
                className={clsx(
                  "block px-4 py-2 text-sm hover:bg-cyan-soft focus-visible:bg-cyan-soft focus-visible:outline-none",
                  index === active && "bg-cyan-soft",
                )}
              >
                {item}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
