import Link from "next/link";
import { Bookmark, BookOpen, Search, Sun, Users } from "lucide-react";
import { FoundMeter } from "@/components/admin/found-meter";
import { KpiCard } from "@/components/admin/kpi-card";
import { RankList } from "@/components/admin/rank-list";
import { RecentSearches } from "@/components/admin/recent-searches";
import { WeekChart } from "@/components/admin/week-chart";
import type { DashboardStats } from "@/lib/definitions";

import { formatNumber } from "@/lib/utils";

export function AdminDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="flex flex-col gap-6">
      {stats.todayWord && (
        <div>
          <Link
            href={`/word/${encodeURIComponent(stats.todayWord)}`}
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-heading shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
          >
            <Sun className="size-4" aria-hidden="true" />
            Từ của ngày hôm nay: <span>{stats.todayWord}</span>
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Users} label="Người dùng" value={stats.users} note={`+${formatNumber.format(stats.newUsers)} trong 7 ngày`} />
        <KpiCard
          icon={Search}
          label="Lượt tra hôm nay"
          value={stats.searchesToday}
          note={`Tổng cộng ${formatNumber.format(stats.searchesTotal)} lượt`}
        />
        <KpiCard icon={Bookmark} label="Lượt lưu từ" value={stats.saved} note="Thành viên lưu để ôn lại" />
        <KpiCard icon={BookOpen} label="Từ của thành viên" value={stats.memberWords} note="Từ riêng, chỉ chủ tài khoản thấy" />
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
        />
        <RecentSearches rows={stats.recent} />
      </div>
    </div>
  );
}
