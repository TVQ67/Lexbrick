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

export function ReportButton({ wordId }: { wordId: number }) {
  const [open, setOpen] = useState(false);

  const [state, setState] = useState<State>({});

  const [pending, startTransition] = useTransition();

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
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Báo lỗi nghĩa</DialogTitle>
            <DialogDescription>Cho quản trị viên biết từ này đang sai hoặc thiếu ở đâu.</DialogDescription>
          </DialogHeader>

          {state.message && (
            <Alert variant="destructive" role="alert">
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
              aria-invalid={Boolean(state.errors?.category?.length)}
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
            <Textarea id="report-note" name="note" maxLength={300} aria-describedby="report-note-error" aria-invalid={Boolean(state.errors?.note?.length)} />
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
