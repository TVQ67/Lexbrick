import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

// KpiCard: một ô số liệu của dashboard
export function KpiCard({ icon: Icon, label, value, note }: { icon: LucideIcon; label: string; value: number; note: string }) {
  return (
    <Card size="sm" className="h-full">
      <CardContent className="flex h-full flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-heading">{label}</p>
          <Icon className="size-6 shrink-0" aria-hidden="true" />
        </div>
        <p className="text-4xl leading-none font-heading">{formatNumber.format(value)}</p>
        <p className="text-xs font-base text-foreground/85">{note}</p>
      </CardContent>
    </Card>
  );
}
