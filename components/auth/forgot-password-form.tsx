"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestReset } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(requestReset, {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Quên mật khẩu</h1>
        <p className="mt-2 text-sm text-foreground/70">Nhập email của tài khoản, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.</p>

        <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
          {state.success && (
            <Alert role="status">
              <AlertDescription>{state.success}</AlertDescription>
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

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Đang gửi..." : "Gửi liên kết"}
          </Button>
        </form>

        <p className="mt-6 text-sm">
          <Link href="/login" className="font-heading underline underline-offset-4">
            Quay lại đăng nhập
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
