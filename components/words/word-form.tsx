"use client";

import { useActionState, useState } from "react";

import Link from "next/link";

import { Plus, Trash2 } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

import type { State, WordEditData } from "@/lib/definitions";

type Props = {
  action: (prev: State, formData: FormData) => Promise<State>;

  posList: { id: number; name_vi: string }[];

  initial: WordEditData;

  lockHeadword?: boolean;

  submitLabel: string;
};

const emptySense = { pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" };

export function WordForm({ action, posList, initial, lockHeadword = false, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<State, FormData>(action, {});

  const [form, setForm] = useState(initial);

  const err = (name: string) => state.errors?.[name]?.[0];

  const setField = (name: "headword" | "translation" | "synonyms" | "antonyms" | "related", value: string) =>
    setForm({ ...form, [name]: value });

  const setPron = (index: number, key: "ipa" | "region", value: string) =>
    setForm({ ...form, pronunciations: form.pronunciations.map((p, i) => (i === index ? { ...p, [key]: value } : p)) });

  const addPron = () => setForm({ ...form, pronunciations: [...form.pronunciations, { ipa: "", region: "" }] });

  const removePron = (index: number) => setForm({ ...form, pronunciations: form.pronunciations.filter((_, i) => i !== index) });

  const setSense = (index: number, key: keyof typeof emptySense, value: string) =>
    setForm({ ...form, senses: form.senses.map((s, i) => (i === index ? { ...s, [key]: value } : s)) });

  const addSense = () => setForm({ ...form, senses: [...form.senses, emptySense] });

  const removeSense = (index: number) => setForm({ ...form, senses: form.senses.filter((_, i) => i !== index) });

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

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

          {lockHeadword && <FieldDescription>Từ chung do hệ thống cung cấp nên không đổi được từ khóa.</FieldDescription>}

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

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Phiên âm</h2>

          <Button type="button" variant="reverse" size="sm" onClick={addPron}>
            <Plus />
            Thêm phiên âm
          </Button>
        </div>

        {form.pronunciations.length === 0 && <p className="text-sm text-foreground/70">Chưa có phiên âm nào.</p>}

        {form.pronunciations.map((pron, index) => (
          <div key={index} className="flex flex-wrap items-end gap-3">
            <Input
              name="ipa"
              aria-label={`Phiên âm IPA ${index + 1}`}
              placeholder="/ˈsæmpəl/"
              maxLength={100}
              value={pron.ipa}
              onChange={(event) => setPron(index, "ipa", event.target.value)}
              className="min-w-40 flex-1"
            />

            <Input
              name="region"
              aria-label={`Vùng phát âm ${index + 1}`}
              placeholder="US, UK..."
              maxLength={30}
              value={pron.region}
              onChange={(event) => setPron(index, "region", event.target.value)}
              className="w-28"
            />

            <Button
              type="button"
              variant="destructive"
              size="icon"
              aria-label={`Xóa phiên âm ${index + 1}`}
              onClick={() => removePron(index)}
            >
              <Trash2 />
            </Button>
          </div>
        ))}

        <FieldError id="pronunciations-error">{err("pronunciations")}</FieldError>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Các nghĩa ({form.senses.length})</h2>
          <Button type="button" variant="reverse" size="sm" onClick={addSense}>
            <Plus />
            Thêm nghĩa
          </Button>
        </div>

        <FieldError id="senses-error">{err("senses")}</FieldError>

        {form.senses.map((sense, index) => (
          <Card key={index} size="sm">
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-end justify-between gap-3">
                <Field className="flex-1">
                  <FieldLabel htmlFor={`pos-${index}`}>Nghĩa {index + 1}</FieldLabel>

                  <NativeSelect
                    id={`pos-${index}`}
                    name="pos_id"
                    required
                    value={sense.pos_id}
                    onChange={(event) => setSense(index, "pos_id", event.target.value)}
                    className="w-full"
                  >
                    <NativeSelectOption value="" disabled>
                      Chọn từ loại
                    </NativeSelectOption>

                    {posList.map((pos) => (
                      <NativeSelectOption key={pos.id} value={pos.id}>
                        {pos.name_vi}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>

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

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu..." : submitLabel}
        </Button>

        <Link href="/profile" className={buttonVariants({ variant: "neutral" })}>
          Hủy
        </Link>
      </div>
    </form>
  );
}
