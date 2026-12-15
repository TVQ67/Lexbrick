/**
 * @summary Tập hợp toàn bộ các kiểu dữ liệu (TypeScript interfaces & types) và hằng số dùng chung trong Lexbrick.
 * @purpose Giúp đồng bộ cấu trúc dữ liệu giữa Database, Server Action, API và giao diện Client, tận dụng kiểm tra lỗi kiểu tĩnh của TypeScript.
 * @role Type Definitions (an toàn để import ở cả Server và Client)
 * @usedIn lib/session.ts, app/word/[headword]/page.tsx, lib/actions/*, lib/data/*, components/admin/*, components/auth/*, components/profile/*, components/reports/*, components/shared/*, components/words/*
 * @flow Định nghĩa các kiểu cho Người dùng (User, Role), Biểu mẫu (State), Từ vựng (Word, WordDetail, Definition...), Lịch sử, Thống kê Admin, Dữ liệu đọc từ SQLite và Báo lỗi (Report).
 */

// Tệp này chỉ chứa các kiểu dữ liệu dùng chung (an toàn để import vào cả Client Component và Server Component)

// Vai trò của tài khoản trong hệ thống: quản trị viên hoặc người dùng thường
export type Role = "admin" | "user";

// Thông tin người dùng đang đăng nhập (được chuẩn hóa từ phiên của Better Auth)
export interface User {
  id: number; // Mã số người dùng (Better Auth trả chuỗi, session.ts đổi sang số nguyên)
  name: string; // Tên hiển thị
  email: string; // Email dùng để đăng nhập
  role: Role; // Vai trò phân quyền
  createdAt: Date; // Ngày tạo tài khoản
}

// Kiểu kết quả trả về của Server Action khi kết hợp với hook `useActionState` trong React 19
export interface State {
  errors?: Record<string, string[] | undefined>; // Danh sách lỗi theo từng ô nhập liệu (key là tên ô, value là mảng thông báo lỗi)
  message?: string | null; // Thông báo lỗi tổng quát (ví dụ lỗi server hoặc sai mật khẩu)
  success?: string | null; // Thông báo khi thao tác thành công
  values?: Record<string, string>; // Lưu lại giá trị người dùng vừa nhập để điền lại vào form nếu có lỗi
}

// Cấu trúc một bản ghi từ vựng trong bảng `words` của PostgreSQL
export interface Word {
  id: number; // Mã số tự tăng của từ
  headword: string; // Từ khóa tiếng Anh (đã làm sạch)
  image_url: string | null; // Đường dẫn ảnh minh họa lấy từ Wikipedia (null nếu chưa có)
  image_checked: boolean; // Đánh dấu đã từng đi tìm ảnh trên Wikipedia hay chưa (tránh gọi API lặp lại)
  created_by: number | null; // NULL là từ chung của hệ thống; có số ID là từ riêng do người dùng đó tạo
  created_at: Date; // Ngày thêm từ vào PostgreSQL
}

// Một dòng từ vựng gọn nhẹ dùng trong danh sách (Từ đã lưu, Từ của tôi): mở rộng từ Word và kèm nghĩa ngắn + từ loại
export interface WordListItem extends Word {
  translation: string | null; // Nghĩa tiếng Việt ngắn gọn đầu tiên
  pos_vi: string | null; // Tên từ loại bằng tiếng Việt (ví dụ: Danh từ, Động từ)
}

// Một phiên âm của từ
export interface Pronunciation {
  ipa: string; // Ký hiệu phiên âm quốc tế IPA (ví dụ: /bʊk/)
  region: string | null; // Vùng phát âm (ví dụ: US, UK)
}

// Một câu ví dụ minh họa cho nghĩa của từ
export interface Example {
  sentence_en: string | null; // Câu ví dụ tiếng Anh
  sentence_vi: string | null; // Câu dịch tiếng Việt tương ứng
}

// Một nghĩa chi tiết của từ kèm danh sách ví dụ
export interface Definition {
  id: number; // Mã số của nghĩa
  pos_id: number; // Mã từ loại (liên kết bảng parts_of_speech)
  pos_en: string; // Tên từ loại tiếng Anh (noun, verb...)
  pos_vi: string; // Tên từ loại tiếng Việt (Danh từ, Động từ...)
  definition_en: string | null; // Giải nghĩa bằng tiếng Anh
  definition_vi: string | null; // Giải nghĩa bằng tiếng Việt
  examples: Example[]; // Danh sách các câu ví dụ của nghĩa này
}

// Nhóm các nghĩa có cùng từ loại để hiển thị gọn gàng trên giao diện chi tiết từ
export interface DefinitionGroup {
  pos_en: string; // Tên từ loại tiếng Anh
  pos_vi: string; // Tên từ loại tiếng Việt
  definitions: Definition[]; // Các nghĩa thuộc từ loại này
}

// Mối quan hệ giữa từ hiện tại với các từ khác (đồng nghĩa, trái nghĩa, liên quan)
export interface Relation {
  related_word: string; // Từ tiếng Anh có liên quan
  type_vi: string; // Loại quan hệ bằng tiếng Việt (Đồng nghĩa, Trái nghĩa, Liên quan)
}

