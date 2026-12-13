import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/definitions";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

// WeekChart: biểu đồ cột số lượt tra cứu 7 ngày gần nhất
export function WeekChart({ days }: { days: DashboardStats["days"] }) {
  const max = Math.max(1, ...days.map((day) => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);

  return (
    <Card className="h-full xl:col-span-8">
      <CardContent className="flex h-full flex-col justify-between gap-4">
        <div>
          <h2 className="text-xl">Lượt tra cứu 7 ngày gần nhất</h2>
          <p className="mt-1 text-sm text-foreground/70">Tổng cộng {formatNumber.format(total)} lượt (theo giờ Việt Nam).</p>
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
