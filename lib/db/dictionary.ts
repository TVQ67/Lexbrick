/**
 * @summary Mở và giữ kết nối tới tệp cơ sở dữ liệu từ điển SQLite (`dictionary_en_vi.db` ở thư mục gốc dự án) ở chế độ chỉ đọc.
 * @purpose Cho phép tra cứu nhanh hơn 100.000 từ Anh-Việt đóng gói sẵn trong dự án mà không tốn tài nguyên mở lại tệp nhiều lần.
 * @role Database Connection (SQLite, Server-only)
 * @usedIn lib/data/words.ts, lib/data/word-import.ts, lib/data/dictionary-search.ts
 * @flow Kiểm tra xem kết nối SQLite đã lưu trong `globalThis` chưa -> Nếu chưa thì dùng `better-sqlite3` mở tệp ở chế độ `readonly` -> Trả về đối tượng `Database` dùng chung.
 */

// Chỉ cho phép chạy trên Server vì cần đọc tệp vật lý `dictionary_en_vi.db` ở thư mục gốc dự án bằng Node.js
import "server-only";
// path: module có sẵn của Node.js giúp nối đường dẫn tệp tương thích cả Windows lẫn Linux
import path from "node:path";
// Database: thư viện `better-sqlite3` giúp đọc tệp SQLite đồng bộ với tốc độ rất cao
import Database from "better-sqlite3";

// Lưu tham chiếu kết nối vào `globalThis` để khi Next.js tải lại nóng (Hot Reload) lúc code dev, không bị mở thừa nhiều kết nối SQLite
const globalForDb = globalThis as unknown as {
  lexbrickDictionary?: Database.Database; // Kết nối SQLite đã mở trước đó (nếu có)
};

// Hàm mở lười (lazy-load): chỉ thực sự mở tệp dictionary_en_vi.db khi có hàm gọi tới getDictionary()
export function getDictionary(): Database.Database {
  // Toán tử ??= (Nullish coalescing assignment): nếu chưa có kết nối thì tạo mới và gán vào globalForDb, lần sau dùng lại luôn
  return (globalForDb.lexbrickDictionary ??= new Database(
    // Chú thích /*turbopackIgnore: true*/ báo cho Next.js không tự động đóng gói tệp .db vào mọi route (chỉ đóng gói vào các route khai báo trong next.config.ts)
    path.join(/*turbopackIgnore: true*/ process.cwd(), "dictionary_en_vi.db"),
    // readonly: chỉ đọc (không cho sửa tệp từ điển); fileMustExist: báo lỗi ngay nếu thiếu tệp .db
    { readonly: true, fileMustExist: true },
  ));
}
