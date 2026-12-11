"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { cleanKeyword, hasVietnamese } from "@/app/lib/utils";
import { Button } from "@/components/ui/neobrutalism";

const wordHref = (keyword: string) => `/word/${encodeURIComponent(keyword)}?from=search`;

export function SearchBox({ variant = "sidebar", className }: { variant?: "sidebar" | "hero"; className?: string }) {
  const router = useRouter();
  const listId = useId();
  const [value, setValue] = useState("");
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
    setValue(text);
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
          <input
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
            className={clsx(
              "w-full rounded-base border-2 border-border bg-secondary-background font-base text-foreground shadow-shadow placeholder:text-foreground/50 focus-visible:bg-cyan-soft focus-visible:outline-none",
              hero ? "h-14 px-4 text-lg" : "h-10 px-3 text-sm",
            )}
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
                    onClick={() => setOpen(false)}
                    className={clsx("block px-4 py-2 text-sm hover:bg-cyan-soft focus-visible:bg-main", index === active && "bg-main")}
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button type="submit" size={hero ? "default" : "icon"} aria-label="Tra từ" className={hero ? "h-14 px-6 text-base" : undefined}>
          <MagnifyingGlassIcon />
          {hero && "Tra từ"}
        </Button>
      </form>
    </div>
  );
}
