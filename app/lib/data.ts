// cache: trong cùng một yêu cầu, hàm chỉ chạy một lần dù được gọi nhiều chỗ
import { cache } from "react";
import damerauLevenshtein from "damerau-levenshtein";
// getDictionary: mở từ điển SQLite; sql: truy vấn PostgreSQL
import { getDictionary, sql } from "./db";
// vietnamToday: ngày hiện tại theo giờ Việt Nam (dùng cho Từ của ngày)
import { vietnamToday } from "./utils";
// các kiểu dữ liệu mà các hàm bên dưới nhận hoặc trả về
import type {
  DashboardStats,
  Definition,
  DefinitionGroup,
  DictDefinitionRow,
  DictPronunciationRow,
  DictWordRow,
  HistoryItem,
  MeaningResult,
  Report,
  WordEditData,
  Pronunciation,
  Relation,
  User,
  Word,
  WordDetail,
  WordListItem,
} from "./definitions";

/* ---------- Câu SQL dùng chung ---------- */

// visible: điều kiện "từ nhìn thấy được" gồm từ chung, từ của chính mình, hoặc từ do quản trị viên thêm
const visible = (uid: number) => sql`(
  w.created_by IS NULL -- từ chung
  OR w.created_by = ${uid} -- từ của chính mình
  OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin') -- từ do quản trị viên thêm
)`;

// listColumns: các cột của một dòng trong danh sách, gồm thông tin từ, nghĩa ngắn đầu tiên và từ loại đầu tiên
const listColumns = () => sql`
  w.*, -- mọi cột của bảng words
  (SELECT t.translation FROM translations t WHERE t.word_id = w.id ORDER BY t.id LIMIT 1) AS translation, -- nghĩa ngắn đầu tiên
  (SELECT p.name_vi FROM definitions d JOIN parts_of_speech p ON p.id = d.pos_id -- từ loại đầu tiên
    WHERE d.word_id = w.id ORDER BY d.id LIMIT 1) AS pos_vi`; // dòng cuối không viết chú thích -- vì câu SQL còn nối tiếp trên cùng dòng

/* ---------- Từ vựng ---------- */

// listPos: danh sách từ loại (dùng cho ô chọn trong form thêm từ)
export async function listPos() {
  return sql<{ id: number; name_en: string; name_vi: string }[]>`
    SELECT id, name_en, name_vi FROM parts_of_speech ORDER BY id`; // sắp xếp theo mã
}

// findVisible: tìm một từ theo chữ, ưu tiên từ của chính mình, rồi tới từ có mã nhỏ nhất
async function findVisible(headword: string, uid: number): Promise<Word | null> {
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w
    WHERE w.headword = ${headword} AND ${visible(uid)} -- đúng chữ và nhìn thấy được
    ORDER BY (w.created_by = ${uid}) DESC NULLS LAST, w.id ASC -- từ của mình lên trước
    LIMIT 1`;
  return row ?? null; // không có thì trả null
}

// findVisibleById: tìm một từ theo mã số (dùng khi lưu hoặc bỏ lưu)
export async function findVisibleById(id: number, uid: number): Promise<Word | null> {
  if (!Number.isInteger(id)) return null; // mã không phải số nguyên thì coi như không có
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w WHERE w.id = ${id} AND ${visible(uid)} LIMIT 1`;
  return row ?? null; // không có thì trả null
}

// posNames: cột pos trong dictionary_en_vi.db dùng mã một chữ cái hoặc nhãn viết tắt, bảng này đổi sang tên đầy đủ
// mã không có trong bảng (idiom, name, ...) sẽ được xếp vào từ loại "other"
const posNames: Record<string, string> = {
  n: "noun", // danh từ
  v: "verb", // động từ
  a: "adjective", // tính từ
  d: "adverb", // trạng từ
  c: "conjunction", // liên từ
  p: "pronoun", // đại từ
  e: "preposition", // giới từ
  o: "interjection", // thán từ
  x: "determiner", // hạn định từ
  adj: "adjective", // viết tắt của tính từ
  adv: "adverb", // viết tắt của trạng từ
  pron: "pronoun", // viết tắt của đại từ
  prep: "preposition", // viết tắt của giới từ
  conj: "conjunction", // viết tắt của liên từ
  interj: "interjection", // viết tắt của thán từ
  det: "determiner", // viết tắt của hạn định từ
};

