import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { updateWord } from "@/app/lib/actions";
import { getWordForEdit, listPos } from "@/app/lib/data";
import { requireUser } from "@/app/lib/session";
import Breadcrumbs from "@/app/ui/breadcrumbs";
import { WordForm } from "@/app/ui/word-form";
import { Card } from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Chỉnh sửa từ" };

export default async function EditWordPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const [found, posList] = await Promise.all([getWordForEdit(Number(id), user), listPos()]);
  if (!found) notFound();
  const { word, form } = found;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Breadcrumbs
        breadcrumbs={[
          { label: "Hồ sơ", href: "/profile" },
          { label: `Chỉnh sửa “${word.headword}”`, href: `/words/${word.id}/edit`, active: true },
        ]}
      />
      <Card className="p-6">
        <WordForm action={updateWord.bind(null, word.id)} posList={posList} initial={form} lockHeadword={word.created_by === null} submitLabel="Cập nhật từ" />
      </Card>
    </div>
  );
}
