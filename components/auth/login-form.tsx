"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authenticate } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(authenticate, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Đăng nhập</h1>
        <p className="mt-2 text-sm text-foreground/70 text-pretty">Đăng nhập để lưu từ, xem lịch sử và thêm từ của riêng bạn.</p>

        <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
          <input type="hidden" name="callbackUrl" value={callbackUrl} />

          {state.message && (
            <Alert variant="destructive" role="alert">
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
              autoComplete="current-password"
              aria-describedby="password-error"
              aria-invalid={Boolean(state.errors?.password?.length)}
            />
            <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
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
