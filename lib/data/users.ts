import "server-only";

import { sql } from "@/lib/db/postgres";

import type { User } from "@/lib/definitions";

import { likePattern } from "./sql-fragments";

const USERS_PER_PAGE = 10;

const userFilter = (query: string) =>
  query ? sql`(u.name ILIKE ${likePattern(query)} OR u.email ILIKE ${likePattern(query)})` : sql`TRUE`;

export async function getUserPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM "user" u WHERE ${userFilter(query)}`;
  return Math.ceil(row.total / USERS_PER_PAGE);
}

export async function listUsers(query: string, page: number): Promise<User[]> {
  const rows = await sql<User[]>`
    SELECT u.id, u.name, u.email, u."createdAt", COALESCE(u.role, 'user') AS role
    FROM "user" u WHERE ${userFilter(query)}
    ORDER BY u.id DESC LIMIT ${USERS_PER_PAGE} OFFSET ${(page - 1) * USERS_PER_PAGE}`;
  return [...rows];
}

export async function getProfileStats(uid: number) {

  const [[saved], [searches]] = await Promise.all([
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM saved_words WHERE user_id = ${uid}`,
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history WHERE user_id = ${uid}`,
  ]);
  return { saved: saved.c, searches: searches.c };
}
