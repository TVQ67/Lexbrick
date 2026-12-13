import { Badge } from "@/components/ui/badge";
import type { Report } from "@/lib/definitions";

export function ReportStatus({ status }: { status: Report["status"] }) {
  if (status === "open") return <Badge>Đang chờ</Badge>;
  if (status === "resolved") return <Badge className="bg-main">Đã xử lý</Badge>;
  return <Badge variant="neutral">Bỏ qua</Badge>;
}
