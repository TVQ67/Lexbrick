/**
 * @summary Trang chỉnh sửa thông tin một từ vựng đã tồn tại (`/words/[id]/edit`).
 * @purpose Cho phép người dùng đã đăng nhập sửa từ do chính họ tạo (hoặc admin sửa từ hệ thống) thông qua biểu mẫu `WordForm`.
 * @role Next.js Page (Server Component, có bảo vệ đăng nhập)
 * @usedIn Route `/words/[id]/edit` (vd: `/words/42/edit`)
 * @flow Xác thực người dùng (`requireUser`) -> Đọc `id` từ URL -> Tải song song dữ liệu từ cần sửa (`getWordForEdit`) và danh sách loại từ (`listPos`) -> Nếu không thấy hoặc không có quyền thì gọi `notFound()` -> Render `WordForm` gắn với Server Action `updateWord`.
 */

// Metadata: kiểu dữ liệu cho thẻ <title> và thông tin SEO
import type { Metadata } from "next";
// notFound: hàm Next.js giúp chuyển ngay sang giao diện not-found.tsx cục bộ
import { notFound } from "next/navigation";
// Khung thẻ Card từ bộ UI dùng chung
import { Card, CardContent } from "@/components/ui/card";
// WordForm: biểu mẫu nhập liệu/chỉnh sửa từ vựng (Client Component)
import { WordForm } from "@/components/words/word-form";
// updateWord: Server Action xử lý kiểm tra Zod và cập nhật từ vào PostgreSQL
import { updateWord } from "@/lib/actions/words";
// getWordForEdit: lấy dữ liệu từ kèm kiểm tra quyền sở hữu của user hiện tại
import { getWordForEdit } from "@/lib/data/word-detail";
// listPos: lấy danh sách loại từ (danh từ, động từ, tính từ...) cho ô select
import { listPos } from "@/lib/data/words";
// requireUser: bắt buộc đăng nhập; nếu chưa đăng nhập sẽ tự động redirect sang /login
import { requireUser } from "@/lib/session";

// Tiêu đề hiển thị trên tab trình duyệt
export const metadata: Metadata = { title: "Chỉnh sửa từ" };

// EditWordPage: Server Component nhận params là Promise chứa `id` từ đường dẫn động [id]
export default async function EditWordPage({ params }: { params: Promise<{ id: string }> }) {
  // Kiểm tra đăng nhập ở phía server và lấy thông tin người dùng hiện tại
  const user = await requireUser();
  // Chờ giải nén tham số `id` từ URL
  const { id } = await params;

  // Tải song song dữ liệu từ (chuyển id sang số) và danh sách loại từ để tăng tốc độ
  const [found, posList] = await Promise.all([getWordForEdit(Number(id), user), listPos()]);
  // Nếu từ không tồn tại hoặc người dùng không có quyền sửa thì hiển thị trang not-found.tsx
  if (!found) notFound();
  // Tách đối tượng word (thông tin gốc) và form (dữ liệu đã định dạng cho ô input)
  const { word, form } = found;

  return (
    // Bố cục cột dọc, khoảng cách đều giữa tiêu đề và khung form
    <div className="flex flex-col gap-6">
      {/* Tiêu đề hiển thị tên từ đang chỉnh sửa, break-words giúp từ quá dài không tràn màn hình */}
      <h1 className="text-3xl break-words sm:text-4xl">Chỉnh sửa “{word.headword}”</h1>
      {/* Khung thẻ bao bọc biểu mẫu chỉnh sửa */}
      <Card>
        <CardContent>
          {/* Biểu mẫu dùng chung cho cả thêm mới và chỉnh sửa từ */}
          <WordForm
            // bind(null, word.id): gắn sẵn tham số wordId đầu tiên cho Server Action updateWord
            action={updateWord.bind(null, word.id)}
            // Danh sách loại từ để người dùng chọn cho từng nghĩa
            posList={posList}
            // Giá trị ban đầu điền sẵn vào form
            initial={form}
            // Khóa ô từ khóa (headword) nếu là từ hệ thống (created_by === null) để tránh làm hỏng liên kết từ điển
            lockHeadword={word.created_by === null}
            // Nhãn hiển thị trên nút gửi form
            submitLabel="Cập nhật từ"
          />
        </CardContent>
      </Card>
    </div>
  );
}
