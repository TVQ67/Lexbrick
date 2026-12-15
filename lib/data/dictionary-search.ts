import "server-only";

import damerauLevenshtein from "damerau-levenshtein";

import { getDictionary } from "@/lib/db/dictionary";

import type { MeaningResult } from "@/lib/definitions";

export function searchByMeaning(query: string): MeaningResult[] {

  const lower = query.toLowerCase().replace(/[%_]/g, "");
  if (!lower) return [];

  const upper = lower.charAt(0).toUpperCase() + lower.slice(1);

  const rows = getDictionary()
    .prepare(
      `SELECT w.word, d.definition,
         CASE WHEN d.definition IN (?, ?, ?, ?) THEN 0
              WHEN d.definition LIKE ? OR d.definition LIKE ? THEN 1
              ELSE 2 END AS rank
       FROM definitions d
       JOIN word_definitions wd ON wd.definition_id = d.id
       JOIN words w ON w.id = wd.word_id
       WHERE w.lang_code = 'en' AND (d.definition LIKE ? OR d.definition LIKE ?)
       ORDER BY rank, length(d.definition), length(w.word)
       LIMIT 300`,
    )
    .all(lower, upper, `${lower}.`, `${upper}.`, `${lower}%`, `${upper}%`, `%${lower}%`, `%${upper}%`) as { word: string; definition: string }[];

  const results = new Map<string, string[]>();
  for (const row of rows) {
    const word = row.word.toLowerCase();

    if (!results.has(word) && results.size >= 20) continue;
    const definitions = results.get(word) ?? [];

    if (definitions.length < 2) definitions.push(row.definition);
    results.set(word, definitions);
  }

  return [...results].map(([word, definitions]) => ({ word, definitions }));
}

let singleWords: { word: string; senses: number }[] | null = null;

export function similarWords(keyword: string): string[] {

  if (keyword.includes(" ")) return [];
  try {

    singleWords ??= getDictionary()
      .prepare(
        `SELECT lower(w.word) AS word, COUNT(wd.definition_id) AS senses
         FROM words w LEFT JOIN word_definitions wd ON wd.word_id = w.id
         WHERE w.lang_code = 'en' AND w.word NOT LIKE '% %'
         GROUP BY lower(w.word)`,
      )
      .all() as { word: string; senses: number }[];
  } catch {

    return [];
  }

  const maxDistance = keyword.length >= 5 ? 2 : 1;
  const found: { word: string; senses: number; distance: number }[] = [];
  for (const entry of singleWords) {

    if (entry.word === keyword || Math.abs(entry.word.length - keyword.length) > 2) continue;

    const distance = damerauLevenshtein(keyword, entry.word).steps;
    if (distance <= maxDistance) found.push({ ...entry, distance });
  }

  found.sort((a, b) => a.distance - b.distance || b.senses - a.senses);

  return found.slice(0, 5).map((entry) => entry.word);
}
