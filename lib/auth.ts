/**
 * @summary Cấu hình trung tâm cho hệ thống xác thực người dùng bằng thư viện Better Auth.
 * @purpose Quản lý việc đăng ký, đăng nhập bằng email/mật khẩu, phân quyền admin, gửi email đặt lại mật khẩu và lưu phiên vào PostgreSQL.
 * @role Auth Config (Server-only)
 * @usedIn lib/session.ts, app/api/auth/[...all]/route.ts, app/seed/route.ts, lib/actions/auth.ts, lib/actions/admin.ts
 * @flow Nhận cấu hình secret & baseURL -> Kết nối PostgreSQL qua Kysely dialect -> Bật đăng nhập email/password và gửi mail reset -> Dùng ID số tự tăng -> Kích hoạt plugin admin và nextCookies.
 */

// Đánh dấu tệp này chỉ được phép chạy trên Server; nếu lỡ import vào Client Component sẽ báo lỗi ngay lúc build
import "server-only";
// betterAuth: hàm chính tạo đối tượng xác thực (tương tự NextAuth, chịu trách nhiệm tạo API đăng nhập, đăng ký, quản lý cookie)
import { betterAuth } from "better-auth";
// nextCookies: plugin giúp các Server Action của Next.js có thể tự động đọc và ghi cookie phiên đăng nhập
import { nextCookies } from "better-auth/next-js";
// admin: plugin bổ sung cột `role` (vai trò) và các chức năng quản trị tài khoản (như khóa/xóa người dùng)
import { admin } from "better-auth/plugins";
// PostgresJSDialect: bộ chuyển đổi (adapter) giúp Better Auth giao tiếp được với thư viện `postgres` mà dự án đang dùng
import { PostgresJSDialect } from "kysely-postgres-js";
// Kết nối PostgreSQL dùng chung của dự án
import { sql } from "@/lib/db/postgres";
// Hàm gửi email đặt lại mật khẩu qua dịch vụ Resend
import { sendResetEmail } from "@/lib/email";

// Khởi tạo và xuất đối tượng `auth` để gọi các API như auth.api.signInEmail, auth.api.getSession, ...
export const auth = betterAuth({
  // Khóa bí mật dùng để ký và mã hóa cookie phiên, đọc từ biến môi trường AUTH_SECRET (tránh bị giả mạo cookie)
  secret: process.env.AUTH_SECRET,
  // Địa chỉ gốc của ứng dụng (ví dụ http://localhost:3000), dùng để tạo đường link hợp lệ trong email đặt lại mật khẩu
  baseURL: process.env.BETTER_AUTH_URL,
  // Cấu hình cơ sở dữ liệu: tái sử dụng pool kết nối PostgreSQL thay vì mở kết nối mới
  database: { dialect: new PostgresJSDialect({ postgres: sql }), type: "postgres" },
  // Bật phương thức đăng nhập truyền thống bằng email và mật khẩu
  emailAndPassword: {
    enabled: true, // Cho phép đăng nhập/đăng ký bằng email & mật khẩu
    minPasswordLength: 6, // Yêu cầu mật khẩu dài tối thiểu 6 ký tự
    // Hàm callback được Better Auth tự động gọi khi người dùng bấm "Quên mật khẩu"
    sendResetPassword: async ({ user, url }) => {
      // Gửi email chứa đường link đặt lại mật khẩu tới địa chỉ email của người dùng
      await sendResetEmail(user.email, url);
    },
  },
  // Các tùy chỉnh nâng cao cho cơ sở dữ liệu
  advanced: {
    // Yêu cầu Better Auth dùng ID kiểu số nguyên tự tăng (serial: 1, 2, 3...) thay vì chuỗi ngẫu nhiên, để dễ làm khóa ngoại với các bảng từ vựng
    database: { generateId: "serial" },
  },
  // Danh sách plugin mở rộng: lưu ý `nextCookies()` bắt buộc phải đặt ở cuối cùng theo tài liệu của Better Auth
  plugins: [admin(), nextCookies()],
});
