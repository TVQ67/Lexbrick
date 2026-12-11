// "use client": form dùng useActionState nên chạy trên trình duyệt
"use client";

// useActionState: kết nối form với Server Action và giữ kết quả trả về
import { useActionState } from "react";
// Link: liên kết chuyển trang
import Link from "next/link";
// register: Server Action đăng ký
import { register } from "@/app/lib/actions";
// State: kiểu kết quả của Server Action
import type { State } from "@/app/lib/definitions";
// các thành phần giao diện neobrutalism
import { Button, Card, Field, Input, Notice } from "@/components/ui/neobrutalism";

// độ dài mật khẩu, phải khớp với RegisterSchema trong app/lib/actions.ts và với auth.ts
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72;

// RegisterForm: form đăng ký
export default function RegisterForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(register, {});

  return (
    <Card className="mx-auto mt-4 w-full max-w-md p-6 sm:mt-10">
      <h1 className="text-3xl">Tạo tài khoản</h1>
      <p className="mt-2 text-sm text-foreground/70">Miễn phí và chỉ mất vài giây.</p>

      <form action={formAction} className="mt-6 flex flex-col gap-5">
        {/* thông báo lỗi chung */}
        {state.message && <Notice tone="error">{state.message}</Notice>}

        <Field label="Tên hiển thị" htmlFor="name" hint="2 đến 50 ký tự." errors={state.errors?.name}>
          <Input id="name" name="name" required minLength={2} maxLength={50} autoComplete="name" defaultValue={state.values?.name ?? ""} aria-describedby="name-error" />
        </Field>

        <Field label="Email" htmlFor="email" errors={state.errors?.email}>
          <Input id="email" name="email" type="email" required maxLength={100} autoComplete="email" defaultValue={state.values?.email ?? ""} aria-describedby="email-error" />
        </Field>

        <Field label="Mật khẩu" htmlFor="password" hint={`Từ ${MIN_PASSWORD_LENGTH} ký tự trở lên.`} errors={state.errors?.password}>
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
        </Field>

        <Field label="Nhập lại mật khẩu" htmlFor="confirm" errors={state.errors?.confirm}>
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
    </Card>
  );
}
