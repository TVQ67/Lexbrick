/**
 * @summary Bảng hiển thị lịch sử tra cứu từ vựng của người dùng, hỗ trợ tìm kiếm và phân trang.
 * @purpose Cho phép người dùng xem lại các từ khóa đã tra, biết từ đó có trong từ điển hay không và thời gian tra gần nhất.
 * @role Server Component (gọi trực tiếp hàm truy vấn cơ sở dữ liệu listHistory trên server)
 * @usedIn app/history/page.tsx (thường bọc trong <Suspense> để hiện TableSkeleton khi đang tải)
 * @flow Nhận uid, query, page -> Gọi listHistory(uid, query, page) -> Nếu rỗng hiện Empty state (kèm nút "Tra từ ngay" nếu không đang lọc) -> Nếu có dữ liệu thì render bảng Table gồm Từ khóa, Kết quả, Thời gian.
 */

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listHistory } from "@/lib/data/history";
// Tiện ích dùng chung (lib/utils.ts): formatDateTime
import { formatDateTime } from "@/lib/utils";

// Props: uid (ID người dùng), query (từ khóa lọc), page (trang hiện tại)
export async function HistoryTable({ uid, query, page }: { uid: number; query: string; page: number }) {
  // Lấy danh sách lịch sử tra cứu từ Neon PostgreSQL
  const rows = await listHistory(uid, query, page);

  // Nếu không có bản ghi nào thì hiển thị trạng thái trống (Empty)
  if (rows.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>
            {/* Phân biệt thông báo giữa "tìm không thấy theo từ khóa" và "chưa từng tra từ nào" */}
            {query ? "Không có lượt tra nào khớp với từ khóa." : "Bạn chưa tra từ nào. Các từ bạn tra cứu sẽ xuất hiện ở đây."}
          </EmptyDescription>
        </EmptyHeader>
        {/* Chỉ hiện nút dẫn về trang chủ khi người dùng chưa có lịch sử nào (không phải đang lọc) */}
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
              {/* encodeURIComponent xử lý ký tự đặc biệt; ?from=search để trang từ vựng ghi nhận lượt tra mới; prefetch={false} tránh Next.js tải trước gây ghi nhầm lịch sử */}
              <Link
                href={`/word/${encodeURIComponent(item.keyword)}?from=search`}
                prefetch={false}
                className="font-heading break-all hover:underline"
              >
                {item.keyword}
              </Link>
            </TableCell>
            {/* Nếu word_id khác null nghĩa là từ khóa có tồn tại trong từ điển */}
            <TableCell>{item.word_id !== null ? <Badge variant="success">Tìm thấy</Badge> : <Badge variant="danger">Không tìm thấy</Badge>}</TableCell>
            {/* whitespace-nowrap giữ ngày giờ trên 1 dòng; formatDateTime định dạng ngày giờ kiểu Việt Nam */}
            <TableCell className="whitespace-nowrap text-foreground/80">{formatDateTime.format(item.searched_at)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
