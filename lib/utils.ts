/**
 * @summary Các hàm tiện ích dùng chung toàn dự án: `cn` (gộp class Tailwind), định dạng số/ngày giờ tiếng Việt, chuẩn hóa từ khóa, đọc tham số URL, phân trang và ngày giờ theo múi giờ Việt Nam.
 * @purpose Gom các hàm nhỏ, thuần (không phụ thuộc server hay trình duyệt) vào một nơi để import ngắn gọn và dễ tìm; `cn` còn là đường dẫn `@/lib/utils` mà các component shadcn/ui yêu cầu.
 * @role Helper/Utility
 * @usedIn Toàn bộ các component trong `components/*`, các trang trong `app/*`, `lib/actions/*` và `lib/data/*`
 * @flow `cn`: clsx lọc giá trị falsy rồi twMerge bỏ class Tailwind xung đột. `formatNumber/formatDate/formatLongDate/formatDateTime`: bộ định dạng Intl vi-VN giờ Việt Nam. `cleanKeyword/hasVietnamese`: chuẩn hóa từ khóa và nhận diện tiếng Việt. `parseQuery/parsePage/safeRedirectPath`: đọc tham số URL an toàn. `generatePagination`: tính các nút số trang. `vietnamToday`: ngày hiện tại UTC+7.
 */

// clsx: thư viện nối chuỗi class có điều kiện (ví dụ: isActive && "bg-primary")
import { clsx, type ClassValue } from "clsx";
// twMerge: thư viện thông minh giúp giải quyết xung đột class Tailwind (ví dụ "p-2 p-4" -> chỉ giữ "p-4")
import { twMerge } from "tailwind-merge";

// ---------------------------------------------------------------------------
// Class CSS
// ---------------------------------------------------------------------------

// Hàm gộp class chuẩn của shadcn/ui: kết hợp sự linh hoạt của clsx và khả năng chống trùng lặp của tailwind-merge
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---------------------------------------------------------------------------
// Định dạng số và ngày giờ (locale vi-VN, múi giờ Việt Nam)
// ---------------------------------------------------------------------------

// Múi giờ chuẩn của Việt Nam dùng chung cho các bộ định dạng thời gian
const timeZone = "Asia/Ho_Chi_Minh";

// Định dạng số có dấu phân cách hàng nghìn kiểu Việt Nam (ví dụ: 1000 -> "1.000")
export const formatNumber = new Intl.NumberFormat("vi-VN");
// Định dạng ngày kiểu trung bình (ví dụ: "13 thg 12, 2026")
export const formatDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeZone });
// Định dạng ngày đầy đủ (ví dụ: "13 tháng 12, 2026")
export const formatLongDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone });
// Định dạng ngày và giờ ngắn gọn (ví dụ: "19:30 13/12/2026")
export const formatDateTime = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone });

// Danh sách tên các thứ bằng tiếng Việt, sắp xếp từ Chủ nhật (chỉ số 0) đến Thứ Bảy (chỉ số 6) để khớp với hàm getUTCDay()
const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

// Hàm trả về ngày hiện tại theo giờ Việt Nam (UTC+7), vì máy chủ deploy (như Vercel) thường mặc định chạy giờ quốc tế UTC
export function vietnamToday() {
  // Date.now() là mili-giây hiện tại theo UTC; cộng thêm 7 * 60 * 60 * 1000 (7 tiếng) rồi đọc bằng các hàm UTC để lấy đúng giờ Việt Nam
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return {
    day: now.getUTCDate(), // Ngày trong tháng (1 - 31)
    month: now.getUTCMonth() + 1, // Tháng trong năm (getUTCMonth trả về 0 - 11 nên phải cộng thêm 1)
    year: now.getUTCFullYear(), // Năm đầy đủ (ví dụ 2026)
    weekday: WEEKDAYS[now.getUTCDay()], // Tên thứ bằng tiếng Việt tương ứng với chỉ số trong mảng WEEKDAYS
  };
}

// ---------------------------------------------------------------------------
// Từ khóa tìm kiếm
// ---------------------------------------------------------------------------

