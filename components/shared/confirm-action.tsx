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
  action: () => Promise<State | void>;
  title: string;
  description: string;
  children: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  successMessage?: string;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  ariaLabel?: string;
}

export function ConfirmAction({
  action,
  title,
  description,
  children,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  successMessage = "Đã hoàn tất.",
  variant = "neutral",
  size = "sm",
  ariaLabel,
}: ConfirmActionProps) {
  const [open, setOpen] = useState(false);

  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      try {
        const result = (await action()) as State | undefined;
        setOpen(false);

        if (result?.message) toast.add({ title: result.message, type: "error" });
        else toast.add({ title: result?.success ?? successMessage, type: "success" });
      } catch {
        setOpen(false);
        toast.add({ title: "Có lỗi xảy ra. Vui lòng thử lại.", type: "error" });
      }
    });
  }

  return (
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

          <Button type="button" variant={variant} disabled={pending} onClick={confirm}>
            {pending ? "Đang xử lý..." : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
