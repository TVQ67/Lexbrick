import { Bookmark, BookOpen, CalendarDays, Search, Users } from "lucide-react";
import { FoundMeter } from "@/components/admin/found-meter";
import { KpiCard } from "@/components/admin/kpi-card";
import { RankList } from "@/components/admin/rank-list";
import { RecentSearches } from "@/components/admin/recent-searches";
import { WeekChart } from "@/components/admin/week-chart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DashboardStats } from "@/lib/definitions";

export function AdminDashboard({
  stats,
  startDate,
  endDate,
  dateError,
}: {
  stats: DashboardStats;
  startDate: string;
  endDate: string;
  dateError: string | null;
}) {
  return (
    <div className="flex flex-col gap-6">
      <form
        action="/admin"
        method="get"
        noValidate
        className="flex flex-col gap-4 rounded-base border-2 border-border bg-secondary-background p-4 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="grid flex-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="startDate">Từ ngày</Label>
            <Input id="startDate" name="startDate" type="date" defaultValue={startDate} max={endDate} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="endDate">Đến ngày</Label>
            <Input id="endDate" name="endDate" type="date" defaultValue={endDate} min={startDate} required />
          </div>
        </div>
        <Button type="submit">
          <CalendarDays aria-hidden="true" />
          Áp dụng
        </Button>
        {dateError && (
          <p id="date-range-error" role="alert" className="text-sm text-danger sm:basis-full">
            {dateError}
          </p>
        )}
      </form>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Users} label="Người dùng mới" value={stats.users} note="Đăng ký trong khoảng ngày đã chọn" />
        <KpiCard
          icon={Search}
          label="Lượt tra cứu"
          value={stats.searchesTotal}
          note="Trong khoảng ngày đã chọn"
        />
        <KpiCard icon={Bookmark} label="Lượt lưu từ" value={stats.saved} note="Được lưu trong khoảng ngày đã chọn" />
        <KpiCard icon={BookOpen} label="Từ của thành viên" value={stats.memberWords} note="Được tạo trong khoảng ngày đã chọn" />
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
