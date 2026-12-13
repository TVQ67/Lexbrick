import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

// FoundMeter: tỷ lệ lượt tra cứu tìm thấy từ
export function FoundMeter({ found, total }: { found: number; total: number }) {
  const rate = total === 0 ? 0 : Math.round((found / total) * 100);

  return (
    <Card className="h-full xl:col-span-4">
      <CardContent className="flex h-full flex-col justify-between gap-4">
        <h2 className="text-xl">Tra cứu có kết quả</h2>
        <p className="text-5xl leading-none font-heading">{rate}%</p>

        <div
          role="meter"
          aria-label="Tỷ lệ lượt tra cứu tìm thấy từ"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rate}
          className="h-6 overflow-hidden rounded-base border-2 border-border bg-secondary-background"
        >
          {rate > 0 && <div className="h-full border-r-2 border-border bg-main" style={{ width: `${rate}%` }} />}
        </div>

        <p className="text-sm">
          <strong>{formatNumber.format(found)}</strong> lượt có kết quả, <strong>{formatNumber.format(total - found)}</strong> lượt không
          tìm thấy.
        </p>
      </CardContent>
    </Card>
  );
}
