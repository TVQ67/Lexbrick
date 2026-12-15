/**
 * @summary Hàm gửi email chứa liên kết đặt lại mật khẩu cho người dùng qua dịch vụ Resend.
 * @purpose Phục vụ tính năng "Quên mật khẩu" bằng cách gửi link xác nhận có hiệu lực 1 giờ tới email người dùng.
 * @role Service/Helper (Server-only)
 * @usedIn lib/auth.ts (trong callback `emailAndPassword.sendResetPassword`)
 * @flow Khởi tạo client Resend bằng API key từ biến môi trường -> Gọi API gửi email HTML chứa đường dẫn đặt lại mật khẩu tới địa chỉ `to`.
 */

// Đánh dấu tệp chỉ chạy trên Server để bảo vệ biến môi trường RESEND_API_KEY không bị lộ ra trình duyệt
import "server-only";
// Resend: thư viện gửi email giao dịch (transactional email) thông qua API
import { Resend } from "resend";

// Hàm bất đồng bộ (async) gửi email đặt lại mật khẩu; `to` là email người nhận, `url` là link reset do Better Auth tạo
export async function sendResetEmail(to: string, url: string) {
  // Tạo thực thể Resend bằng khóa API lấy từ tệp .env
  const resend = new Resend(process.env.RESEND_API_KEY);
  // Gửi email đi và chờ (await) máy chủ Resend xác nhận hoàn tất
  await resend.emails.send({
    from: "Lexbrick <onboarding@resend.dev>", // Địa chỉ người gửi hiển thị trong hộp thư
    to, // Địa chỉ email của người dùng cần đặt lại mật khẩu
    subject: "Đặt lại mật khẩu Lexbrick", // Tiêu đề email
    // Nội dung email định dạng HTML, chèn sẵn đường dẫn đặt lại mật khẩu
    html: `<p>Bấm vào liên kết dưới đây để đặt lại mật khẩu (có hiệu lực 1 giờ):</p><p><a href="${url}">Đặt lại mật khẩu</a></p><p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>`,
  });
}
