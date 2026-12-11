// Tệp này chỉ chứa các kiểu dữ liệu dùng chung (giống app/lib/definitions.ts của khóa học)

// vai trò của tài khoản: quản trị viên hoặc người dùng thường
export type Role = "admin" | "user";

// người dùng đang đăng nhập (lấy từ phiên của Better Auth)
export interface User {
  id: number; // mã số (Better Auth trả chuỗi, session.ts đổi sang số)
  name: string; // tên hiển thị
  email: string; // email dùng để đăng nhập
  role: Role; // vai trò
  createdAt: Date; // ngày tạo tài khoản
}

// kết quả của Server Action khi dùng với useActionState (giống kiểu State của khóa học)
export interface State {
  errors?: Record<string, string[] | undefined>; // lỗi theo từng ô nhập, khóa là tên ô
  message?: string | null; // thông báo lỗi chung
  success?: string | null; // thông báo thành công
  values?: Record<string, string>; // giá trị đã nhập, để điền lại vào form
}

// một từ trong bảng words
export interface Word {
  id: number; // mã số
  headword: string; // từ khóa tiếng Anh
  image_url: string | null; // ảnh minh họa từ Wikipedia
  image_checked: boolean; // đã thử tìm ảnh chưa
  created_by: number | null; // NULL là từ chung, có số là từ riêng của người đó
  created_at: Date; // ngày tạo
}

// một dòng trong danh sách (Đã lưu, Từ của tôi): thêm nghĩa ngắn và từ loại đầu tiên
export interface WordListItem extends Word {
  translation: string | null; // nghĩa ngắn
  pos_vi: string | null; // từ loại tiếng Việt
}

// một phiên âm
export interface Pronunciation {
  ipa: string; // ký hiệu IPA
  region: string | null; // vùng (US, UK, ...)
}

// một ví dụ
export interface Example {
  sentence_en: string | null; // câu tiếng Anh
  sentence_vi: string | null; // câu tiếng Việt
}

// một nghĩa của từ
export interface Definition {
  id: number; // mã số
  pos_id: number; // mã từ loại
  pos_en: string; // từ loại tiếng Anh
  pos_vi: string; // từ loại tiếng Việt
  definition_en: string | null; // nghĩa tiếng Anh
  definition_vi: string | null; // nghĩa tiếng Việt
  examples: Example[]; // các ví dụ
}

// các nghĩa gom theo từ loại
export interface DefinitionGroup {
  pos_en: string; // từ loại tiếng Anh
  pos_vi: string; // từ loại tiếng Việt
  definitions: Definition[]; // các nghĩa thuộc từ loại này
}

// quan hệ giữa các từ (đồng nghĩa, trái nghĩa, ...)
export interface Relation {
  related_word: string; // từ liên quan
  type_vi: string; // loại quan hệ bằng tiếng Việt
}

// toàn bộ thông tin chi tiết của một từ
export interface WordDetail {
  pronunciations: Pronunciation[]; // các phiên âm
  translations: string[]; // các nghĩa ngắn
  groups: DefinitionGroup[]; // nghĩa gom theo từ loại
  relations: Relation[]; // từ liên quan
}

// một dòng lịch sử tìm kiếm
export interface HistoryItem {
  id: number; // mã số
  keyword: string; // từ đã gõ
  word_id: number | null; // NULL nghĩa là không tìm thấy
  searched_at: Date; // thời điểm tìm
}

// số liệu của dashboard quản trị
export interface DashboardStats {
  users: number; // tổng số tài khoản
  newUsers: number; // số tài khoản mới trong 7 ngày
  searchesToday: number; // số lượt tìm hôm nay (giờ Việt Nam)
  searchesTotal: number; // tổng số lượt tìm
  searchesFound: number; // số lượt tìm thấy từ
  saved: number; // tổng số từ đã lưu
  memberWords: number; // số từ do thành viên thêm
  days: { day: string; total: number }[]; // số lượt tìm của 7 ngày gần nhất
  topWords: { headword: string; total: number }[]; // 5 từ được tìm nhiều nhất
  topUsers: { name: string; total: number }[]; // 5 người tìm nhiều nhất
  recent: { keyword: string; found: boolean; searched_at: Date; name: string | null }[]; // 6 lượt tìm gần nhất
  todayWord: string | null; // từ của ngày hôm nay
}

// một dòng đọc từ bảng words của dictionary_en_vi.db
export interface DictWordRow {
  id: number; // mã số
  word: string; // từ tiếng Anh
}

// một dòng đọc từ bảng pronunciations của dictionary_en_vi.db
export interface DictPronunciationRow {
  ipa: string | null; // ký hiệu IPA
  region: string | null; // vùng
}

// một dòng nghĩa đọc từ dictionary_en_vi.db
export interface DictDefinitionRow {
  pos: string | null; // mã từ loại (N, V, A, ...)
  definition: string; // nghĩa tiếng Việt
  example: string | null; // ví dụ
}

// các hạng mục báo lỗi nghĩa
export const REPORT_CATEGORIES = ["Nghĩa sai", "Phiên âm sai", "Ví dụ sai", "Thiếu nghĩa", "Khác"] as const;

// dữ liệu của trình sửa từ (nhiều phiên âm, nhiều nghĩa)
export interface WordEditData {
  headword: string;
  translation: string; // các nghĩa ngắn, ngăn cách bằng dấu phẩy
  pronunciations: { ipa: string; region: string }[];
  senses: { pos_id: string; definition_vi: string; definition_en: string; example_en: string; example_vi: string }[];
  synonyms: string;
  antonyms: string;
  related: string;
}

// một báo lỗi
export interface Report {
  id: number;
  word_id: number;
  headword: string;
  word_owner: number | null; // NULL là từ chung
  category: string;
  note: string;
  status: "open" | "resolved" | "dismissed";
  created_at: Date;
  reporter: string;
}

// một kết quả tìm Việt -> Anh
export interface MeaningResult {
  word: string;
  definitions: string[];
}
