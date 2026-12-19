"use server";

import { z } from "zod";

import { revalidatePath } from "next/cache";

import { redirect } from "next/navigation";

import postgres from "postgres";

import { canEdit } from "@/lib/data/words";

import { sql } from "@/lib/db/postgres";

import type { State } from "@/lib/definitions";

import { cleanKeyword } from "@/lib/utils";

import { requireUser } from "@/lib/session";

const splitList = (value: string) => [
  ...new Set(
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

const listRule = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => splitList(value).every((item) => item.length <= 100), message);

const WordSchema = z.object({
  headword: z
    .string()
    .trim()
    .max(100, "Từ tiếng Anh tối đa 100 ký tự.")
    .refine(
      (value) => cleanKeyword(value) !== "",
      "Vui lòng nhập từ tiếng Anh hợp lệ (chữ cái không dấu, chữ số, khoảng trắng, dấu nháy đơn hoặc dấu gạch nối).",
    ),

  translation: z
    .string()
    .trim()
    .refine((value) => splitList(value).length > 0, "Vui lòng nhập bản dịch nghĩa tiếng Việt của từ.")
    .refine((value) => splitList(value).every((item) => item.length <= 255), "Mỗi nghĩa tiếng Việt tối đa 255 ký tự."),

  pronunciations: z.array(
    z.object({
      ipa: z.string().trim().min(1, "Phiên âm IPA không được để trống.").max(100, "Phiên âm IPA tối đa 100 ký tự."),
      region: z.string().trim().max(30, "Vùng phát âm tối đa 30 ký tự."),
    }),
  ),

  senses: z
    .array(
      z.object({
        pos_id: z.string().min(1, "Mỗi nghĩa cần chọn từ loại."),
        definition_vi: z.string().trim().min(1, "Mỗi nghĩa cần có phần giải nghĩa tiếng Việt.").max(2000, "Giải nghĩa tối đa 2000 ký tự."),
        definition_en: z.string().trim().max(2000, "Giải nghĩa tối đa 2000 ký tự."),
        example_en: z.string().trim().max(500, "Câu ví dụ tối đa 500 ký tự."),
        example_vi: z.string().trim().max(500, "Câu ví dụ tối đa 500 ký tự."),
      }),
    )
    .min(1, "Cần ít nhất một nghĩa."),

  synonyms: listRule("Mỗi từ đồng nghĩa tối đa 100 ký tự."),
  antonyms: listRule("Mỗi từ trái nghĩa tối đa 100 ký tự."),
  related: listRule("Mỗi từ liên quan tối đa 100 ký tự."),
});

type WordData = z.infer<typeof WordSchema>;

type ExistingWord = { headword: string; created_by: number | null };

function isUniqueViolation(error: unknown): boolean {
  return error instanceof postgres.PostgresError && error.code === "23505";
}

function readWordForm(formData: FormData, lockedHeadword?: string) {
  const list = (name: string) => formData.getAll(name).map(String);
  const [ipas, regions] = [list("ipa"), list("region")];

  const pronunciations = ipas.map((ipa, i) => ({ ipa, region: regions[i] ?? "" })).filter((p) => p.ipa.trim() || p.region.trim());
  const [posIds, definitionsVi, definitionsEn, examplesEn, examplesVi] = [
    list("pos_id"),
    list("definition_vi"),
    list("definition_en"),
    list("example_en"),
    list("example_vi"),
  ];

  const senses = posIds
    .map((pos_id, i) => ({
      pos_id,
      definition_vi: definitionsVi[i] ?? "",
      definition_en: definitionsEn[i] ?? "",
      example_en: examplesEn[i] ?? "",
      example_vi: examplesVi[i] ?? "",
    }))
    .filter((s) => s.definition_vi.trim() || s.definition_en.trim() || s.example_en.trim() || s.example_vi.trim());

  return { ...Object.fromEntries(formData), ...(lockedHeadword && { headword: lockedHeadword }), pronunciations, senses };
}

async function insertWordRows(tx: postgres.TransactionSql, id: number, data: WordData, relationTypeId: (name: string) => number) {
  if (data.pronunciations.length > 0) {
    const rows = data.pronunciations.map((p) => ({ word_id: id, ipa: p.ipa, region: p.region || null }));
    await tx`INSERT INTO pronunciations ${tx(rows, "word_id", "ipa", "region")}`;
  }

  const translationRows = splitList(data.translation).map((translation) => ({ word_id: id, translation }));
  await tx`INSERT INTO translations ${tx(translationRows, "word_id", "translation")}`;

  const definitionRows = data.senses.map((s) => ({
    word_id: id,
    pos_id: Number(s.pos_id),
    definition_en: s.definition_en || null,
    definition_vi: s.definition_vi,
  }));
  const definitions = await tx<
    { id: number }[]
  >`INSERT INTO definitions ${tx(definitionRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

  const exampleRows = data.senses.flatMap((s, i) =>
    s.example_en || s.example_vi
      ? [{ definition_id: definitions[i].id, sentence_en: s.example_en || null, sentence_vi: s.example_vi || null }]
      : [],
  );
  if (exampleRows.length > 0) {
    await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
  }

  const relationRows = [
    ...splitList(data.synonyms).map((word) => ({ word_id: id, related_word: word, relation_type_id: relationTypeId("synonym") })),
    ...splitList(data.antonyms).map((word) => ({ word_id: id, related_word: word, relation_type_id: relationTypeId("antonym") })),
    ...splitList(data.related).map((word) => ({ word_id: id, related_word: word, relation_type_id: relationTypeId("related") })),
  ];
  if (relationRows.length > 0) {
    await tx`INSERT INTO word_relations ${tx(relationRows, "word_id", "related_word", "relation_type_id")}`;
  }
}

async function writeWord(
  wordId: number | null,
  headword: string,
  userId: number,
  shared: boolean,
  data: WordData,
  relationTypeId: (name: string) => number,
): Promise<void> {
  await sql.begin(async (tx) => {
    let id: number;
    if (wordId === null) {
      const [created] = await tx<{ id: number }[]>`INSERT INTO words (headword, created_by) VALUES (${headword}, ${userId}) RETURNING id`;
      id = created.id;
    } else {
      id = wordId;

      if (!shared) {
        await tx`
          UPDATE words SET
            image_url = CASE WHEN headword = ${headword} THEN image_url ELSE NULL END,
            image_checked = (headword = ${headword} AND image_checked),
            headword = ${headword}
          WHERE id = ${id}`;
      }

      await tx`DELETE FROM pronunciations WHERE word_id = ${id}`;
      await tx`DELETE FROM translations WHERE word_id = ${id}`;
      await tx`DELETE FROM definitions WHERE word_id = ${id}`;
      await tx`DELETE FROM word_relations WHERE word_id = ${id}`;
    }

    await insertWordRows(tx, id, data, relationTypeId);
  });
}

async function saveWord(wordId: number | null, formData: FormData): Promise<State> {
  const user = await requireUser();

  let existing: ExistingWord | undefined;
  if (wordId !== null) {
    [existing] = await sql<ExistingWord[]>`SELECT headword, created_by FROM words WHERE id = ${wordId}`;
    if (!existing || !canEdit(existing, user)) return { message: "Bạn không có quyền chỉnh sửa từ này hoặc từ không tồn tại." };
  }

  const lockedHeadword = existing?.created_by === null ? existing.headword : undefined;

  const parsed = WordSchema.safeParse(readWordForm(formData, lockedHeadword));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }
  const data = parsed.data;

  const headword = lockedHeadword ?? cleanKeyword(data.headword);

  const relationTypes = await sql<{ id: number; name_en: string }[]>`SELECT id, name_en FROM relation_types`;
  const relationTypeId = (name: string) => relationTypes.find((type) => type.name_en === name)!.id;

  try {
    await writeWord(wordId, headword, user.id, lockedHeadword !== undefined, data, relationTypeId);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { errors: { headword: ["Từ vựng này đã tồn tại trong danh sách từ của bạn."] }, message: "Không thể lưu từ." };
    }
    return { message: "Không thể lưu từ lúc này. Kiểm tra kết nối và thử lại." };
  }

  revalidatePath("/profile");
  revalidatePath("/saved");
  revalidatePath("/word/[headword]", "page");
  redirect(`/word/${encodeURIComponent(headword)}`);
}

export async function createWord(_prev: State, formData: FormData): Promise<State> {
  return saveWord(null, formData);
}

export async function updateWord(id: number, _prev: State, formData: FormData): Promise<State> {
  return saveWord(id, formData);
}

export async function deleteWordAction(id: number): Promise<State> {
  const user = await requireUser();

  const [removed] = await sql<{ headword: string }[]>`
    DELETE FROM words WHERE id = ${id} AND created_by = ${user.id}
    RETURNING headword`;
  if (!removed) return { message: "Không thể xóa: từ không tồn tại hoặc không phải từ do bạn thêm." };

  revalidatePath("/profile");
  revalidatePath("/saved");
  return { success: `Đã xóa từ “${removed.headword}” khỏi danh sách của bạn.` };
}
