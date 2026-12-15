/**
 * @summary Biểu mẫu đặt lại mật khẩu mới khi người dùng bấm vào liên kết khôi phục từ email.
 * @purpose Hoàn tất quy trình quên mật khẩu bằng cách gắn token xác thực với mật khẩu mới người dùng nhập.
 * @role Client Component (dùng useActionState và bind tham số token vào Server Action)
 * @usedIn app/(auth)/reset-password/page.tsx (hoặc app/reset-password/page.tsx)
 * @flow Nhận prop token từ URL -> Bind token làm tham số đầu tiên của resetPassword -> Người dùng nhập mật khẩu mới & xác nhận -> Submit -> Hiện lỗi nếu token hết hạn/không khớp hoặc chuyển hướng về trang đăng nhập.
 */

// "use client": component chạy trên trình duyệt để dùng useActionState
"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { resetPassword } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

// Nhận prop token (chuỗi mã bí mật lấy từ query string trên URL)
export function ResetPasswordForm({ token }: { token: string }) {
  // .bind(null, token) giúp truyền sẵn token làm đối số đầu tiên cho Server Action resetPassword mà không cần tạo <input type="hidden">
  const [state, formAction, pending] = useActionState<State, FormData>(resetPassword.bind(null, token), {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Đặt lại mật khẩu</h1>

        <form action={formAction} className="mt-6 flex flex-col gap-5">
          {/* Thông báo lỗi chung (ví dụ: token không hợp lệ hoặc đã hết hạn) */}
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}
          {/* Ô nhập mật khẩu mới */}
          <Field>
            <FieldLabel htmlFor="password">Mật khẩu mới</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              aria-describedby="password-error"
            />
            <FieldDescription>Từ 6 ký tự trở lên.</FieldDescription>
            <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
          </Field>
          {/* Ô nhập lại mật khẩu để đối chiếu */}
          <Field>
            <FieldLabel htmlFor="confirm">Nhập lại mật khẩu</FieldLabel>
            <Input
              id="confirm"
              name="confirm"
              type="password"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              aria-describedby="confirm-error"
            />
            <FieldError id="confirm-error">{state.errors?.confirm?.[0]}</FieldError>
          </Field>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
