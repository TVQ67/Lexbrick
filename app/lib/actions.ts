// "use server": mọi hàm export trong tệp này là Server Action, chỉ chạy trên máy chủ
"use server";

// z: thư viện zod kiểm tra dữ liệu người dùng nhập, giống khóa học
import { z } from "zod";
// headers: lấy cookie của yêu cầu để Better Auth biết ai đang gọi
import { headers } from "next/headers";
// revalidatePath: báo Next làm mới dữ liệu của một trang sau khi thay đổi
import { revalidatePath } from "next/cache";
// redirect: chuyển hướng sang trang khác
import { redirect } from "next/navigation";
// APIError: kiểu lỗi mà Better Auth ném ra (sai mật khẩu, email đã tồn tại, ...)
import { APIError } from "better-auth/api";
// postgres: dùng để nhận biết lỗi trùng khóa UNIQUE của PostgreSQL
import postgres from "postgres";
// auth: đối tượng đăng nhập ở thư mục gốc
import { auth } from "@/auth";
// sql: truy vấn PostgreSQL
import { sql } from "./db";
// requireAdmin, requireUser: bắt buộc đăng nhập (và là admin) trước khi làm tiếp
import { requireAdmin, requireUser } from "./session";
// cleanKeyword, safeRedirectPath: hàm làm sạch từ khóa và chặn chuyển hướng ra ngoài
import { cleanKeyword, safeRedirectPath } from "./utils";
// findVisibleById, listPos: tìm từ và lấy danh sách từ loại
import { findVisibleById, listPos } from "./data";
// State: kiểu kết quả trả về cho form
import { REPORT_CATEGORIES, type State } from "./definitions";

/* ---------- Hàm nhỏ dùng chung ---------- */

// text: lấy một ô của form dưới dạng chuỗi đã bỏ khoảng trắng hai đầu
const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

// uniqueViolation: trả tên ràng buộc UNIQUE bị vi phạm, hoặc null nếu lỗi không phải UNIQUE
function uniqueViolation(error: unknown): string | null {
  // mã lỗi 23505 của PostgreSQL nghĩa là trùng giá trị UNIQUE
  if (error instanceof postgres.PostgresError && error.code === "23505") {
    return error.constraint_name ?? ""; // tên ràng buộc bị vi phạm
  }
  return null; // lỗi khác
}

/* ---------- Tài khoản ---------- */

// quy tắc kiểm tra ô đăng nhập
const LoginSchema = z.object({
  email: z.email("Email không hợp lệ."), // phải đúng dạng email
  password: z.string().min(1, "Vui lòng nhập mật khẩu."), // không để trống
});

// authenticate: Server Action của trang /login (dùng với useActionState)
export async function authenticate(_prev: State, formData: FormData): Promise<State> {
  const email = text(formData, "email").toLowerCase(); // email chuyển sang chữ thường
  const password = String(formData.get("password") ?? ""); // mật khẩu giữ nguyên, không cắt khoảng trắng
  const values = { email }; // giữ lại email để điền lại vào form

  // kiểm tra dữ liệu bằng zod
  const parsed = LoginSchema.safeParse({ email, password });
  if (!parsed.success) {
    // flattenError gom lỗi theo từng ô: { email: [...], password: [...] }
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng nhập đúng email và mật khẩu.", values };
  }

  try {
    // đăng nhập bằng Better Auth, plugin nextCookies tự ghi cookie
    await auth.api.signInEmail({ body: { email, password } });
  } catch (error) {
    // thông báo chung, không cho biết email hay mật khẩu sai
    if (error instanceof APIError) return { message: "Email hoặc mật khẩu không đúng.", values };
    throw error; // lỗi khác (ví dụ mất kết nối cơ sở dữ liệu) để error.tsx xử lý
  }

  // đăng nhập xong thì quay lại trang đang muốn vào (mặc định là trang chủ)
  redirect(safeRedirectPath(formData.get("callbackUrl")));
}

