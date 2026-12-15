/**
 * @summary Server Action xử lý việc người dùng gửi báo lỗi nghĩa từ và quản trị viên cập nhật trạng thái xử lý báo lỗi.
 * @purpose Giúp cộng đồng báo cáo từ sai/thiếu nghĩa và giúp admin theo dõi, đánh dấu đã xử lý hoặc bỏ qua các báo lỗi đó.
 * @role Server Actions (Mutation)
 * @usedIn components/words/report-button.tsx, components/admin/reports-table.tsx
 * @flow (1) reportWord: Kiểm tra đăng nhập -> Validate hạng mục & ghi chú bằng Zod -> Kiểm tra từ có quyền xem -> INSERT vào word_reports (bỏ qua nếu đã báo lỗi đang mở) -> Làm mới cache. (2) setReportStatus: Kiểm tra quyền admin -> Kiểm tra trạng thái hợp lệ -> UPDATE status -> Làm mới cache. Cả hai nhận tham số có kiểu (id đã bind sẵn).
 */

// "use server": Mọi hàm export trong file là Server Action, chỉ chạy trên máy chủ.
"use server";

// z (Zod): Thư viện kiểm tra tính hợp lệ của dữ liệu người dùng gửi lên.
import { z } from "zod";
// revalidatePath: Làm mới cache của các trang liên quan sau khi dữ liệu thay đổi.
import { revalidatePath } from "next/cache";
// findVisibleById: Kiểm tra từ có tồn tại và người dùng có quyền xem từ đó hay không.
import { findVisibleById } from "@/lib/data/words";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// REPORT_CATEGORIES: Danh sách các hạng mục báo lỗi hợp lệ; State: Kiểu trả về chuẩn của Server Action.
import { REPORT_CATEGORIES, type State } from "@/lib/definitions";
// requireAdmin, requireUser: Hàm kiểm tra quyền quản trị viên và quyền người dùng đã đăng nhập.
import { requireAdmin, requireUser } from "@/lib/session";

// ReportSchema: Bộ quy tắc Zod kiểm tra dữ liệu form báo lỗi từ vựng.
const ReportSchema = z.object({
  // Hạng mục báo lỗi bắt buộc phải nằm trong danh sách REPORT_CATEGORIES cho phép.
  category: z.enum(REPORT_CATEGORIES, "Vui lòng chọn hạng mục báo lỗi."),
  // Ghi chú thêm (tùy chọn), tự động cắt khoảng trắng và giới hạn tối đa 300 ký tự.
  note: z.string().trim().max(300, "Ghi chú tối đa 300 ký tự."),
});

// reportWord: Server Action cho phép người dùng đã đăng nhập gửi báo lỗi cho một từ cụ thể (wordId).
export async function reportWord(wordId: number, formData: FormData): Promise<State> {
  // Bắt buộc đăng nhập mới được gửi báo lỗi.
  const user = await requireUser();

  // Kiểm tra dữ liệu hạng mục và ghi chú bằng Zod.
  const parsed = ReportSchema.safeParse(Object.fromEntries(formData));
  // Nếu không hợp lệ, trả về lỗi theo từng ô nhập.
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  // Đảm bảo từ cần báo lỗi tồn tại và người dùng này được phép nhìn thấy nó.
  if (!(await findVisibleById(wordId, user.id))) return { message: "Không tìm thấy từ cần báo lỗi." };

  // Thêm báo lỗi mới vào bảng word_reports.
  // ON CONFLICT (word_id, user_id) WHERE status = 'open' DO NOTHING:
  // Nếu người dùng đã có một báo lỗi đang mở ('open') cho chính từ này thì không chèn trùng (count sẽ bằng 0).
  const inserted = await sql`
    INSERT INTO word_reports (word_id, user_id, category, note)
    VALUES (${wordId}, ${user.id}, ${parsed.data.category}, ${parsed.data.note})
    ON CONFLICT (word_id, user_id) WHERE status = 'open' DO NOTHING`;
  // Nếu không chèn được dòng mới nào nghĩa là báo lỗi trước đó vẫn đang chờ xử lý.
  if (inserted.count === 0) return { message: "Bạn đã báo lỗi từ này và báo lỗi đang chờ xử lý." };

  // Làm mới trang hồ sơ cá nhân (nơi xem lịch sử báo lỗi của tôi) và trang quản lý báo lỗi của admin.
  revalidatePath("/profile");
  revalidatePath("/admin/reports");
  return { success: "Cảm ơn bạn! Báo lỗi đã được gửi tới quản trị viên." };
}

// setReportStatus: Server Action dành riêng cho admin để đổi trạng thái báo lỗi sang "đã xử lý" hoặc "bỏ qua".
export async function setReportStatus(id: number, status: "resolved" | "dismissed"): Promise<State> {
  // Bắt buộc phải là quản trị viên mới được đổi trạng thái báo lỗi.
  await requireAdmin();

  // Tham số của Server Action vẫn là dữ liệu từ client, nên kiểm tra lại lúc chạy: chỉ chấp nhận "resolved" hoặc "dismissed".
  if (status !== "resolved" && status !== "dismissed") return { message: "Trạng thái không hợp lệ." };

  // Cập nhật cột status của báo lỗi theo id trong PostgreSQL.
  await sql`UPDATE word_reports SET status = ${status} WHERE id = ${id}`;

  // Làm mới cả trang danh sách báo lỗi của admin lẫn trang hồ sơ của người dùng đã gửi báo lỗi.
  revalidatePath("/admin/reports");
  revalidatePath("/profile");
  return { success: status === "resolved" ? "Đã đánh dấu đã xử lý." : "Đã bỏ qua báo lỗi." };
}
