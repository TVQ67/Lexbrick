"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { BrandLogo } from "@/app/ui/brand-logo";
import { Button } from "@/components/ui/neobrutalism";

export default function MobileNav({ children }: { children: ReactNode }) {
  const here = `${usePathname()}?${useSearchParams().toString()}`;
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === here;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenAt(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <div className="sticky top-0 z-40 flex h-[3.75rem] items-center gap-3 border-b-2 border-border bg-secondary-background px-4">
        <Button type="button" variant="default" size="icon" aria-label="Mở menu" aria-expanded={open} onClick={() => setOpenAt(here)}>
          <Bars3Icon />
        </Button>
        <Link href="/" aria-label="Lexbrick - Trang chủ">
          <BrandLogo />
        </Link>
      </div>

      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-foreground/60" onClick={() => setOpenAt(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-[290px] max-w-[85%] flex-col border-r-2 border-border bg-secondary-background"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpenAt(null);
            }}
          >
            <div className="flex items-center justify-between border-b-2 border-border px-4 py-3">
              <Link href="/" aria-label="Lexbrick - Trang chủ">
                <BrandLogo />
              </Link>
              <Button type="button" variant="default" size="icon" aria-label="Đóng menu" onClick={() => setOpenAt(null)}>
                <XMarkIcon />
              </Button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}
