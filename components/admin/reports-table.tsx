/**
 * @summary Component bảng quản lý danh sách các báo lỗi từ vựng do người dùng gửi lên.
 * @purpose Cho phép quản trị viên xem chi tiết báo lỗi, chuyển nhanh tới trang sửa/xem từ và cập nhật trạng thái xử lý (Đã xử lý / Bỏ qua).
 * @role Server Component (bất đồng bộ `async`, truy vấn dữ liệu trực tiếp trên server)
 * @usedIn app/admin/reports/page.tsx
 * @flow Nhận `query`, `page`, `adminId` -> gọi `listReports` lấy dữ liệu -> nếu trống hiện `Empty` -> nếu có dữ liệu thì render bảng kèm nút Sửa/Xem từ và 2 nút xác nhận đổi trạng thái (chỉ hiện khi báo lỗi đang ở trạng thái "open").
 */
import Link from "next/link";
import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReportStatus } from "@/components/reports/report-status";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { setReportStatus } from "@/lib/actions/reports";
import { listReports } from "@/lib/data/reports";
// Tiện ích dùng chung (lib/utils.ts): formatDateTime
import { formatDateTime } from "@/lib/utils";

// Async Server Component: có thể `await` trực tiếp hàm lấy dữ liệu DB ngay trong thân hàm
export async function ReportsTable({ query, page, adminId }: { query: string; page: number; adminId: number }) {
  // Lấy danh sách báo lỗi theo từ khóa tìm kiếm và số trang hiện tại
  const reports = await listReports(query, page);

  // Nếu không có báo lỗi nào thì hiển thị trạng thái rỗng (Empty) tương ứng với có/không có từ khóa lọc
  if (reports.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>{query ? "Không có báo lỗi nào khớp với từ khóa." : "Chưa có báo lỗi nào."}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Từ</TableHead>
          <TableHead>Hạng mục</TableHead>
          <TableHead>Ghi chú</TableHead>
          <TableHead>Người báo</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead className="text-right">Thao tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reports.map((report) => {
          // Chỉ được sửa nếu từ đó là từ chung hệ thống (`word_owner === null`) hoặc thuộc sở hữu của chính admin này
          const editable = report.word_owner === null || report.word_owner === adminId;
          return (
            <TableRow key={report.id}>
              <TableCell className="font-heading break-all">{report.headword}</TableCell>
              <TableCell>
                <Badge variant="neutral">{report.category}</Badge>
              </TableCell>
              {/* Nếu người báo không nhập ghi chú thì hiển thị dấu gạch ngang "—" */}
              <TableCell className="min-w-48 whitespace-normal">{report.note || "—"}</TableCell>
              <TableCell>
                <p className="break-all">{report.reporter}</p>
                <p className="text-xs whitespace-nowrap text-foreground/70">{formatDateTime.format(report.created_at)}</p>
              </TableCell>
              <TableCell>
                <ReportStatus status={report.status} />
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap justify-end gap-2">
                  {/* Nếu có quyền sửa thì dẫn tới trang `/words/[id]/edit`, ngược lại dẫn tới trang xem từ */}
                  <Link
                    href={editable ? `/words/${report.word_id}/edit` : `/word/${encodeURIComponent(report.headword)}`}
                    className={buttonVariants({ variant: "neutral", size: "sm" })}
                  >
                    {editable ? "Sửa từ" : "Xem từ"}
                  </Link>
                  {/* Chỉ hiển thị 2 nút xử lý khi báo lỗi vẫn đang ở trạng thái chờ ("open") */}
                  {report.status === "open" && (
                    <>
                      {/* ConfirmAction: hiển thị hộp thoại xác nhận trước khi gọi Server Action `setReportStatus` */}
                      <ConfirmAction
                        action={setReportStatus.bind(null, report.id, "resolved")}
                        variant="success"
                        title="Đánh dấu đã xử lý?"
                        description={`Báo lỗi về từ “${report.headword}” sẽ được chuyển sang trạng thái đã xử lý.`}
                        confirmLabel="Đã xử lý"
                        ariaLabel={`Đánh dấu đã xử lý báo lỗi từ ${report.headword}`}
                      >
                        <Check />
                        Đã xử lý
                      </ConfirmAction>
                      <ConfirmAction
                        action={setReportStatus.bind(null, report.id, "dismissed")}
                        title="Bỏ qua báo lỗi này?"
                        description={`Báo lỗi về từ “${report.headword}” sẽ được đánh dấu là bỏ qua.`}
                        confirmLabel="Bỏ qua"
                        ariaLabel={`Bỏ qua báo lỗi từ ${report.headword}`}
                      >
                        <X />
                        Bỏ qua
                      </ConfirmAction>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