// importFromSqlite: chép một từ từ dictionary_en_vi.db (chỉ đọc) vào PostgreSQL; bỏ qua nếu từ đã được chép
async function importFromSqlite(headword: string): Promise<void> {
  const dict = getDictionary(); // mở từ điển SQLite
  // tìm từ tiếng Anh, không phân biệt hoa thường
  const entry = dict
    .prepare("SELECT id, word FROM words WHERE LOWER(word) = LOWER(?) AND lang_code = 'en' LIMIT 1")
    .get(headword) as DictWordRow | undefined;
  if (!entry) return; // từ điển không có từ này

  // lấy tối đa 3 phiên âm
  const prons = dict
    .prepare("SELECT ipa, region FROM pronunciations WHERE word_id = ? LIMIT 3")
    .all(entry.id) as DictPronunciationRow[];
  // lấy mọi nghĩa kèm ví dụ
  const meanings = dict
    .prepare(
      "SELECT d.pos, d.definition, wd.example FROM word_definitions wd JOIN definitions d ON d.id = wd.definition_id WHERE wd.word_id = ?",
    )
    .all(entry.id) as DictDefinitionRow[];
  if (meanings.length === 0) return; // từ không có nghĩa nào thì không chép

  const posList = await listPos(); // danh sách từ loại trong PostgreSQL
  const otherId = posList.find((p) => p.name_en === "other")!.id; // mã của từ loại "other"
  // posIdOf: đổi mã pos của từ điển sang mã từ loại trong PostgreSQL
  const posIdOf = (code: string | null) => {
    const key = (code ?? "").toLowerCase().trim(); // chữ thường, bỏ khoảng trắng
    const fullName = posNames[key] ?? key; // đổi mã viết tắt sang tên đầy đủ nếu có
    const found = posList.find((p) => p.name_en === fullName || p.name_vi.toLowerCase() === fullName);
    return found?.id ?? otherId; // không khớp thì dùng "other"
  };
  // nghĩa ngắn: lấy tối đa 3 nghĩa khác nhau, mỗi nghĩa cắt còn 255 ký tự
  const shortMeanings = [...new Set(meanings.map((m) => m.definition.trim()).filter(Boolean))]
    .slice(0, 3)
    .map((text) => text.slice(0, 255));

  // sql.begin: các lệnh INSERT bên dưới chạy trong một giao dịch, lỗi giữa chừng thì hủy hết
  await sql.begin(async (tx) => {
    // thêm từ chung (created_by NULL); nếu đã có người chép trước thì RETURNING không trả dòng nào
    const [word] = await tx<{ id: number }[]>`
      INSERT INTO words (headword, created_by) VALUES (${headword}, NULL)
      ON CONFLICT DO NOTHING RETURNING id`;
    if (!word) return; // đã có từ này rồi nên không chép nữa

    // các dòng phiên âm cần thêm
    const pronRows = prons
      .filter((p) => p.ipa) // bỏ dòng không có ký hiệu IPA
      .map((p) => ({
        word_id: word.id, // thuộc từ vừa thêm
        ipa: p.ipa!.slice(0, 100), // cắt còn 100 ký tự
        region: p.region ? p.region.slice(0, 30) : null, // vùng, cắt còn 30 ký tự
      }));
    if (pronRows.length > 0) {
      await tx`INSERT INTO pronunciations ${tx(pronRows, "word_id", "ipa", "region")}`;
    }

    // thêm các nghĩa ngắn
    if (shortMeanings.length > 0) {
      const rows = shortMeanings.map((translation) => ({ word_id: word.id, translation }));
      await tx`INSERT INTO translations ${tx(rows, "word_id", "translation")}`;
    }

    // các dòng nghĩa đầy đủ cần thêm
    const defRows = meanings.map((m) => ({
      word_id: word.id, // thuộc từ vừa thêm
      pos_id: posIdOf(m.pos), // mã từ loại
      definition_en: null, // từ điển gốc không có nghĩa tiếng Anh
      definition_vi: m.definition, // nghĩa tiếng Việt
    }));
    // RETURNING id trả về mã các nghĩa theo đúng thứ tự thêm vào
    const defs = await tx<{ id: number }[]>`
      INSERT INTO definitions ${tx(defRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

    // mỗi nghĩa có tối đa một ví dụ; i là thứ tự của nghĩa trong danh sách
    const exampleRows = meanings.flatMap((m, i) =>
      m.example ? [{ definition_id: defs[i].id, sentence_en: m.example.slice(0, 500), sentence_vi: null }] : [],
    );
    if (exampleRows.length > 0) {
      await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
    }
  });
}

// findOrImportWord: tìm từ trong PostgreSQL trước, chưa có thì chép từ SQLite rồi tìm lại
// bọc cache để generateMetadata và trang dùng chung một lần tra trong cùng yêu cầu
export const findOrImportWord = cache(async (headword: string, uid: number): Promise<Word | null> => {
  const existing = await findVisible(headword, uid); // thử tìm trước
  if (existing) return existing; // có rồi thì trả luôn
  await importFromSqlite(headword); // chưa có thì chép từ từ điển
  return findVisible(headword, uid); // tìm lại sau khi chép
});

// wikipediaThumbnail: lấy ảnh đại diện từ Wikipedia
// trả về địa chỉ ảnh, null nếu Wikipedia không có ảnh, undefined nếu lỗi tạm thời (lần sau thử lại)
async function wikipediaThumbnail(headword: string): Promise<string | null | undefined> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(headword)}`, // địa chỉ API tóm tắt của Wikipedia
      {
        headers: { "User-Agent": "Lexbrick/1.0", Accept: "application/json" }, // Wikipedia yêu cầu khai báo User-Agent
        signal: AbortSignal.timeout(4000), // chờ tối đa 4 giây
        cache: "no-store", // không lưu đệm kết quả
      },
    );
    if (res.status === 404) return null; // không có trang này
    if (!res.ok) return undefined; // lỗi khác thì thử lại lần sau
    const data = await res.json(); // đọc kết quả JSON
    return data.type === "standard" ? (data.thumbnail?.source ?? null) : null; // chỉ nhận trang bài viết thường
  } catch {
    return undefined; // mất mạng hoặc quá thời gian thì thử lại lần sau
  }
}

