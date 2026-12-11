// path: ghép đường dẫn tới tệp từ điển SQLite
import path from "node:path";
// postgres: thư viện kết nối PostgreSQL (Neon), giống khóa học
import postgres from "postgres";
// Database: thư viện đọc tệp SQLite chỉ đọc
import Database from "better-sqlite3";

// globalThis giữ kết nối giữa các lần tải lại nóng khi chạy dev, để không mở thêm kết nối mới
const globalForDb = globalThis as unknown as {
  lexbrickSql?: postgres.Sql; // kết nối PostgreSQL đã mở
  lexbrickDictionary?: Database.Database; // kết nối SQLite đã mở
};

// chuỗi kết nối lấy từ biến môi trường POSTGRES_URL (xem .env.example)
const connectionString = process.env.POSTGRES_URL!;

// sql: dùng để viết truy vấn dạng sql`SELECT ...`; Neon bắt buộc SSL
export const sql: postgres.Sql = (globalForDb.lexbrickSql ??= postgres(connectionString, {
  // chỉ tắt SSL khi thử với PostgreSQL cài ngay trên máy (localhost)
  ssl: connectionString.includes("@localhost") ? false : "require",
  // tối đa 5 kết nối cùng lúc
  max: 5,
  // đóng kết nối nhàn rỗi sau 20 giây
  idle_timeout: 20,
  // bỏ qua các thông báo NOTICE (ví dụ "bảng đã tồn tại, bỏ qua" khi chạy lại /seed)
  onnotice: () => {},
}));

// getDictionary: mở từ điển SQLite lúc cần dùng (mở lười), để trang không tra từ điển không bị lỗi khi chưa có tệp
export function getDictionary(): Database.Database {
  // ??= nghĩa là: nếu chưa mở thì mở rồi nhớ lại, lần sau dùng lại
  return (globalForDb.lexbrickDictionary ??= new Database(
    // turbopackIgnore: báo Next đừng tự đóng gói tệp .db vào mọi route (chỉ 3 route khai báo trong next.config.ts)
    path.join(/*turbopackIgnore: true*/ process.cwd(), "dictionary_en_vi.db"),
    // chỉ đọc, và báo lỗi ngay nếu thiếu tệp
    { readonly: true, fileMustExist: true },
  ));
}
