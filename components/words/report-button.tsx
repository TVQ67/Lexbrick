"use client";

import { useActionState } from "react";
import { Flag } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { reportWord } from "@/lib/actions/reports";
import { REPORT_CATEGORIES, type State } from "@/lib/definitions";
import { toFieldErrors } from "@/lib/forms";

// ReportButton: nút "Báo lỗi nghĩa" mở ra form gửi báo lỗi tới quản trị viên
export function ReportButton({ wordId }: { wordId: number }) {
  const [state, formAction, pending] = useActionState<State, FormData>(reportWord.bind(null, wordId), {});

  return (
    <details className="w-full">
      <summary className={buttonVariants({ variant: "neutral", className: "cursor-pointer" })}>
        <Flag />
        Báo lỗi nghĩa
      </summary>
      <form action={formAction} className="mt-3 flex max-w-md flex-col gap-4 rounded-base border-2 border-border bg-background p-4">
        {state.message && (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}
        {state.success && (
          <Alert>
            <AlertDescription>{state.success}</AlertDescription>
          </Alert>
        )}
        <Field>
          <FieldLabel htmlFor={`category-${wordId}`}>Hạng mục</FieldLabel>
          <NativeSelect
            id={`category-${wordId}`}
            name="category"
            defaultValue="Nghĩa sai"
            aria-describedby={`category-${wordId}-error`}
            className="w-full"
          >
            {REPORT_CATEGORIES.map((category) => (
              <NativeSelectOption key={category}>{category}</NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldError id={`category-${wordId}-error`} errors={toFieldErrors(state.errors?.category)} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`note-${wordId}`}>Ghi chú (không bắt buộc)</FieldLabel>
          <Textarea id={`note-${wordId}`} name="note" maxLength={300} aria-describedby={`note-${wordId}-error`} />
          <FieldError id={`note-${wordId}-error`} errors={toFieldErrors(state.errors?.note)} />
        </Field>
        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang gửi..." : "Gửi báo lỗi"}
          </Button>
        </div>
      </form>
    </details>
  );
}