// ensureImage: nếu từ chưa kiểm tra ảnh thì hỏi Wikipedia và lưu kết quả
export async function ensureImage(word: Word): Promise<Word> {
  if (word.image_checked) return word; // đã kiểm tra rồi
  const url = await wikipediaThumbnail(word.headword); // hỏi Wikipedia
  if (url === undefined) return word; // lỗi tạm thời, chưa đánh dấu đã kiểm tra
  await sql`UPDATE words SET image_url = ${url}, image_checked = TRUE WHERE id = ${word.id}`; // lưu kết quả
  return { ...word, image_url: url, image_checked: true }; // trả từ với thông tin ảnh mới
}

// suggestWords: gợi ý từ khi gõ (khớp phần đầu của từ), gộp kết quả từ PostgreSQL và SQLite
export async function suggestWords(q: string, uid: number): Promise<string[]> {
  const prefix = `${q}%`; // % nghĩa là "theo sau là gì cũng được"

  // từ trong PostgreSQL mà người dùng nhìn thấy được
  const local = await sql<{ headword: string }[]>`
    SELECT DISTINCT w.headword FROM words w
    WHERE w.headword ILIKE ${prefix} AND ${visible(uid)}
    ORDER BY w.headword ASC LIMIT 8`;

  let fromDictionary: string[] = []; // từ trong từ điển SQLite
  try {
    const rows = getDictionary()
      .prepare("SELECT word FROM words WHERE word LIKE ? AND lang_code = 'en' ORDER BY word ASC LIMIT 8")
      .all(prefix) as { word: string }[];
    fromDictionary = rows.map((row) => row.word.toLowerCase()); // đổi sang chữ thường
  } catch {
    fromDictionary = []; // chưa có tệp từ điển thì bỏ qua phần này
  }

  // gộp, bỏ từ trùng, lấy tối đa 12 từ
  return [...new Set([...local.map((row) => row.headword), ...fromDictionary])].slice(0, 12);
}

