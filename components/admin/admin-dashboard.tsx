/**
 * @summary Component tổng hợp giao diện bảng điều khiển (Dashboard) dành cho quản trị viên.
 * @purpose Hiển thị toàn bộ số liệu thống kê, biểu đồ lượt tra cứu, bảng xếp hạng từ/người dùng và hoạt động gần đây của hệ thống Lexbrick.
 * @role Server Component
 * @usedIn app/admin/page.tsx (trang bảng điều khiển quản trị)
 * @flow Nhận prop `stats` chứa dữ liệu thống kê từ server -> hiển thị thẻ Từ của ngày (nếu có) -> hiển thị 4 ô KPI -> hiển thị biểu đồ 7 ngày và tỷ lệ tìm thấy -> hiển thị 2 bảng xếp hạng và danh sách tra cứu gần đây.
 */
import Link from "next/link";
import { Bookmark, BookOpen, Search, Sun, Users } from "lucide-react";
import { FoundMeter } from "@/components/admin/found-meter";
import { KpiCard } from "@/components/admin/kpi-card";
import { RankList } from "@/components/admin/rank-list";
import { RecentSearches } from "@/components/admin/recent-searches";
import { WeekChart } from "@/components/admin/week-chart";
import type { DashboardStats } from "@/lib/definitions";
// Tiện ích dùng chung (lib/utils.ts): formatNumber
import { formatNumber } from "@/lib/utils";

// Nhận props `stats` (kiểu DashboardStats) từ trang quản trị để render toàn bộ dashboard
export function AdminDashboard({ stats }: { stats: DashboardStats }) {
  return (
    <div className="flex flex-col gap-6">
      {/* Nếu hệ thống đã chọn được "Từ của ngày hôm nay" thì hiển thị nút liên kết nhanh tới trang chi tiết từ đó */}
      {stats.todayWord && (
        <div>
          {/* encodeURIComponent giúp mã hóa ký tự đặc biệt (dấu cách, ký tự lạ) để URL luôn hợp lệ */}
          <Link
            href={`/word/${encodeURIComponent(stats.todayWord)}`}
            className="inline-flex items-center gap-1.5 rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-heading shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
          >
            <Sun className="size-4" aria-hidden="true" />
            Từ của ngày hôm nay: <span>{stats.todayWord}</span>
          </Link>
        </div>
      )}

      {/* Hàng 1: Lưới 4 thẻ KPI tóm tắt các chỉ số quan trọng nhất */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* formatNumber.format(...) giúp định dạng số có dấu phân cách hàng nghìn cho dễ đọc */}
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

      {/* Hàng 2: Lưới 12 cột gồm biểu đồ lượt tra 7 ngày (8 cột) và đồng hồ đo tỷ lệ tìm thấy (4 cột) */}
      <div className="grid gap-4 xl:grid-cols-12">
        <WeekChart days={stats.days} />
        <FoundMeter found={stats.searchesFound} total={stats.searchesTotal} />
      </div>

      {/* Hàng 3: Lưới 3 cột gồm top từ được tra nhiều, top thành viên tích cực và lịch sử tra gần đây */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Chuyển mảng topWords thành dạng { label, total } để dùng chung cho component RankList, kèm hàm tạo link */}
        <RankList
          title="Từ được tra nhiều nhất"
          empty="Chưa có dữ liệu."
          rows={stats.topWords.map((word) => ({ label: word.headword, total: word.total }))}
          href={(label) => `/word/${encodeURIComponent(label)}`}
        />
        {/* Bảng xếp hạng thành viên tích cực không truyền `href` nên tên chỉ hiển thị dạng chữ thường */}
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
