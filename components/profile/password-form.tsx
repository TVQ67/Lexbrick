"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { changePassword } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";
import { toFieldErrors } from "@/lib/forms";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(changePassword, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {state.success && (
        <Alert>
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      )}

      <Field>
        <FieldLabel htmlFor="current">Mật khẩu hiện tại</FieldLabel>
        <Input id="current" name="current" type="password" required autoComplete="current-password" aria-describedby="current-error" />
        <FieldError id="current-error" errors={toFieldErrors(state.errors?.current)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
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
          <FieldError id="password-error" errors={toFieldErrors(state.errors?.password)} />
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm">Nhập lại mật khẩu mới</FieldLabel>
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
          <FieldError id="confirm-error" errors={toFieldErrors(state.errors?.confirm)} />
        </Field>
      </div>

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </Button>
      </div>
    </form>
  );
}