// getWordOfTheDay: lấy Từ của ngày theo ngày trong tháng
export async function getWordOfTheDay(dayOfMonth: number): Promise<string | null> {
  const [row] = await sql<{ headword: string }[]>`
    SELECT headword FROM word_of_the_day WHERE day_of_month = ${dayOfMonth} LIMIT 1`;
  return row?.headword ?? null; // không có thì trả null
}

// getWordDetail: lấy toàn bộ phiên âm, nghĩa, ví dụ và từ liên quan của một từ
export async function getWordDetail(wordId: number): Promise<WordDetail> {
  // 5 truy vấn chạy song song cho nhanh
  const [pronunciations, translations, definitions, examples, relations] = await Promise.all([
    sql<Pronunciation[]>`SELECT ipa, region FROM pronunciations WHERE word_id = ${wordId} ORDER BY id`,
    sql<{ translation: string }[]>`SELECT translation FROM translations WHERE word_id = ${wordId} ORDER BY id`,
    sql<Omit<Definition, "examples">[]>`
      SELECT d.id, d.pos_id, d.definition_en, d.definition_vi, p.name_en AS pos_en, p.name_vi AS pos_vi
      FROM definitions d JOIN parts_of_speech p ON p.id = d.pos_id
      WHERE d.word_id = ${wordId} ORDER BY d.id`,
    sql<{ definition_id: number; sentence_en: string | null; sentence_vi: string | null }[]>`
      SELECT e.definition_id, e.sentence_en, e.sentence_vi
      FROM examples e JOIN definitions d ON d.id = e.definition_id
      WHERE d.word_id = ${wordId} ORDER BY e.id`,
    sql<Relation[]>`
      SELECT r.related_word, t.name_vi AS type_vi
      FROM word_relations r JOIN relation_types t ON t.id = r.relation_type_id
      WHERE r.word_id = ${wordId} ORDER BY t.id, r.id`,
  ]);

  const groups: DefinitionGroup[] = []; // các nghĩa gom theo từ loại
  for (const def of definitions) {
    // gắn các ví dụ của nghĩa này vào nghĩa
    const withExamples: Definition = {
      ...def,
      examples: examples
        .filter((e) => e.definition_id === def.id) // chỉ lấy ví dụ của nghĩa này
        .map((e) => ({ sentence_en: e.sentence_en, sentence_vi: e.sentence_vi })),
    };
    // tìm nhóm từ loại đã có, chưa có thì tạo nhóm mới
    let group = groups.find((g) => g.pos_en === def.pos_en);
    if (!group) {
      group = { pos_en: def.pos_en, pos_vi: def.pos_vi, definitions: [] };
      groups.push(group);
    }
    group.definitions.push(withExamples); // thêm nghĩa vào nhóm
  }

  return {
    pronunciations: [...pronunciations], // sao chép sang mảng thường
    translations: translations.map((t) => t.translation), // chỉ giữ chữ nghĩa
    groups, // nghĩa đã gom nhóm
    relations: [...relations], // sao chép sang mảng thường
  };
}

// isSaved: người dùng đã lưu từ này chưa
export async function isSaved(uid: number, wordId: number): Promise<boolean> {
  const rows = await sql`SELECT 1 FROM saved_words WHERE user_id = ${uid} AND word_id = ${wordId} LIMIT 1`;
  return rows.length > 0; // có dòng nghĩa là đã lưu
}

// logSearch: ghi một lượt tra từ vào lịch sử (chỉ gọi trong thân WordPage, không gọi trong generateMetadata)
export async function logSearch(userId: number | null, keyword: string, wordId: number | null): Promise<void> {
  await sql`INSERT INTO search_history (user_id, keyword, word_id) VALUES (${userId}, ${keyword}, ${wordId})`;
}

/* ---------- Danh sách của người dùng ---------- */

// số dòng mỗi trang của từ đã lưu và của lịch sử
const SAVED_PER_PAGE = 12;
const HISTORY_PER_PAGE = 20;

// likePattern: biến chữ người dùng gõ thành mẫu ILIKE "%chữ%"; thêm dấu \ trước % _ \ để các ký tự này được hiểu là chữ thường
const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

