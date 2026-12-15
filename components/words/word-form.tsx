/**
 * @summary Biểu mẫu (Form) dùng chung để thêm từ vựng mới hoặc chỉnh sửa từ hiện có.
 * @purpose Quản lý trạng thái động cho nhiều phiên âm, nhiều nghĩa/ví dụ và gửi dữ liệu tới Server Action kèm hiển thị lỗi chi tiết theo từng ô nhập.
 * @role Client Component (`"use client"`)
 * @usedIn `app/words/new/page.tsx`, `app/words/[id]/edit/page.tsx`
 * @flow Khởi tạo `useActionState` với Server Action -> Người dùng thêm/xóa/sửa các dòng phiên âm, nghĩa, từ liên quan trong state React -> Bấm lưu -> Server Action kiểm tra Zod và trả lỗi theo từng trường (`state.errors`) hoặc chuyển hướng.
 */

// "use client": bắt buộc vì component dùng state React (useState, useActionState) và xử lý sự kiện người dùng
"use client";

// useActionState: hook React 19 kết nối trực tiếp form với Server Action, tự quản lý state trả về và cờ pending
// useState: lưu dữ liệu form đang gõ để hỗ trợ thêm/xóa động các dòng phiên âm và nghĩa
import { useActionState, useState } from "react";
// Link: điều hướng nội bộ (nút Hủy quay về /profile)
import Link from "next/link";
// Plus, Trash2: biểu tượng dấu cộng (thêm dòng) và thùng rác (xóa dòng)
import { Plus, Trash2 } from "lucide-react";
// Các component UI chuẩn của shadcn/ui cho form, cảnh báo và khung thẻ
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
// Kiểu dữ liệu State (kết quả Server Action trả về) và WordEditData (dữ liệu điền vào form)
import type { State, WordEditData } from "@/lib/definitions";

// Kiểu props truyền vào WordForm
type Props = {
  // Server Action xử lý tạo mới (createWord) hoặc cập nhật (updateWord)
  action: (prev: State, formData: FormData) => Promise<State>;
  // Danh sách loại từ lấy từ DB để đổ vào dropdown
  posList: { id: number; name_vi: string }[];
  // Dữ liệu ban đầu của form (trống khi thêm mới, dữ liệu cũ khi chỉnh sửa)
  initial: WordEditData;
  // Khóa ô headword khi sửa từ hệ thống để tránh làm hỏng đường dẫn từ điển
  lockHeadword?: boolean;
  // Chữ hiển thị trên nút submit (vd: "Thêm từ" hoặc "Cập nhật từ")
  submitLabel: string;
};

