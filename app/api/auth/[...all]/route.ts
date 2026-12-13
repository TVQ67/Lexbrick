// toNextJsHandler: đổi đối tượng auth thành hàm xử lý yêu cầu GET và POST của Next.js
import { toNextJsHandler } from "better-auth/next-js";
// auth: cấu hình đăng nhập (lib/auth.ts)
import { auth } from "@/lib/auth";

// mọi yêu cầu tới /api/auth/... (đăng nhập, đăng xuất, đặt lại mật khẩu) do Better Auth xử lý
export const { GET, POST } = toNextJsHandler(auth);
