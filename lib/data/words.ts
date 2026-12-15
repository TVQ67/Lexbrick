import "server-only";

import { getDictionary } from "@/lib/db/dictionary";

import { sql } from "@/lib/db/postgres";

import type { User, Word, WordListItem } from "@/lib/definitions";

import { listColumns, visible } from "./sql-fragments";

export async function listPos() {
  return sql<{ id: number; name_en: string; name_vi: string }[]>`
    SELECT id, name_en, name_vi FROM parts_of_speech ORDER BY id`;
}

export async function findVisible(headword: string, uid: number): Promise<Word | null> {
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w
    WHERE w.headword = ${headword} AND ${visible(uid)}
    ORDER BY (w.created_by = ${uid}) DESC NULLS LAST, w.id ASC
    LIMIT 1`;
  return row ?? null;
}

export function canEdit(word: Pick<Word, "created_by">, user: User): boolean {
  return word.created_by === user.id || (word.created_by === null && user.role === "admin");
}

export async function findVisibleById(id: number, uid: number): Promise<Word | null> {
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w WHERE w.id = ${id} AND ${visible(uid)} LIMIT 1`;
  return row ?? null;
}

export async function suggestWords(q: string, uid: number): Promise<string[]> {

  const prefix = `${q}%`;

  const local = await sql<{ headword: string }[]>`
    SELECT DISTINCT w.headword FROM words w
    WHERE w.headword ILIKE ${prefix} AND ${visible(uid)}
    ORDER BY w.headword ASC LIMIT 8`;

  const fromDictionary = (
    getDictionary()
      .prepare("SELECT word FROM words WHERE word LIKE ? AND lang_code = 'en' ORDER BY word ASC LIMIT 8")
      .all(prefix) as { word: string }[]
  ).map((row) => row.word.toLowerCase());

  return [...new Set([...local.map((row) => row.headword), ...fromDictionary])].slice(0, 12);
}

export async function getWordOfTheDay(dayOfMonth: number): Promise<string | null> {
  const [row] = await sql<{ headword: string }[]>`
    SELECT headword FROM word_of_the_day WHERE day_of_month = ${dayOfMonth} LIMIT 1`;
  return row?.headword ?? null;
}

export async function listMyWords(uid: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()} FROM words w WHERE w.created_by = ${uid} ORDER BY w.id DESC`;
  return [...rows];
}
