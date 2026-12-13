// "use server": mọi hàm export trong tệp này là Server Action, chỉ chạy trên máy chủ
"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db/postgres";
import type { State } from "@/lib/definitions";
import { requireUser } from "@/lib/session";

// clearHistoryAction: xóa toàn bộ lịch sử tra từ của mình
export async function clearHistoryAction(): Promise<State> {
  const user = await requireUser(); // phải đăng nhập

  await sql`DELETE FROM search_history WHERE user_id = ${user.id}`; // chỉ xóa lịch sử của chính mình

  revalidatePath("/history"); // làm mới trang lịch sử
  return { success: "Đã xóa toàn bộ lịch sử tra cứu của bạn." };
}