// savedFilter: điều kiện WHERE của danh sách đã lưu: đúng người dùng và (nếu có từ khóa) khớp từ hoặc một nghĩa ngắn
const savedFilter = (uid: number, query: string) =>
  query
    ? sql`s.user_id = ${uid} AND (
        w.headword ILIKE ${likePattern(query)}
        OR EXISTS (SELECT 1 FROM translations t WHERE t.word_id = w.id AND t.translation ILIKE ${likePattern(query)})
      )`
    : sql`s.user_id = ${uid}`;

// getSavedPages: tổng số trang của danh sách đã lưu (0 nếu không có dòng nào)
export async function getSavedPages(uid: number, query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE ${savedFilter(uid, query)}`;
  return Math.ceil(row.total / SAVED_PER_PAGE);
}

// listSaved: các từ đã lưu của một trang (page bắt đầu từ 1), từ lưu gần nhất lên đầu
export async function listSaved(uid: number, query: string, page: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()}
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE ${savedFilter(uid, query)}
    ORDER BY s.saved_at DESC, w.id DESC
    LIMIT ${SAVED_PER_PAGE} OFFSET ${(page - 1) * SAVED_PER_PAGE}`;
  return [...rows];
}

// listSavedForExport: toàn bộ từ đã lưu (không phân trang) để xuất CSV: từ, phiên âm, loại từ, nghĩa, một ví dụ
export async function listSavedForExport(uid: number) {
  return sql<{ headword: string; ipa: string | null; pos: string | null; meaning: string | null; example: string | null }[]>`
    SELECT
      w.headword,
      (SELECT string_agg(x.ipa, ', ' ORDER BY x.first_id)
         FROM (SELECT p.ipa, MIN(p.id) AS first_id FROM pronunciations p WHERE p.word_id = w.id GROUP BY p.ipa) x) AS ipa,
      (SELECT string_agg(x.name_vi, ', ' ORDER BY x.first_id)
         FROM (SELECT ps.name_vi, MIN(d.id) AS first_id
                 FROM definitions d JOIN parts_of_speech ps ON ps.id = d.pos_id
                WHERE d.word_id = w.id GROUP BY ps.name_vi) x) AS pos,
      COALESCE(
        (SELECT string_agg(t.translation, '; ' ORDER BY t.id) FROM translations t WHERE t.word_id = w.id),
        (SELECT d.definition_vi FROM definitions d WHERE d.word_id = w.id ORDER BY d.id LIMIT 1)
      ) AS meaning,
      (SELECT e.sentence_en FROM examples e JOIN definitions d ON d.id = e.definition_id
        WHERE d.word_id = w.id AND e.sentence_en IS NOT NULL ORDER BY d.id, e.id LIMIT 1) AS example
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE s.user_id = ${uid}
    ORDER BY s.saved_at DESC, w.id DESC`;
}

// historyFilter: điều kiện WHERE của lịch sử: đúng người dùng và (nếu có từ khóa) khớp từ đã tra
const historyFilter = (uid: number, query: string) =>
  query ? sql`user_id = ${uid} AND keyword ILIKE ${likePattern(query)}` : sql`user_id = ${uid}`;

// getHistoryPages: tổng số trang của lịch sử (0 nếu không có dòng nào)
export async function getHistoryPages(uid: number, query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM search_history WHERE ${historyFilter(uid, query)}`;
  return Math.ceil(row.total / HISTORY_PER_PAGE);
}

// listHistory: lịch sử tra từ của một trang, lượt mới nhất lên đầu
export async function listHistory(uid: number, query: string, page: number): Promise<HistoryItem[]> {
  const rows = await sql<HistoryItem[]>`
    SELECT id, keyword, word_id, searched_at FROM search_history
    WHERE ${historyFilter(uid, query)}
    ORDER BY id DESC
    LIMIT ${HISTORY_PER_PAGE} OFFSET ${(page - 1) * HISTORY_PER_PAGE}`;
  return [...rows];
}

// listMyWords: các từ do chính người dùng thêm
export async function listMyWords(uid: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()} FROM words w WHERE w.created_by = ${uid} ORDER BY w.id DESC`;
  return [...rows];
}

