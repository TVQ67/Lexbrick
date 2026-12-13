// "use server": mọi hàm export trong tệp này là Server Action, chỉ chạy trên máy chủ
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { findVisibleById } from "@/lib/data/words";
import { sql } from "@/lib/db/postgres";
import { REPORT_CATEGORIES, type State } from "@/lib/definitions";
import { getText } from "@/lib/forms";
import { requireAdmin, requireUser } from "@/lib/session";

const ReportSchema = z.object({
  category: z.enum(REPORT_CATEGORIES, "Vui lòng chọn hạng mục báo lỗi."),
  note: z.string().trim().max(300, "Ghi chú tối đa 300 ký tự."),
});

export async function reportWord(wordId: number, _prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();

  const parsed = ReportSchema.safeParse({ category: getText(formData, "category"), note: getText(formData, "note") });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  if (!(await findVisibleById(wordId, user.id))) return { message: "Không tìm thấy từ cần báo lỗi." };

  const inserted = await sql`
    INSERT INTO word_reports (word_id, user_id, category, note)
    VALUES (${wordId}, ${user.id}, ${parsed.data.category}, ${parsed.data.note})
    ON CONFLICT (word_id, user_id) WHERE status = 'open' DO NOTHING`;
  if (inserted.count === 0) return { message: "Bạn đã báo lỗi từ này và báo lỗi đang chờ xử lý." };

  revalidatePath("/profile");
  revalidatePath("/admin/reports");
  return { success: "Cảm ơn bạn! Báo lỗi đã được gửi tới quản trị viên." };
}

export async function setReportStatus(formData: FormData): Promise<State> {
  await requireAdmin();

  const status = getText(formData, "status");
  if (status !== "resolved" && status !== "dismissed") return { message: "Trạng thái không hợp lệ." };

  await sql`UPDATE word_reports SET status = ${status} WHERE id = ${Number(formData.get("id"))}`;

  revalidatePath("/admin/reports");
  revalidatePath("/profile");
  return { success: status === "resolved" ? "Đã đánh dấu đã xử lý." : "Đã bỏ qua báo lỗi." };
}
