/**
 * @summary Biểu mẫu đổi mật khẩu trong trang Hồ sơ cá nhân của người dùng đã đăng nhập.
 * @purpose Cho phép người dùng tự cập nhật mật khẩu mới sau khi xác nhận đúng mật khẩu hiện tại.
 * @role Client Component (sử dụng useActionState để gọi Server Action changePassword)
 * @usedIn app/profile/page.tsx
 * @flow Người dùng nhập mật khẩu hiện tại, mật khẩu mới và xác nhận -> Submit gọi changePassword -> Hiển thị thông báo lỗi (state.message / state.errors) hoặc thành công (state.success).
 */

// "use client": cần thiết để chạy hook useActionState ở phía trình duyệt
"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { changePassword } from "@/lib/actions/auth";
import type { State } from "@/lib/definitions";

export function PasswordForm() {
  // Kết nối form với Server Action changePassword để xử lý kiểm tra mật khẩu cũ và mã hóa mật khẩu mới trên server
  const [state, formAction, pending] = useActionState<State, FormData>(changePassword, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* Thông báo lỗi chung (ví dụ: mật khẩu hiện tại không đúng) */}
      {state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {/* Thông báo thành công khi đổi mật khẩu xong */}
      {state.success && (
        <Alert>
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      )}

      {/* Ô nhập mật khẩu hiện tại để xác minh chủ tài khoản */}
      <Field>
        <FieldLabel htmlFor="current">Mật khẩu hiện tại</FieldLabel>
        <Input id="current" name="current" type="password" required autoComplete="current-password" aria-describedby="current-error" />
        <FieldError id="current-error">{state.errors?.current?.[0]}</FieldError>
      </Field>
      {/* Chia 2 cột trên màn hình từ sm trở lên để hai ô mật khẩu mới nằm cạnh nhau gọn gàng */}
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
          <FieldError id="password-error">{state.errors?.password?.[0]}</FieldError>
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
          <FieldError id="confirm-error">{state.errors?.confirm?.[0]}</FieldError>
        </Field>
      </div>

      {/* Bọc Button trong div để nút không bị kéo giãn toàn bộ chiều rộng của flex-col */}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </Button>
      </div>
    </form>
  );
}
