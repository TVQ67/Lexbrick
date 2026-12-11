// "use client": tệp này chạy trên trình duyệt vì có state, hiệu ứng và hộp thoại
"use client";

// các hook của React: useEffect (đóng bằng phím Esc), useId (mã duy nhất cho aria), useState (mở/đóng), useTransition (đang xử lý)
import { useEffect, useId, useState, useTransition, type ReactNode } from "react";
// Toaster của sonner (thông báo nổi) và toast (hàm hiện thông báo)
import { Toaster as SonnerToaster, toast } from "sonner";
// State: kiểu kết quả mà Server Action trả về
import type { State } from "@/app/lib/definitions";
// Button, Card và các kiểu của nút
import { Button, Card, type ButtonSize, type ButtonVariant } from "./neobrutalism";

// các thuộc tính của ConfirmAction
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
  variant?: ButtonVariant; // màu nút mở hộp thoại
  size?: ButtonSize; // cỡ nút mở hộp thoại
  ariaLabel?: string; // nhãn cho trình đọc màn hình
}

// ConfirmAction: nút mở hộp thoại hỏi lại trước khi chạy một Server Action
export function ConfirmAction({
  action,
  title,
  description,
  children,
  fields = {}, // mặc định không gửi thêm gì
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  successMessage = "Đã hoàn tất.",
  variant = "danger",
  size = "sm",
  ariaLabel,
}: ConfirmActionProps) {
  const [open, setOpen] = useState(false); // hộp thoại đang mở hay đóng
  const [pending, startTransition] = useTransition(); // đang chạy action hay không
  const titleId = useId(); // mã cho tiêu đề (aria-labelledby)
  const descriptionId = useId(); // mã cho nội dung (aria-describedby)

  // khi hộp thoại mở, bấm Esc để đóng (trừ lúc đang xử lý)
  useEffect(() => {
    if (!open) return; // đang đóng thì không cần lắng nghe

    // onKeyDown: chạy mỗi khi nhấn phím
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) setOpen(false); // Esc thì đóng
    };

    document.addEventListener("keydown", onKeyDown); // bắt đầu lắng nghe
    return () => document.removeEventListener("keydown", onKeyDown); // dọn dẹp khi đóng
  }, [open, pending]);

  // confirm: chạy Server Action rồi hiện thông báo
  function confirm() {
    startTransition(async () => {
      const formData = new FormData(); // dữ liệu gửi lên Server Action
      for (const [key, value] of Object.entries(fields)) {
        formData.set(key, String(value)); // thêm từng trường
      }

      try {
        const result = (await action(formData)) as State | undefined; // chạy action
        setOpen(false); // đóng hộp thoại

        if (result?.message) toast.error(result.message); // message là lỗi
        else toast.success(result?.success ?? successMessage); // không lỗi thì báo thành công
      } catch {
        setOpen(false); // lỗi bất ngờ cũng đóng hộp thoại
        toast.error("Có lỗi xảy ra. Vui lòng thử lại."); // báo lỗi chung
      }
    });
  }

  return (
    <>
      {/* nút mở hộp thoại */}
      <Button type="button" variant={variant} size={size} aria-label={ariaLabel} onClick={() => setOpen(true)}>
        {children}
      </Button>

      {/* hộp thoại chỉ vẽ khi open là true */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4" // lớp mờ phủ toàn màn hình
          onMouseDown={(event) => {
            // bấm ra ngoài hộp thì đóng (trừ lúc đang xử lý)
            if (event.target === event.currentTarget && !pending) setOpen(false);
          }}
        >
          <Card
            role="dialog" // đây là hộp thoại
            aria-modal="true" // phần phía sau bị vô hiệu
            aria-labelledby={titleId} // tiêu đề của hộp thoại
            aria-describedby={descriptionId} // mô tả của hộp thoại
            className="w-full max-w-md p-6"
          >
            {/* tiêu đề */}
            <h2 id={titleId} className="text-xl font-heading">
              {title}
            </h2>
            {/* nội dung giải thích */}
            <p id={descriptionId} className="mt-2 text-sm">
              {description}
            </p>

            {/* hai nút: hủy và xác nhận */}
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="neutral" autoFocus disabled={pending} onClick={() => setOpen(false)}>
                {cancelLabel}
              </Button>
              <Button type="button" variant="danger" disabled={pending} onClick={confirm}>
                {pending ? "Đang xử lý..." : confirmLabel}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}

// Toaster: nơi hiện các thông báo nổi, đặt một lần trong layout
export function Toaster() {
  return (
    <SonnerToaster
      position="top-center" // hiện ở giữa phía trên
      toastOptions={{
        unstyled: true, // tắt giao diện mặc định của sonner
        classNames: {
          toast: "flex w-full items-center gap-3 rounded-base border-2 border-border p-4 text-sm font-base text-foreground shadow-shadow", // khung thông báo
          default: "bg-secondary-background", // nền trắng cho thông báo thường
          success: "bg-status-ok", // nền xanh khi thành công
          error: "bg-status-danger", // nền đỏ khi lỗi
          title: "font-heading", // chữ tiêu đề đậm
          description: "text-sm", // chữ mô tả nhỏ
        },
      }}
    />
  );
}

// xuất lại toast để nơi khác chỉ cần import từ tệp này
export { toast };
