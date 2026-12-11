"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestReset } from "@/app/lib/actions";
import type { State } from "@/app/lib/definitions";
import { Button, Card, Field, Input, Notice } from "@/components/ui/neobrutalism";

export default function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(requestReset, {});

  return (
    <Card className="mx-auto mt-4 w-full max-w-md p-6 sm:mt-10">
      <h1 className="text-3xl">Quên mật khẩu</h1>
      <p className="mt-2 text-sm text-foreground/70">Nhập email của tài khoản, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.</p>

      <form action={formAction} className="mt-6 flex flex-col gap-5">
        {state.success && <Notice tone="success">{state.success}</Notice>}
        <Field label="Email" htmlFor="email" errors={state.errors?.email}>
          <Input id="email" name="email" type="email" required autoComplete="email" defaultValue={state.values?.email ?? ""} aria-describedby="email-error" />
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
    </Card>
  );
}
