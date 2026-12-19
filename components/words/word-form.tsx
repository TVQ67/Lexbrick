"use client";

import { useActionState, useState } from "react";

import Link from "next/link";

import { ChevronDown, Plus, Trash2 } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  heading?: string;

  submitLabel: string;
};

const emptySense = { pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" };

export function WordForm({ action, posList, initial, lockHeadword = false, heading, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<State, FormData>(action, {});

  const [form, setForm] = useState(initial);
  const [expandedSense, setExpandedSense] = useState<number | null>(initial.senses.length > 0 ? 0 : null);

  const err = (name: string) => state.errors?.[name]?.[0];

  const setField = (name: "headword" | "translation" | "synonyms" | "antonyms" | "related", value: string) =>
    setForm({ ...form, [name]: value });

  const setPron = (index: number, key: "ipa" | "region", value: string) =>
    setForm({ ...form, pronunciations: form.pronunciations.map((p, i) => (i === index ? { ...p, [key]: value } : p)) });

  const addPron = () => setForm({ ...form, pronunciations: [...form.pronunciations, { ipa: "", region: "" }] });

  const removePron = (index: number) => setForm({ ...form, pronunciations: form.pronunciations.filter((_, i) => i !== index) });

  const setSense = (index: number, key: keyof typeof emptySense, value: string) =>
    setForm({ ...form, senses: form.senses.map((s, i) => (i === index ? { ...s, [key]: value } : s)) });

  const addSense = () => {
    setForm({ ...form, senses: [...form.senses, emptySense] });
    setExpandedSense(form.senses.length);
  };

  const removeSense = (index: number) => {
    const senses = form.senses.filter((_, i) => i !== index);
    setForm({ ...form, senses });
    setExpandedSense((current) => {
      if (current === null) return null;
      if (current === index) return senses.length > 0 ? Math.min(index, senses.length - 1) : null;
      return current > index ? current - 1 : current;
    });
  };

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      {heading && (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl break-words sm:text-4xl">{heading}</h1>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={pending}>
              {pending ? "Đang lưu..." : submitLabel}
            </Button>

            <Link href="/profile" className={buttonVariants({ variant: "neutral" })}>
              Hủy
            </Link>
          </div>
        </header>
      )}

      {state.message && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Thông tin từ</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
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
              aria-invalid={Boolean(err("headword"))}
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
              aria-invalid={Boolean(err("translation"))}
            />
            <FieldDescription>Ngăn cách nhiều nghĩa bằng dấu phẩy.</FieldDescription>
            <FieldError id="translation-error">{err("translation")}</FieldError>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle className="text-xl">Phiên âm</CardTitle>

          <Button type="button" variant="reverse" size="sm" onClick={addPron}>
            <Plus />
            Thêm phiên âm
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl">Các nghĩa ({form.senses.length})</CardTitle>
            <p className="text-sm text-foreground/70">Mở từng nghĩa để thêm giải thích và ví dụ.</p>
          </div>
          <Button type="button" variant="reverse" size="sm" onClick={addSense}>
            <Plus />
            Thêm nghĩa
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <FieldError id="senses-error">{err("senses")}</FieldError>

          <div className="flex flex-col gap-3">
            {form.senses.map((sense, index) => {
              const isExpanded = expandedSense === index;
              const partOfSpeech = posList.find((pos) => String(pos.id) === sense.pos_id)?.name_vi;
              const preview = sense.definition_vi.trim() || "Chưa có giải nghĩa tiếng Việt";
              const isIncomplete = !sense.pos_id || !sense.definition_vi.trim();

              return (
                <section key={index} className="border-2 border-border bg-background shadow-shadow">
                  <div
                    className={`flex items-center gap-2 bg-main px-4 py-3 sm:px-5 sm:py-4 ${
                      isExpanded ? "border-b-2 border-border" : ""
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`sense-fields-${index}`}
                      onClick={() => setExpandedSense(isExpanded ? null : index)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="flex flex-wrap items-center gap-2 font-heading">
                          Nghĩa {index + 1}
                          {partOfSpeech && <span className="text-sm font-base text-foreground/70">{partOfSpeech}</span>}
                          {isIncomplete && (
                            <span className="text-xs font-base text-foreground/70">
                              {!sense.pos_id ? "Chưa chọn từ loại" : "Chưa có giải nghĩa"}
                            </span>
                          )}
                        </span>
                        <span className="w-full truncate text-sm text-foreground/70">{preview}</span>
                      </span>
                      <ChevronDown className={`size-4 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>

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

                  <div
                    id={`sense-fields-${index}`}
                    hidden={!isExpanded}
                    className={
                      isExpanded
                        ? "flex flex-col gap-4 px-4 pt-4 pb-4 sm:px-5"
                        : "hidden"
                    }
                  >
                    <Field>
                      <FieldLabel htmlFor={`pos-${index}`}>Từ loại</FieldLabel>

                      <NativeSelect
                        id={`pos-${index}`}
                        name="pos_id"
                        required={isExpanded}
                        value={sense.pos_id}
                        onChange={(event) => setSense(index, "pos_id", event.target.value)}
                        className="w-full"
                        aria-invalid={Boolean(err("senses"))}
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

                    <Field>
                      <FieldLabel htmlFor={`vi-${index}`}>Giải nghĩa tiếng Việt</FieldLabel>
                      <Textarea
                        id={`vi-${index}`}
                        name="definition_vi"
                        maxLength={2000}
                        value={sense.definition_vi}
                        onChange={(event) => setSense(index, "definition_vi", event.target.value)}
                        aria-invalid={Boolean(err("senses"))}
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
                        aria-invalid={Boolean(err("senses"))}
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
                          aria-invalid={Boolean(err("senses"))}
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
                          aria-invalid={Boolean(err("senses"))}
                        />
                      </Field>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Từ liên quan</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="synonyms">Đồng nghĩa</FieldLabel>
            <Input
              id="synonyms"
              name="synonyms"
              autoComplete="off"
              value={form.synonyms}
              onChange={(event) => setField("synonyms", event.target.value)}
              aria-describedby="synonyms-error"
              aria-invalid={Boolean(err("synonyms"))}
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
              aria-invalid={Boolean(err("antonyms"))}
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
              aria-invalid={Boolean(err("related"))}
            />
            <FieldError id="related-error">{err("related")}</FieldError>
          </Field>
        </CardContent>
      </Card>

      {!heading && (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Đang lưu..." : submitLabel}
          </Button>

          <Link href="/profile" className={buttonVariants({ variant: "neutral" })}>
            Hủy
          </Link>
        </div>
      )}
    </form>
  );
}