// getWordForEdit: lấy một từ và dữ liệu để điền vào trình sửa; chủ từ sửa từ của mình, admin sửa từ chung
export async function getWordForEdit(id: number, user: User): Promise<{ word: Word; form: WordEditData } | null> {
  if (!Number.isInteger(id)) return null;
  const isAdmin = user.role === "admin";
  const [word] = await sql<Word[]>`
    SELECT * FROM words
    WHERE id = ${id} AND (created_by = ${user.id} OR (created_by IS NULL AND ${isAdmin}::boolean))`;
  if (!word) return null;

  const [pronunciations, translations, senses, relations] = await Promise.all([
    sql<{ ipa: string; region: string | null }[]>`SELECT ipa, region FROM pronunciations WHERE word_id = ${id} ORDER BY id`,
    sql<{ translation: string }[]>`SELECT translation FROM translations WHERE word_id = ${id} ORDER BY id`,
    sql<{ pos_id: number; definition_vi: string | null; definition_en: string | null; example_en: string | null; example_vi: string | null }[]>`
      SELECT d.pos_id, d.definition_vi, d.definition_en,
        (SELECT e.sentence_en FROM examples e WHERE e.definition_id = d.id ORDER BY e.id LIMIT 1) AS example_en,
        (SELECT e.sentence_vi FROM examples e WHERE e.definition_id = d.id ORDER BY e.id LIMIT 1) AS example_vi
      FROM definitions d WHERE d.word_id = ${id} ORDER BY d.id`,
    sql<{ related_word: string; name_en: string }[]>`
      SELECT r.related_word, t.name_en FROM word_relations r JOIN relation_types t ON t.id = r.relation_type_id
      WHERE r.word_id = ${id} ORDER BY r.id`,
  ]);

  const relationText = (type: string) => relations.filter((r) => r.name_en === type).map((r) => r.related_word).join(", ");
  return {
    word,
    form: {
      headword: word.headword,
      translation: translations.map((t) => t.translation).join(", "),
      pronunciations: pronunciations.map((p) => ({ ipa: p.ipa, region: p.region ?? "" })),
      senses: senses.map((d) => ({
        pos_id: String(d.pos_id),
        definition_vi: d.definition_vi ?? "",
        definition_en: d.definition_en ?? "",
        example_en: d.example_en ?? "",
        example_vi: d.example_vi ?? "",
      })),
      synonyms: relationText("synonym"),
      antonyms: relationText("antonym"),
      related: relationText("related"),
    },
  };
}

/* ---------- Tài khoản ---------- */

// getProfileStats: số từ đã lưu và số lượt tra của người dùng (hiện ở trang hồ sơ)
export async function getProfileStats(uid: number) {
  const [[saved], [searches]] = await Promise.all([
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM saved_words WHERE user_id = ${uid}`,
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history WHERE user_id = ${uid}`,
  ]);
  return { saved: saved.c, searches: searches.c };
}

// số dòng mỗi trang của bảng người dùng và báo lỗi
const USERS_PER_PAGE = 10;
const REPORTS_PER_PAGE = 15;

// userFilter: nếu có từ khóa thì khớp tên hoặc email
const userFilter = (query: string) =>
  query ? sql`(u.name ILIKE ${likePattern(query)} OR u.email ILIKE ${likePattern(query)})` : sql`TRUE`;

