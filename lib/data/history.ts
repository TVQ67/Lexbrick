import "server-only";

import { sql } from "@/lib/db/postgres";

import type { HistoryItem } from "@/lib/definitions";

import { likePattern } from "./sql-fragments";

const HISTORY_PER_PAGE = 20;

const historyFilter = (uid: number, query: string) =>
  query ? sql`user_id = ${uid} AND keyword ILIKE ${likePattern(query)}` : sql`user_id = ${uid}`;

export async function getHistoryPages(uid: number, query: string): Promise<number> {

  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM search_history WHERE ${historyFilter(uid, query)}`;
  return Math.ceil(row.total / HISTORY_PER_PAGE);
}

export async function listHistory(uid: number, query: string, page: number): Promise<HistoryItem[]> {
  const rows = await sql<HistoryItem[]>`
    SELECT id, keyword, word_id, searched_at FROM search_history
    WHERE ${historyFilter(uid, query)}
    ORDER BY id DESC
    LIMIT ${HISTORY_PER_PAGE} OFFSET ${(page - 1) * HISTORY_PER_PAGE}`;
  return [...rows];
}

export async function logSearch(userId: number | null, keyword: string, wordId: number | null): Promise<void> {
  await sql`INSERT INTO search_history (user_id, keyword, word_id) VALUES (${userId}, ${keyword}, ${wordId})`;
}
