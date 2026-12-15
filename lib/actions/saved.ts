"use server";

import { revalidatePath } from "next/cache";

import { findVisibleById } from "@/lib/data/words";

import { sql } from "@/lib/db/postgres";

import type { State } from "@/lib/definitions";

import { requireUser } from "@/lib/session";

export async function toggleSaveAction(wordId: number): Promise<State> {
  const user = await requireUser();

  const word = await findVisibleById(wordId, user.id);
  if (!word) return { message: "Không thể lưu: từ không tồn tại hoặc bạn không có quyền xem." };

  const removed = await sql`
    DELETE FROM saved_words WHERE user_id = ${user.id} AND word_id = ${word.id}`;

  let saved = false;
  if (removed.count === 0) {
    await sql`
      INSERT INTO saved_words (user_id, word_id) VALUES (${user.id}, ${word.id})
      ON CONFLICT DO NOTHING`;
    saved = true;
  }

  revalidatePath("/saved");
  revalidatePath("/word/[headword]", "page");

  return { success: saved ? `Đã lưu từ “${word.headword}”.` : `Đã bỏ lưu từ “${word.headword}”.` };
}