// quy tắc kiểm tra ô đăng ký
const RegisterSchema = z
  .object({
    name: z.string().min(2, "Tên hiển thị cần ít nhất 2 ký tự.").max(50, "Tên hiển thị tối đa 50 ký tự."), // tên hiển thị
    email: z.email("Email không hợp lệ.").max(100, "Email tối đa 100 ký tự."), // email
    password: z
      .string()
      .min(6, "Mật khẩu phải có ít nhất 6 ký tự.") // tối thiểu 6 ký tự
      .max(72, "Mật khẩu tối đa 72 ký tự."), // tối đa 72 ký tự
    confirm: z.string(), // ô nhập lại mật khẩu
  })
  // hai ô mật khẩu phải giống nhau, lỗi gắn vào ô confirm
  .refine((data) => data.password === data.confirm, {
    message: "Mật khẩu nhập lại không trùng khớp.",
    path: ["confirm"],
  });

// register: Server Action của trang /register
export async function register(_prev: State, formData: FormData): Promise<State> {
  const name = text(formData, "name"); // tên hiển thị
  const email = text(formData, "email").toLowerCase(); // email chữ thường
  const password = String(formData.get("password") ?? ""); // mật khẩu
  const confirm = String(formData.get("confirm") ?? ""); // nhập lại mật khẩu
  const values = { name, email }; // giữ lại để điền lại form (không giữ mật khẩu)

  // kiểm tra dữ liệu bằng zod
  const parsed = RegisterSchema.safeParse({ name, email, password, confirm });
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập.", values };
  }

  try {
    // tạo tài khoản và tự đăng nhập luôn (mặc định của Better Auth)
    await auth.api.signUpEmail({ body: { name, email, password } });
  } catch (error) {
    if (error instanceof APIError) {
      // mã lỗi bắt đầu bằng USER_ALREADY_EXISTS nghĩa là email đã có người dùng
      if (String(error.body?.code ?? "").startsWith("USER_ALREADY_EXISTS")) {
        return { errors: { email: ["Email đã được sử dụng."] }, message: "Không thể tạo tài khoản.", values };
      }
      return { message: "Không thể tạo tài khoản. Vui lòng thử lại.", values };
    }
    throw error; // lỗi khác để error.tsx xử lý
  }

  redirect("/"); // đăng ký xong về trang chủ
}

// logout: Server Action của nút Đăng xuất
export async function logout(): Promise<void> {
  await auth.api.signOut({ headers: await headers() }); // xóa phiên đăng nhập
  redirect("/"); // về trang chủ
}

// quy tắc kiểm tra form đổi mật khẩu
const ChangePasswordSchema = z
  .object({
    current: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."), // mật khẩu cũ
    password: z
      .string()
      .min(6, "Mật khẩu mới phải có ít nhất 6 ký tự.") // tối thiểu 6 ký tự
      .max(72, "Mật khẩu mới tối đa 72 ký tự."), // tối đa 72 ký tự
    confirm: z.string(), // nhập lại mật khẩu mới
  })
  // hai ô mật khẩu mới phải giống nhau
  .refine((data) => data.password === data.confirm, {
    message: "Mật khẩu nhập lại không trùng khớp.",
    path: ["confirm"],
  });

// changePassword: Server Action của form đổi mật khẩu ở /profile
export async function changePassword(_prev: State, formData: FormData): Promise<State> {
  await requireUser(); // phải đăng nhập

  // kiểm tra dữ liệu bằng zod
  const parsed = ChangePasswordSchema.safeParse({
    current: String(formData.get("current") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }

  try {
    // Better Auth tự kiểm tra mật khẩu hiện tại rồi đổi sang mật khẩu mới
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.current, newPassword: parsed.data.password }, // mật khẩu cũ và mới
      headers: await headers(), // cookie cho biết ai đang đổi
    });
  } catch (error) {
    if (error instanceof APIError) return { errors: { current: ["Mật khẩu hiện tại không chính xác."] }, message: "Không thể đổi mật khẩu." };
    throw error; // lỗi khác để error.tsx xử lý
  }

  return { success: "Đã thay đổi mật khẩu thành công!" };
}

/* ---------- Từ vựng ---------- */