// getUserPages: tổng số trang của bảng người dùng
export async function getUserPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM "user" u WHERE ${userFilter(query)}`;
  return Math.ceil(row.total / USERS_PER_PAGE);
}

// listUsers: một trang người dùng, mới nhất lên đầu
export async function listUsers(query: string, page: number): Promise<User[]> {
  const rows = await sql<User[]>`
    SELECT u.id, u.name, u.email, u."createdAt", COALESCE(u.role, 'user') AS role
    FROM "user" u WHERE ${userFilter(query)}
    ORDER BY u.id DESC LIMIT ${USERS_PER_PAGE} OFFSET ${(page - 1) * USERS_PER_PAGE}`;
  return [...rows];
}

/* ---------- Dashboard quản trị ---------- */

// getDashboardStats: toàn bộ số liệu của dashboard, 12 truy vấn chạy song song
export async function getDashboardStats(): Promise<DashboardStats> {
  const [users, newUsers, searchesToday, searchesTotal, searchesFound, saved, memberWords, days, topWords, topUsers, recent, todayWord] =
    await Promise.all([
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM "user"`, // tổng tài khoản
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM "user" WHERE "createdAt" >= NOW() - INTERVAL '7 days'`, // tài khoản mới 7 ngày
      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM search_history
        WHERE (searched_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`, // lượt tìm hôm nay theo giờ Việt Nam
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history`, // tổng lượt tìm
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history WHERE word_id IS NOT NULL`, // lượt tìm thấy từ
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM saved_words`, // tổng từ đã lưu
      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM words w
        JOIN "user" u ON u.id = w.created_by
        WHERE COALESCE(u.role, 'user') = 'user'`, // từ do thành viên (không phải admin) thêm
      sql<{ day: string; total: number }[]>`
        WITH today AS (SELECT (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS d) -- hôm nay theo giờ Việt Nam
        SELECT to_char(g.d, 'DD/MM') AS day, COUNT(h.id)::int AS total
        FROM today
        CROSS JOIN generate_series((today.d - 6)::timestamp, today.d::timestamp, INTERVAL '1 day') AS g(d) -- đủ 7 ngày, kể cả ngày không có lượt tìm
        LEFT JOIN search_history h
          ON (h.searched_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = g.d::date
        GROUP BY g.d ORDER BY g.d`,
      sql<{ headword: string; total: number }[]>`
        SELECT w.headword, COUNT(*)::int AS total
        FROM search_history h JOIN words w ON w.id = h.word_id
        WHERE w.created_by IS NULL
           OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin') -- chỉ tính từ chung và từ của admin
        GROUP BY w.id, w.headword ORDER BY total DESC, w.headword LIMIT 5`, // 5 từ được tìm nhiều nhất
      sql<{ name: string; total: number }[]>`
        SELECT u.name, COUNT(*)::int AS total
        FROM search_history h JOIN "user" u ON u.id = h.user_id
        GROUP BY u.id, u.name ORDER BY total DESC, u.name LIMIT 5`, // 5 người tìm nhiều nhất
      sql<DashboardStats["recent"]>`
        SELECT h.keyword, (h.word_id IS NOT NULL) AS found, h.searched_at, u.name
        FROM search_history h LEFT JOIN "user" u ON u.id = h.user_id
        ORDER BY h.id DESC LIMIT 6`, // 6 lượt tìm gần nhất
      getWordOfTheDay(vietnamToday().day), // từ của ngày hôm nay
    ]);

  return {
    users: users[0].c,
    newUsers: newUsers[0].c,
    searchesToday: searchesToday[0].c,
    searchesTotal: searchesTotal[0].c,
    searchesFound: searchesFound[0].c,
    saved: saved[0].c,
    memberWords: memberWords[0].c,
    days: [...days],
    topWords: [...topWords],
    topUsers: [...topUsers],
    recent: [...recent],
    todayWord,
  };
}

/* ---------- Tìm Việt -> Anh ---------- */

// searchByMeaning: tìm các từ tiếng Anh có nghĩa chứa chuỗi tiếng Việt; khớp nguyên nghĩa xếp trước, rồi bắt đầu bằng, rồi chứa
export function searchByMeaning(query: string): MeaningResult[] {
  const lower = query.toLowerCase().replace(/[%_]/g, "");
  if (!lower) return [];
  // SQLite chỉ bỏ phân biệt hoa thường với chữ ASCII, nên thử thêm bản viết hoa chữ đầu (ví dụ "Đất")
  const upper = lower.charAt(0).toUpperCase() + lower.slice(1);

  const rows = getDictionary()
    .prepare(
      `SELECT w.word, d.definition,
         CASE WHEN d.definition IN (?, ?, ?, ?) THEN 0
              WHEN d.definition LIKE ? OR d.definition LIKE ? THEN 1
              ELSE 2 END AS rank
       FROM definitions d
       JOIN word_definitions wd ON wd.definition_id = d.id
       JOIN words w ON w.id = wd.word_id
       WHERE w.lang_code = 'en' AND (d.definition LIKE ? OR d.definition LIKE ?)
       ORDER BY rank, length(d.definition), length(w.word)
       LIMIT 300`,
    )
    .all(lower, upper, `${lower}.`, `${upper}.`, `${lower}%`, `${upper}%`, `%${lower}%`, `%${upper}%`) as { word: string; definition: string }[];

  const results = new Map<string, string[]>();
  for (const row of rows) {
    const word = row.word.toLowerCase();
    if (!results.has(word) && results.size >= 20) continue;
    const definitions = results.get(word) ?? [];
    if (definitions.length < 2) definitions.push(row.definition);
    results.set(word, definitions);
  }
  return [...results].map(([word, definitions]) => ({ word, definitions }));
}

