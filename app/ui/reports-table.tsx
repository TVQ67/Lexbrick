import Link from "next/link";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { setReportStatus } from "@/app/lib/actions";
import { listReports } from "@/app/lib/data";
import { ReportStatus } from "@/app/ui/report-status";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, buttonClass } from "@/components/ui/neobrutalism";

const timeFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export default async function ReportsTable({ query, page, adminId }: { query: string; page: number; adminId: number }) {
  const reports = await listReports(query, page);

  if (reports.length === 0) {
    return (
      <Card tone="soft" className="p-6">
        <p>{query ? "Không có báo lỗi nào khớp với từ khóa." : "Chưa có báo lỗi nào."}</p>
      </Card>
    );
  }

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>Từ</TableHeaderCell>
          <TableHeaderCell>Hạng mục</TableHeaderCell>
          <TableHeaderCell>Ghi chú</TableHeaderCell>
          <TableHeaderCell>Người báo</TableHeaderCell>
          <TableHeaderCell>Trạng thái</TableHeaderCell>
          <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {reports.map((report) => {
          const editable = report.word_owner === null || report.word_owner === adminId;
          return (
            <TableRow key={report.id}>
              <TableCell className="break-all font-heading">{report.headword}</TableCell>
              <TableCell>
                <Badge tone="white">{report.category}</Badge>
              </TableCell>
              <TableCell className="min-w-48">{report.note || "—"}</TableCell>
              <TableCell>
                <p className="break-all">{report.reporter}</p>
                <p className="whitespace-nowrap text-xs text-foreground/70">{timeFormat.format(report.created_at)}</p>
              </TableCell>
              <TableCell>
                <ReportStatus status={report.status} />
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap justify-end gap-2">
                  <Link
                    href={editable ? `/words/${report.word_id}/edit` : `/word/${encodeURIComponent(report.headword)}`}
                    className={buttonClass({ variant: "neutral", size: "sm" })}
                  >
                    {editable ? "Sửa từ" : "Xem từ"}
                  </Link>
                  {report.status === "open" && (
                    <>
                      <ConfirmAction
                        action={setReportStatus}
                        fields={{ id: report.id, status: "resolved" }}
                        title="Đánh dấu đã xử lý?"
                        description={`Báo lỗi về từ “${report.headword}” sẽ được chuyển sang trạng thái đã xử lý.`}
                        confirmLabel="Đã xử lý"
                        variant="neutral"
                        ariaLabel={`Đánh dấu đã xử lý báo lỗi từ ${report.headword}`}
                      >
                        <CheckIcon />
                        Đã xử lý
                      </ConfirmAction>
                      <ConfirmAction
                        action={setReportStatus}
                        fields={{ id: report.id, status: "dismissed" }}
                        title="Bỏ qua báo lỗi này?"
                        description={`Báo lỗi về từ “${report.headword}” sẽ được đánh dấu là bỏ qua.`}
                        confirmLabel="Bỏ qua"
                        variant="neutral"
                        ariaLabel={`Bỏ qua báo lỗi từ ${report.headword}`}
                      >
                        <XMarkIcon />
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
