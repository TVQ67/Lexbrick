import Link from "next/link";
import { listHistory } from "@/app/lib/data";
import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, buttonClass } from "@/components/ui/neobrutalism";

const timeFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export default async function HistoryTable({ uid, query, page }: { uid: number; query: string; page: number }) {
  const rows = await listHistory(uid, query, page);

  if (rows.length === 0) {
    return (
      <Card tone="soft" className="flex flex-col items-start gap-4 p-6">
        <p>{query ? "Không có lượt tra nào khớp với từ khóa." : "Bạn chưa tra từ nào. Các từ bạn tra cứu sẽ xuất hiện ở đây."}</p>
        {!query && (
          <Link href="/" className={buttonClass()}>
            Tra từ ngay
          </Link>
        )}
      </Card>
    );
  }

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>Từ khóa</TableHeaderCell>
          <TableHeaderCell>Kết quả</TableHeaderCell>
          <TableHeaderCell>Thời gian</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {rows.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <Link href={`/word/${encodeURIComponent(item.keyword)}?from=search`} prefetch={false} className="break-all font-heading hover:underline">
                {item.keyword}
              </Link>
            </TableCell>
            <TableCell>{item.word_id !== null ? <Badge tone="ok">Tìm thấy</Badge> : <Badge tone="danger">Không tìm thấy</Badge>}</TableCell>
            <TableCell className="whitespace-nowrap text-foreground/80">{timeFormat.format(item.searched_at)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
