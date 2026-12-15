/**
 * @summary Tự động lấy ảnh minh họa cho từ vựng từ Wikipedia REST API và lưu cache vào PostgreSQL.
 * @purpose Hiển thị hình ảnh minh họa sinh động cho từ vựng mà không phải gọi lại API Wikipedia ở những lần xem sau.
 * @role Server Data Query
 * @usedIn app/word/[headword]/page.tsx, components/words/word-of-the-day.tsx
 * @flow Kiểm tra cờ image_checked -> Nếu chưa kiểm tra thì gọi API Wikipedia (timeout 4 giây) -> Nếu có kết quả dứt khoát (có ảnh hoặc 404/không có ảnh) thì UPDATE bảng words để lần sau dùng luôn; nếu lỗi mạng tạm thời thì bỏ qua để lần sau thử lại.
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// Word: Kiểu dữ liệu của một từ vựng trong bảng words.
import type { Word } from "@/lib/definitions";

// wikipediaThumbnail: Gọi API tóm tắt của Wikipedia để lấy URL ảnh đại diện (thumbnail).
// Giá trị trả về có 3 trạng thái:
// - string: URL ảnh tìm được
// - null: Wikipedia chắc chắn không có ảnh (404 hoặc không phải bài viết chuẩn) -> đánh dấu đã kiểm tra
// - undefined: Lỗi mạng hoặc quá thời gian -> chưa đánh dấu để lần sau thử lại
async function wikipediaThumbnail(headword: string): Promise<string | null | undefined> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(headword)}`,
      {
        // Wikipedia yêu cầu khai báo User-Agent hợp lệ khi gọi API.
        headers: { "User-Agent": "Lexbrick/1.0", Accept: "application/json" },
        // Đặt giới hạn chờ tối đa 4 giây để không làm chậm trang nếu Wikipedia phản hồi lâu.
        signal: AbortSignal.timeout(4000),
        // Không dùng cache HTTP của Next.js vì kết quả sẽ được lưu trực tiếp vào PostgreSQL.
        cache: "no-store",
      },
    );
    // 404 nghĩa là không có bài viết Wikipedia cho từ này.
    if (res.status === 404) return null;
    // Các lỗi HTTP khác (500, 429...) coi là lỗi tạm thời, trả undefined để lần sau thử lại.
    if (!res.ok) return undefined;
    const data = await res.json();
    // Chỉ lấy ảnh nếu bài viết là loại "standard" (tránh trang định hướng disambiguation).
    return data.type === "standard" ? (data.thumbnail?.source ?? null) : null;
  } catch {
    // Mất mạng hoặc hết thời gian 4 giây -> trả undefined để lần sau thử lại.
    return undefined;
  }
}

// ensureImage: Đảm bảo từ đã được kiểm tra ảnh; nếu chưa thì hỏi Wikipedia và lưu kết quả vào DB.
export async function ensureImage(word: Word): Promise<Word> {
  // Nếu đã kiểm tra trước đó rồi thì trả về luôn, không gọi API nữa.
  if (word.image_checked) return word;
  // Hỏi Wikipedia lấy URL ảnh.
  const url = await wikipediaThumbnail(word.headword);
  // Nếu lỗi tạm thời (undefined), trả về từ hiện tại và giữ image_checked = false.
  if (url === undefined) return word;
  // Lưu URL ảnh (hoặc null) và bật cờ image_checked = TRUE vào bảng words.
  await sql`UPDATE words SET image_url = ${url}, image_checked = TRUE WHERE id = ${word.id}`;
  // Trả về bản sao mới của word đã cập nhật thông tin ảnh.
  return { ...word, image_url: url, image_checked: true };
}
