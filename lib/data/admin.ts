// Số liệu cho dashboard quản trị
import "server-only";
import { sql } from "@/lib/db/postgres";
import { vietnamToday } from "@/lib/date";
import type { DashboardStats } from "@/lib/definitions";
import { getWordOfTheDay } from "./words";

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
