"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination";
import { generatePagination } from "@/lib/pagination";
import { cn } from "@/lib/utils";

// pageLinkClass: giao diện của một nút trang, giống PaginationLink của shadcn/ui nhưng dùng cho Link của Next (chuyển trang không tải lại)
const pageLinkClass = (isActive = false, disabled = false) =>
  cn(
    buttonVariants({ variant: "noShadow", size: "icon" }),
    "bg-background text-foreground",
    isActive && "bg-main text-main-foreground",
    disabled && "pointer-events-none opacity-50",
  );

// ListPagination: thanh chuyển trang dùng chung cho các danh sách; giữ nguyên các tham số khác trên địa chỉ (ví dụ ?query=)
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
    <Pagination aria-label="Phân trang">
      <PaginationContent className="flex-wrap justify-center gap-2">
        <PaginationItem>
          <Link href={pageUrl(page - 1)} aria-label="Trang trước" aria-disabled={page <= 1} className={pageLinkClass(false, page <= 1)}>
            <ChevronLeft />
          </Link>
        </PaginationItem>

        {generatePagination(page, totalPages).map((item, index) => (
          <PaginationItem key={`${item}-${index}`}>
            {item === "..." ? (
              <PaginationEllipsis />
            ) : (
              <Link href={pageUrl(item)} aria-current={item === page ? "page" : undefined} className={pageLinkClass(item === page)}>
                {item}
              </Link>
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <Link
            href={pageUrl(page + 1)}
            aria-label="Trang sau"
            aria-disabled={page >= totalPages}
            className={pageLinkClass(false, page >= totalPages)}
          >
            <ChevronRight />
          </Link>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
