/**
 * @summary Server Action xóa toàn bộ lịch sử tra cứu từ vựng của người dùng đang đăng nhập.
 * @purpose Cho phép người dùng dọn sạch danh sách các từ mình đã tra ở trang Lịch sử một cách an toàn.
 * @role Server Actions (Mutation)
 * @usedIn app/history/page.tsx
 * @flow Kiểm tra người dùng đã đăng nhập -> Chạy lệnh SQL DELETE theo user_id -> Làm mới cache trang /history -> Trả về thông báo thành công.
 */

// "use server": Đánh dấu mọi hàm export trong file này là Server Action, chỉ chạy trên máy chủ.
"use server";

// revalidatePath: Xóa cache của trang để Next.js render lại dữ liệu mới từ DB.
import { revalidatePath } from "next/cache";
// sql: Kết nối PostgreSQL dạng tagged template literal, tự động tham số hóa biến để chống SQL injection.
import { sql } from "@/lib/db/postgres";
// State: Kiểu dữ liệu trả về chuẩn của Server Action.
import type { State } from "@/lib/definitions";
// requireUser: Lấy thông tin người dùng đang đăng nhập (nếu chưa đăng nhập sẽ chặn lại).
import { requireUser } from "@/lib/session";

// clearHistoryAction: Xóa toàn bộ các dòng lịch sử tra từ thuộc về chính người dùng hiện tại.
export async function clearHistoryAction(): Promise<State> {
  // Xác thực danh tính người dùng trên server trước khi xóa dữ liệu.
  const user = await requireUser();

  // Chỉ xóa các bản ghi có user_id trùng với id của người đang đăng nhập, không ảnh hưởng người khác.
  await sql`DELETE FROM search_history WHERE user_id = ${user.id}`;

  // Yêu cầu Next.js làm mới dữ liệu trang /history để danh sách trống ngay lập tức.
  revalidatePath("/history");
  // Trả về thông báo thành công để giao diện hiển thị toast.
  return { success: "Đã xóa toàn bộ lịch sử tra cứu của bạn." };
}
