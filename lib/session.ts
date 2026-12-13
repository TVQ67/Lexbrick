import "server-only";
// cache: trong cùng một yêu cầu, hàm chỉ chạy một lần dù được gọi nhiều chỗ
import { cache } from "react";
// headers: lấy cookie của yêu cầu hiện tại để Better Auth đọc phiên
import { headers } from "next/headers";
// redirect: chuyển hướng người dùng sang trang khác
import { redirect } from "next/navigation";
// auth: đối tượng đăng nhập ở thư mục gốc
import { auth } from "@/lib/auth";
// User: kiểu người dùng đăng nhập
import type { User } from "@/lib/definitions";

// getSessionUser: trả người dùng đang đăng nhập, hoặc null nếu chưa đăng nhập
export const getSessionUser = cache(async (): Promise<User | null> => {
  // hỏi Better Auth phiên hiện tại từ cookie (có truy vấn cơ sở dữ liệu)
  const session = await auth.api.getSession({ headers: await headers() });
  // không có phiên nghĩa là chưa đăng nhập
  if (!session) return null;
  // trả về đúng các trường dự án cần
  return {
    id: Number(session.user.id), // Better Auth trả mã là chuỗi nên đổi sang số
    name: session.user.name, // tên hiển thị
    email: session.user.email, // email
    role: session.user.role === "admin" ? "admin" : "user", // chỉ "admin" mới là quản trị viên
    createdAt: session.user.createdAt, // ngày tạo tài khoản
  };
});

// requireUser: dùng ở trang cần đăng nhập; chưa đăng nhập thì chuyển tới /login
export async function requireUser(): Promise<User> {
  const user = await getSessionUser(); // lấy người dùng hiện tại
  if (!user) redirect("/login"); // chưa đăng nhập thì chuyển hướng (hàm dừng tại đây)
  return user; // đã đăng nhập thì trả về
}

// requireAdmin: dùng ở trang quản trị; không phải quản trị viên thì về trang chủ
export async function requireAdmin(): Promise<User> {
  const user = await requireUser(); // phải đăng nhập trước
  if (user.role !== "admin") redirect("/"); // không phải admin thì về trang chủ
  return user; // là admin thì trả về
}
