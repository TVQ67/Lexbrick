// Các đoạn SQL dùng chung cho nhiều tệp trong lib/data
import "server-only";
import { sql } from "@/lib/db/postgres";

// visible: điều kiện "từ nhìn thấy được" gồm từ chung, từ của chính mình, hoặc từ do quản trị viên thêm
export const visible = (uid: number) => sql`(
  w.created_by IS NULL -- từ chung
  OR w.created_by = ${uid} -- từ của chính mình
  OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin') -- từ do quản trị viên thêm
)`;

// listColumns: các cột của một dòng trong danh sách, gồm thông tin từ, nghĩa ngắn đầu tiên và từ loại đầu tiên
export const listColumns = () => sql`
  w.*, -- mọi cột của bảng words
  (SELECT t.translation FROM translations t WHERE t.word_id = w.id ORDER BY t.id LIMIT 1) AS translation, -- nghĩa ngắn đầu tiên
  (SELECT p.name_vi FROM definitions d JOIN parts_of_speech p ON p.id = d.pos_id -- từ loại đầu tiên
    WHERE d.word_id = w.id ORDER BY d.id LIMIT 1) AS pos_vi`; // dòng cuối không viết chú thích -- vì câu SQL còn nối tiếp trên cùng dòng

// likePattern: biến chữ người dùng gõ thành mẫu ILIKE "%chữ%"; thêm dấu \ trước % _ \ để các ký tự này được hiểu là chữ thường
export const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;
