import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

// RankList: danh sách xếp hạng có thanh tỷ lệ; có href thì tên mỗi dòng là liên kết
export function RankList({
  title,
  empty,
  rows,
  href,
}: {
  title: string;
  empty: string;
  rows: { label: string; total: number }[];
  href?: (label: string) => string;
}) {
  const top = Math.max(1, ...rows.map((row) => row.total));

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4">
        <h2 className="text-xl">{title}</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-foreground/70">{empty}</p>
        ) : (
          <ol className="flex flex-col gap-3.5">
            {rows.map((row, index) => (
              <li key={row.label} className="flex items-center gap-3">
                <Badge variant={index === 0 ? "default" : "neutral"} className="shrink-0">
                  {index + 1}
                </Badge>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    {href ? (
                      <Link href={href(row.label)} className="min-w-0 truncate font-heading underline-offset-4 hover:underline">
                        {row.label}
                      </Link>
                    ) : (
                      <span className="min-w-0 truncate font-heading">{row.label}</span>
                    )}
                    <span className="shrink-0 font-heading">{formatNumber.format(row.total)}</span>
                  </div>
                  <div aria-hidden="true" className="h-3 overflow-hidden rounded-base border-2 border-border bg-secondary-background">
                    <div className="h-full border-r-2 border-border bg-main" style={{ width: `${Math.round((row.total / top) * 100)}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
