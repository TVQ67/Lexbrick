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
import { toFieldErrors } from "@/lib/forms";

// LoginForm: form đăng nhập; callbackUrl là trang sẽ quay lại sau khi đăng nhập xong
export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  // state là kết quả lần gửi trước, formAction gắn vào form, pending là đang gửi
  const [state, formAction, pending] = useActionState<State, FormData>(authenticate, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Đăng nhập</h1>
        <p className="mt-2 text-sm text-foreground/70">Đăng nhập để lưu từ, xem lịch sử và thêm từ của riêng bạn.</p>

        <form action={formAction} className="mt-6 flex flex-col gap-5">
          {/* trường ẩn mang theo trang cần quay lại */}
          <input type="hidden" name="callbackUrl" value={callbackUrl} />

          {/* thông báo lỗi chung */}
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={state.values?.email ?? ""} // điền lại email đã nhập
              aria-describedby="email-error" // trỏ tới vùng lỗi của ô này
            />
            <FieldError id="email-error" errors={toFieldErrors(state.errors?.email)} />
          </Field>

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
            <FieldError id="password-error" errors={toFieldErrors(state.errors?.password)} />
          </Field>

          <Link href="/forgot-password" className="text-sm underline underline-offset-4">
            Quên mật khẩu?
          </Link>

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>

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