/* ---------- Gợi ý khi gõ sai ---------- */

// danh sách từ một chữ kèm số nghĩa, nạp một lần cho mỗi instance
let singleWords: { word: string; senses: number }[] | null = null;

// similarWords: các từ có khoảng cách Damerau-Levenshtein nhỏ so với từ gõ sai, gần nhất và nhiều nghĩa nhất xếp trước
export function similarWords(keyword: string): string[] {
  if (keyword.includes(" ")) return [];
  try {
    singleWords ??= getDictionary()
      .prepare(
        `SELECT lower(w.word) AS word, COUNT(wd.definition_id) AS senses
         FROM words w LEFT JOIN word_definitions wd ON wd.word_id = w.id
         WHERE w.lang_code = 'en' AND w.word NOT LIKE '% %'
         GROUP BY lower(w.word)`,
      )
      .all() as { word: string; senses: number }[];
  } catch {
    return [];
  }

  const maxDistance = keyword.length >= 5 ? 2 : 1;
  const found: { word: string; senses: number; distance: number }[] = [];
  for (const entry of singleWords) {
    if (entry.word === keyword || Math.abs(entry.word.length - keyword.length) > 2) continue;
    const distance = damerauLevenshtein(keyword, entry.word).steps;
    if (distance <= maxDistance) found.push({ ...entry, distance });
  }
  found.sort((a, b) => a.distance - b.distance || b.senses - a.senses);
  return found.slice(0, 5).map((entry) => entry.word);
}

/* ---------- Báo lỗi nghĩa ---------- */

// reportFilter: nếu có từ khóa thì khớp từ, người báo hoặc ghi chú
const reportFilter = (query: string) =>
  query
    ? sql`(w.headword ILIKE ${likePattern(query)} OR u.name ILIKE ${likePattern(query)} OR r.note ILIKE ${likePattern(query)})`
    : sql`TRUE`;

// getReportPages: tổng số trang của bảng báo lỗi
export async function getReportPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM word_reports r
    JOIN words w ON w.id = r.word_id JOIN "user" u ON u.id = r.user_id
    WHERE ${reportFilter(query)}`;
  return Math.ceil(row.total / REPORTS_PER_PAGE);
}

// listReports: một trang báo lỗi, báo lỗi đang mở lên đầu
export async function listReports(query: string, page: number): Promise<Report[]> {
  const rows = await sql<Report[]>`
    SELECT r.id, r.word_id, w.headword, w.created_by AS word_owner, r.category, r.note, r.status, r.created_at, u.name AS reporter
    FROM word_reports r
    JOIN words w ON w.id = r.word_id JOIN "user" u ON u.id = r.user_id
    WHERE ${reportFilter(query)}
    ORDER BY (r.status = 'open') DESC, r.id DESC
    LIMIT ${REPORTS_PER_PAGE} OFFSET ${(page - 1) * REPORTS_PER_PAGE}`;
  return [...rows];
}

// listMyReports: báo lỗi của chính người dùng (hiện ở trang hồ sơ)
export async function listMyReports(uid: number) {
  return sql<{ id: number; headword: string; category: string; status: Report["status"]; created_at: Date }[]>`
    SELECT r.id, w.headword, r.category, r.status, r.created_at
    FROM word_reports r JOIN words w ON w.id = r.word_id
    WHERE r.user_id = ${uid} ORDER BY r.id DESC LIMIT 20`;
}
