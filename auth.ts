// betterAuth: hàm tạo cấu hình đăng nhập của Better Auth (kế nhiệm NextAuth, khóa học dùng NextAuth)
import { betterAuth } from "better-auth";
// nextCookies: cho phép Server Action của Next.js ghi cookie đăng nhập
import { nextCookies } from "better-auth/next-js";
// admin: thêm cột role và các hàm quản trị người dùng
import { admin } from "better-auth/plugins";
// PostgresJSDialect: cầu nối để Better Auth dùng chính kết nối postgres của dự án
import { PostgresJSDialect } from "kysely-postgres-js";
// sql: kết nối PostgreSQL dùng chung (app/lib/db.ts)
import { sendResetEmail } from "./app/lib/email";
import { sql } from "./app/lib/db";

// auth: đối tượng đăng nhập dùng khắp dự án (auth.api.signInEmail, auth.api.getSession, ...)
export const auth = betterAuth({
  // khóa bí mật ký cookie, lấy từ biến môi trường AUTH_SECRET
  secret: process.env.AUTH_SECRET,
  // địa chỉ website, dùng khi tạo liên kết (ví dụ đặt lại mật khẩu)
  baseURL: process.env.BETTER_AUTH_URL,
  // lưu người dùng vào cùng cơ sở dữ liệu PostgreSQL với phần còn lại
  database: { dialect: new PostgresJSDialect({ postgres: sql }), type: "postgres" },
  // đăng nhập bằng email và mật khẩu
  emailAndPassword: {
    enabled: true, // bật tính năng này
    minPasswordLength: 6, // mật khẩu tối thiểu 6 ký tự
    maxPasswordLength: 72, // mật khẩu tối đa 72 ký tự
    sendResetPassword: async ({ user, url }) => {
      await sendResetEmail(user.email, url);
    },
  },
  // cấu hình nâng cao
  advanced: {
    // mã người dùng là số nguyên tự tăng, để các bảng riêng (words, saved_words, ...) dùng được khóa ngoại số
    database: { generateId: "serial" },
  },
  // nextCookies phải đứng cuối danh sách plugin
  plugins: [admin(), nextCookies()],
});
