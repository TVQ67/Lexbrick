/**
 * @summary Chặn và điều hướng các request trước khi vào trang dựa trên cookie đăng nhập.
 * @purpose Bảo vệ sơ bộ các trang riêng tư (chưa đăng nhập thì đẩy về /login) và tránh người đã đăng nhập quay lại trang /login hoặc /register.
 * @role Proxy/Middleware (Next.js 16 gọi middleware là proxy)
 * @usedIn Tự động chạy bởi Next.js cho mọi đường dẫn khớp với `config.matcher` (/login, /register, /saved, /history, /profile, /words, /admin)
 * @flow Đọc URL và cookie phiên -> Kiểm tra đã có cookie chưa -> Nếu đã đăng nhập mà vào /login hoặc /register thì chuyển về trang chủ -> Nếu chưa đăng nhập mà vào trang cần quyền thì chuyển sang /login kèm callbackUrl -> Còn lại cho đi tiếp.
 */

// NextResponse: đối tượng dùng để tạo phản hồi chuyển hướng (redirect) hoặc cho request đi tiếp
// NextRequest: kiểu dữ liệu đại diện cho yêu cầu HTTP mà trình duyệt gửi lên server
import { NextResponse, type NextRequest } from "next/server";
// getSessionCookie: hàm của thư viện Better Auth giúp đọc nhanh xem trình duyệt có gửi kèm cookie phiên đăng nhập hay không (chưa cần gọi DB)
import { getSessionCookie } from "better-auth/cookies";

// Hàm proxy: Next.js 16 tự động chạy hàm này trước khi render các trang nằm trong danh sách matcher bên dưới (các bản Next cũ gọi là middleware)
export function proxy(request: NextRequest) {
  // Tách phần đường dẫn chính (pathname, ví dụ "/saved") và chuỗi tham số (search, ví dụ "?page=2") từ URL người dùng đang truy cập
  const { pathname, search } = request.nextUrl;
  // Ép kiểu sang boolean (true/false): chỉ kiểm tra xem có cookie đăng nhập hay không (kiểm tra thật và sâu hơn với database nằm ở lib/session.ts)
  const loggedIn = Boolean(getSessionCookie(request));
  // Kiểm tra xem người dùng có đang truy cập trang đăng nhập hoặc đăng ký hay không
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // Nếu đã có cookie đăng nhập mà lại vào /login hoặc /register thì chuyển hướng thẳng về trang chủ "/"
  if (loggedIn && isAuthPage) return NextResponse.redirect(new URL("/", request.url));
  // Nếu chưa có cookie đăng nhập mà lại vào các trang riêng tư (không phải trang auth) thì đẩy sang trang /login
  if (!loggedIn && !isAuthPage) {
    // Tạo URL đích là /login dựa trên địa chỉ gốc của website
    const loginUrl = new URL("/login", request.url);
    // Gắn thêm tham số ?callbackUrl=... để sau khi đăng nhập thành công, hệ thống đưa người dùng quay lại đúng trang họ vừa định vào
    loginUrl.searchParams.set("callbackUrl", pathname + search); // gắn đường dẫn đang vào
    return NextResponse.redirect(loginUrl); // Trả về lệnh chuyển hướng trình duyệt sang trang đăng nhập
  }
  // Các trường hợp hợp lệ còn lại thì cho request đi tiếp vào trang bình thường
  return NextResponse.next();
}

// Cấu hình matcher: chỉ định rõ những đường dẫn nào sẽ đi qua hàm proxy ở trên (giúp không chạy thừa ở trang chủ hay API công khai)
export const config = {
  matcher: [
    "/login", // Trang đăng nhập
    "/register", // Trang đăng ký
    "/saved/:path*", // Trang từ đã lưu và các đường dẫn con bên trong
    "/history/:path*", // Trang lịch sử tra cứu và các đường dẫn con
    "/profile/:path*", // Trang hồ sơ cá nhân và các đường dẫn con
    "/words/:path*", // Trang quản lý từ vựng riêng của người dùng
    "/admin/:path*", // Khu vực quản trị viên
  ],
};
