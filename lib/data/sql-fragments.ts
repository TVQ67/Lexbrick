/**
 * @summary Cung cấp các đoạn câu lệnh SQL dùng chung (điều kiện quyền xem từ, cột danh sách từ, mẫu tìm kiếm LIKE) cho các tệp trong lib/data.
 * @purpose Tránh lặp lại cùng một logic SQL ở nhiều nơi, đảm bảo quy tắc hiển thị từ (VISIBLE) và chống lỗi ký tự đặc biệt LIKE luôn nhất quán.
 * @role SQL Helper
 * @usedIn lib/data/history.ts, lib/data/reports.ts, lib/data/saved.ts, lib/data/users.ts, lib/data/words.ts
 * @flow Export các hàm trả về fragment của thư viện postgres (sql`...`) để nhúng trực tiếp vào các câu truy vấn lớn hơn.
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// sql: Đối tượng tạo đoạn SQL an toàn của thư viện postgres.
import { sql } from "@/lib/db/postgres";

// visible: Điều kiện SQL quy định những từ nào một người dùng (uid) được phép nhìn thấy:
// gồm từ chung (created_by IS NULL), từ do chính người đó tạo, hoặc từ do quản trị viên (role = 'admin') tạo.
export const visible = (uid: number) => sql`(
  w.created_by IS NULL
  OR w.created_by = ${uid}
  OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin')
)`;

// listColumns: Các cột chuẩn cần lấy khi hiển thị một dòng từ vựng trong danh sách (gồm toàn bộ cột bảng words, 1 nghĩa ngắn đầu tiên và 1 từ loại đầu tiên).
// Lưu ý: Không đặt comment SQL "--" ở cuối dòng cuối cùng vì đoạn SQL này có thể được nối tiếp trên cùng một dòng ở câu truy vấn gọi nó.
export const listColumns = () => sql`
  w.*,
  (SELECT t.translation FROM translations t WHERE t.word_id = w.id ORDER BY t.id LIMIT 1) AS translation,
  (SELECT p.name_vi FROM definitions d JOIN parts_of_speech p ON p.id = d.pos_id
    WHERE d.word_id = w.id ORDER BY d.id LIMIT 1) AS pos_vi`;

// likePattern: Biến chuỗi người dùng nhập thành mẫu "%chuỗi%" cho toán tử ILIKE.
// Thoát (escape) các ký tự đặc biệt \, %, _ bằng dấu \ phía trước để chúng được hiểu là ký tự bình thường, không phải ký tự đại diện SQL.
export const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;
