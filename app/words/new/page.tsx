import type { Metadata } from "next";
import { createWord } from "@/app/lib/actions";
import { listPos } from "@/app/lib/data";
import { requireUser } from "@/app/lib/session";
import { cleanKeyword } from "@/app/lib/utils";
import Breadcrumbs from "@/app/ui/breadcrumbs";
import { WordForm } from "@/app/ui/word-form";
import { Card } from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Thêm từ mới" };

export default async function NewWordPage({ searchParams }: { searchParams: Promise<{ headword?: string }> }) {
  await requireUser();
  const { headword } = await searchParams;
  const posList = await listPos();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        breadcrumbs={[
          { label: "Hồ sơ", href: "/profile" },
          { label: "Thêm từ mới", href: "/words/new", active: true },
        ]}
      />
      <p className="text-foreground/70">Từ bạn thêm là của riêng bạn: bạn có thể chỉnh sửa hoặc xóa bất cứ lúc nào.</p>
      <Card className="p-6">
        <WordForm
          action={createWord}
          posList={posList}
          initial={{ headword: cleanKeyword(headword),  translation: "", pronunciations: [], senses: [{ pos_id: "", definition_vi: "", definition_en: "", example_en: "", example_vi: "" }], synonyms: "", antonyms: "", related: "" }}
          submitLabel="Thêm từ"
        />
      </Card>
    </div>
  );
}
