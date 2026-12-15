/**
 * @summary Component vẽ biểu đồ cột thống kê số lượt tra cứu trong 7 ngày gần nhất.
 * @purpose Giúp quản trị viên quan sát nhanh xu hướng tăng/giảm lượt tra cứu theo từng ngày trong tuần.
 * @role Server Component
 * @usedIn components/admin/admin-dashboard.tsx
 * @flow Nhận mảng `days` gồm 7 ngày -> tính giá trị cao nhất `max` và tổng lượt `total` -> tính chiều cao phần trăm từng cột so với `max` -> tô màu nổi bật cho cột ngày hôm nay (`isToday`).
 */
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/definitions";
// Tiện ích dùng chung (lib/utils.ts): cn, formatNumber
import { cn, formatNumber } from "@/lib/utils";

// WeekChart: biểu đồ cột số lượt tra cứu 7 ngày gần nhất
export function WeekChart({ days }: { days: DashboardStats["days"] }) {
  // Tìm số lượt cao nhất trong 7 ngày (tối thiểu 1 để không chia cho 0 khi tính %)
  const max = Math.max(1, ...days.map((day) => day.total));
  // Cộng dồn tổng số lượt tra cứu của cả 7 ngày bằng reduce
  const total = days.reduce((sum, day) => sum + day.total, 0);

  return (
    <Card className="h-full xl:col-span-8">
      <CardContent className="flex h-full flex-col justify-between gap-4">
        <div>
          <h2 className="text-xl">Lượt tra cứu 7 ngày gần nhất</h2>
          <p className="mt-1 text-sm text-foreground/70">Tổng cộng {formatNumber.format(total)} lượt (theo giờ Việt Nam).</p>
        </div>
        {/* Khung biểu đồ có role="img" và aria-label mô tả toàn bộ số liệu để hỗ trợ trình đọc màn hình */}
        <div
          role="img"
          aria-label={`Biểu đồ cột: ${days.map((day) => `${day.day} có ${day.total} lượt`).join(", ")}`}
          className="flex h-52 items-end gap-2 sm:gap-3"
        >
          {days.map((day, index) => {
            // Phần tử cuối cùng trong mảng `days` chính là ngày hôm nay
            const isToday = index === days.length - 1;

            return (
              <div key={day.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs font-heading">{day.total}</span>
                <div className="flex w-full flex-1 items-end">
                  {/* Chiều cao cột tính theo % so với `max`, đặt minHeight: 4px để ngày có 0 lượt vẫn hiện một vạch nhỏ */}
                  <div
                    className={cn("w-full rounded-t-base border-2 border-border", isToday ? "bg-foreground" : "bg-main")}
                    style={{ height: `${Math.round((day.total / max) * 100)}%`, minHeight: 4 }}
                  />
                </div>
                <span className="text-xs font-heading text-foreground/80">{day.day}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
