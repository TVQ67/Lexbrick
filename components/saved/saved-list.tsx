/**
 * @summary Danh sách các từ vựng mà người dùng đã lưu (dạng lưới 2 cột thẻ Card).
 * @purpose Hiển thị bộ sưu tập từ vựng cá nhân kèm ảnh minh họa thu nhỏ, nghĩa ngắn, nguồn gốc từ và nút bỏ lưu nhanh.
 * @role Server Component (truy vấn dữ liệu trực tiếp qua listSaved trên server)
 * @usedIn app/saved/page.tsx (thường bọc trong <Suspense> với ListSkeleton)
 * @flow Nhận uid, query, page -> Gọi listSaved -> Nếu rỗng hiện Empty state -> Nếu có từ thì render lưới 2 cột (md:grid-cols-2), mỗi thẻ gồm WordThumb, link xem chi tiết, Badge nguồn/từ loại và SaveButton.
 */

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { SaveButton } from "@/components/words/save-button";
import { WordThumb } from "@/components/words/word-thumb";
import { listSaved } from "@/lib/data/saved";

export async function SavedList({ uid, query, page }: { uid: number; query: string; page: number }) {
  // Lấy danh sách từ đã lưu theo trang và từ khóa tìm kiếm
  const words = await listSaved(uid, query, page);

  // Nếu danh sách trống thì hiện thông báo hướng dẫn phù hợp
  if (words.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>
            {query
              ? "Không có từ đã lưu nào khớp với từ khóa."
              : "Bạn chưa lưu từ nào. Mở một từ bất kỳ và bấm “Lưu từ” để thêm vào danh sách này."}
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
    /* Lưới 1 cột trên điện thoại, 2 cột từ màn hình vừa (md:grid-cols-2) */
    <ul className="grid gap-4 md:grid-cols-2">
      {words.map((word) => {
        // Xác định huy hiệu nguồn gốc của từ:
        // - created_by === null: từ gốc nhập từ từ điển SQLite
        // - created_by === uid: từ do chính người dùng này tự thêm
        // - còn lại: từ do quản trị viên thêm
        const sourceBadge =
          word.created_by === null ? (
            <Badge variant="neutral">Từ điển</Badge>
          ) : word.created_by === uid ? (
            <Badge variant="main">Của tôi</Badge>
          ) : (
            <Badge>Quản trị viên</Badge>
          );

        return (
          <li key={word.id}>
            <Card size="sm" className="h-full">
              <CardContent className="flex items-center gap-3.5">
                {/* Ảnh thu nhỏ của từ vựng */}
                <WordThumb src={word.image_url} headword={word.headword} size="sm" />
                {/* min-w-0 flex-1 giúp chữ dài bên trong được cắt gọn bằng truncate thay vì đẩy tràn thẻ */}
                <div className="min-w-0 flex-1">
                  {/* Liên kết tới trang chi tiết từ (không gắn ?from=search vì đây là mở từ danh sách đã lưu) */}
                  <Link href={`/word/${encodeURIComponent(word.headword)}`} className="block truncate text-lg font-heading hover:underline">
                    {word.headword}
                  </Link>
                  <p className="truncate text-sm text-foreground/75">{word.translation || "Chưa có bản dịch"}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {sourceBadge}
                    {/* Hiển thị thêm từ loại (Danh từ, Động từ...) nếu có */}
                    {word.pos_vi && <Badge variant="neutral">{word.pos_vi}</Badge>}
                  </div>
                </div>
                {/* Nút lưu/bỏ lưu dạng thu gọn (compact) để người dùng bỏ lưu trực tiếp ngay tại đây */}
                <SaveButton wordId={word.id} saved compact headword={word.headword} />
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