// Làm sạch từ khóa tiếng Anh người dùng nhập vào (chỉ giữ chữ cái a-z, số 0-9, khoảng trắng, dấu nháy đơn ' và gạch nối -)
export function cleanKeyword(q: unknown): string {
  return String(q ?? "") // Chuyển đầu vào sang chuỗi; nếu là null hoặc undefined thì biến thành chuỗi rỗng ""
    .toLowerCase() // Đưa toàn bộ về chữ thường để tra cứu không phân biệt hoa/thường
    .replace(/[^a-z0-9 '-]/g, "") // Loại bỏ mọi ký tự đặc biệt không nằm trong tập cho phép
    .replace(/\s+/g, " ") // Gộp nhiều khoảng trắng liên tiếp thành một dấu cách duy nhất
    .trim() // Xóa khoảng trắng thừa ở hai đầu
    .slice(0, 100) // Giới hạn độ dài tối đa 100 ký tự để bảo vệ database
    .trim(); // Xóa tiếp khoảng trắng ở cuối nếu phép cắt 100 ký tự vô tình dừng ngay sau dấu cách
}

// Kiểm tra chuỗi có chứa chữ cái tiếng Việt (có dấu hoặc chữ đ/Đ) hay không; nếu có thì hệ thống hiểu là người dùng đang tìm nghĩa Việt -> Anh
export const hasVietnamese = (text: string) => /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);

// ---------------------------------------------------------------------------
// Tham số URL và phân trang
// ---------------------------------------------------------------------------

// Nếu URL truyền nhiều tham số cùng tên (mảng) thì chỉ lấy giá trị đầu tiên
const firstParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

// Đọc tham số `?query=` từ searchParams của Next.js thành chuỗi sạch tối đa 100 ký tự
export function parseQuery(value: string | string[] | undefined): string {
  // Nếu không có thì coi như chuỗi rỗng, cắt khoảng trắng hai đầu và giới hạn 100 ký tự
  return (firstParam(value) ?? "").trim().slice(0, 100);
}

// Kiểm tra đường dẫn chuyển hướng (như ?callbackUrl=...) để chống tấn công lừa người dùng sang website độc hại bên ngoài
export function safeRedirectPath(value: unknown): string {
  const path = typeof value === "string" ? value : ""; // Chỉ chấp nhận dữ liệu kiểu chuỗi
  if (!path.startsWith("/")) return "/"; // Đường dẫn nội bộ bắt buộc phải bắt đầu bằng dấu "/"
  if (path.startsWith("//") || path.startsWith("/\\")) return "/"; // Chặn dạng "//evil.com" hoặc "/\evil.com" vì trình duyệt có thể hiểu là tên miền ngoài
  return path; // Đường dẫn nội bộ an toàn, cho phép chuyển hướng
}

// Chuyển đổi tham số `?page=` trên URL thành số nguyên dương hợp lệ (nếu sai hoặc không có thì mặc định là trang 1)
export function parsePage(value: string | string[] | undefined): number {
  const page = Number(firstParam(value));
  // Chỉ chấp nhận số nguyên lớn hơn 0; ngược lại trả về 1
  return Number.isInteger(page) && page > 0 ? page : 1;
}

// Tạo mảng các nút số trang để hiển thị thanh phân trang, dấu "..." đại diện cho các trang bị ẩn ở giữa
export function generatePagination(currentPage: number, totalPages: number): (number | string)[] {
  // Nếu tổng số trang từ 7 trở xuống thì hiển thị đầy đủ tất cả các trang (ví dụ [1, 2, 3, 4, 5])
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  // Nếu đang đứng ở 3 trang đầu tiên: hiện 3 trang đầu, dấu ..., và 2 trang cuối
  if (currentPage <= 3) return [1, 2, 3, "...", totalPages - 1, totalPages];
  // Nếu đang đứng ở 3 trang cuối cùng: hiện 2 trang đầu, dấu ..., và 3 trang cuối
  if (currentPage >= totalPages - 2) return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];
  // Nếu đang ở khoảng giữa: hiện trang đầu, ..., trang trước, trang hiện tại, trang sau, ..., trang cuối
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}
