"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useDebouncedCallback } from "use-debounce";
import { Input } from "@/components/ui/input";

export function TableSearch({ placeholder }: { placeholder: string }) {
  const searchParams = useSearchParams();

  const pathname = usePathname();

  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);

    params.set("page", "1");
    if (term) params.set("query", term);
    else params.delete("query");
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    <div className="relative w-full max-w-md">
      <label htmlFor="query" className="sr-only">
        Tìm kiếm
      </label>
      <Input
        id="query"
        placeholder={placeholder}

        defaultValue={searchParams.get("query") ?? ""}
        onChange={(event) => handleSearch(event.target.value)}

        className="pl-10"
      />

      <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-foreground/60" />
    </div>
  );
}
