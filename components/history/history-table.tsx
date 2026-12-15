import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listHistory } from "@/lib/data/history";

import { formatDateTime } from "@/lib/utils";

export async function HistoryTable({ uid, query, page }: { uid: number; query: string; page: number }) {
  const rows = await listHistory(uid, query, page);

  if (rows.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>
            {query ? "Không có lượt tra nào khớp với từ khóa." : "Bạn chưa tra từ nào. Các từ bạn tra cứu sẽ xuất hiện ở đây."}
          </EmptyDescription>
        </EmptyHeader>

        {!query && (
          <EmptyContent>
            <Link href="/" className={buttonVariants()}>
              Tra từ ngay
            </Link>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Từ khóa</TableHead>
          <TableHead>Kết quả</TableHead>
          <TableHead>Thời gian</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <Link
                href={`/word/${encodeURIComponent(item.keyword)}?from=search`}
                prefetch={false}
                className="font-heading break-all hover:underline"
              >
                {item.keyword}
              </Link>
            </TableCell>

            <TableCell>
              {item.word_id !== null ? <Badge variant="success">Tìm thấy</Badge> : <Badge variant="danger">Không tìm thấy</Badge>}
            </TableCell>

            <TableCell className="whitespace-nowrap text-foreground/80">{formatDateTime.format(item.searched_at)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
