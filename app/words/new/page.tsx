import type { Metadata } from "next";

import { WordForm } from "@/components/words/word-form";

import { Card, CardContent } from "@/components/ui/card";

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
      <h1 className="text-3xl sm:text-4xl">Thêm từ mới</h1>

      <p className="text-foreground/70">Từ bạn thêm là của riêng bạn: bạn có thể chỉnh sửa hoặc xóa bất cứ lúc nào.</p>

      <Card>
        <CardContent>
          <WordForm
            action={createWord}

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
        </CardContent>
      </Card>
    </div>
  );
}
