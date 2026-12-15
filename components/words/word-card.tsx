/**
 * @summary Thẻ giao diện chính hiển thị toàn bộ thông tin chi tiết của một từ vựng.
 * @purpose Tập hợp nguồn từ, từ khóa lớn, nút phát âm, phiên âm IPA, nghĩa ngắn, nút lưu/sửa/báo lỗi, ảnh minh họa, danh sách định nghĩa và từ liên quan.
 * @role Server Component (Composite UI)
 * @usedIn `app/word/[headword]/page.tsx`
 * @flow Xác định nguồn gốc từ (Từ điển / Từ của bạn / Từ của quản trị viên) -> Hiển thị thẻ đầu từ + slot `thumb` (ảnh bọc trong `Suspense` truyền từ trang) -> Hiển thị `DefinitionGroups` và `RelatedWords`.
 */

// ReactNode: kiểu dữ liệu cho bất kỳ nội dung JSX nào có thể truyền qua prop
import type { ReactNode } from "react";
// Link: điều hướng nội bộ trong Next.js không tải lại toàn trang
import Link from "next/link";
// Bookmark, SquarePen: biểu tượng lưu từ và chỉnh sửa từ thư viện lucide-react
import { Bookmark, SquarePen } from "lucide-react";
// Các thành phần UI nền tảng từ shadcn/ui
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
// Các component con chuyên biệt cho phần hiển thị từ vựng
import { AudioButton } from "@/components/words/audio-button";
import { DefinitionGroups } from "@/components/words/definition-groups";
import { RelatedWords } from "@/components/words/related-words";
import { ReportButton } from "@/components/words/report-button";
import { SaveButton } from "@/components/words/save-button";
import { TranslationPill } from "@/components/words/translation-pill";
// Kiểu dữ liệu TypeScript cho từ vựng và chi tiết nghĩa/ví dụ
import type { Word, WordDetail } from "@/lib/definitions";

// WordCard: hiển thị toàn bộ trang chi tiết một từ; thumb là phần ảnh minh họa (tải sau nên được bọc Suspense ở page.tsx)
export function WordCard({
  word,
  detail,
  saved,
  currentUserId,
  canEdit,
  thumb,
}: {
  word: Word; // Thông tin cơ bản của từ (id, headword, created_by...)
  detail: WordDetail; // Phiên âm, nghĩa ngắn, nhóm định nghĩa và từ liên quan
  saved: boolean; // Từ này đã nằm trong danh sách yêu thích của người dùng chưa
  currentUserId: number | null; // ID người dùng đang đăng nhập (null nếu là khách)
  canEdit: boolean; // Có quyền chỉnh sửa từ này hay không
  thumb: ReactNode; // Phần tử JSX ảnh minh họa truyền từ Server Component cha
}) {
  // Kiểm tra người dùng hiện tại có phải người tạo từ này không
  const isOwner = currentUserId !== null && word.created_by === currentUserId;
  // Gán nhãn nguồn gốc từ tương ứng để hiển thị cho người xem
  const source = word.created_by === null ? "Từ điển" : isOwner ? "Từ của bạn" : "Từ của quản trị viên";

  return (
    // Bố cục xếp dọc giữa thẻ đầu từ, nhóm định nghĩa và từ liên quan
    <div className="flex flex-col gap-8">
      {/* Thẻ đầu từ chia 2 cột trên md+: cột chữ tự co giãn (1fr), cột ảnh vừa nội dung (auto) */}
      <Card className="grid gap-0 overflow-hidden py-0 md:grid-cols-[1fr_auto]">
        {/* Cột trái chứa thông tin chữ và các nút thao tác */}
        <div className="flex min-w-0 flex-col gap-4 p-6 sm:p-8">
          {/* Nhãn cho biết từ thuộc từ điển chung hay do người dùng tự thêm */}
          <Badge variant="neutral" className="w-fit">
            {source}
          </Badge>
          {/* Từ khóa chính cỡ chữ rất lớn, tự ngắt dòng nếu quá dài */}
          <h1 className="text-6xl break-words sm:text-7xl">{word.headword}</h1>

          {/* Hàng nút phát âm và các phiên âm IPA (US/UK...) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Nút đọc từ bằng Web Speech API trên trình duyệt */}
            <AudioButton text={word.headword} />
            {/* Lặp qua danh sách phiên âm để hiển thị từng badge font monospace */}
            {detail.pronunciations.map((pron, i) => (
              <Badge key={i} variant="neutral" className="font-mono">
                {pron.ipa}
                {/* Nếu có thông tin vùng (vd: US, UK) thì nối thêm dấu chấm giữa */}
                {pron.region && ` · ${pron.region}`}
              </Badge>
            ))}
          </div>

          {/* Khung nổi bật hiển thị các nghĩa tiếng Việt ngắn */}
          <TranslationPill translations={detail.translations} />

          {/* Hàng các nút hành động: Lưu / Chỉnh sửa / Báo lỗi */}
          <div className="flex flex-wrap items-start gap-3">
            {/* Đã đăng nhập thì hiện nút Lưu/Bỏ lưu, chưa đăng nhập thì dẫn sang /login */}
            {currentUserId !== null ? (
              <SaveButton wordId={word.id} saved={saved} />
            ) : (
              <Link href="/login" className={buttonVariants({ variant: "neutral" })}>
                <Bookmark />
                Đăng nhập để lưu từ
              </Link>
            )}
            {/* Chỉ hiện nút Chỉnh sửa khi người dùng có quyền (chủ sở hữu hoặc admin) */}
            {canEdit && (
              <Link href={`/words/${word.id}/edit`} className={buttonVariants({ variant: "neutral" })}>
                <SquarePen />
                Chỉnh sửa
              </Link>
            )}
            {/* Người dùng đã đăng nhập xem từ của người khác/hệ thống có thể gửi báo cáo sai sót */}
            {currentUserId !== null && !canEdit && <ReportButton wordId={word.id} />}
          </div>
        </div>

        {/* Cột phải chứa slot ảnh minh họa (hoặc khung chờ xám khi ảnh đang tải) */}
        <div className="border-t-2 border-border md:w-72 md:border-t-0 md:border-l-2 lg:w-80">{thumb}</div>
      </Card>

      {/* Khối hiển thị tất cả định nghĩa và câu ví dụ gom theo từng loại từ */}
      <DefinitionGroups groups={detail.groups} />

      {/* Chỉ hiển thị phần Từ liên quan (đồng nghĩa, trái nghĩa...) khi có dữ liệu */}
      {detail.relations.length > 0 && <RelatedWords relations={detail.relations} />}
    </div>
  );
}
