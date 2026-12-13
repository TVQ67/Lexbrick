// Lấy ảnh minh họa của từ từ Wikipedia
import "server-only";
import { sql } from "@/lib/db/postgres";
import type { Word } from "@/lib/definitions";

// wikipediaThumbnail: lấy ảnh đại diện từ Wikipedia
// trả về địa chỉ ảnh, null nếu Wikipedia không có ảnh, undefined nếu lỗi tạm thời (lần sau thử lại)
async function wikipediaThumbnail(headword: string): Promise<string | null | undefined> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(headword)}`, // địa chỉ API tóm tắt của Wikipedia
      {
        headers: { "User-Agent": "Lexbrick/1.0", Accept: "application/json" }, // Wikipedia yêu cầu khai báo User-Agent
        signal: AbortSignal.timeout(4000), // chờ tối đa 4 giây
        cache: "no-store", // không lưu đệm kết quả
      },
    );
    if (res.status === 404) return null; // không có trang này
    if (!res.ok) return undefined; // lỗi khác thì thử lại lần sau
    const data = await res.json(); // đọc kết quả JSON
    return data.type === "standard" ? (data.thumbnail?.source ?? null) : null; // chỉ nhận trang bài viết thường
  } catch {
    return undefined; // mất mạng hoặc quá thời gian thì thử lại lần sau
  }
}

// ensureImage: nếu từ chưa kiểm tra ảnh thì hỏi Wikipedia và lưu kết quả
export async function ensureImage(word: Word): Promise<Word> {
  if (word.image_checked) return word; // đã kiểm tra rồi
  const url = await wikipediaThumbnail(word.headword); // hỏi Wikipedia
  if (url === undefined) return word; // lỗi tạm thời, chưa đánh dấu đã kiểm tra
  await sql`UPDATE words SET image_url = ${url}, image_checked = TRUE WHERE id = ${word.id}`; // lưu kết quả
  return { ...word, image_url: url, image_checked: true }; // trả từ với thông tin ảnh mới
}
