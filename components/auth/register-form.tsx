/**
 * @summary Biểu mẫu đăng ký tài khoản thành viên mới (tên hiển thị, email, mật khẩu, nhập lại mật khẩu).
 * @purpose Cho phép người dùng tự tạo tài khoản để sử dụng các tính năng cá nhân như lưu từ vựng, xem lịch sử và đóng góp từ mới.
 * @role Client Component (sử dụng useActionState để gọi Server Action register và hiển thị lỗi từng trường)
 * @usedIn app/(auth)/register/page.tsx (hoặc app/register/page.tsx)
 * @flow Người dùng điền 4 trường thông tin -> Kiểm tra sơ bộ bằng thuộc tính HTML (required, minLength, maxLength) -> Submit gọi Server Action register -> Hiện lỗi chi tiết hoặc đăng nhập tự động và chuyển hướng.
 */

// "use client": form dùng useActionState nên chạy trên trình duyệt
"use client";

// useActionState: kết nối form với Server Action và giữ kết quả trả về
import { useActionState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { register } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

// độ dài mật khẩu, phải khớp với RegisterSchema trong lib/actions/auth.ts và với lib/auth.ts
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72;

// RegisterForm: form đăng ký
export function RegisterForm() {
  // Khởi tạo state rỗng ban đầu {}; mỗi lần submit, register chạy trên server và trả về State mới
  const [state, formAction, pending] = useActionState<State, FormData>(register, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Tạo tài khoản</h1>
        <p className="mt-2 text-sm text-foreground/70">Miễn phí và chỉ mất vài giây.</p>

        <form action={formAction} className="mt-6 flex flex-col gap-5">
          {/* thông báo lỗi chung (ví dụ: email đã tồn tại hoặc lỗi hệ thống) */}
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          {/* Trường nhập tên hiển thị */}
          <Field>
            <FieldLabel htmlFor="name">Tên hiển thị</FieldLabel>
            <Input
              id="name"
              name="name"
              required
              minLength={2}
              maxLength={50}
              autoComplete="name"
              defaultValue={state.values?.name ?? ""}
              aria-describedby="name-error"
            />
            <FieldDescription>2 đến 50 ký tự.</FieldDescription>
            <FieldError id="name-error">{state.errors?.name?.[0]}</FieldError>
          </Field>

          {/* Trường nhập email */}
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              required
              maxLength={100}
              autoComplete="email"
              defaultValue={state.values?.email ?? ""}
              aria-describedby="email-error"
            />
            <FieldError id="email-error">{state.errors?.email?.[0]}</FieldError>
          </Field>

          {/* Trường nhập mật khẩu mới (autoComplete="new-password" giúp trình duyệt gợi ý tạo mật khẩu mạnh) */}
          <Field>
            <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              autoComplete="new-password"
              aria-describedby="password-error"
            />
            <FieldDescription>Từ {MIN_PASSWORD_LENGTH} ký tự trở lên.</FieldDescription>
            <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
          </Field>

          {/* Trường xác nhận lại mật khẩu để tránh gõ nhầm */}
          <Field>
            <FieldLabel htmlFor="confirm">Nhập lại mật khẩu</FieldLabel>
            <Input
              id="confirm"
              name="confirm"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              autoComplete="new-password"
              aria-describedby="confirm-error"
            />
            <FieldError id="confirm-error">{state.errors?.confirm?.[0]}</FieldError>
          </Field>

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Đang tạo tài khoản..." : "Đăng ký"}
          </Button>
        </form>

        <p className="mt-6 text-sm">
          Đã có tài khoản?{" "}
          <Link href="/login" className="font-heading underline underline-offset-4">
            Đăng nhập
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
