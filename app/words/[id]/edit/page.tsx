import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { WordForm } from "@/components/words/word-form";

import { updateWord } from "@/lib/actions/words";

import { getWordForEdit } from "@/lib/data/word-detail";

import { listPos } from "@/lib/data/words";

import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Chỉnh sửa từ" };

export default async function EditWordPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();

  const { id } = await params;

  const [found, posList] = await Promise.all([getWordForEdit(Number(id), user), listPos()]);

  if (!found) notFound();

  const { word, form } = found;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl break-words sm:text-4xl">Chỉnh sửa “{word.headword}”</h1>

      <WordForm
        action={updateWord.bind(null, word.id)}
        posList={posList}
        initial={form}
        lockHeadword={word.created_by === null}
        submitLabel="Cập nhật từ"
      />
    </div>
  );
}
