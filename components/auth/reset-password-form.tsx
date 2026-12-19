"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { resetPassword } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(resetPassword.bind(null, token), {});

  return (
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Đặt lại mật khẩu</h1>

        <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
          {state.message && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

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
              aria-invalid={Boolean(state.errors?.password?.length)}
            />
            <FieldDescription>Từ 6 ký tự trở lên.</FieldDescription>
            <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
          </Field>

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
              aria-invalid={Boolean(state.errors?.confirm?.length)}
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
