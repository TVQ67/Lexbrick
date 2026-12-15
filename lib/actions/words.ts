/**
 * @summary Server Action xử lý tạo từ mới, cập nhật từ đã có và xóa từ vựng do người dùng tự thêm.
 * @purpose Đảm bảo dữ liệu từ vựng (phiên âm, nghĩa ngắn, giải nghĩa, ví dụ, từ liên quan) được kiểm tra chặt chẽ bằng Zod và ghi đồng bộ nhiều bảng trong một transaction PostgreSQL.
 * @role Server Actions (Mutation)
 * @usedIn app/words/new/page.tsx, app/words/[id]/edit/page.tsx, app/profile/page.tsx
 * @flow Đọc và gom nhóm dữ liệu FormData -> Kiểm tra quyền sửa (nếu cập nhật) -> Validate bằng Zod -> Chạy transaction PostgreSQL ghi bảng words và các bảng con (từ loại hợp lệ do khóa ngoại fk_def_pos bảo đảm) -> Bắt lỗi trùng từ (23505) -> Làm mới cache và chuyển hướng về trang từ.
 */

// "use server": Mọi hàm export trong file là Server Action, chỉ thực thi trên máy chủ.
"use server";

// z (Zod): Thư viện kiểm tra dữ liệu đầu vào trước khi ghi vào cơ sở dữ liệu.
import { z } from "zod";
// revalidatePath: Xóa cache các trang hiển thị danh sách/chi tiết từ sau khi thêm, sửa, xóa.
import { revalidatePath } from "next/cache";
// redirect: Chuyển hướng người dùng sang trang chi tiết từ sau khi lưu thành công.
import { redirect } from "next/navigation";
// postgres: Import để nhận diện kiểu lỗi PostgresError (ví dụ mã 23505 khi trùng khóa UNIQUE).
import postgres from "postgres";
// canEdit: Quy tắc quyền sửa từ dùng chung với các trang.
import { canEdit } from "@/lib/data/words";
// sql: Kết nối PostgreSQL dùng chung.
import { sql } from "@/lib/db/postgres";
// State: Kiểu kết quả của Server Action.
import type { State } from "@/lib/definitions";
// Tiện ích dùng chung (lib/utils.ts): cleanKeyword
import { cleanKeyword } from "@/lib/utils";
// requireUser: Bắt buộc người dùng phải đăng nhập.
import { requireUser } from "@/lib/session";