// toggleSaveAction: lưu từ nếu chưa lưu, bỏ lưu nếu đã lưu
export async function toggleSaveAction(formData: FormData): Promise<State> {
  const user = await requireUser(); // phải đăng nhập

  // chỉ cho lưu từ mà mình nhìn thấy được
  const word = await findVisibleById(Number(formData.get("wordId")), user.id);
  if (!word) return { message: "Không thể lưu: từ không tồn tại hoặc bạn không có quyền xem." };

  // thử xóa trước: xóa được dòng nào nghĩa là từ đang được lưu
  const removed = await sql`
    DELETE FROM saved_words WHERE user_id = ${user.id} AND word_id = ${word.id}`;

  let saved = false; // sau thao tác này từ có đang được lưu không
  if (removed.count === 0) {
    // không xóa được dòng nào nghĩa là chưa lưu, nên thêm vào
    await sql`
      INSERT INTO saved_words (user_id, word_id) VALUES (${user.id}, ${word.id})
      ON CONFLICT DO NOTHING`;
    saved = true;
  }

  revalidatePath("/saved"); // làm mới trang Đã lưu
  revalidatePath("/word/[headword]", "page"); // làm mới trang chi tiết từ
  return { success: saved ? `Đã lưu từ “${word.headword}”.` : `Đã bỏ lưu từ “${word.headword}”.` };
}

const splitList = (value: string) => [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];

const listRule = (message: string) => z.string().trim().refine((value) => splitList(value).every((item) => item.length <= 100), message);

