// auth: đối tượng đăng nhập, dùng để băm mật khẩu và tạo tài khoản mẫu
import { auth } from "@/lib/auth";
import { sql } from "@/lib/db/postgres";
// createTablesSql, sampleDataSql, sampleAccounts: câu SQL tạo bảng, dữ liệu mẫu và hai tài khoản mẫu
import { sampleAccounts, sampleDataSql } from "@/lib/db/sample-data";
import { createTablesSql } from "@/lib/db/schema";

// GET /seed?secret=...: tạo bảng và dữ liệu mẫu (kiểu /seed của khóa học Next.js)
export async function GET(request: Request) {
  // lấy giá trị ?secret= trong địa chỉ
  const secret = new URL(request.url).searchParams.get("secret");
  // chỉ chạy khi đã đặt SEED_SECRET và giá trị gửi lên khớp
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return Response.json({ message: "Không được phép." }, { status: 403 }); // sai hoặc thiếu secret
  }

  try {
    await sql.unsafe(createTablesSql); // tạo bảng và dữ liệu tra cứu (nhiều lệnh trong một lần gọi)

    // ngữ cảnh của Better Auth: chỉ dùng để băm mật khẩu đúng kiểu mà lúc đăng nhập Better Auth sẽ kiểm tra
    const context = await auth.$context;
    for (const account of sampleAccounts) {
      // bỏ qua nếu tài khoản đã có (chạy lại /seed nhiều lần không nhân đôi)
      const [existing] = await sql`SELECT id FROM "user" WHERE email = ${account.email}`;
      if (existing) continue;
      // băm mật khẩu
      const passwordHash = await context.password.hash(account.password);
      // tạo người dùng bằng SQL thường (không dùng signUpEmail để khỏi đăng nhập thay người đang mở /seed)
      const [user] = await sql<{ id: number }[]>`
        INSERT INTO "user" (name, email, "emailVerified", role)
        VALUES (${account.name}, ${account.email}, TRUE, ${account.role}) RETURNING id`;
      // gắn mật khẩu: providerId credential nghĩa là đăng nhập bằng email và mật khẩu
      await sql`
        INSERT INTO "account" ("accountId", "providerId", "userId", password, "updatedAt")
        VALUES (${String(user.id)}, 'credential', ${user.id}, ${passwordHash}, CURRENT_TIMESTAMP)`;
    }

    await sql.unsafe(sampleDataSql); // thêm từ mẫu, từ đã lưu và lịch sử mẫu
    return Response.json({ message: "Đã tạo dữ liệu mẫu. Hãy xóa biến SEED_SECRET sau khi dùng." }); // báo thành công
  } catch (error) {
    // báo lỗi để người làm đồ án biết nguyên nhân
    return Response.json({ message: "Seed thất bại.", error: String(error) }, { status: 500 });
  }
}
