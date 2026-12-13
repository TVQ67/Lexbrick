import "server-only";
import { Resend } from "resend";

export async function sendResetEmail(to: string, url: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log("Chưa có RESEND_API_KEY. Liên kết đặt lại mật khẩu:", url);
    return;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "Lexbrick <onboarding@resend.dev>",
    to,
    subject: "Đặt lại mật khẩu Lexbrick",
    html: `<p>Bấm vào liên kết dưới đây để đặt lại mật khẩu (có hiệu lực 1 giờ):</p><p><a href="${url}">Đặt lại mật khẩu</a></p><p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>`,
  });
}
