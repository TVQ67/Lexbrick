import "server-only";
// postgres: thư viện kết nối PostgreSQL (Neon), giống khóa học
import postgres from "postgres";

// globalThis giữ kết nối giữa các lần tải lại nóng khi chạy dev, để không mở thêm kết nối mới
const globalForDb = globalThis as unknown as {
  lexbrickSql?: postgres.Sql; // kết nối PostgreSQL đã mở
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
