import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-[3.75rem] items-center gap-3 border-b-2 border-border bg-secondary-background px-4 md:hidden">
      <SidebarTrigger className="size-10" />
      <Link href="/" aria-label="Lexbrick - Trang chủ">
        <BrandLogo />
      </Link>
    </header>
  );
}
