// NextResponse: tạo phản hồi JSON; NextRequest: kiểu của yêu cầu gửi tới
import { NextResponse, type NextRequest } from "next/server";
// suggestWords: lấy danh sách từ gợi ý
import { suggestWords } from "@/app/lib/data";
// getSessionUser: biết ai đang gõ để chỉ gợi ý từ họ nhìn thấy được
import { getSessionUser } from "@/app/lib/session";
// cleanKeyword: làm sạch từ khóa
import { cleanKeyword } from "@/app/lib/utils";

// luôn chạy mới mỗi lần, không lưu đệm
export const dynamic = "force-dynamic";

// GET /api/suggest?q=...: trả mảng các từ gợi ý
export async function GET(request: NextRequest) {
  const q = cleanKeyword(request.nextUrl.searchParams.get("q")); // lấy và làm sạch từ khóa
  if (q.length < 2) return NextResponse.json([]); // quá ngắn thì không gợi ý

  const user = await getSessionUser(); // người đang gõ, null nếu là khách
  return NextResponse.json(await suggestWords(q, user?.id ?? 0)); // khách dùng mã 0
}
