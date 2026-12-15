import { Badge } from "@/components/ui/badge";
import type { Report } from "@/lib/definitions";

export function ReportStatus({ status }: { status: Report["status"] }) {
  if (status === "open") return <Badge variant="warning">Đang chờ</Badge>;

  if (status === "resolved") return <Badge variant="success">Đã xử lý</Badge>;

  return <Badge variant="muted">Bỏ qua</Badge>;
}
