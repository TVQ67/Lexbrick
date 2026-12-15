/**
 * @summary Khởi tạo và chia sẻ pool kết nối tới cơ sở dữ liệu PostgreSQL (Neon).
 * @purpose Cung cấp đối tượng `sql` để thực thi các câu truy vấn PostgreSQL an toàn (chống SQL injection) trên toàn bộ backend.
 * @role Database Connection (PostgreSQL, Server-only)
 * @usedIn lib/auth.ts, app/seed/route.ts, lib/actions/*, lib/data/*
 * @flow Đọc `POSTGRES_URL` từ biến môi trường -> Kiểm tra xem đã có kết nối trong `globalThis` chưa -> Nếu chưa thì tạo pool `postgres` (tối đa 5 kết nối, bật SSL khi chạy cloud) -> Xuất `sql`.
 */

// Chỉ chạy trên Server để bảo mật chuỗi kết nối POSTGRES_URL (chứa mật khẩu DB)
import "server-only";
// Thư viện `postgres` (postgres.js) hỗ trợ viết SQL bằng template literal sql`SELECT ...` tự động chống SQL Injection
import postgres from "postgres";

// Dùng `globalThis` để giữ nguyên pool kết nối khi Next.js chạy chế độ dev (tránh lỗi "too many connections" khi sửa code liên tục)
const globalForDb = globalThis as unknown as {
  lexbrickSql?: postgres.Sql; // Kết nối PostgreSQL đang mở
};

// Chuỗi kết nối cơ sở dữ liệu lấy từ biến môi trường POSTGRES_URL trong tệp .env
const connectionString = process.env.POSTGRES_URL!;

// Đối tượng `sql` dùng chung để chạy truy vấn PostgreSQL khắp dự án
export const sql: postgres.Sql = (globalForDb.lexbrickSql ??= postgres(connectionString, {
  // Neon PostgreSQL trên cloud bắt buộc mã hóa SSL ("require"); chỉ tắt SSL khi kết nối PostgreSQL cài cục bộ trên máy (@localhost)
  ssl: connectionString.includes("@localhost") ? false : "require",
  // Giới hạn tối đa 5 kết nối mở đồng thời trong pool để phù hợp gói miễn phí/serverless
  max: 5,
  // Tự động đóng kết nối nếu không có truy vấn nào sau 20 giây
  idle_timeout: 20,
  // Bỏ qua các thông báo NOTICE từ PostgreSQL (ví dụ thông báo "bảng đã tồn tại" khi chạy lại /seed)
  onnotice: () => {},
}));
