"use client";

import { useActionState } from "react";
import { resetPassword } from "@/app/lib/actions";
import type { State } from "@/app/lib/definitions";
import { Button, Card, Field, Input, Notice } from "@/components/ui/neobrutalism";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(resetPassword.bind(null, token), {});

  return (
    <Card className="mx-auto mt-4 w-full max-w-md p-6 sm:mt-10">
      <h1 className="text-3xl">Đặt lại mật khẩu</h1>

      <form action={formAction} className="mt-6 flex flex-col gap-5">
        {state.message && <Notice tone="error">{state.message}</Notice>}
        <Field label="Mật khẩu mới" htmlFor="password" hint="Từ 6 ký tự trở lên." errors={state.errors?.password}>
          <Input id="password" name="password" type="password" required minLength={6} maxLength={72} autoComplete="new-password" aria-describedby="password-error" />
        </Field>
        <Field label="Nhập lại mật khẩu" htmlFor="confirm" errors={state.errors?.confirm}>
          <Input id="confirm" name="confirm" type="password" required minLength={6} maxLength={72} autoComplete="new-password" aria-describedby="confirm-error" />
        </Field>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
        </Button>
      </form>
    </Card>
  );
}
