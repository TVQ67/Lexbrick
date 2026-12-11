// "use client": form dùng useActionState nên chạy trên trình duyệt
"use client";

// useActionState: kết nối form với Server Action và giữ kết quả trả về
import { useActionState } from "react";
// Link: liên kết chuyển trang
import Link from "next/link";
// authenticate: Server Action đăng nhập
import { authenticate } from "@/app/lib/actions";
// State: kiểu kết quả của Server Action
import type { State } from "@/app/lib/definitions";
// các thành phần giao diện neobrutalism
import { Button, Card, Field, Input, Notice } from "@/components/ui/neobrutalism";

// LoginForm: form đăng nhập; callbackUrl là trang sẽ quay lại sau khi đăng nhập xong
export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  // state là kết quả lần gửi trước, formAction gắn vào form, pending là đang gửi
  const [state, formAction, pending] = useActionState<State, FormData>(authenticate, {});

  return (
    <Card className="mx-auto mt-4 w-full max-w-md p-6 sm:mt-10">
      <h1 className="text-3xl">Đăng nhập</h1>
      <p className="mt-2 text-sm text-foreground/70">Đăng nhập để lưu từ, xem lịch sử và thêm từ của riêng bạn.</p>

      <form action={formAction} className="mt-6 flex flex-col gap-5">
        {/* trường ẩn mang theo trang cần quay lại */}
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        {/* thông báo lỗi chung */}
        {state.message && <Notice tone="error">{state.message}</Notice>}

        <Field label="Email" htmlFor="email" errors={state.errors?.email}>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={state.values?.email ?? ""} // điền lại email đã nhập
            aria-describedby="email-error" // trỏ tới vùng lỗi của ô này
          />
        </Field>

        <Field label="Mật khẩu" htmlFor="password" errors={state.errors?.password}>
          <Input id="password" name="password" type="password" required autoComplete="current-password" aria-describedby="password-error" />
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
    </Card>
  );
}
