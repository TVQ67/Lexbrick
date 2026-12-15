/**
 * @summary Các hàm kiểm tra phiên đăng nhập và phân quyền thực tế trên Server (kết hợp React cache).
 * @purpose Cung cấp nguồn sự thật về người dùng đang đăng nhập cho Server Component, Route Handler và Server Action, thay cho kiểm tra cookie sơ bộ ở proxy.ts.
 * @role Auth/Session Guard (Server-only)
 * @usedIn app/admin/*, app/history/page.tsx, app/profile/page.tsx, app/saved/*, app/word/[headword]/page.tsx, app/words/*, app/api/suggest/route.ts, components/layout/app-sidebar.tsx, lib/actions/*
 * @flow `getSessionUser`: đọc headers -> gọi `auth.api.getSession` (được `cache` trong 1 request) -> trả về `User | null`. `requireUser`/`requireAdmin`: gọi `getSessionUser`, nếu không đạt thì `redirect`.
 */

// Ngăn không cho import tệp này vào Client Component vì có đọc cookie/database trên server
import "server-only";
// cache của React: ghi nhớ kết quả trong phạm vi 1 request HTTP, dù gọi getSessionUser() ở nhiều component khác nhau cũng chỉ truy vấn DB 1 lần
import { cache } from "react";
// headers: hàm của Next.js để lấy HTTP headers (trong đó có cookie) của yêu cầu hiện tại
import { headers } from "next/headers";
// redirect: hàm của Next.js dùng để chuyển hướng ngay lập tức sang trang khác trên server
import { redirect } from "next/navigation";
// Đối tượng Better Auth đã cấu hình ở lib/auth.ts
import { auth } from "@/lib/auth";
// Kiểu dữ liệu User của dự án
import type { User } from "@/lib/definitions";

// Lấy thông tin người dùng đang đăng nhập (trả về null nếu là khách chưa đăng nhập), bọc cache() để tối ưu hiệu năng
export const getSessionUser = cache(async (): Promise<User | null> => {
  // Hỏi Better Auth xem cookie gửi lên có khớp với phiên hợp lệ trong PostgreSQL hay không
  const session = await auth.api.getSession({ headers: await headers() });
  // Không có phiên hợp lệ nghĩa là chưa đăng nhập hoặc phiên đã hết hạn
  if (!session) return null;
  // Chuyển đổi dữ liệu phiên về đúng cấu trúc User gọn nhẹ mà dự án cần
  return {
    id: Number(session.user.id), // Better Auth trả về id dạng chuỗi nên ép sang kiểu số để khớp khóa ngoại DB
    name: session.user.name, // Tên hiển thị của người dùng
    email: session.user.email, // Địa chỉ email đăng nhập
    role: session.user.role === "admin" ? "admin" : "user", // Chuẩn hóa vai trò: chỉ "admin" mới có quyền quản trị, còn lại là "user"
    createdAt: session.user.createdAt, // Thời điểm tạo tài khoản
  };
});

// Dùng ở các trang hoặc Server Action bắt buộc phải đăng nhập; nếu chưa đăng nhập thì chuyển thẳng tới /login
export async function requireUser(): Promise<User> {
  const user = await getSessionUser(); // Kiểm tra phiên đăng nhập hiện tại
  if (!user) redirect("/login"); // Chưa đăng nhập -> chuyển hướng sang /login (hàm redirect tự ngắt luồng chạy tại đây)
  return user; // Đã đăng nhập -> trả về thông tin người dùng
}

// Dùng ở khu vực quản trị; bắt buộc phải đăng nhập VÀ có vai trò "admin", nếu không phải admin thì đưa về trang chủ
export async function requireAdmin(): Promise<User> {
  const user = await requireUser(); // Bước 1: đảm bảo đã đăng nhập
  if (user.role !== "admin") redirect("/"); // Bước 2: không phải admin -> chuyển về trang chủ "/"
  return user; // Đúng là admin -> trả về thông tin admin
}
