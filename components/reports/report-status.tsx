/**
 * @summary Huy hiệu (Badge) hiển thị trạng thái xử lý của một báo lỗi nghĩa từ vựng.
 * @purpose Giúp quản trị viên và người dùng nhìn nhanh biết báo lỗi đang chờ, đã xử lý hay bị bỏ qua.
 * @role Server Component (component hiển thị thuần túy dựa trên prop status)
 * @usedIn components/reports/reports-table.tsx (bảng quản lý báo lỗi nghĩa)
 * @flow Nhận prop status ("open" | "resolved" | "dismissed") -> Trả về Badge với nhãn tiếng Việt và màu sắc tương ứng.
 */

import { Badge } from "@/components/ui/badge";
import type { Report } from "@/lib/definitions";

// Report["status"] lấy chính xác kiểu union của trường status trong định nghĩa Report
export function ReportStatus({ status }: { status: Report["status"] }) {
  // Đang chờ xử lý: màu vàng
  if (status === "open") return <Badge variant="warning">Đang chờ</Badge>;
  // Đã xử lý xong: màu xanh lá
  if (status === "resolved") return <Badge variant="success">Đã xử lý</Badge>;
  // Các trạng thái còn lại (như dismissed - bỏ qua): màu xám
  return <Badge variant="muted">Bỏ qua</Badge>;
}
