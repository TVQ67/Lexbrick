// Tệp này chứa các hàm nhỏ dùng chung (giống app/lib/utils.ts của khóa học)

// cleanKeyword: làm sạch chuỗi người dùng gõ vào ô tìm kiếm (chỉ giữ chữ thường, số, khoảng trắng, ' và -)
export function cleanKeyword(q: unknown): string {
  return String(q ?? "") // đổi sang chuỗi, null hoặc undefined thành chuỗi rỗng
    .toLowerCase() // đổi sang chữ thường
    .replace(/[^a-z0-9 '-]/g, "") // bỏ mọi ký tự không nằm trong danh sách cho phép
    .replace(/\s+/g, " ") // gộp nhiều khoảng trắng thành một
    .trim() // bỏ khoảng trắng hai đầu
    .slice(0, 100) // giới hạn tối đa 100 ký tự
    .trim(); // bỏ khoảng trắng còn sót sau khi cắt
}

// parsePage: đổi tham số ?page= thành số trang hợp lệ (mặc định là 1)
export function parsePage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value); // lấy phần tử đầu nếu là mảng rồi đổi sang số
  return Number.isInteger(page) && page > 0 ? page : 1; // chỉ nhận số nguyên dương
}

// tên các thứ trong tuần, bắt đầu từ Chủ nhật (khớp với getUTCDay)
const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

// vietnamToday: ngày hiện tại theo giờ Việt Nam (UTC+7), vì máy chủ Vercel chạy giờ UTC
export function vietnamToday() {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000); // cộng 7 tiếng rồi đọc bằng các hàm UTC
  return {
    day: now.getUTCDate(), // ngày trong tháng
    month: now.getUTCMonth() + 1, // tháng (getUTCMonth bắt đầu từ 0 nên cộng 1)
    year: now.getUTCFullYear(), // năm
    weekday: WEEKDAYS[now.getUTCDay()], // tên thứ trong tuần
  };
}

// safeRedirectPath: chỉ cho phép chuyển hướng tới đường dẫn trong chính website, tránh bị lừa sang trang ngoài
export function safeRedirectPath(value: unknown): string {
  const path = typeof value === "string" ? value : ""; // chỉ nhận chuỗi
  if (!path.startsWith("/")) return "/"; // phải bắt đầu bằng một dấu /
  if (path.startsWith("//") || path.startsWith("/\\")) return "/"; // // và /\ có thể trỏ sang tên miền khác
  return path; // đường dẫn hợp lệ
}

// parseQuery: đổi tham số ?query= thành chuỗi tìm kiếm của bảng (bỏ khoảng trắng hai đầu, tối đa 100 ký tự)
export function parseQuery(value: string | string[] | undefined): string {
  const text = Array.isArray(value) ? value[0] : value; // lấy phần tử đầu nếu là mảng
  return (text ?? "").trim().slice(0, 100); // rỗng nếu không có, cắt còn 100 ký tự
}

// generatePagination: tạo dãy số trang cần hiện, "..." là chỗ bị rút gọn (lấy từ khóa học Next.js)
export function generatePagination(currentPage: number, totalPages: number): (number | string)[] {
  // từ 7 trang trở xuống thì hiện hết
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  // đang ở 3 trang đầu: hiện 3 trang đầu, dấu ..., 2 trang cuối
  if (currentPage <= 3) return [1, 2, 3, "...", totalPages - 1, totalPages];
  // đang ở 3 trang cuối: hiện 2 trang đầu, dấu ..., 3 trang cuối
  if (currentPage >= totalPages - 2) return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];
  // đang ở giữa: hiện trang đầu, ..., trang trước, trang này, trang sau, ..., trang cuối
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}

// hasVietnamese: chuỗi có chữ cái tiếng Việt (có dấu hoặc đ) thì coi là tìm nghĩa Việt -> Anh
export const hasVietnamese = (text: string) =>
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