// Mẫu một nghĩa rỗng dùng khi người dùng bấm "Thêm nghĩa"
const emptySense = { pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" };

// WordForm: component biểu mẫu thêm/sửa từ vựng
export function WordForm({ action, posList, initial, lockHeadword = false, submitLabel }: Props) {
  // state: lỗi/thông báo server trả về; formAction: hàm gắn vào <form action={...}>; pending: true khi đang gửi dữ liệu
  const [state, formAction, pending] = useActionState<State, FormData>(action, {});
  // Lưu toàn bộ dữ liệu người dùng đang nhập trong form
  const [form, setForm] = useState(initial);
  // Hàm tiện ích lấy danh sách lỗi theo tên trường (vd: "headword", "senses")
  const err = (name: string) => state.errors?.[name]?.[0];

  // Cập nhật một trường văn bản đơn giản (headword, translation, synonyms, antonyms, related)
  const setField = (name: "headword" | "translation" | "synonyms" | "antonyms" | "related", value: string) =>
    setForm({ ...form, [name]: value });

  // Cập nhật cột `ipa` hoặc `region` của một dòng phiên âm tại vị trí `index` (bất biến - không sửa trực tiếp mảng cũ)
  const setPron = (index: number, key: "ipa" | "region", value: string) =>
    setForm({ ...form, pronunciations: form.pronunciations.map((p, i) => (i === index ? { ...p, [key]: value } : p)) });
  // Thêm một dòng phiên âm mới rỗng vào cuối danh sách
  const addPron = () => setForm({ ...form, pronunciations: [...form.pronunciations, { ipa: "", region: "" }] });
  // Xóa dòng phiên âm tại vị trí `index`
  const removePron = (index: number) => setForm({ ...form, pronunciations: form.pronunciations.filter((_, i) => i !== index) });

  // Cập nhật một trường bên trong dòng nghĩa tại vị trí `index`
  const setSense = (index: number, key: keyof typeof emptySense, value: string) =>
    setForm({ ...form, senses: form.senses.map((s, i) => (i === index ? { ...s, [key]: value } : s)) });
  // Thêm một dòng nghĩa mới rỗng vào cuối danh sách
  const addSense = () => setForm({ ...form, senses: [...form.senses, emptySense] });
  // Xóa dòng nghĩa tại vị trí `index`
  const removeSense = (index: number) => setForm({ ...form, senses: form.senses.filter((_, i) => i !== index) });

  return (
    // Gắn formAction vào thuộc tính action để React tự gom FormData và gọi Server Action
    <form action={formAction} className="flex flex-col gap-6">
      {/* Hiển thị hộp cảnh báo đỏ nếu Server Action trả về thông báo lỗi chung */}
      {state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {/* Hàng 1: Từ tiếng Anh và nghĩa ngắn tiếng Việt (2 cột trên màn hình sm+) */}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="headword">Từ tiếng Anh</FieldLabel>
          <Input
            id="headword"
            name="headword"
            required
            maxLength={100}
            autoComplete="off"
            disabled={lockHeadword}
            value={form.headword}
            onChange={(event) => setField("headword", event.target.value)}
            aria-describedby="headword-error"
          />
          {/* Giải thích lý do ô bị khóa nếu đang sửa từ của hệ thống */}
          {lockHeadword && <FieldDescription>Từ chung do hệ thống cung cấp nên không đổi được từ khóa.</FieldDescription>}
          {/* Hiển thị lỗi validate cho ô headword nếu có */}
          <FieldError id="headword-error">{err("headword")}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="translation">Nghĩa ngắn tiếng Việt</FieldLabel>
          <Input
            id="translation"
            name="translation"
            required
            autoComplete="off"
            value={form.translation}
            onChange={(event) => setField("translation", event.target.value)}
            aria-describedby="translation-error"
          />
          <FieldDescription>Ngăn cách nhiều nghĩa bằng dấu phẩy.</FieldDescription>
          <FieldError id="translation-error">{err("translation")}</FieldError>
        </Field>
      </div>

      {/* Khu vực 2: Danh sách các phiên âm IPA (có thể thêm/xóa nhiều dòng) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Phiên âm</h2>
          {/* type="button" để bấm vào không vô tình submit cả form */}
          <Button type="button" variant="reverse" size="sm" onClick={addPron}>
            <Plus />
            Thêm phiên âm
          </Button>
        </div>
        {/* Thông báo gợi ý khi danh sách phiên âm đang trống */}
        {form.pronunciations.length === 0 && <p className="text-sm text-foreground/70">Chưa có phiên âm nào.</p>}
        {/* Lặp hiển thị từng dòng phiên âm */}
        {form.pronunciations.map((pron, index) => (
          <div key={index} className="flex flex-wrap items-end gap-3">
            {/* Ô nhập ký tự phiên âm IPA; tất cả dòng cùng name="ipa" để server đọc bằng formData.getAll("ipa") */}
            <Input
              name="ipa"
              aria-label={`Phiên âm IPA ${index + 1}`}
              placeholder="/ˈsæmpəl/"
              maxLength={100}
              value={pron.ipa}
              onChange={(event) => setPron(index, "ipa", event.target.value)}
              className="min-w-40 flex-1"
            />
            {/* Ô nhập vùng phát âm (US, UK...); server đọc bằng formData.getAll("region") */}
            <Input
              name="region"
              aria-label={`Vùng phát âm ${index + 1}`}
              placeholder="US, UK..."
              maxLength={30}
              value={pron.region}
              onChange={(event) => setPron(index, "region", event.target.value)}
              className="w-28"
            />
            {/* Nút xóa dòng phiên âm hiện tại */}
            <Button type="button" variant="destructive" size="icon" aria-label={`Xóa phiên âm ${index + 1}`} onClick={() => removePron(index)}>
              <Trash2 />
            </Button>
          </div>
        ))}
        {/* Hiển thị lỗi validate chung cho nhóm phiên âm */}
        <FieldError id="pronunciations-error">{err("pronunciations")}</FieldError>
      </section>

      {/* Khu vực 3: Danh sách các nghĩa chi tiết kèm ví dụ (có thể thêm/xóa nhiều thẻ nghĩa) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          {/* Hiển thị tổng số nghĩa hiện có ngay trên tiêu đề */}
          <h2 className="text-xl">Các nghĩa ({form.senses.length})</h2>
          <Button type="button" variant="reverse" size="sm" onClick={addSense}>
            <Plus />
            Thêm nghĩa
          </Button>
        </div>
        {/* Lỗi chung cho mảng các nghĩa */}
        <FieldError id="senses-error">{err("senses")}</FieldError>

        {/* Mỗi nghĩa nằm trong một Card riêng để dễ phân biệt */}
        {form.senses.map((sense, index) => (
          <Card key={index} size="sm">
            <CardContent className="flex flex-col gap-4">
              {/* Hàng chọn từ loại và nút xóa nghĩa */}
              <div className="flex items-end justify-between gap-3">
                <Field className="flex-1">
                  <FieldLabel htmlFor={`pos-${index}`}>Nghĩa {index + 1}</FieldLabel>
                  {/* Dropdown chọn từ loại (danh từ, động từ, tính từ...) */}
                  <NativeSelect
                    id={`pos-${index}`}
                    name="pos_id"
                    required
                    value={sense.pos_id}
                    onChange={(event) => setSense(index, "pos_id", event.target.value)}
                    className="w-full"
                  >
                    {/* Option mặc định không cho chọn lại */}
                    <NativeSelectOption value="" disabled>
                      Chọn từ loại
                    </NativeSelectOption>
                    {/* Đổ danh sách từ loại lấy từ database */}
                    {posList.map((pos) => (
                      <NativeSelectOption key={pos.id} value={pos.id}>
                        {pos.name_vi}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
                {/* Nút xóa thẻ nghĩa này */}
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  aria-label={`Xóa nghĩa ${index + 1}`}
                  onClick={() => removeSense(index)}
                >
                  <Trash2 />
                </Button>
              </div>
              {/* Ô nhập giải nghĩa tiếng Việt */}
              <Field>
                <FieldLabel htmlFor={`vi-${index}`}>Giải nghĩa tiếng Việt</FieldLabel>
                <Textarea
                  id={`vi-${index}`}
                  name="definition_vi"
                  maxLength={2000}
                  value={sense.definition_vi}
                  onChange={(event) => setSense(index, "definition_vi", event.target.value)}
                />
              </Field>
              {/* Ô nhập giải nghĩa tiếng Anh (tùy chọn) */}
              <Field>
                <FieldLabel htmlFor={`en-${index}`}>Giải nghĩa tiếng Anh (không bắt buộc)</FieldLabel>
                <Textarea
                  id={`en-${index}`}
                  name="definition_en"
                  maxLength={2000}
                  value={sense.definition_en}
                  onChange={(event) => setSense(index, "definition_en", event.target.value)}
                />
              </Field>
              {/* Hai cột cho câu ví dụ tiếng Anh và bản dịch tiếng Việt */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor={`exen-${index}`}>Ví dụ tiếng Anh</FieldLabel>
                  <Input
                    id={`exen-${index}`}
                    name="example_en"
                    maxLength={500}
                    autoComplete="off"
                    value={sense.example_en}
                    onChange={(event) => setSense(index, "example_en", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`exvi-${index}`}>Dịch ví dụ</FieldLabel>
                  <Input
                    id={`exvi-${index}`}
                    name="example_vi"
                    maxLength={500}
                    autoComplete="off"
                    value={sense.example_vi}
                    onChange={(event) => setSense(index, "example_vi", event.target.value)}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Khu vực 4: Các từ đồng nghĩa, trái nghĩa và liên quan (3 cột trên sm+) */}
      <section className="grid gap-5 sm:grid-cols-3">
        <Field>
          <FieldLabel htmlFor="synonyms">Đồng nghĩa</FieldLabel>
          <Input
            id="synonyms"
            name="synonyms"
            autoComplete="off"
            value={form.synonyms}
            onChange={(event) => setField("synonyms", event.target.value)}
            aria-describedby="synonyms-error"
          />
          <FieldDescription>Ngăn cách bằng dấu phẩy.</FieldDescription>
          <FieldError id="synonyms-error">{err("synonyms")}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="antonyms">Trái nghĩa</FieldLabel>
          <Input
            id="antonyms"
            name="antonyms"
            autoComplete="off"
            value={form.antonyms}
            onChange={(event) => setField("antonyms", event.target.value)}
            aria-describedby="antonyms-error"
          />
          <FieldError id="antonyms-error">{err("antonyms")}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="related">Liên quan</FieldLabel>
          <Input
            id="related"
            name="related"
            autoComplete="off"
            value={form.related}
            onChange={(event) => setField("related", event.target.value)}
            aria-describedby="related-error"
          />
          <FieldError id="related-error">{err("related")}</FieldError>
        </Field>
      </section>

      {/* Hàng nút bấm cuối form: Lưu và Hủy */}
      <div className="flex flex-wrap gap-3">
        {/* Khóa nút submit khi pending=true để tránh người dùng bấm gửi trùng lặp */}
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu..." : submitLabel}
        </Button>
        {/* Nút hủy quay về trang hồ sơ cá nhân */}
        <Link href="/profile" className={buttonVariants({ variant: "neutral" })}>
          Hủy
        </Link>
      </div>
    </form>
  );
}
