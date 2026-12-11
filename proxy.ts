// NextResponse: tạo phản hồi chuyển hướng; NextRequest: kiểu của yêu cầu gửi tới
import { NextResponse, type NextRequest } from "next/server";
// getSessionCookie: đọc cookie đăng nhập mà không cần hỏi cơ sở dữ liệu
import { getSessionCookie } from "better-auth/cookies";

// proxy: chạy trước các trang trong matcher (Next 16 gọi là Proxy, tên cũ là middleware)
export function proxy(request: NextRequest) {
  // tách đường dẫn và phần ?query của địa chỉ đang vào
  const { pathname, search } = request.nextUrl;
  // có cookie đăng nhập hay không (chỉ kiểm tra sơ bộ, kiểm tra thật nằm trong app/lib/session.ts)
  const loggedIn = Boolean(getSessionCookie(request));
  // đây có phải trang đăng nhập hoặc đăng ký không
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // đã đăng nhập mà vào trang đăng nhập hoặc đăng ký thì đưa về trang chủ
  if (loggedIn && isAuthPage) return NextResponse.redirect(new URL("/", request.url));
  // chưa đăng nhập mà vào trang cần đăng nhập thì đưa tới /login và nhớ trang đang muốn vào
  if (!loggedIn && !isAuthPage) {
    // callbackUrl: sau khi đăng nhập xong sẽ quay lại đúng trang này
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname + search); // gắn đường dẫn đang vào
    return NextResponse.redirect(loginUrl); // chuyển hướng
  }
  // các trường hợp còn lại cho đi tiếp
  return NextResponse.next();
}

// matcher: danh sách đường dẫn mà proxy được chạy
export const config = {
  matcher: [
    "/login", // trang đăng nhập
    "/register", // trang đăng ký
    "/saved/:path*", // từ đã lưu
    "/history/:path*", // lịch sử
    "/profile/:path*", // hồ sơ
    "/words/:path*", // từ riêng của tôi
    "/admin/:path*", // khu quản trị
  ],
};
