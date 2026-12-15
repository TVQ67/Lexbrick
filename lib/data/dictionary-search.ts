/**
 * @summary Tìm kiếm từ tiếng Anh theo nghĩa tiếng Việt và gợi ý từ gần đúng khi người dùng gõ sai chính tả.
 * @purpose Khai thác kho từ điển SQLite đóng gói sẵn (chỉ đọc) cho tính năng tra ngược Việt -> Anh (/search) và gợi ý "Có phải bạn muốn tìm..." khi tra từ không có.
 * @role Server Data Query
 * @usedIn app/search/page.tsx, app/word/[headword]/page.tsx
 * @flow (1) searchByMeaning: Chuẩn hóa từ khóa -> Truy vấn SQLite xếp hạng (khớp chính xác > bắt đầu bằng > chứa) -> Gom tối đa 20 từ, mỗi từ tối đa 2 nghĩa. (2) similarWords: Nạp cache danh sách từ đơn từ SQLite -> Tính khoảng cách Damerau-Levenshtein -> Trả về tối đa 5 từ gần nhất.
 */

// "server-only": Chỉ chạy trên máy chủ vì cần đọc file SQLite cục bộ.
import "server-only";
// damerauLevenshtein: Thuật toán tính số bước sửa lỗi chính tả giữa 2 chuỗi (thêm, xóa, thay ký tự, hoặc đảo chỗ 2 ký tự liền kề).
import damerauLevenshtein from "damerau-levenshtein";
// getDictionary: Mở kết nối chỉ đọc tới file từ điển dictionary_en_vi.db (SQLite).
import { getDictionary } from "@/lib/db/dictionary";
// MeaningResult: Kiểu kết quả trả về cho trang tìm kiếm Việt -> Anh.
import type { MeaningResult } from "@/lib/definitions";

// searchByMeaning: Tìm các từ tiếng Anh có nghĩa tiếng Việt khớp với chuỗi query; ưu tiên khớp toàn bộ nghĩa, rồi bắt đầu bằng, rồi chứa bên trong.
export function searchByMeaning(query: string): MeaningResult[] {
  // Chuyển sang chữ thường và loại bỏ ký tự đại diện LIKE (% và _) để tránh người dùng nhập nhầm làm hỏng mẫu tìm kiếm.
  const lower = query.toLowerCase().replace(/[%_]/g, "");
  if (!lower) return [];
  // SQLite mặc định chỉ bỏ phân biệt hoa/thường cho chữ cái ASCII không dấu, nên tạo thêm bản viết hoa chữ cái đầu (ví dụ "đất" -> "Đất") để tìm tiếng Việt có dấu chính xác hơn.
  const upper = lower.charAt(0).toUpperCase() + lower.slice(1);

  // Chạy truy vấn SQLite với tham số dấu ? (parameterized query) để chống SQL injection.
  const rows = getDictionary()
    .prepare(
      `SELECT w.word, d.definition,
         CASE WHEN d.definition IN (?, ?, ?, ?) THEN 0
              WHEN d.definition LIKE ? OR d.definition LIKE ? THEN 1
              ELSE 2 END AS rank
       FROM definitions d
       JOIN word_definitions wd ON wd.definition_id = d.id
       JOIN words w ON w.id = wd.word_id
       WHERE w.lang_code = 'en' AND (d.definition LIKE ? OR d.definition LIKE ?)
       ORDER BY rank, length(d.definition), length(w.word)
       LIMIT 300`,
    )
    .all(lower, upper, `${lower}.`, `${upper}.`, `${lower}%`, `${upper}%`, `%${lower}%`, `%${upper}%`) as { word: string; definition: string }[];

  // Dùng Map để gom nhiều nghĩa của cùng một từ tiếng Anh lại với nhau.
  const results = new Map<string, string[]>();
  for (const row of rows) {
    const word = row.word.toLowerCase();
    // Giới hạn trả về tối đa 20 từ khác nhau.
    if (!results.has(word) && results.size >= 20) continue;
    const definitions = results.get(word) ?? [];
    // Mỗi từ chỉ giữ tối đa 2 nghĩa tiêu biểu cho gọn giao diện.
    if (definitions.length < 2) definitions.push(row.definition);
    results.set(word, definitions);
  }
  // Chuyển Map thành mảng các object { word, definitions }.
  return [...results].map(([word, definitions]) => ({ word, definitions }));
}

// Biến cache trong bộ nhớ (module-level): lưu danh sách toàn bộ từ đơn kèm số lượng nghĩa, chỉ nạp 1 lần cho mỗi instance server.
let singleWords: { word: string; senses: number }[] | null = null;

// similarWords: Tìm tối đa 5 từ tiếng Anh gần giống nhất với từ khóa bị gõ sai (dùng thuật toán Damerau-Levenshtein).
export function similarWords(keyword: string): string[] {
  // Chỉ gợi ý sửa lỗi chính tả cho từ đơn (không chứa khoảng trắng).
  if (keyword.includes(" ")) return [];
  try {
    // Toán tử ??= chỉ chạy truy vấn nạp danh sách từ đơn từ SQLite nếu biến singleWords đang là null.
    singleWords ??= getDictionary()
      .prepare(
        `SELECT lower(w.word) AS word, COUNT(wd.definition_id) AS senses
         FROM words w LEFT JOIN word_definitions wd ON wd.word_id = w.id
         WHERE w.lang_code = 'en' AND w.word NOT LIKE '% %'
         GROUP BY lower(w.word)`,
      )
      .all() as { word: string; senses: number }[];
  } catch {
    // Nếu chưa có file từ điển hoặc đọc lỗi thì trả về mảng rỗng thay vì làm sập trang.
    return [];
  }

  // Từ dài (>= 5 ký tự) cho phép sai tối đa 2 bước; từ ngắn chỉ cho phép sai 1 bước để tránh gợi ý lạc đề.
  const maxDistance = keyword.length >= 5 ? 2 : 1;
  const found: { word: string; senses: number; distance: number }[] = [];
  for (const entry of singleWords) {
    // Bỏ qua chính từ đó hoặc các từ có độ dài chênh lệch quá 2 ký tự (lọc nhanh trước khi chạy thuật toán).
    if (entry.word === keyword || Math.abs(entry.word.length - keyword.length) > 2) continue;
    // Tính số bước chỉnh sửa (khoảng cách Damerau-Levenshtein) giữa từ khóa và từ trong từ điển.
    const distance = damerauLevenshtein(keyword, entry.word).steps;
    if (distance <= maxDistance) found.push({ ...entry, distance });
  }
  // Sắp xếp: từ có ít lỗi nhất lên trước; nếu bằng nhau thì ưu tiên từ phổ biến hơn (có nhiều nghĩa hơn).
  found.sort((a, b) => a.distance - b.distance || b.senses - a.senses);
  // Chỉ lấy 5 gợi ý tốt nhất.
  return found.slice(0, 5).map((entry) => entry.word);
}
