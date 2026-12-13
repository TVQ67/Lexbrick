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
import { formatDateTime } from "@/lib/format";

export async function ReportsTable({ query, page, adminId }: { query: string; page: number; adminId: number }) {
  const reports = await listReports(query, page);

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
          const editable = report.word_owner === null || report.word_owner === adminId;
          return (
            <TableRow key={report.id}>
              <TableCell className="font-heading break-all">{report.headword}</TableCell>
              <TableCell>
                <Badge variant="neutral">{report.category}</Badge>
              </TableCell>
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
                  <Link
                    href={editable ? `/words/${report.word_id}/edit` : `/word/${encodeURIComponent(report.headword)}`}
                    className={buttonVariants({ variant: "neutral", size: "sm" })}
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
                        ariaLabel={`Đánh dấu đã xử lý báo lỗi từ ${report.headword}`}
                      >
                        <Check />
                        Đã xử lý
                      </ConfirmAction>
                      <ConfirmAction
                        action={setReportStatus}
                        fields={{ id: report.id, status: "dismissed" }}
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
