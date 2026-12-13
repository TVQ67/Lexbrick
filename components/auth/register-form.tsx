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
import { toFieldErrors } from "@/lib/forms";

// độ dài mật khẩu, phải khớp với RegisterSchema trong lib/actions/auth.ts và với lib/auth.ts
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72;

// RegisterForm: form đăng ký
export function RegisterForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(register, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Tạo tài khoản</h1>
        <p className="mt-2 text-sm text-foreground/70">Miễn phí và chỉ mất vài giây.</p>

        <form action={formAction} className="mt-6 flex flex-col gap-5">
          {/* thông báo lỗi chung */}
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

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
            <FieldError id="name-error" errors={toFieldErrors(state.errors?.name)} />
          </Field>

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
            <FieldError id="email-error" errors={toFieldErrors(state.errors?.email)} />
          </Field>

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
            <FieldError id="password-error" errors={toFieldErrors(state.errors?.password)} />
          </Field>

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
            <FieldError id="confirm-error" errors={toFieldErrors(state.errors?.confirm)} />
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
