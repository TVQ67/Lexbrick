import type { Metadata } from "next";

import { WordForm } from "@/components/words/word-form";

import { createWord } from "@/lib/actions/words";

import { listPos } from "@/lib/data/words";

import { cleanKeyword } from "@/lib/utils";

import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Thêm từ mới" };

export default async function NewWordPage({ searchParams }: { searchParams: Promise<{ headword?: string }> }) {
  await requireUser();

  const { headword } = await searchParams;

  const posList = await listPos();

  return (
    <div className="flex flex-col gap-6">
      <WordForm
        action={createWord}
        heading="Thêm từ mới"
        posList={posList}
        initial={{
          headword: cleanKeyword(headword),
          translation: "",
          pronunciations: [],
          senses: [{ pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" }],
          synonyms: "",
          antonyms: "",
          related: "",
        }}
        submitLabel="Thêm từ"
      />
    </div>
  );
}
