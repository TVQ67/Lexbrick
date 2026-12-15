/**
 * @summary Trang thêm từ vựng mới do người dùng tự đóng góp (`/words/new`).
 * @purpose Cung cấp biểu mẫu cho người dùng đã đăng nhập tạo từ riêng kèm nghĩa, loại từ, phiên âm và ví dụ.
 * @role Next.js Page (Server Component, có bảo vệ đăng nhập)
 * @usedIn Route `/words/new` (có thể nhận `?headword=...` khi bấm từ trang không tìm thấy từ)
 * @flow Kiểm tra đăng nhập (`requireUser`) -> Đọc `?headword=` từ URL (nếu có) -> Tải danh sách loại từ (`listPos`) -> Render `WordForm` gắn với Server Action `createWord`.
 */

// Metadata: kiểu dữ liệu cho thẻ <title> và mô tả trang
import type { Metadata } from "next";
// WordForm: biểu mẫu nhập liệu từ vựng dùng chung cho cả thêm mới và sửa
import { WordForm } from "@/components/words/word-form";
// Khung thẻ Card từ bộ giao diện shadcn/ui
import { Card, CardContent } from "@/components/ui/card";
// createWord: Server Action xử lý xác thực Zod và lưu từ mới vào PostgreSQL
import { createWord } from "@/lib/actions/words";
// listPos: lấy danh sách loại từ (noun, verb, adj...) từ database
import { listPos } from "@/lib/data/words";
// Tiện ích dùng chung (lib/utils.ts): cleanKeyword
import { cleanKeyword } from "@/lib/utils";
// requireUser: bắt buộc đăng nhập trước khi truy cập trang
import { requireUser } from "@/lib/session";

// Tiêu đề hiển thị trên tab trình duyệt
export const metadata: Metadata = { title: "Thêm từ mới" };

// NewWordPage: Server Component nhận searchParams dạng Promise chứa `?headword=` tùy chọn
export default async function NewWordPage({ searchParams }: { searchParams: Promise<{ headword?: string }> }) {
  // Đảm bảo chỉ người dùng đã đăng nhập mới vào được trang thêm từ
  await requireUser();
  // Chờ giải nén tham số `headword` từ URL (nếu người dùng chuyển sang từ trang báo không tìm thấy từ)
  const { headword } = await searchParams;
  // Tải danh sách loại từ để hiển thị trong dropdown của từng nghĩa
  const posList = await listPos();

  return (
    // Bố cục xếp dọc giữa tiêu đề, mô tả ngắn và khung form
    <div className="flex flex-col gap-6">
      {/* Tiêu đề chính của trang */}
      <h1 className="text-3xl sm:text-4xl">Thêm từ mới</h1>
      {/* Dòng giải thích quyền sở hữu từ do người dùng tự thêm */}
      <p className="text-foreground/70">Từ bạn thêm là của riêng bạn: bạn có thể chỉnh sửa hoặc xóa bất cứ lúc nào.</p>
      {/* Khung thẻ bao bọc biểu mẫu */}
      <Card>
        <CardContent>
          {/* Biểu mẫu tạo từ mới */}
          <WordForm
            // Gắn Server Action createWord khi người dùng bấm gửi form
            action={createWord}
            // Truyền danh sách loại từ
            posList={posList}
            // Giá trị khởi tạo mặc định: điền sẵn headword nếu có trên URL, tạo sẵn 1 dòng nghĩa trống
            initial={{
              headword: cleanKeyword(headword),
              translation: "",
              pronunciations: [],
              senses: [{ pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" }],
              synonyms: "",
              antonyms: "",
              related: "",
            }}
            // Nhãn của nút gửi form
            submitLabel="Thêm từ"
          />
        </CardContent>
      </Card>
    </div>
  );
}
