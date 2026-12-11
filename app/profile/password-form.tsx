"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/lib/actions";
import type { State } from "@/app/lib/definitions";
import { Button, Field, Input, Notice } from "@/components/ui/neobrutalism";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(changePassword, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.message && <Notice tone="error">{state.message}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}

      <Field label="Mật khẩu hiện tại" htmlFor="current" errors={state.errors?.current}>
        <Input id="current" name="current" type="password" required autoComplete="current-password" aria-describedby="current-error" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mật khẩu mới" htmlFor="password" hint="Từ 6 ký tự trở lên." errors={state.errors?.password}>
          <Input id="password" name="password" type="password" required minLength={6} maxLength={72} autoComplete="new-password" aria-describedby="password-error" />
        </Field>
        <Field label="Nhập lại mật khẩu mới" htmlFor="confirm" errors={state.errors?.confirm}>
          <Input id="confirm" name="confirm" type="password" required minLength={6} maxLength={72} autoComplete="new-password" aria-describedby="confirm-error" />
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
