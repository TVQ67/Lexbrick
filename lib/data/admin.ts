import "server-only";

import { sql } from "@/lib/db/postgres";

import { vietnamToday } from "@/lib/utils";

import type { DashboardStats } from "@/lib/definitions";

import { getWordOfTheDay } from "./words";

// Edit these inclusive Vietnam-local dates to change the dashboard reporting period.
export const date_range = {
  startDate: "2026-12-11",
  endDate: "2026-12-15",
} as const;

export async function getDashboardStats(): Promise<DashboardStats> {
  const { startDate, endDate } = date_range;
  const [users, searchesTotal, searchesFound, saved, memberWords, days, topWords, topUsers, recent, todayWord] =
    await Promise.all([

      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM "user"
        WHERE "createdAt" >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND "createdAt" < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')`,

      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM search_history
        WHERE searched_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND searched_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')`,

      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM search_history
        WHERE word_id IS NOT NULL
          AND searched_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND searched_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')`,

      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM saved_words
        WHERE saved_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND saved_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')`,

      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM words w
        JOIN "user" u ON u.id = w.created_by
        WHERE COALESCE(u.role, 'user') = 'user'
          AND w.created_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND w.created_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')`,

      sql<{ day: string; total: number }[]>`
        WITH date_range AS (SELECT ${startDate}::date AS start_date, ${endDate}::date AS end_date)
        SELECT to_char(g.d, 'DD/MM') AS day, COUNT(h.id)::int AS total
        FROM date_range
        CROSS JOIN generate_series(date_range.start_date::timestamp, date_range.end_date::timestamp, INTERVAL '1 day') AS g(d)
        LEFT JOIN search_history h
          ON h.searched_at >= (g.d::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
         AND h.searched_at < (((g.d::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')
        GROUP BY g.d ORDER BY g.d`,

      sql<{ headword: string; total: number }[]>`
        SELECT w.headword, COUNT(*)::int AS total
        FROM search_history h JOIN words w ON w.id = h.word_id
        WHERE (w.created_by IS NULL OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin'))
          AND h.searched_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND h.searched_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')
        GROUP BY w.id, w.headword ORDER BY total DESC, w.headword LIMIT 5`,

      sql<{ name: string; total: number }[]>`
        SELECT u.name, COUNT(*)::int AS total
        FROM search_history h JOIN "user" u ON u.id = h.user_id
        WHERE h.searched_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND h.searched_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')
        GROUP BY u.id, u.name ORDER BY total DESC, u.name LIMIT 5`,

      sql<DashboardStats["recent"]>`
        SELECT h.keyword, (h.word_id IS NOT NULL) AS found, h.searched_at, u.name
        FROM search_history h LEFT JOIN "user" u ON u.id = h.user_id
        WHERE h.searched_at >= ((${startDate}::date)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND h.searched_at < (((${endDate}::date + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh')
        ORDER BY h.id DESC LIMIT 6`,

      getWordOfTheDay(vietnamToday().day),
    ]);

  return {
    users: users[0].c,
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
