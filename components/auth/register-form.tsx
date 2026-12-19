"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { register } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72;

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(register, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Tạo tài khoản</h1>
        <p className="mt-2 text-sm text-foreground/70">Miễn phí và chỉ mất vài giây.</p>

        <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
          {state.message && (
            <Alert variant="destructive" role="alert">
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
              aria-invalid={Boolean(state.errors?.name?.length)}
            />
            <FieldDescription>2 đến 50 ký tự.</FieldDescription>
            <FieldError id="name-error">{state.errors?.name?.[0]}</FieldError>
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
              aria-invalid={Boolean(state.errors?.email?.length)}
            />
            <FieldError id="email-error">{state.errors?.email?.[0]}</FieldError>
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
              aria-invalid={Boolean(state.errors?.password?.length)}
            />
            <FieldDescription>Từ {MIN_PASSWORD_LENGTH} ký tự trở lên.</FieldDescription>
            <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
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
              aria-invalid={Boolean(state.errors?.confirm?.length)}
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
