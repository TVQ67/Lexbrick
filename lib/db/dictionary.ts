import "server-only";
// path: ghép đường dẫn tới tệp từ điển SQLite
import path from "node:path";
// Database: thư viện đọc tệp SQLite chỉ đọc
import Database from "better-sqlite3";

// globalThis giữ kết nối giữa các lần tải lại nóng khi chạy dev, để không mở thêm kết nối mới
const globalForDb = globalThis as unknown as {
  lexbrickDictionary?: Database.Database; // kết nối SQLite đã mở
};

// getDictionary: mở từ điển SQLite lúc cần dùng (mở lười), để trang không tra từ điển không bị lỗi khi chưa có tệp
export function getDictionary(): Database.Database {
  // ??= nghĩa là: nếu chưa mở thì mở rồi nhớ lại, lần sau dùng lại
  return (globalForDb.lexbrickDictionary ??= new Database(
    // turbopackIgnore: báo Next đừng tự đóng gói tệp .db vào mọi route (chỉ 4 route khai báo trong next.config.ts và app/page.tsx)
    path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "dictionary_en_vi.db"),
    // chỉ đọc, và báo lỗi ngay nếu thiếu tệp
    { readonly: true, fileMustExist: true },
  ));
}
