"use server";

import { revalidatePath } from "next/cache";

import { sql } from "@/lib/db/postgres";

import type { State } from "@/lib/definitions";

import { requireUser } from "@/lib/session";

export async function clearHistoryAction(): Promise<State> {
  const user = await requireUser();

  await sql`DELETE FROM search_history WHERE user_id = ${user.id}`;

  revalidatePath("/history");

  return { success: "Đã xóa toàn bộ lịch sử tra cứu của bạn." };
}
