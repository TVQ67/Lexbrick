// "use server": mọi hàm export trong tệp này là Server Action, chỉ chạy trên máy chủ
"use server";

import { revalidatePath } from "next/cache";
import { findVisibleById } from "@/lib/data/words";
import { sql } from "@/lib/db/postgres";
import type { State } from "@/lib/definitions";
import { requireUser } from "@/lib/session";

// toggleSaveAction: lưu từ nếu chưa lưu, bỏ lưu nếu đã lưu
export async function toggleSaveAction(formData: FormData): Promise<State> {
  const user = await requireUser(); // phải đăng nhập

  // chỉ cho lưu từ mà mình nhìn thấy được
  const word = await findVisibleById(Number(formData.get("wordId")), user.id);
  if (!word) return { message: "Không thể lưu: từ không tồn tại hoặc bạn không có quyền xem." };

  // thử xóa trước: xóa được dòng nào nghĩa là từ đang được lưu
  const removed = await sql`
    DELETE FROM saved_words WHERE user_id = ${user.id} AND word_id = ${word.id}`;

  let saved = false; // sau thao tác này từ có đang được lưu không
  if (removed.count === 0) {
    // không xóa được dòng nào nghĩa là chưa lưu, nên thêm vào
    await sql`
      INSERT INTO saved_words (user_id, word_id) VALUES (${user.id}, ${word.id})
      ON CONFLICT DO NOTHING`;
    saved = true;
  }

  revalidatePath("/saved"); // làm mới trang Đã lưu
  revalidatePath("/word/[headword]", "page"); // làm mới trang chi tiết từ
  return { success: saved ? `Đã lưu từ “${word.headword}”.` : `Đã bỏ lưu từ “${word.headword}”.` };
}
