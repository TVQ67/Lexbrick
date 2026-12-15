/**
 * @summary API Route khởi tạo bảng cơ sở dữ liệu và nạp dữ liệu mẫu ban đầu cho Lexbrick.
 * @purpose Cung cấp endpoint GET `/seed?secret=...` để tự động tạo lược đồ PostgreSQL (các bảng, dữ liệu tra cứu), tài khoản mẫu (admin/user) và từ vựng mẫu khi triển khai mới.
 * @role API Route Handler (Next.js App Router)
 * @usedIn `/seed?secret=<SEED_SECRET>` (gọi thủ công qua trình duyệt hoặc curl khi setup môi trường)
 * @flow Kiểm tra biến môi trường `SEED_SECRET` -> Chạy SQL tạo bảng (`createTablesSql`) -> Băm mật khẩu và tạo tài khoản mẫu nếu chưa tồn tại -> Chạy SQL thêm dữ liệu mẫu (`sampleDataSql`) -> Trả kết quả JSON.
 */

// auth: đối tượng cấu hình Better Auth, dùng để lấy hàm băm mật khẩu (hash) đồng nhất với lúc đăng nhập
import { auth } from "@/lib/auth";
// sql: client kết nối Neon PostgreSQL để chạy câu lệnh SQL
import { sql } from "@/lib/db/postgres";
// sampleAccounts, sampleDataSql: danh sách tài khoản mẫu và câu lệnh SQL chèn dữ liệu từ vựng/lịch sử mẫu
import { sampleAccounts, sampleDataSql } from "@/lib/db/sample-data";
// createTablesSql: câu lệnh SQL tạo toàn bộ bảng và bảng tra cứu (loại từ, ...)
import { createTablesSql } from "@/lib/db/schema";

// GET /seed?secret=...: Next.js tự động chạy hàm này khi có yêu cầu HTTP GET tới /seed
export async function GET(request: Request) {
  // Đọc giá trị tham số `?secret=` trên URL của yêu cầu
  const secret = new URL(request.url).searchParams.get("secret");
  // Bảo vệ endpoint: từ chối nếu chưa cấu hình SEED_SECRET trên server hoặc secret truyền lên không khớp
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    // Trả HTTP 403 (Forbidden) dạng JSON
    return Response.json({ message: "Không được phép." }, { status: 403 });
  }

  try {
    // sql.unsafe: thực thi chuỗi SQL chứa nhiều câu lệnh tạo bảng cùng lúc
    await sql.unsafe(createTablesSql);

    // Lấy ngữ cảnh nội bộ của Better Auth để dùng đúng thuật toán băm mật khẩu (hash) khi đăng nhập kiểm tra lại
    const context = await auth.$context;
    // Duyệt từng tài khoản mẫu (admin, user...) để tạo trong bảng "user" và "account"
    for (const account of sampleAccounts) {
      // Kiểm tra xem email đã tồn tại chưa; destructuring [existing] lấy dòng đầu tiên
      const [existing] = await sql`SELECT id FROM "user" WHERE email = ${account.email}`;
      // Nếu tài khoản đã có thì bỏ qua để chạy lại /seed nhiều lần không bị trùng dữ liệu
      if (existing) continue;
      // Băm mật khẩu dạng chữ thường thành chuỗi hash an toàn trước khi lưu vào DB
      const passwordHash = await context.password.hash(account.password);
      // Chèn người dùng mới vào bảng "user" và nhận lại cột id vừa được tạo (RETURNING id)
      const [user] = await sql<{ id: number }[]>`
        INSERT INTO "user" (name, email, "emailVerified", role)
        VALUES (${account.name}, ${account.email}, TRUE, ${account.role}) RETURNING id`;
      // Gắn mật khẩu đã băm vào bảng "account"; providerId = 'credential' nghĩa là đăng nhập bằng email + mật khẩu
      await sql`
        INSERT INTO "account" ("accountId", "providerId", "userId", password, "updatedAt")
        VALUES (${String(user.id)}, 'credential', ${user.id}, ${passwordHash}, CURRENT_TIMESTAMP)`;
    }

    // Chạy SQL thêm các từ vựng mẫu, danh sách từ đã lưu và lịch sử tra cứu mẫu
    await sql.unsafe(sampleDataSql);
    // Trả thông báo thành công dạng JSON (HTTP 200)
    return Response.json({ message: "Đã tạo dữ liệu mẫu. Hãy xóa biến SEED_SECRET sau khi dùng." });
  } catch (error) {
    // Nếu có lỗi bất kỳ trong quá trình seed, trả HTTP 500 kèm nội dung lỗi để dễ gỡ lỗi
    return Response.json({ message: "Seed thất bại.", error: String(error) }, { status: 500 });
  }
}
