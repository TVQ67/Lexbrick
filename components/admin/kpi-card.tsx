/**
 * @summary Component thẻ hiển thị một chỉ số KPI đơn lẻ trên bảng điều khiển quản trị.
 * @purpose Tái sử dụng giao diện thẻ số liệu (tiêu đề, icon, con số lớn, ghi chú phụ) cho nhiều loại thống kê khác nhau.
 * @role Server Component
 * @usedIn components/admin/admin-dashboard.tsx
 * @flow Nhận props `icon`, `label`, `value`, `note` -> render thẻ Card với tiêu đề + icon ở trên, giá trị số đã định dạng ở giữa và ghi chú nhỏ ở dưới.
 */
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
// Tiện ích dùng chung (lib/utils.ts): formatNumber
import { formatNumber } from "@/lib/utils";

// KpiCard: một ô số liệu của dashboard
// Đổi tên prop `icon` thành `Icon` (viết hoa chữ cái đầu) để dùng như một React component (<Icon />) trong JSX
export function KpiCard({ icon: Icon, label, value, note }: { icon: LucideIcon; label: string; value: number; note: string }) {
  return (
    <Card size="sm" className="h-full">
      <CardContent className="flex h-full flex-col justify-between gap-3">
        {/* Hàng trên cùng: nhãn mô tả bên trái và biểu tượng minh họa bên phải */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-heading">{label}</p>
          {/* aria-hidden="true" giúp trình đọc màn hình bỏ qua icon trang trí */}
          <Icon className="size-6 shrink-0" aria-hidden="true" />
        </div>
        {/* Con số thống kê chính, định dạng dấu phân cách hàng nghìn bằng formatNumber */}
        <p className="text-4xl leading-none font-heading">{formatNumber.format(value)}</p>
        {/* Dòng giải thích hoặc so sánh bổ sung bên dưới */}
        <p className="text-xs font-base text-foreground/85">{note}</p>
      </CardContent>
    </Card>
  );
}
