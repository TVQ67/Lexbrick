"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import type { State, WordEditData } from "@/app/lib/definitions";
import { Button, Card, Field, Input, Notice, Select, Textarea, buttonClass } from "@/components/ui/neobrutalism";

type Props = {
  action: (prev: State, formData: FormData) => Promise<State>;
  posList: { id: number; name_vi: string }[];
  initial: WordEditData;
  lockHeadword?: boolean;
  submitLabel: string;
};

const emptySense = { pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" };

function ListErrors({ id, errors }: { id: string; errors?: string[] }) {
  return (
    <div id={id} aria-live="polite">
      {errors?.map((error) => (
        <p key={error} className="text-sm font-heading">
          {error}
        </p>
      ))}
    </div>
  );
}

export function WordForm({ action, posList, initial, lockHeadword = false, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<State, FormData>(action, {});
  const [form, setForm] = useState(initial);
  const err = (name: string) => state.errors?.[name];

  const setField = (name: "headword" | "translation" | "synonyms" | "antonyms" | "related", value: string) => setForm({ ...form, [name]: value });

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
      {state.message && <Notice tone="error">{state.message}</Notice>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Từ tiếng Anh"
          htmlFor="headword"
          hint={lockHeadword ? "Từ chung do hệ thống cung cấp nên không đổi được từ khóa." : undefined}
          errors={err("headword")}
        >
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
        </Field>
        <Field label="Nghĩa ngắn tiếng Việt" htmlFor="translation" hint="Ngăn cách nhiều nghĩa bằng dấu phẩy." errors={err("translation")}>
          <Input
            id="translation"
            name="translation"
            required
            autoComplete="off"
            value={form.translation}
            onChange={(event) => setField("translation", event.target.value)}
            aria-describedby="translation-error"
          />
        </Field>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Phiên âm</h2>
          <Button type="button" variant="neutral" size="sm" onClick={addPron}>
            <PlusIcon />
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
            <Button type="button" variant="danger" size="icon" aria-label={`Xóa phiên âm ${index + 1}`} onClick={() => removePron(index)}>
              <TrashIcon />
            </Button>
          </div>
        ))}
        <ListErrors id="pronunciations-error" errors={err("pronunciations")} />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Các nghĩa ({form.senses.length})</h2>
          <Button type="button" variant="neutral" size="sm" onClick={addSense}>
            <PlusIcon />
            Thêm nghĩa
          </Button>
        </div>
        <ListErrors id="senses-error" errors={err("senses")} />

        {form.senses.map((sense, index) => (
          <Card key={index} tone="soft" className="flex flex-col gap-4 p-4">
            <div className="flex items-end justify-between gap-3">
              <Field label={`Nghĩa ${index + 1}: từ loại`} htmlFor={`pos-${index}`} className="flex-1">
                <Select id={`pos-${index}`} name="pos_id" required value={sense.pos_id} onChange={(event) => setSense(index, "pos_id", event.target.value)}>
                  <option value="" disabled>
                    Chọn từ loại
                  </option>
                  {posList.map((pos) => (
                    <option key={pos.id} value={pos.id}>
                      {pos.name_vi}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button type="button" variant="danger" size="icon" aria-label={`Xóa nghĩa ${index + 1}`} onClick={() => removeSense(index)}>
                <TrashIcon />
              </Button>
            </div>
            <Field label="Giải nghĩa tiếng Việt" htmlFor={`vi-${index}`}>
              <Textarea id={`vi-${index}`} name="definition_vi" maxLength={2000} value={sense.definition_vi} onChange={(event) => setSense(index, "definition_vi", event.target.value)} />
            </Field>
            <Field label="Giải nghĩa tiếng Anh (không bắt buộc)" htmlFor={`en-${index}`}>
              <Textarea id={`en-${index}`} name="definition_en" maxLength={2000} value={sense.definition_en} onChange={(event) => setSense(index, "definition_en", event.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ví dụ tiếng Anh" htmlFor={`exen-${index}`}>
                <Input id={`exen-${index}`} name="example_en" maxLength={500} autoComplete="off" value={sense.example_en} onChange={(event) => setSense(index, "example_en", event.target.value)} />
              </Field>
              <Field label="Dịch ví dụ" htmlFor={`exvi-${index}`}>
                <Input id={`exvi-${index}`} name="example_vi" maxLength={500} autoComplete="off" value={sense.example_vi} onChange={(event) => setSense(index, "example_vi", event.target.value)} />
              </Field>
            </div>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <Field label="Đồng nghĩa" htmlFor="synonyms" hint="Ngăn cách bằng dấu phẩy." errors={err("synonyms")}>
          <Input id="synonyms" name="synonyms" autoComplete="off" value={form.synonyms} onChange={(event) => setField("synonyms", event.target.value)} aria-describedby="synonyms-error" />
        </Field>
        <Field label="Trái nghĩa" htmlFor="antonyms" errors={err("antonyms")}>
          <Input id="antonyms" name="antonyms" autoComplete="off" value={form.antonyms} onChange={(event) => setField("antonyms", event.target.value)} aria-describedby="antonyms-error" />
        </Field>
        <Field label="Liên quan" htmlFor="related" errors={err("related")}>
          <Input id="related" name="related" autoComplete="off" value={form.related} onChange={(event) => setField("related", event.target.value)} aria-describedby="related-error" />
        </Field>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Đang lưu..." : submitLabel}
        </Button>
        <Link href="/profile" className={buttonClass({ variant: "neutral" })}>
          Hủy
        </Link>
      </div>
    </form>
  );
}
