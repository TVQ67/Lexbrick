/**
 * @summary Nút bấm kèm hộp thoại xác nhận (AlertDialog) trước khi thực thi các hành động quan trọng (như xóa từ, xóa tài khoản, xử lý báo lỗi).
 * @purpose Ngăn người dùng bấm nhầm gây mất dữ liệu và tự động hiển thị thông báo kết quả (toast) sau khi Server Action chạy xong.
 * @role Client Component (quản lý trạng thái đóng/mở hộp thoại bằng useState và trạng thái chờ bằng useTransition)
 * @usedIn Các trang/bảng quản trị (users-table, reports-table), trang chi tiết từ (nút xóa từ), trang hồ sơ (xóa tài khoản)
 * @flow Người dùng bấm nút -> Mở AlertDialog -> Bấm "Xác nhận" -> Gọi Server Action (đã bind sẵn tham số) trong startTransition -> Đóng hộp thoại và hiện toast thành công hoặc lỗi.
 */

// "use client": cần thiết để dùng useState, useTransition và tương tác mở hộp thoại trên trình duyệt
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

// Định nghĩa các props truyền vào ConfirmAction
interface ConfirmActionProps {
  // Server Action đã bind sẵn tham số (vd deleteWordAction.bind(null, id)); trả { message } khi lỗi hoặc { success } khi thành công
  action: () => Promise<State | void>;
  title: string; // tiêu đề hộp thoại
  description: string; // nội dung giải thích
  children: ReactNode; // chữ hoặc biểu tượng trên nút mở hộp thoại
  confirmLabel?: string; // chữ trên nút xác nhận
  cancelLabel?: string; // chữ trên nút hủy
  successMessage?: string; // thông báo khi action không trả success
  variant?: VariantProps<typeof buttonVariants>["variant"]; // kiểu của cả nút mở hộp thoại và nút xác nhận (vd destructive cho thao tác xóa)
  size?: VariantProps<typeof buttonVariants>["size"]; // cỡ nút mở hộp thoại
  ariaLabel?: string; // nhãn cho trình đọc màn hình
}

// ConfirmAction: nút mở hộp thoại hỏi lại trước khi chạy một Server Action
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
  // open: kiểm soát việc ẩn/hiện hộp thoại xác nhận
  const [open, setOpen] = useState(false);
  // pending: cho biết Server Action có đang chạy ngầm hay không; startTransition giúp cập nhật UI mượt mà khi gọi async action
  const [pending, startTransition] = useTransition();

  // confirm: chạy Server Action rồi hiện thông báo
  function confirm() {
    startTransition(async () => {
      try {
        // Gọi Server Action và chờ kết quả trả về
        const result = (await action()) as State | undefined;
        setOpen(false);

        // Nếu server trả về message thì coi là thông báo lỗi; ngược lại hiện thông báo thành công
        if (result?.message)
          toast.add({ title: result.message, type: "error" }); // message là lỗi
        else toast.add({ title: result?.success ?? successMessage, type: "success" });
      } catch {
        // Bắt lỗi mạng hoặc lỗi bất ngờ từ server để không bị treo hộp thoại
        setOpen(false);
        toast.add({ title: "Có lỗi xảy ra. Vui lòng thử lại.", type: "error" });
      }
    });
  }

  return (
    // đang xử lý thì không cho đóng hộp thoại (ngăn người dùng bấm ra ngoài khi action chưa chạy xong)
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      {/* Nút kích hoạt mở hộp thoại */}
      <AlertDialogTrigger render={<Button type="button" variant={variant} size={size} aria-label={ariaLabel} />}>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          {/* Nút hủy, bị khóa khi đang xử lý */}
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          {/* Nút xác nhận thực thi hành động */}
          <Button type="button" variant={variant} disabled={pending} onClick={confirm}>
            {pending ? "Đang xử lý..." : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
