import type { Report } from "@/app/lib/definitions";
import { Badge } from "@/components/ui/neobrutalism";

export function ReportStatus({ status }: { status: Report["status"] }) {
  if (status === "open") return <Badge tone="soft">Đang chờ</Badge>;
  if (status === "resolved") return <Badge tone="ok">Đã xử lý</Badge>;
  return <Badge tone="white">Bỏ qua</Badge>;
}
