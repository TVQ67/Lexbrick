import Papa from "papaparse";
import { listSavedForExport } from "@/app/lib/data";
import { getSessionUser } from "@/app/lib/session";
import { vietnamToday } from "@/app/lib/utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new Response("Chưa đăng nhập.", { status: 401 });

  const words = await listSavedForExport(user.id);
  const csv = Papa.unparse(
    {
      fields: ["Từ", "Phiên âm", "Loại từ", "Nghĩa", "Ví dụ"],
      data: words.map((w) => [w.headword, w.ipa ?? "", w.pos ?? "", w.meaning ?? "", w.example ?? ""]),
    },
    { escapeFormulae: true },
  );

  const today = vietnamToday();
  const date = `${today.year}-${String(today.month).padStart(2, "0")}-${String(today.day).padStart(2, "0")}`;

  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lexbrick-tu-da-luu-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
