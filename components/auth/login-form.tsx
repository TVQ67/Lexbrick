/**
 * @summary Biểu mẫu đăng nhập tài khoản Lexbrick bằng email và mật khẩu.
 * @purpose Xác thực người dùng và điều hướng quay lại trang trước đó (callbackUrl) sau khi đăng nhập thành công.
 * @role Client Component (dùng useActionState để gọi Server Action authenticate và hiển thị lỗi/trạng thái loading)
 * @usedIn app/(auth)/login/page.tsx (hoặc app/login/page.tsx)
 * @flow Nhận callbackUrl -> Người dùng nhập email/mật khẩu -> Submit gọi Server Action authenticate -> Nếu sai hiện lỗi ở Alert hoặc từng FieldError; nếu đúng server tự redirect về callbackUrl.
 */

// "use client": form dùng useActionState nên chạy trên trình duyệt
"use client";

// useActionState: kết nối form với Server Action và giữ kết quả trả về
import { useActionState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authenticate } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

// LoginForm: form đăng nhập; callbackUrl là trang sẽ quay lại sau khi đăng nhập xong
export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  // state là kết quả lần gửi trước, formAction gắn vào form, pending là đang gửi
  const [state, formAction, pending] = useActionState<State, FormData>(authenticate, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Đăng nhập</h1>
        <p className="mt-2 text-sm text-foreground/70">Đăng nhập để lưu từ, xem lịch sử và thêm từ của riêng bạn.</p>

        {/* Gửi FormData trực tiếp tới Server Action authenticate */}
        <form action={formAction} className="mt-6 flex flex-col gap-5">
          {/* trường ẩn mang theo trang cần quay lại (ví dụ đang ở /saved bị chuyển sang /login, đăng nhập xong quay lại /saved) */}
          <input type="hidden" name="callbackUrl" value={callbackUrl} />

          {/* thông báo lỗi chung (ví dụ: sai email hoặc mật khẩu) */}
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          {/* Ô nhập Email */}
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={state.values?.email ?? ""} // điền lại email đã nhập khi submit lỗi
              aria-describedby="email-error" // trỏ tới vùng lỗi của ô này
            />
            <FieldError id="email-error">{state.errors?.email?.[0]}</FieldError>
          </Field>

          {/* Ô nhập Mật khẩu (không lưu lại defaultValue vì lý do bảo mật) */}
          <Field>
            <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              aria-describedby="password-error"
            />
            <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
          </Field>

          {/* Liên kết sang trang quên mật khẩu */}
          <Link href="/forgot-password" className="text-sm underline underline-offset-4">
            Quên mật khẩu?
          </Link>

          {/* Nút gửi form, tự vô hiệu hóa trong lúc đang chờ server phản hồi */}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>

        {/* Gợi ý chuyển sang trang đăng ký nếu chưa có tài khoản */}
        <p className="mt-6 text-sm">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-heading underline underline-offset-4">
            Đăng ký ngay
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
