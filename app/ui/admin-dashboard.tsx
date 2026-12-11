import Link from "next/link";
import { BookmarkIcon, BookOpenIcon, MagnifyingGlassIcon, SunIcon, UsersIcon } from "@heroicons/react/24/outline";
import type { DashboardStats } from "@/app/lib/definitions";
import { Badge, Card, cn, type CardTone } from "@/components/ui/neobrutalism";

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
    <Card tone={tone} className="flex h-full flex-col justify-between gap-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-heading">{label}</p>
        <Icon className="size-6 shrink-0" aria-hidden="true" />
      </div>
      <p className="text-4xl font-heading leading-none">{number.format(value)}</p>
      <p className="text-xs font-base text-foreground/85">{note}</p>
    </Card>
  );
}

function WeekChart({ days }: { days: DashboardStats["days"] }) {
  const max = Math.max(1, ...days.map((day) => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);

  return (
    <Card className="flex h-full flex-col justify-between gap-4 p-6 xl:col-span-8">
      <div>
        <h2 className="text-xl">Lượt tra cứu 7 ngày gần nhất</h2>
        <p className="mt-1 text-sm text-foreground/70">Tổng cộng {number.format(total)} lượt (theo giờ Việt Nam).</p>
      </div>
      <div
        role="img"
        aria-label={`Biểu đồ cột: ${days.map((day) => `${day.day} có ${day.total} lượt`).join(", ")}`}
        className="flex h-52 items-end gap-2 sm:gap-3"
      >
        {days.map((day, index) => {
          const isToday = index === days.length - 1;

          return (
            <div key={day.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs font-heading">{day.total}</span>
              <div className="flex w-full flex-1 items-end">
                <div
                  className={cn(
                    "w-full rounded-t-base border-2 border-border",
                    isToday ? "bg-cyan-deep" : "bg-main",
                  )}
                  style={{ height: `${Math.round((day.total / max) * 100)}%`, minHeight: 4 }}
                />
              </div>
              <span className="text-xs font-heading text-foreground/80">{day.day}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function FoundMeter({ found, total }: { found: number; total: number }) {
  const rate = total === 0 ? 0 : Math.round((found / total) * 100);

  return (
    <Card className="flex h-full flex-col justify-between gap-4 p-6 xl:col-span-4">
      <h2 className="text-xl">Tra cứu có kết quả</h2>
      <p className="text-5xl font-heading leading-none">{rate}%</p>

      <div
        role="meter"
        aria-label="Tỷ lệ lượt tra cứu tìm thấy từ"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rate}
        className="h-6 overflow-hidden rounded-base border-2 border-border bg-secondary-background"
      >
        {rate > 0 && <div className="h-full border-r-2 border-border bg-status-ok" style={{ width: `${rate}%` }} />}
      </div>

      <p className="text-sm">
        <strong>{number.format(found)}</strong> lượt có kết quả, <strong>{number.format(total - found)}</strong> lượt không tìm thấy.
      </p>
    </Card>
  );
}

function RankList({
  title,
  empty,
  rows,
  href,
  fillTone = "main",
}: {
  title: string;
  empty: string;
  rows: { label: string; total: number }[];
  href?: (label: string) => string;
  fillTone?: "main" | "deep";
}) {
  const top = Math.max(1, ...rows.map((row) => row.total));

  return (
    <Card className="flex h-full flex-col gap-4 p-6">
      <h2 className="text-xl">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-foreground/70">{empty}</p>
      ) : (
        <ol className="flex flex-col gap-3.5">
          {rows.map((row, index) => (
            <li key={row.label} className="flex items-center gap-3">
              <Badge tone={index === 0 ? "default" : "white"} className="shrink-0">
                {index + 1}
              </Badge>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                  {href ? (
                    <Link
                      href={href(row.label)}
                      className="min-w-0 truncate font-heading underline-offset-4 hover:underline"
                    >
                      {row.label}
                    </Link>
                  ) : (
                    <span className="min-w-0 truncate font-heading">{row.label}</span>
                  )}
                  <span className="shrink-0 font-heading">{number.format(row.total)}</span>
                </div>
                <div aria-hidden="true" className="h-3 overflow-hidden rounded-base border-2 border-border bg-secondary-background">
                  <div
                    className={cn("h-full border-r-2 border-border", fillTone === "deep" ? "bg-cyan-deep" : "bg-status-ok")}
                    style={{ width: `${Math.round((row.total / top) * 100)}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

function RecentSearches({ rows }: { rows: DashboardStats["recent"] }) {
  return (
    <Card className="flex h-full flex-col gap-4 p-6">
      <h2 className="text-xl">Hoạt động gần đây</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-foreground/70">Chưa có lượt tra cứu nào.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((row, index) => (
            <li key={index} className="flex items-center justify-between gap-2 border-b-2 border-border/20 pb-2.5 last:border-b-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-heading">{row.keyword}</p>
                <p className="text-xs text-foreground/70">
                  {row.name ?? "Khách"} · {timeFormat.format(row.searched_at)}
                </p>
              </div>
              {row.found ? (
                <Badge tone="ok" className="shrink-0">
                  Có
                </Badge>
              ) : (
                <Badge tone="danger" className="shrink-0">
                  Không thấy
                </Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function AdminDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="flex flex-col gap-6">
      {stats.todayWord && (
        <div>
          <Link
            href={`/word/${encodeURIComponent(stats.todayWord)}`}
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-heading shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
          >
            <SunIcon className="size-4" aria-hidden="true" />
            Từ của ngày hôm nay: <span>{stats.todayWord}</span>
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          tone="main"
          icon={UsersIcon}
          label="Người dùng"
          value={stats.users}
          note={`+${number.format(stats.newUsers)} trong 7 ngày`}
        />
        <KpiCard
          tone="mid"
          icon={MagnifyingGlassIcon}
          label="Lượt tra hôm nay"
          value={stats.searchesToday}
          note={`Tổng cộng ${number.format(stats.searchesTotal)} lượt`}
        />
        <KpiCard
          tone="soft"
          icon={BookmarkIcon}
          label="Lượt lưu từ"
          value={stats.saved}
          note="Thành viên lưu để ôn lại"
        />
        <KpiCard
          tone="white"
          icon={BookOpenIcon}
          label="Từ của thành viên"
          value={stats.memberWords}
          note="Từ riêng, chỉ chủ tài khoản thấy"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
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
          title="Thành viên tích cực"
          empty="Chưa có thành viên nào tra cứu."
          rows={stats.topUsers.map((user) => ({ label: user.name, total: user.total }))}
          fillTone="deep"
        />
        <RecentSearches rows={stats.recent} />
      </div>
    </div>
  );
}
