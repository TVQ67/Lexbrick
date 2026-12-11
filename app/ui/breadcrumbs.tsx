import Link from "next/link";
import clsx from "clsx";

export default function Breadcrumbs({ breadcrumbs }: { breadcrumbs: { label: string; href: string; active?: boolean }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="flex flex-wrap text-lg sm:text-xl">
        {breadcrumbs.map((item, index) => (
          <li key={item.href} aria-current={item.active}>
            <Link href={item.href} className={clsx("font-heading", !item.active && "text-foreground/60")}>
              {item.label}
            </Link>
            {index < breadcrumbs.length - 1 && <span className="mx-3">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
