"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { generatePagination } from "@/lib/utils";

export function ListPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const pageUrl = (number: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(number));
    return `${pathname}?${params.toString()}`;
  };

  return (
    <Pagination>
      <PaginationContent className="flex-wrap justify-center gap-2">
        <PaginationItem>
          <PaginationPrevious href={pageUrl(page - 1)} aria-disabled={page <= 1} />
        </PaginationItem>

        {generatePagination(page, totalPages).map((item, index) => (
          <PaginationItem key={`${item}-${index}`}>
            {item === "..." ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink href={pageUrl(item)} isActive={item === page}>
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext href={pageUrl(page + 1)} aria-disabled={page >= totalPages} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
