/**
 * @summary Server Action bật/tắt trạng thái lưu từ vựng (lưu nếu chưa lưu, bỏ lưu nếu đã lưu) cho người dùng.
 * @purpose Cho phép người dùng đánh dấu các từ yêu thích để xem lại ở trang Đã lưu hoặc xuất CSV.
 * @role Server Actions (Mutation)
 * @usedIn components/words/save-button.tsx
 * @flow Kiểm tra đăng nhập -> Kiểm tra từ tồn tại và được phép xem -> Thử DELETE khỏi saved_words -> Nếu không có dòng nào bị xóa (chưa lưu) thì INSERT mới -> Làm mới cache trang /saved và trang chi tiết từ -> Trả về thông báo.
 */

// "use server": Mọi hàm export trong file này là Server Action, chỉ chạy trên máy chủ.
"use server";

// revalidatePath: Xóa cache của các trang liên quan để cập nhật lại nút Lưu và danh sách Đã lưu.
import { revalidatePath } from "next/cache";
// findVisibleById: Tìm từ theo ID và đảm bảo người dùng có quyền xem từ đó.
import { findVisibleById } from "@/lib/data/words";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// State: Kiểu dữ liệu trả về chuẩn của Server Action.
import type { State } from "@/lib/definitions";
// requireUser: Bắt buộc người dùng phải đăng nhập.
import { requireUser } from "@/lib/session";

// toggleSaveAction: Thực hiện thao tác lưu hoặc bỏ lưu một từ vựng (toggle).
export async function toggleSaveAction(wordId: number): Promise<State> {
  // Xác thực người dùng đang đăng nhập.
  const user = await requireUser();

  // Kiểm tra từ có tồn tại và nằm trong phạm vi người dùng được phép xem hay không.
  const word = await findVisibleById(wordId, user.id);
  if (!word) return { message: "Không thể lưu: từ không tồn tại hoặc bạn không có quyền xem." };

  // Thử xóa bản ghi lưu từ trước: nếu xóa được (count > 0) nghĩa là trước đó từ đã được lưu.
  const removed = await sql`
    DELETE FROM saved_words WHERE user_id = ${user.id} AND word_id = ${word.id}`;

  // Biến theo dõi trạng thái cuối cùng sau khi thực hiện thao tác (đã lưu hay chưa).
  let saved = false;
  if (removed.count === 0) {
    // Không xóa được dòng nào nghĩa là từ chưa từng được lưu -> tiến hành thêm vào bảng saved_words.
    // ON CONFLICT DO NOTHING: Phòng trường hợp bấm đúp nhanh 2 lần cùng lúc gây lỗi trùng khóa chính.
    await sql`
      INSERT INTO saved_words (user_id, word_id) VALUES (${user.id}, ${word.id})
      ON CONFLICT DO NOTHING`;
    saved = true;
  }

  // Làm mới cache trang danh sách Đã lưu và tất cả các trang chi tiết từ (/word/[headword]).
  revalidatePath("/saved");
  revalidatePath("/word/[headword]", "page");
  // Trả về thông báo tương ứng với trạng thái mới.
  return { success: saved ? `Đã lưu từ “${word.headword}”.` : `Đã bỏ lưu từ “${word.headword}”.` };
}
