import Link from "next/link";
import { BookmarkIcon, BookOpenIcon, MagnifyingGlassIcon, UsersIcon } from "@heroicons/react/24/outline"; // Heroicons thay cho lucide-react
import type { DashboardStats } from "@/app/lib/definitions"; // kiểu DashboardStats chuyển sang definitions.ts
import { Badge, Card, CardContent, CardHeader, CardTitle, cn, type CardTone } from "@/components/ui/neobrutalism";

const timeFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

const number = new Intl.NumberFormat("vi-VN");

function KpiCard({
  tone,
  icon: Icon,
  label,
  value,
  note,
}: {
  tone: CardTone;
  icon: typeof UsersIcon;
  label: string;
  value: number;
  note: string;
}) {
  return (
    <Card tone={tone} className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-heading">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-base border-2 border-border bg-secondary-background">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="text-4xl font-heading">{number.format(value)}</p>
      <p className="text-xs">{note}</p>
    </Card>
  );
}

function WeekChart({ days }: { days: DashboardStats["days"] }) {
  const max = Math.max(1, ...days.map((day) => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Lượt tra cứu 7 ngày gần nhất</CardTitle>
        <p className="text-sm text-foreground/70">Tổng cộng {number.format(total)} lượt (theo giờ Việt Nam).</p>
      </CardHeader>
      <CardContent>
        <div
          role="img"
          aria-label={`Biểu đồ cột: ${days.map((day) => `${day.day} có ${day.total} lượt`).join(", ")}`}
          className="flex items-end gap-2 sm:gap-4"
        >
          {days.map((day, index) => {
            const isToday = index === days.length - 1;

            return (
              <div key={day.day} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="h-5 text-xs font-heading">{day.total}</span>
                <div className="flex h-40 w-full items-end">
                  <div
                    className={cn(
                      "w-full rounded-t-base border-2 border-border",
                      isToday ? "bg-cyan-deep" : "bg-main",
                    )}
                    style={{ height: `${(day.total / max) * 100}%`, minHeight: 4 }}
                  />
                </div>
                <span className="h-5 text-xs text-foreground/70">{day.day}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function FoundMeter({ found, total }: { found: number; total: number }) {
  const rate = total === 0 ? 0 : Math.round((found / total) * 100);

  return (
    <Card tone="soft">
      <CardHeader>
        <CardTitle>Tỷ lệ tìm thấy từ</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-5xl font-heading">{rate}%</p>

        <div
          role="meter"
          aria-label="Tỷ lệ lượt tra cứu tìm thấy từ"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rate}
          className="h-6 overflow-hidden rounded-base border-2 border-border bg-secondary-background"
        >
          <div className="h-full bg-status-ok" style={{ width: `${rate}%` }} />
        </div>

        <dl className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between gap-3">
            <dt>Tìm thấy</dt>
            <dd className="font-heading">{number.format(found)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Không tìm thấy</dt>
            <dd className="font-heading">{number.format(total - found)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function RankList({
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
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-foreground/70">{empty}</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {rows.map((row, index) => (
              <li key={row.label} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-base border-2 border-border bg-cyan-soft text-xs font-heading">
                  {index + 1}
                </span>
                {href ? (
                  <Link
                    href={href(row.label)}
                    className="min-w-0 flex-1 truncate font-heading underline-offset-4 hover:underline"
                  >
                    {row.label}
                  </Link>
                ) : (
                  <span className="min-w-0 flex-1 truncate font-heading">{row.label}</span>
                )}
                <Badge tone="soft">{number.format(row.total)} lượt</Badge>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

function RecentSearches({ rows }: { rows: DashboardStats["recent"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tra cứu gần đây</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-foreground/70">Chưa có lượt tra cứu nào.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rows.map((row, index) => (
              <li key={index} className="flex flex-col gap-1 border-b-2 border-border pb-3 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-heading">{row.keyword}</span>
                  {row.found ? <Badge tone="ok">Tìm thấy</Badge> : <Badge tone="danger">Không thấy</Badge>}
                </div>
                <p className="text-xs text-foreground/70">
                  {row.name ?? "Khách"} · {timeFormat.format(row.searched_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          tone="soft"
          icon={UsersIcon}
          label="Người dùng"
          value={stats.users}
          note={`${number.format(stats.newUsers)} tài khoản mới trong 7 ngày`}
        />
        <KpiCard
          tone="mid"
          icon={MagnifyingGlassIcon}
          label="Tra cứu hôm nay"
          value={stats.searchesToday}
          note={`${number.format(stats.searchesTotal)} lượt từ trước đến nay`}
        />
        <KpiCard
          tone="main"
          icon={BookmarkIcon}
          label="Lượt lưu từ"
          value={stats.saved}
          note="Tổng số từ được thành viên lưu"
        />
        <KpiCard
          tone="soft"
          icon={BookOpenIcon}
          label="Từ của thành viên"
          value={stats.memberWords}
          note={stats.todayWord ? `Từ của ngày: ${stats.todayWord}` : "Chưa có từ của ngày"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <WeekChart days={stats.days} />
        <FoundMeter found={stats.searchesFound} total={stats.searchesTotal} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RankList
          title="Từ được tra nhiều nhất"
          empty="Chưa có dữ liệu."
          rows={stats.topWords.map((word) => ({ label: word.headword, total: word.total }))}
          href={(label) => `/word/${encodeURIComponent(label)}`}
        />
        <RankList
          title="Người dùng tích cực"
          empty="Chưa có dữ liệu."
          rows={stats.topUsers.map((user) => ({ label: user.name, total: user.total }))}
        />
        <RecentSearches rows={stats.recent} />
      </div>
    </div>
  );
}
