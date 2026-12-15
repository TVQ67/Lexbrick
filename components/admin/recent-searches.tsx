/**
 * @summary Component hiển thị danh sách các lượt tra cứu từ mới nhất trên toàn hệ thống.
 * @purpose Giúp quản trị viên theo dõi luồng hoạt động thực tế của người dùng (từ khóa gì, ai tra, lúc nào, có kết quả không).
 * @role Server Component
 * @usedIn components/admin/admin-dashboard.tsx
 * @flow Nhận mảng `rows` từ `DashboardStats["recent"]` -> nếu mảng rỗng thì báo chưa có lượt tra, ngược lại lặp qua từng lượt để hiện từ khóa, tên người tra (hoặc "Khách"), thời gian và huy hiệu Có / Không thấy.
 */
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/definitions";
// Tiện ích dùng chung (lib/utils.ts): formatDateTime
import { formatDateTime } from "@/lib/utils";

// RecentSearches: các lượt tra cứu gần nhất của mọi người dùng
export function RecentSearches({ rows }: { rows: DashboardStats["recent"] }) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4">
        <h2 className="text-xl">Hoạt động gần đây</h2>
        {/* Kiểm tra danh sách rỗng để hiển thị thông báo phù hợp */}
        {rows.length === 0 ? (
          <p className="text-sm text-foreground/70">Chưa có lượt tra cứu nào.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rows.map((row, index) => (
              <li
                key={index}
                className="flex items-center justify-between gap-2 border-b-2 border-border/20 pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-heading">{row.keyword}</p>
                  {/* Nếu người tra chưa đăng nhập (`row.name` là null) thì hiển thị là "Khách" */}
                  <p className="text-xs text-foreground/70">
                    {row.name ?? "Khách"} · {formatDateTime.format(row.searched_at)}
                  </p>
                </div>
                {/* Huy hiệu cho biết từ khóa này có tìm thấy trong từ điển hay không */}
                {row.found ? <Badge className="shrink-0 bg-main">Có</Badge> : <Badge className="shrink-0">Không thấy</Badge>}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