const WordSchema = z.object({
  headword: z
    .string()
    .trim()
    .max(100, "Từ tiếng Anh tối đa 100 ký tự.")
    .refine((value) => cleanKeyword(value) !== "", "Vui lòng nhập từ tiếng Anh hợp lệ (chữ cái không dấu, chữ số, khoảng trắng, dấu nháy đơn hoặc dấu gạch nối)."),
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
        pos_id: z.string(),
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

async function saveWord(ownId: number, formData: FormData): Promise<State> {
  const user = await requireUser();

  let existing: { headword: string; created_by: number | null } | undefined;
  if (ownId > 0) {
    [existing] = await sql<{ headword: string; created_by: number | null }[]>`SELECT headword, created_by FROM words WHERE id = ${ownId}`;
    const allowed = existing && (existing.created_by === user.id || (existing.created_by === null && user.role === "admin"));
    if (!allowed) return { message: "Bạn không có quyền chỉnh sửa từ này hoặc từ không tồn tại." };
  }
  const shared = existing?.created_by === null;

  const list = (name: string) => formData.getAll(name).map(String);
  const [ipas, regions] = [list("ipa"), list("region")];
  const pronunciations = ipas.map((ipa, i) => ({ ipa, region: regions[i] ?? "" })).filter((p) => p.ipa.trim() || p.region.trim());
  const [posIds, definitionsVi, definitionsEn, examplesEn, examplesVi] = [list("pos_id"), list("definition_vi"), list("definition_en"), list("example_en"), list("example_vi")];
  const senses = posIds
    .map((pos_id, i) => ({ pos_id, definition_vi: definitionsVi[i] ?? "", definition_en: definitionsEn[i] ?? "", example_en: examplesEn[i] ?? "", example_vi: examplesVi[i] ?? "" }))
    .filter((s) => s.definition_vi.trim() || s.definition_en.trim() || s.example_en.trim() || s.example_vi.trim());

  const parsed = WordSchema.safeParse({
    headword: shared ? existing!.headword : text(formData, "headword"),
    translation: text(formData, "translation"),
    pronunciations,
    senses,
    synonyms: text(formData, "synonyms"),
    antonyms: text(formData, "antonyms"),
    related: text(formData, "related"),
  });
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };
  }
  const data = parsed.data;
  const headword = shared ? existing!.headword : cleanKeyword(data.headword);

  const posList = await listPos();
  if (data.senses.some((s) => !posList.some((pos) => pos.id === Number(s.pos_id)))) {
    return { errors: { senses: ["Mỗi nghĩa cần chọn từ loại hợp lệ."] }, message: "Vui lòng kiểm tra lại các ô nhập." };
  }
  const relationTypes = await sql<{ id: number; name_en: string }[]>`SELECT id, name_en FROM relation_types`;
  const typeId = (name: string) => relationTypes.find((type) => type.name_en === name)!.id;

  let wordId: number;
  try {
    wordId = await sql.begin(async (tx) => {
      let id = ownId;
      if (ownId === 0) {
        const [created] = await tx<{ id: number }[]>`INSERT INTO words (headword, created_by) VALUES (${headword}, ${user.id}) RETURNING id`;
        id = created.id;
      } else {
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

      if (data.pronunciations.length > 0) {
        const rows = data.pronunciations.map((p) => ({ word_id: id, ipa: p.ipa, region: p.region || null }));
        await tx`INSERT INTO pronunciations ${tx(rows, "word_id", "ipa", "region")}`;
      }

      const translationRows = splitList(data.translation).map((translation) => ({ word_id: id, translation }));
      await tx`INSERT INTO translations ${tx(translationRows, "word_id", "translation")}`;

      const definitionRows = data.senses.map((s) => ({ word_id: id, pos_id: Number(s.pos_id), definition_en: s.definition_en || null, definition_vi: s.definition_vi }));
      const definitions = await tx<{ id: number }[]>`INSERT INTO definitions ${tx(definitionRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

      const exampleRows = data.senses.flatMap((s, i) =>
        s.example_en || s.example_vi ? [{ definition_id: definitions[i].id, sentence_en: s.example_en || null, sentence_vi: s.example_vi || null }] : [],
      );
      if (exampleRows.length > 0) {
        await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
      }

      const relationRows = [
        ...splitList(data.synonyms).map((word) => ({ word_id: id, related_word: word, relation_type_id: typeId("synonym") })),
        ...splitList(data.antonyms).map((word) => ({ word_id: id, related_word: word, relation_type_id: typeId("antonym") })),
        ...splitList(data.related).map((word) => ({ word_id: id, related_word: word, relation_type_id: typeId("related") })),
      ];
      if (relationRows.length > 0) {
        await tx`INSERT INTO word_relations ${tx(relationRows, "word_id", "related_word", "relation_type_id")}`;
      }

      return id;
    });
  } catch (error) {
    if (uniqueViolation(error) !== null) {
      return { errors: { headword: ["Từ vựng này đã tồn tại trong danh sách từ của bạn."] }, message: "Không thể lưu từ." };
    }
    throw error;
  }

  revalidatePath("/profile");
  revalidatePath("/saved");
  revalidatePath("/word/[headword]", "page");
  redirect(`/word/${encodeURIComponent(headword)}`);
}

export async function createWord(_prev: State, formData: FormData): Promise<State> {
  return saveWord(0, formData);
}

export async function updateWord(id: number, _prev: State, formData: FormData): Promise<State> {
  return saveWord(id, formData);
}

const ReportSchema = z.object({
  category: z.enum(REPORT_CATEGORIES, "Vui lòng chọn hạng mục báo lỗi."),
  note: z.string().trim().max(300, "Ghi chú tối đa 300 ký tự."),
});

export async function reportWord(wordId: number, _prev: State, formData: FormData): Promise<State> {
  const user = await requireUser();

  const parsed = ReportSchema.safeParse({ category: text(formData, "category"), note: text(formData, "note") });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  if (!(await findVisibleById(wordId, user.id))) return { message: "Không tìm thấy từ cần báo lỗi." };

  const inserted = await sql`
    INSERT INTO word_reports (word_id, user_id, category, note)
    VALUES (${wordId}, ${user.id}, ${parsed.data.category}, ${parsed.data.note})
    ON CONFLICT (word_id, user_id) WHERE status = 'open' DO NOTHING`;
  if (inserted.count === 0) return { message: "Bạn đã báo lỗi từ này và báo lỗi đang chờ xử lý." };

  revalidatePath("/profile");
  revalidatePath("/admin/reports");
  return { success: "Cảm ơn bạn! Báo lỗi đã được gửi tới quản trị viên." };
}

export async function setReportStatus(formData: FormData): Promise<State> {
  await requireAdmin();

  const status = text(formData, "status");
  if (status !== "resolved" && status !== "dismissed") return { message: "Trạng thái không hợp lệ." };

  await sql`UPDATE word_reports SET status = ${status} WHERE id = ${Number(formData.get("id"))}`;

  revalidatePath("/admin/reports");
  revalidatePath("/profile");
  return { success: status === "resolved" ? "Đã đánh dấu đã xử lý." : "Đã bỏ qua báo lỗi." };
}

const ForgotSchema = z.object({ email: z.email("Email không hợp lệ.") });

export async function requestReset(_prev: State, formData: FormData): Promise<State> {
  const email = text(formData, "email").toLowerCase();
  const parsed = ForgotSchema.safeParse({ email });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values: { email } };

  try {
    await auth.api.requestPasswordReset({ body: { email, redirectTo: `${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/reset-password` } });
  } catch {
    // luôn hiện cùng một thông báo, không cho biết email có tồn tại hay không
  }
  return { success: "Nếu email này có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu. Hãy kiểm tra hộp thư của bạn." };
}

const ResetSchema = z
  .object({
    password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự.").max(72, "Mật khẩu tối đa 72 ký tự."),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, { message: "Mật khẩu nhập lại không trùng khớp.", path: ["confirm"] });

export async function resetPassword(token: string, _prev: State, formData: FormData): Promise<State> {
  const parsed = ResetSchema.safeParse({ password: String(formData.get("password") ?? ""), confirm: String(formData.get("confirm") ?? "") });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, message: "Vui lòng kiểm tra lại các ô nhập." };

  try {
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token } });
  } catch (error) {
    if (error instanceof APIError) return { message: "Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới." };
    throw error;
  }
  redirect("/login");
}

// deleteWordAction: xóa một từ do chính mình thêm
export async function deleteWordAction(formData: FormData): Promise<State> {
  const user = await requireUser(); // phải đăng nhập

  // chỉ xóa được từ có created_by là mình
  const [removed] = await sql<{ headword: string }[]>`
    DELETE FROM words WHERE id = ${Number(formData.get("id"))} AND created_by = ${user.id}
    RETURNING headword`;
  if (!removed) return { message: "Không thể xóa: từ không tồn tại hoặc không phải từ do bạn thêm." };

  revalidatePath("/profile"); // làm mới trang hồ sơ
  revalidatePath("/saved"); // làm mới trang Đã lưu
  return { success: `Đã xóa từ “${removed.headword}” khỏi danh sách của bạn.` };
}

/* ---------- Lịch sử và quản trị ---------- */

// clearHistoryAction: xóa toàn bộ lịch sử tra từ của mình
export async function clearHistoryAction(): Promise<State> {
  const user = await requireUser(); // phải đăng nhập

  await sql`DELETE FROM search_history WHERE user_id = ${user.id}`; // chỉ xóa lịch sử của chính mình

  revalidatePath("/history"); // làm mới trang lịch sử
  return { success: "Đã xóa toàn bộ lịch sử tra cứu của bạn." };
}

// deleteUserAction: quản trị viên xóa một tài khoản
export async function deleteUserAction(formData: FormData): Promise<State> {
  const admin = await requireAdmin(); // phải là quản trị viên
  const targetId = Number(formData.get("id")); // mã tài khoản cần xóa

  if (targetId === admin.id) return { message: "Không thể xóa tài khoản đang đăng nhập." };

  // lấy tên trước khi xóa để hiện trong thông báo
  const [target] = await sql<{ name: string }[]>`SELECT name FROM "user" WHERE id = ${targetId}`;
  if (!target) return { message: "Không thể xóa: tài khoản không tồn tại." };

  // Better Auth xóa tài khoản và các phiên đăng nhập của họ
  await auth.api.removeUser({ body: { userId: String(targetId) }, headers: await headers() });

  revalidatePath("/admin"); // làm mới dashboard
  revalidatePath("/admin/users"); // làm mới danh sách người dùng
  return { success: `Đã xóa tài khoản “${target.name}”.` };
}