// splitList: Tách chuỗi ngăn cách bởi dấu phẩy (ví dụ "a, b, a") thành mảng các chuỗi sạch, không trùng lặp và không rỗng.
const splitList = (value: string) => [
  ...new Set(
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

// listRule: Hàm tạo quy tắc Zod dùng chung cho các ô nhập danh sách ngăn cách bởi dấu phẩy (đồng nghĩa, trái nghĩa, liên quan).
const listRule = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => splitList(value).every((item) => item.length <= 100), message);

// WordSchema: Bộ quy tắc Zod kiểm tra toàn bộ các trường của form thêm/sửa từ vựng.
const WordSchema = z.object({
  // Từ tiếng Anh tối đa 100 ký tự và sau khi chuẩn hóa bằng cleanKeyword không được rỗng.
  headword: z
    .string()
    .trim()
    .max(100, "Từ tiếng Anh tối đa 100 ký tự.")
    .refine(
      (value) => cleanKeyword(value) !== "",
      "Vui lòng nhập từ tiếng Anh hợp lệ (chữ cái không dấu, chữ số, khoảng trắng, dấu nháy đơn hoặc dấu gạch nối).",
    ),
  // Nghĩa ngắn tiếng Việt: bắt buộc có ít nhất 1 nghĩa, mỗi nghĩa (tách theo dấu phẩy) tối đa 255 ký tự.
  translation: z
    .string()
    .trim()
    .refine((value) => splitList(value).length > 0, "Vui lòng nhập bản dịch nghĩa tiếng Việt của từ.")
    .refine((value) => splitList(value).every((item) => item.length <= 255), "Mỗi nghĩa tiếng Việt tối đa 255 ký tự."),
  // Danh sách phiên âm IPA (có thể rỗng), mỗi mục gồm ipa (bắt buộc) và region (tùy chọn).
  pronunciations: z.array(
    z.object({
      ipa: z.string().trim().min(1, "Phiên âm IPA không được để trống.").max(100, "Phiên âm IPA tối đa 100 ký tự."),
      region: z.string().trim().max(30, "Vùng phát âm tối đa 30 ký tự."),
    }),
  ),
  // Danh sách các nghĩa chi tiết (senses): bắt buộc có ít nhất 1 nghĩa.
  senses: z
    .array(
      z.object({
        pos_id: z.string(),
        definition_vi: z.string().trim().min(1, "Mỗi nghĩa cần có phần giải nghĩa tiếng Việt.").max(2000, "Giải nghĩa tối đa 2000 ký tự."),
        definition_en: z.string().trim().max(2000, "Giải nghĩa tối đa 2000 ký tự."),
        example_en: z.string().trim().max(500, "Câu ví dụ tối đa 500 ký tự."),
        example_vi: z.string().trim().max(500, "Câu ví dụ tối đa 500 ký tự."),
      }),
    )
    .min(1, "Cần ít nhất một nghĩa."),
  // Các danh sách từ đồng nghĩa, trái nghĩa, liên quan (mỗi mục tối đa 100 ký tự).
  synonyms: listRule("Mỗi từ đồng nghĩa tối đa 100 ký tự."),
  antonyms: listRule("Mỗi từ trái nghĩa tối đa 100 ký tự."),
  related: listRule("Mỗi từ liên quan tối đa 100 ký tự."),
});

// WordData: Kiểu dữ liệu TypeScript được suy ra tự động từ WordSchema sau khi validate thành công.
type WordData = z.infer<typeof WordSchema>;

// ExistingWord: Thông tin tối thiểu của từ đang có trong DB để kiểm tra quyền chỉnh sửa.
type ExistingWord = { headword: string; created_by: number | null };

// isUniqueViolation: Kiểm tra xem lỗi PostgreSQL có phải mã '23505' (vi phạm ràng buộc duy nhất UNIQUE) hay không.
function isUniqueViolation(error: unknown): boolean {
  return error instanceof postgres.PostgresError && error.code === "23505";
}

// readWordForm: Đọc FormData và gom các ô nhập lặp lại cùng tên (ipa, region, pos_id, definition_vi...) thành mảng phiên âm và mảng nghĩa.
// lockedHeadword: Nếu đang sửa từ chung thì không cho đổi từ khóa, dùng lại headword gốc.
function readWordForm(formData: FormData, lockedHeadword?: string) {
  // Hàm phụ lấy toàn bộ giá trị của một tên trường (vì form có thể có nhiều dòng phiên âm hoặc nhiều dòng nghĩa).
  const list = (name: string) => formData.getAll(name).map(String);
  const [ipas, regions] = [list("ipa"), list("region")];
  // Ghép cặp ipa[i] với region[i] và lọc bỏ các dòng trống hoàn toàn.
  const pronunciations = ipas.map((ipa, i) => ({ ipa, region: regions[i] ?? "" })).filter((p) => p.ipa.trim() || p.region.trim());
  const [posIds, definitionsVi, definitionsEn, examplesEn, examplesVi] = [
    list("pos_id"),
    list("definition_vi"),
    list("definition_en"),
    list("example_en"),
    list("example_vi"),
  ];
  // Ghép các mảng song song theo chỉ số i thành từng đối tượng nghĩa (sense), bỏ qua dòng trống hoàn toàn.
  const senses = posIds
    .map((pos_id, i) => ({
      pos_id,
      definition_vi: definitionsVi[i] ?? "",
      definition_en: definitionsEn[i] ?? "",
      example_en: examplesEn[i] ?? "",
      example_vi: examplesVi[i] ?? "",
    }))
    .filter((s) => s.definition_vi.trim() || s.definition_en.trim() || s.example_en.trim() || s.example_vi.trim());

  // Các ô một giá trị (headword, translation, synonyms...) lấy thẳng từ FormData; Zod tự trim và kiểm tra.
  return { ...Object.fromEntries(formData), ...(lockedHeadword && { headword: lockedHeadword }), pronunciations, senses };
}

// insertWordRows: Ghi toàn bộ dữ liệu các bảng con của một từ (phiên âm, nghĩa ngắn, giải nghĩa, ví dụ, từ liên quan) trong transaction tx.
async function insertWordRows(tx: postgres.TransactionSql, id: number, data: WordData, relationTypeId: (name: string) => number) {
  // 1. Ghi danh sách phiên âm IPA (nếu có).
  if (data.pronunciations.length > 0) {
    const rows = data.pronunciations.map((p) => ({ word_id: id, ipa: p.ipa, region: p.region || null }));
    await tx`INSERT INTO pronunciations ${tx(rows, "word_id", "ipa", "region")}`;
  }

  // 2. Tách chuỗi nghĩa ngắn theo dấu phẩy và ghi vào bảng translations.
  const translationRows = splitList(data.translation).map((translation) => ({ word_id: id, translation }));
  await tx`INSERT INTO translations ${tx(translationRows, "word_id", "translation")}`;

  // 3. Ghi danh sách giải nghĩa vào bảng definitions và lấy lại các id vừa sinh ra (RETURNING id) theo đúng thứ tự.
  const definitionRows = data.senses.map((s) => ({
    word_id: id,
    pos_id: Number(s.pos_id),
    definition_en: s.definition_en || null,
    definition_vi: s.definition_vi,
  }));
  const definitions = await tx<
    { id: number }[]
  >`INSERT INTO definitions ${tx(definitionRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

  // 4. Với mỗi giải nghĩa có câu ví dụ, gắn vào đúng definition_id tương ứng rồi ghi vào bảng examples.
  const exampleRows = data.senses.flatMap((s, i) =>
    s.example_en || s.example_vi
      ? [{ definition_id: definitions[i].id, sentence_en: s.example_en || null, sentence_vi: s.example_vi || null }]
      : [],
  );
  if (exampleRows.length > 0) {
    await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
  }

  // 5. Gom từ đồng nghĩa, trái nghĩa, liên quan thành một mảng rồi ghi vào bảng word_relations.
  const relationRows = [
    ...splitList(data.synonyms).map((word) => ({ word_id: id, related_word: word, relation_type_id: relationTypeId("synonym") })),
    ...splitList(data.antonyms).map((word) => ({ word_id: id, related_word: word, relation_type_id: relationTypeId("antonym") })),
    ...splitList(data.related).map((word) => ({ word_id: id, related_word: word, relation_type_id: relationTypeId("related") })),
  ];
  if (relationRows.length > 0) {
    await tx`INSERT INTO word_relations ${tx(relationRows, "word_id", "related_word", "relation_type_id")}`;
  }
}

// writeWord: Tạo từ mới (khi wordId là null) hoặc cập nhật từ đã có trong một transaction PostgreSQL (sql.begin).
// Nếu có bất kỳ lỗi nào xảy ra giữa chừng, toàn bộ thay đổi sẽ tự động rollback để dữ liệu không bị nửa vời.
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
      // Trường hợp tạo mới: chèn dòng vào bảng words và lấy id vừa tạo.
      const [created] = await tx<{ id: number }[]>`INSERT INTO words (headword, created_by) VALUES (${headword}, ${userId}) RETURNING id`;
      id = created.id;
    } else {
      id = wordId;
      // Nếu không phải từ chung (tức là từ cá nhân), cập nhật headword; nếu đổi từ khóa thì xóa cache ảnh cũ để tải ảnh mới.
      if (!shared) {
        await tx`
          UPDATE words SET
            image_url = CASE WHEN headword = ${headword} THEN image_url ELSE NULL END,
            image_checked = (headword = ${headword} AND image_checked),
            headword = ${headword}
          WHERE id = ${id}`;
      }
      // Xóa sạch dữ liệu bảng con cũ trước khi chèn lại bộ dữ liệu mới (cách cập nhật đơn giản và sạch sẽ).
      await tx`DELETE FROM pronunciations WHERE word_id = ${id}`;
      await tx`DELETE FROM translations WHERE word_id = ${id}`;
      await tx`DELETE FROM definitions WHERE word_id = ${id}`;
      await tx`DELETE FROM word_relations WHERE word_id = ${id}`;
    }

    // Chèn toàn bộ dữ liệu các bảng con cho từ có mã id.
    await insertWordRows(tx, id, data, relationTypeId);
  });
}

// saveWord: Hàm dùng chung cho cả tạo từ mới (wordId = null) và cập nhật từ (wordId có giá trị).
async function saveWord(wordId: number | null, formData: FormData): Promise<State> {
  // Bắt buộc đăng nhập.
  const user = await requireUser();

  let existing: ExistingWord | undefined;
  if (wordId !== null) {
    // Nếu đang sửa từ: kiểm tra từ có tồn tại và người dùng hiện tại có quyền sửa không.
    [existing] = await sql<ExistingWord[]>`SELECT headword, created_by FROM words WHERE id = ${wordId}`;
    if (!existing || !canEdit(existing, user)) return { message: "Bạn không có quyền chỉnh sửa từ này hoặc từ không tồn tại." };
  }
  // Từ chung (created_by === null) bị khóa từ khóa headword, không cho đổi sang chữ khác.
  const lockedHeadword = existing?.created_by === null ? existing.headword : undefined;

  // Đọc dữ liệu form và kiểm tra bằng WordSchema.
  const parsed = WordSchema.safeParse(readWordForm(formData, lockedHeadword));
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }
  const data = parsed.data;
  // Chuẩn hóa từ khóa để lưu đồng nhất vào DB.
  const headword = lockedHeadword ?? cleanKeyword(data.headword);

  // Lấy danh sách loại quan hệ từ (synonym, antonym, related) để ánh xạ tên sang ID.
  const relationTypes = await sql<{ id: number; name_en: string }[]>`SELECT id, name_en FROM relation_types`;
  const relationTypeId = (name: string) => relationTypes.find((type) => type.name_en === name)!.id;

  try {
    // Ghi vào cơ sở dữ liệu trong transaction.
    await writeWord(wordId, headword, user.id, lockedHeadword !== undefined, data, relationTypeId);
  } catch (error) {
    // Nếu trùng khóa UNIQUE (người dùng đã tạo từ này rồi), trả về lỗi thân thiện ngay dưới ô headword.
    if (isUniqueViolation(error)) {
      return { errors: { headword: ["Từ vựng này đã tồn tại trong danh sách từ của bạn."] }, message: "Không thể lưu từ." };
    }
    throw error;
  }

  // Làm mới cache các trang hiển thị từ vựng rồi chuyển hướng tới trang chi tiết của từ vừa lưu.
  revalidatePath("/profile");
  revalidatePath("/saved");
  revalidatePath("/word/[headword]", "page");
  redirect(`/word/${encodeURIComponent(headword)}`);
}

// createWord: Server Action cho trang /words/new (tạo từ mới).
export async function createWord(_prev: State, formData: FormData): Promise<State> {
  return saveWord(null, formData);
}

// updateWord: Server Action cho trang /words/[id]/edit (cập nhật từ có mã id).
export async function updateWord(id: number, _prev: State, formData: FormData): Promise<State> {
  return saveWord(id, formData);
}

// deleteWordAction: Server Action cho phép người dùng xóa một từ do chính mình thêm tại trang /profile.
export async function deleteWordAction(id: number): Promise<State> {
  // Bắt buộc đăng nhập.
  const user = await requireUser();

  // Chỉ xóa khi cả id và created_by đều khớp với người dùng hiện tại; dùng RETURNING để lấy tên từ hiển thị thông báo.
  const [removed] = await sql<{ headword: string }[]>`
    DELETE FROM words WHERE id = ${id} AND created_by = ${user.id}
    RETURNING headword`;
  if (!removed) return { message: "Không thể xóa: từ không tồn tại hoặc không phải từ do bạn thêm." };

  // Làm mới cache trang hồ sơ và trang Đã lưu.
  revalidatePath("/profile");
  revalidatePath("/saved");
  return { success: `Đã xóa từ “${removed.headword}” khỏi danh sách của bạn.` };
}
