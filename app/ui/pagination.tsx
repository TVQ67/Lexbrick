"use client";

import Link from "next/link";
import clsx from "clsx";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { generatePagination } from "@/app/lib/utils";
import { buttonClass } from "@/components/ui/neobrutalism";

export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const pageUrl = (number: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(number));
    return `${pathname}?${params.toString()}`;
  };

  const arrow = (disabled: boolean, target: number, label: string, icon: React.ReactNode) =>
    disabled ? (
      <span aria-label={label} className={clsx(buttonClass({ variant: "neutral", size: "icon" }), "pointer-events-none opacity-50")}>
        {icon}
      </span>
    ) : (
      <Link href={pageUrl(target)} aria-label={label} className={buttonClass({ variant: "neutral", size: "icon" })}>
        {icon}
      </Link>
    );

  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-center gap-2">
      {arrow(page <= 1, page - 1, "Trang trước", <ChevronLeftIcon />)}

      {generatePagination(page, totalPages).map((item, index) =>
        item === "..." ? (
          <span key={`dots-${index}`} className="px-1">...</span>
        ) : (
          <Link
            key={item}
            href={pageUrl(item)}
            aria-current={item === page ? "page" : undefined}
            className={buttonClass({ variant: item === page ? "default" : "neutral", size: "icon" })}
          >
            {item}
          </Link>
        ),
      )}

      {arrow(page >= totalPages, page + 1, "Trang sau", <ChevronRightIcon />)}
    </nav>
  );
}
