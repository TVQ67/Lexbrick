"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { cn, cleanKeyword, hasVietnamese } from "@/lib/utils";

const wordHref = (keyword: string) => `/word/${encodeURIComponent(keyword)}?from=search`;

function wordFromPath(pathname: string) {
  const match = pathname.match(/^\/word\/([^/]+)$/);
  if (!match) return "";

  try {
    return cleanKeyword(decodeURIComponent(match[1]));
  } catch {
    return cleanKeyword(match[1]);
  }
}

export function SearchBox({ variant = "sidebar", className }: { variant?: "sidebar" | "hero"; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  const listId = useId();
  const [searchState, setSearchState] = useState(() => ({ pathname, value: wordFromPath(pathname) }));
  if (searchState.pathname !== pathname) {
    setSearchState({ pathname, value: wordFromPath(pathname) });
  }
  const value = searchState.value;
  const [items, setItems] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  const [active, setActive] = useState(-1);

  const latest = useRef("");
  const hero = variant === "hero";

  const fetchSuggestions = useDebouncedCallback(async (keyword: string) => {
    if (keyword.length < 2) {
      setItems([]);
      return;
    }
    try {
      const res = await fetch(`/api/suggest?q=${encodeURIComponent(keyword)}`);

      if (!res.ok || keyword !== latest.current) return;
      setItems((await res.json()) as string[]);
      setActive(-1);
    } catch {}
  }, 300);

  function onChange(text: string) {
    setSearchState({ pathname, value: text });
    setOpen(true);

    if (hasVietnamese(text)) {
      latest.current = "";
      setItems([]);
      return;
    }

    latest.current = cleanKeyword(text);
    fetchSuggestions(latest.current);
  }

  function go(keyword: string) {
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

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    go(active >= 0 && items[active] ? items[active] : value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "ArrowDown" && items.length > 0) {
      event.preventDefault();
      setOpen(true);

      setActive((index) => (index + 1) % items.length);
    } else if (event.key === "ArrowUp" && items.length > 0) {
      event.preventDefault();
      setOpen(true);

      setActive((index) => (index <= 0 ? items.length - 1 : index - 1));
    }
  }

  const showList = open && items.length > 0;

  return (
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

          {showList && (
            <ul
              id={listId}
              role="listbox"
              className="absolute z-40 mt-2 max-h-80 w-full overflow-y-auto rounded-base border-2 border-border bg-secondary-background py-1 shadow-shadow"
            >
              {items.map((item, index) => (
                <li key={item} role="option" aria-selected={index === active}>
                  <Link
                    href={wordHref(item)}
                    prefetch={false}
                    onClick={() => {
                      setSearchState({ pathname, value: item });
                      setOpen(false);
                    }}
                    className={cn("block px-4 py-2 text-sm hover:bg-background focus-visible:bg-main", index === active && "bg-main")}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Button type="submit" size={hero ? "default" : "icon"} aria-label="Tra từ" className={hero ? "h-14 px-6 text-base" : undefined}>
          <Search />
          {hero && "Tra từ"}
        </Button>
      </form>
    </div>
  );
}
