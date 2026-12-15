import "server-only";

import { sql } from "@/lib/db/postgres";

export const visible = (uid: number) => sql`(
  w.created_by IS NULL
  OR w.created_by = ${uid}
  OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin')
)`;

export const listColumns = () => sql`
  w.*,
  (SELECT t.translation FROM translations t WHERE t.word_id = w.id ORDER BY t.id LIMIT 1) AS translation,
  (SELECT p.name_vi FROM definitions d JOIN parts_of_speech p ON p.id = d.pos_id
    WHERE d.word_id = w.id ORDER BY d.id LIMIT 1) AS pos_vi`;

export const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;
