import "server-only";

import { sql } from "@/lib/db/postgres";

import type { Word } from "@/lib/definitions";

async function wikipediaThumbnail(headword: string): Promise<string | null | undefined> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(headword)}`,
      {

        headers: { "User-Agent": "Lexbrick/1.0", Accept: "application/json" },
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      },
    );

    if (res.status === 404) return null;

    if (!res.ok) return undefined;
    const data = await res.json();

    return data.type === "standard" ? (data.thumbnail?.source ?? null) : null;
  } catch {

    return undefined;
  }
}

export async function ensureImage(word: Word): Promise<Word> {

  if (word.image_checked) return word;

  const url = await wikipediaThumbnail(word.headword);

  if (url === undefined) return word;

  await sql`UPDATE words SET image_url = ${url}, image_checked = TRUE WHERE id = ${word.id}`;

  return { ...word, image_url: url, image_checked: true };
}
