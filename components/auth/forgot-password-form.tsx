/**
 * @summary Biểu mẫu (form) yêu cầu gửi email đặt lại mật khẩu khi người dùng quên mật khẩu.
 * @purpose Cho phép người dùng nhập email đã đăng ký để nhận liên kết khôi phục tài khoản qua Server Action.
 * @role Client Component (sử dụng hook useActionState của React 19 để quản lý trạng thái gửi form)
 * @usedIn app/(auth)/forgot-password/page.tsx (hoặc app/forgot-password/page.tsx)
 * @flow Người dùng nhập email -> Bấm "Gửi liên kết" -> Gọi Server Action requestReset -> Hiện thông báo thành công (state.success) hoặc lỗi dưới ô email (state.errors.email).
 */

// "use client": bắt buộc khai báo ở đầu file vì component dùng hook useActionState chạy trên trình duyệt
"use client";

// useActionState: hook của React giúp gắn Server Action vào form và tự động theo dõi trạng thái pending + kết quả trả về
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
  // state: dữ liệu Server Action trả về (lỗi, thông báo thành công, giá trị cũ); formAction: hàm truyền vào <form action={...}>; pending: true khi đang gửi
  const [state, formAction, pending] = useActionState<State, FormData>(requestReset, {});

  return (
    /* mx-auto my-auto max-w-md: căn giữa khung form cả chiều ngang lẫn chiều dọc với chiều rộng tối đa cỡ vừa */
    <Card className="mx-auto my-auto w-full max-w-md">
      <CardContent>
        <h1 className="text-3xl">Quên mật khẩu</h1>
        <p className="mt-2 text-sm text-foreground/70">Nhập email của tài khoản, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.</p>

        {/* Gắn formAction vào thuộc tính action để Next.js tự gửi FormData lên Server Action requestReset */}
        <form action={formAction} className="mt-6 flex flex-col gap-5">
          {/* Nếu server trả về thông báo thành công thì hiển thị hộp thông báo Alert */}
          {state.success && (
            <Alert>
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
              // Giữ lại email người dùng vừa gõ nếu form bị lỗi validation để không phải nhập lại
              defaultValue={state.values?.email ?? ""}
              // Liên kết ô nhập với vùng báo lỗi bên dưới cho trình đọc màn hình (accessibility)
              aria-describedby="email-error"
            />
            <FieldError id="email-error">{state.errors?.email?.[0]}</FieldError>
          </Field>
          {/* Khóa nút khi pending = true để tránh người dùng bấm gửi nhiều lần liên tiếp */}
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
