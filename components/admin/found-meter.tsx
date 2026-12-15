/**
 * @summary Component hiển thị tỷ lệ phần trăm các lượt tra cứu tìm thấy kết quả.
 * @purpose Giúp quản trị viên đánh giá độ phủ của từ điển thông qua thanh đo trực quan và số liệu cụ thể.
 * @role Server Component
 * @usedIn components/admin/admin-dashboard.tsx
 * @flow Nhận số lượt tìm thấy (`found`) và tổng lượt tra (`total`) -> tính phần trăm làm tròn -> vẽ số phần trăm lớn, thanh tiến trình (role="meter") và dòng chú thích chi tiết.
 */
import { Card, CardContent } from "@/components/ui/card";
// Tiện ích dùng chung (lib/utils.ts): formatNumber
import { formatNumber } from "@/lib/utils";

// FoundMeter: tỷ lệ lượt tra cứu tìm thấy từ
export function FoundMeter({ found, total }: { found: number; total: number }) {
  // Tránh lỗi chia cho 0 khi hệ thống chưa có lượt tra nào; làm tròn thành số nguyên phần trăm (0 - 100)
  const rate = total === 0 ? 0 : Math.round((found / total) * 100);

  return (
    <Card className="h-full xl:col-span-4">
      <CardContent className="flex h-full flex-col justify-between gap-4">
        <h2 className="text-xl">Tra cứu có kết quả</h2>
        <p className="text-5xl leading-none font-heading">{rate}%</p>

        {/* Thanh đo tỷ lệ dùng role="meter" và các thuộc tính aria-* để trình đọc màn hình hiểu được giá trị hiện tại */}
        <div
          role="meter"
          aria-label="Tỷ lệ lượt tra cứu tìm thấy từ"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rate}
          className="h-6 overflow-hidden rounded-base border-2 border-border bg-secondary-background"
        >
          {/* Chỉ vẽ phần thanh màu khi tỷ lệ > 0% để không bị hiện viền thừa ở mép trái */}
          {rate > 0 && <div className="h-full border-r-2 border-border bg-main" style={{ width: `${rate}%` }} />}
        </div>

        {/* Hiển thị số lượt có kết quả và số lượt không tìm thấy (total - found) */}
        <p className="text-sm">
          <strong>{formatNumber.format(found)}</strong> lượt có kết quả, <strong>{formatNumber.format(total - found)}</strong> lượt không
          tìm thấy.
        </p>
      </CardContent>
    </Card>
  );
}
