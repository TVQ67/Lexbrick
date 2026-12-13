"use client";

import { useState, useTransition, type ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { State } from "@/lib/definitions";

interface ConfirmActionProps {
  // Server Action nhận FormData; trả { message } khi lỗi hoặc { success } khi thành công
  action: (formData: FormData) => Promise<State | void>;
  title: string; // tiêu đề hộp thoại
  description: string; // nội dung giải thích
  children: ReactNode; // chữ hoặc biểu tượng trên nút mở hộp thoại
  fields?: Record<string, string | number>; // các giá trị gửi kèm vào FormData (ví dụ { id: 12 })
  confirmLabel?: string; // chữ trên nút xác nhận
  cancelLabel?: string; // chữ trên nút hủy
  successMessage?: string; // thông báo khi action không trả success
  variant?: VariantProps<typeof buttonVariants>["variant"]; // kiểu nút mở hộp thoại
  size?: VariantProps<typeof buttonVariants>["size"]; // cỡ nút mở hộp thoại
  ariaLabel?: string; // nhãn cho trình đọc màn hình
}

// ConfirmAction: nút mở hộp thoại hỏi lại trước khi chạy một Server Action
export function ConfirmAction({
  action,
  title,
  description,
  children,
  fields = {},
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  successMessage = "Đã hoàn tất.",
  variant = "neutral",
  size = "sm",
  ariaLabel,
}: ConfirmActionProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  // confirm: chạy Server Action rồi hiện thông báo
  function confirm() {
    startTransition(async () => {
      const formData = new FormData();
      for (const [key, value] of Object.entries(fields)) {
        formData.set(key, String(value));
      }

      try {
        const result = (await action(formData)) as State | undefined;
        setOpen(false);

        if (result?.message)
          toast.add({ title: result.message, type: "error" }); // message là lỗi
        else toast.add({ title: result?.success ?? successMessage, type: "success" });
      } catch {
        setOpen(false);
        toast.add({ title: "Có lỗi xảy ra. Vui lòng thử lại.", type: "error" });
      }
    });
  }

  return (
    // đang xử lý thì không cho đóng hộp thoại
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger render={<Button type="button" variant={variant} size={size} aria-label={ariaLabel} />}>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          <Button type="button" disabled={pending} onClick={confirm}>
            {pending ? "Đang xử lý..." : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
