/**
 * @summary API gợi ý từ vựng tự động (Autocomplete) khi người dùng đang gõ vào ô tìm kiếm.
 * @purpose Trả về danh sách các từ khóa khớp với chuỗi người dùng nhập, chỉ hiển thị những từ mà người dùng hiện tại có quyền xem.
 * @role API Route Handler (Next.js Route Handler `GET`)
 * @usedIn /api/suggest?q=<từ_khóa>
 * @flow Nhận tham số `q` -> làm sạch từ khóa -> nếu ngắn hơn 2 ký tự trả về mảng rỗng -> lấy phiên người dùng hiện tại -> truy vấn `suggestWords` và trả về JSON.
 */

// NextResponse: tạo phản hồi HTTP dạng JSON; NextRequest: kiểu đối tượng yêu cầu gửi tới server
import { NextResponse, type NextRequest } from "next/server";
// suggestWords: hàm truy vấn danh sách từ gợi ý từ DB/từ điển
import { suggestWords } from "@/lib/data/words";
// getSessionUser: kiểm tra ai đang gõ để chỉ gợi ý từ chung hoặc từ riêng của chính họ
import { getSessionUser } from "@/lib/session";
// Tiện ích dùng chung (lib/utils.ts): cleanKeyword
import { cleanKeyword } from "@/lib/utils";

// Ép route API luôn chạy mới mỗi lần gọi, không lưu cache tĩnh để kết quả gợi ý luôn cập nhật
export const dynamic = "force-dynamic";

// GET /api/suggest?q=...: xử lý yêu cầu HTTP GET và trả về mảng JSON các từ gợi ý
export async function GET(request: NextRequest) {
  // Lấy giá trị tham số `q` trên URL và làm sạch
  const q = cleanKeyword(request.nextUrl.searchParams.get("q"));
  // Nếu từ khóa quá ngắn (< 2 ký tự) thì trả về mảng rỗng ngay để tránh truy vấn DB không cần thiết
  if (q.length < 2) return NextResponse.json([]);

  // Lấy thông tin người dùng đang đăng nhập (trả về null nếu là khách vãng lai)
  const user = await getSessionUser();
  // Khách vãng lai dùng mã 0 (chỉ thấy từ công khai); người dùng đã đăng nhập thấy thêm từ do chính họ tạo
  return NextResponse.json(await suggestWords(q, user?.id ?? 0));
}
