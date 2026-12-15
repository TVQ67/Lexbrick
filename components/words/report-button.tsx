/**
 * @summary Nút "Báo lỗi nghĩa" mở hộp thoại (Dialog) để gửi báo lỗi cho một từ vựng cụ thể.
 * @purpose Cho phép người dùng phản ánh sai sót (sai nghĩa, thiếu ví dụ, lỗi chính tả...) để quản trị viên kiểm tra và chỉnh sửa.
 * @role Client Component (dùng `"use client"`, `useState` cho đóng/mở và `useTransition` để gọi Server Action)
 * @usedIn components/words/word-card.tsx
 * @flow Bấm nút -> mở Dialog -> chọn hạng mục lỗi và nhập ghi chú -> bấm gửi -> gọi Server Action `reportWord(wordId, formData)` -> lỗi thì hiện ngay trong Dialog; thành công thì đóng Dialog và hiện toast.
 */
"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { reportWord } from "@/lib/actions/reports";
import { REPORT_CATEGORIES, type State } from "@/lib/definitions";

// ReportButton: nút "Báo lỗi nghĩa" mở Dialog chứa form gửi báo lỗi tới quản trị viên
export function ReportButton({ wordId }: { wordId: number }) {
  // open: đóng/mở Dialog (cần điều khiển để tự đóng khi gửi thành công)
  const [open, setOpen] = useState(false);
  // state: lỗi do server trả về (errors theo từng ô, hoặc message chung); xóa mỗi lần mở lại Dialog
  const [state, setState] = useState<State>({});
  // pending: true khi đang gửi request lên server, dùng để khóa nút tránh bấm đúp
  const [pending, startTransition] = useTransition();

  // submit: gom dữ liệu form rồi gọi Server Action; thành công thì đóng Dialog và hiện toast, lỗi thì hiện trong Dialog
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await reportWord(wordId, formData);
      if (result.success) {
        setOpen(false);
        toast.add({ title: result.success, type: "success" });
      } else {
        setState(result);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setState({});
      }}
    >
      <DialogTrigger render={<Button type="button" variant="neutral" />}>
        <Flag />
        Báo lỗi nghĩa
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Báo lỗi nghĩa</DialogTitle>
            <DialogDescription>Cho quản trị viên biết từ này đang sai hoặc thiếu ở đâu.</DialogDescription>
          </DialogHeader>
          {/* Thông báo lỗi chung (ví dụ: không tìm thấy từ, đã báo lỗi từ này) */}
          {state.message && (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}
          <Field>
            <FieldLabel htmlFor="report-category">Hạng mục</FieldLabel>
            <NativeSelect
              id="report-category"
              name="category"
              defaultValue="Nghĩa sai"
              aria-describedby="report-category-error"
              className="w-full"
            >
              {REPORT_CATEGORIES.map((category) => (
                <NativeSelectOption key={category}>{category}</NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldError id="report-category-error">{state.errors?.category?.[0]}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="report-note">Ghi chú (không bắt buộc)</FieldLabel>
            <Textarea id="report-note" name="note" maxLength={300} aria-describedby="report-note-error" />
            <FieldError id="report-note-error">{state.errors?.note?.[0]}</FieldError>
          </Field>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="neutral" />}>Hủy</DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Đang gửi..." : "Gửi báo lỗi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
