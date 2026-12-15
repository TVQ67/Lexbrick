/**
 * @summary API Route xuất danh sách từ vựng đã lưu của người dùng thành tệp CSV tải về máy.
 * @purpose Cho phép người dùng sao lưu hoặc mang danh sách từ vựng đã học sang Excel, Google Sheets hoặc Anki.
 * @role API Route Handler (Next.js Route Handler `GET`)
 * @usedIn /saved/export (được gọi từ nút "Xuất CSV" trên trang /saved)
 * @flow Kiểm tra đăng nhập -> lấy toàn bộ từ đã lưu -> chuyển đổi sang chuỗi CSV bằng PapaParse (chống CSV Injection) -> ghép BOM UTF-8 để Excel hiển thị đúng tiếng Việt -> trả về Response tải tệp.
 */

// Papa: thư viện papaparse dùng để chuyển mảng dữ liệu thành định dạng CSV chuẩn
import Papa from "papaparse";
import { listSavedForExport } from "@/lib/data/saved";
// Tiện ích dùng chung (lib/utils.ts): vietnamToday
import { vietnamToday } from "@/lib/utils";
import { getSessionUser } from "@/lib/session";

// GET /saved/export: xử lý yêu cầu tải xuống tệp CSV từ đã lưu
export async function GET() {
  // Kiểm tra phiên đăng nhập; trả về mã lỗi 401 (Unauthorized) nếu chưa đăng nhập
  const user = await getSessionUser();
  if (!user) return new Response("Chưa đăng nhập.", { status: 401 });

  // Lấy toàn bộ danh sách từ đã lưu (kèm phiên âm, loại từ, nghĩa, ví dụ) của người dùng
  const words = await listSavedForExport(user.id);
  // Tạo nội dung CSV với tên cột tiếng Việt; escapeFormulae: true giúp vô hiệu hóa công thức độc hại (=, +, -, @) khi mở bằng Excel
  const csv = Papa.unparse(
    {
      fields: ["Từ", "Phiên âm", "Loại từ", "Nghĩa", "Ví dụ"],
      data: words.map((w) => [w.headword, w.ipa ?? "", w.pos ?? "", w.meaning ?? "", w.example ?? ""]),
    },
    { escapeFormulae: true },
  );

  // Lấy ngày hiện tại theo múi giờ Việt Nam để đặt tên tệp tải về (vd: lexbrick-tu-da-luu-2026-12-13.csv)
  const today = vietnamToday();
  const date = `${today.year}-${String(today.month).padStart(2, "0")}-${String(today.day).padStart(2, "0")}`;

  // Thêm ký tự BOM ("\uFEFF") ở đầu tệp để Microsoft Excel nhận diện đúng bảng mã UTF-8 có dấu tiếng Việt
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      // Content-Disposition: attachment báo trình duyệt tải xuống thành tệp thay vì hiển thị chữ trên màn hình
      "Content-Disposition": `attachment; filename="lexbrick-tu-da-luu-${date}.csv"`,
      // Không lưu cache để mỗi lần bấm xuất đều nhận được danh sách từ mới nhất
      "Cache-Control": "no-store",
    },
  });
}