// Toàn bộ thông tin chi tiết của một từ để hiển thị trên trang `/word/[headword]`
export interface WordDetail {
  pronunciations: Pronunciation[]; // Danh sách các phiên âm
  translations: string[]; // Danh sách các nghĩa ngắn tiếng Việt
  groups: DefinitionGroup[]; // Các nghĩa đã được gom nhóm theo từ loại
  relations: Relation[]; // Danh sách từ liên quan
}

// Một dòng trong bảng lịch sử tra cứu của người dùng
export interface HistoryItem {
  id: number; // Mã số lượt tra
  keyword: string; // Từ khóa người dùng đã gõ
  word_id: number | null; // ID của từ nếu tìm thấy; NULL nghĩa là tra không thấy từ này
  searched_at: Date; // Thời điểm tra cứu
}

// Toàn bộ số liệu thống kê hiển thị trên trang Dashboard của Admin
export interface DashboardStats {
  users: number; // Tổng số tài khoản đã đăng ký
  newUsers: number; // Số tài khoản mới trong 7 ngày gần đây
  searchesToday: number; // Số lượt tra cứu trong ngày hôm nay (theo giờ Việt Nam)
  searchesTotal: number; // Tổng số lượt tra cứu từ trước đến nay
  searchesFound: number; // Tổng số lượt tra cứu tìm thấy kết quả
  saved: number; // Tổng số lượt lưu từ của tất cả người dùng
  memberWords: number; // Tổng số từ riêng do thành viên tự thêm
  days: { day: string; total: number }[]; // Dữ liệu biểu đồ số lượt tìm của 7 ngày gần nhất
  topWords: { headword: string; total: number }[]; // Top 5 từ được tra cứu nhiều nhất
  topUsers: { name: string; total: number }[]; // Top 5 người dùng tra cứu nhiều nhất
  recent: { keyword: string; found: boolean; searched_at: Date; name: string | null }[]; // 6 lượt tra cứu gần nhất
  todayWord: string | null; // Từ của ngày hôm nay
}

// Cấu trúc một dòng đọc ra từ bảng `words` của tệp từ điển SQLite (`dictionary_en_vi.db`)
export interface DictWordRow {
  id: number; // Mã số trong SQLite
  word: string; // Từ tiếng Anh
}

// Cấu trúc một dòng đọc ra từ bảng `pronunciations` của tệp SQLite
export interface DictPronunciationRow {
  ipa: string | null; // Ký hiệu IPA
  region: string | null; // Vùng (US/UK)
}

// Cấu trúc một dòng nghĩa đọc ra từ tệp SQLite
export interface DictDefinitionRow {
  pos: string | null; // Mã từ loại viết tắt (N, V, A...)
  definition: string; // Nghĩa tiếng Việt
  example: string | null; // Câu ví dụ (nếu có)
}

// Danh sách cố định các hạng mục báo lỗi từ vựng (dùng `as const` để TypeScript hiểu là hằng số bất biến)
export const REPORT_CATEGORIES = ["Nghĩa sai", "Phiên âm sai", "Ví dụ sai", "Thiếu nghĩa", "Khác"] as const;

// Dữ liệu đổ vào biểu mẫu thêm/sửa từ vựng (hỗ trợ nhiều phiên âm và nhiều nghĩa)
export interface WordEditData {
  headword: string; // Từ khóa tiếng Anh
  translation: string; // Các nghĩa ngắn tiếng Việt, ngăn cách nhau bằng dấu phẩy
  pronunciations: { ipa: string; region: string }[]; // Danh sách cặp phiên âm + vùng
  senses: { pos_id: string; definition_vi: string; definition_en: string; example_en: string; example_vi: string }[]; // Danh sách các nghĩa chi tiết
  synonyms: string; // Các từ đồng nghĩa (ngăn cách bằng dấu phẩy)
  antonyms: string; // Các từ trái nghĩa (ngăn cách bằng dấu phẩy)
  related: string; // Các từ liên quan khác (ngăn cách bằng dấu phẩy)
}

// Cấu trúc một báo lỗi từ vựng do người dùng gửi lên
export interface Report {
  id: number; // Mã số báo lỗi
  word_id: number; // ID của từ bị báo lỗi
  headword: string; // Tên từ tiếng Anh bị báo lỗi
  word_owner: number | null; // Chủ sở hữu từ (NULL là từ chung của hệ thống)
  category: string; // Hạng mục lỗi (thuộc REPORT_CATEGORIES)
  note: string; // Ghi chú mô tả thêm của người báo lỗi
  status: "open" | "resolved" | "dismissed"; // Trạng thái xử lý: đang mở / đã sửa / đã bỏ qua
  created_at: Date; // Thời điểm gửi báo lỗi
  reporter: string; // Tên người gửi báo lỗi
}

// Một kết quả trả về khi người dùng tìm kiếm theo chiều Việt -> Anh
export interface MeaningResult {
  word: string; // Từ tiếng Anh khớp với nghĩa tiếng Việt đang tìm
  definitions: string[]; // Danh sách các nghĩa tiếng Việt của từ đó
}
