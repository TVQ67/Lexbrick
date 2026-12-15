/**
 * @summary Điểm tiếp nhận (Catch-all API Route) cho toàn bộ các yêu cầu xác thực người dùng.
 * @purpose Chuyển tiếp mọi HTTP request tới `/api/auth/*` cho thư viện Better Auth tự động xử lý (đăng nhập, đăng ký, đăng xuất, quên/đặt lại mật khẩu, phiên làm việc).
 * @role API Route Handler (Next.js Catch-all Route `[...all]`)
 * @usedIn /api/auth/* (vd: /api/auth/sign-in/email, /api/auth/sign-out, /api/auth/get-session)
 * @flow Request GET hoặc POST gửi tới `/api/auth/...` -> `toNextJsHandler(auth)` giải mã và thực thi logic xác thực tương ứng.
 */

// toNextJsHandler: đổi đối tượng auth thành hàm xử lý yêu cầu GET và POST chuẩn của Next.js App Router
import { toNextJsHandler } from "better-auth/next-js";
// auth: cấu hình Better Auth trung tâm của dự án (lib/auth.ts)
import { auth } from "@/lib/auth";

// Export hai hàm HTTP GET và POST để mọi yêu cầu tới /api/auth/... đều do Better Auth xử lý
export const { GET, POST } = toNextJsHandler(auth);
