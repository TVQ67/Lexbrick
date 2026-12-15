import "server-only";

import { cache } from "react";

import { getDictionary } from "@/lib/db/dictionary";

import { sql } from "@/lib/db/postgres";

import type { DictDefinitionRow, DictPronunciationRow, DictWordRow, Word } from "@/lib/definitions";

import { findVisible, listPos } from "./words";

const posNames: Record<string, string> = {
  n: "noun",
  v: "verb",
  a: "adjective",
  d: "adverb",
  c: "conjunction",
  p: "pronoun",
  e: "preposition",
  o: "interjection",
  x: "determiner",
  adj: "adjective",
  adv: "adverb",
  pron: "pronoun",
  prep: "preposition",
  conj: "conjunction",
  interj: "interjection",
  det: "determiner",
};

async function importFromSqlite(headword: string): Promise<void> {
  const dict = getDictionary();

  const entry = dict
    .prepare("SELECT id, word FROM words WHERE LOWER(word) = LOWER(?) AND lang_code = 'en' LIMIT 1")
    .get(headword) as DictWordRow | undefined;

  if (!entry) return;

  const prons = dict
    .prepare("SELECT ipa, region FROM pronunciations WHERE word_id = ? LIMIT 3")
    .all(entry.id) as DictPronunciationRow[];

  const meanings = dict
    .prepare(
      "SELECT d.pos, d.definition, wd.example FROM word_definitions wd JOIN definitions d ON d.id = wd.definition_id WHERE wd.word_id = ?",
    )
    .all(entry.id) as DictDefinitionRow[];

  if (meanings.length === 0) return;

  const posList = await listPos();
  const otherId = posList.find((p) => p.name_en === "other")!.id;

  const posIdOf = (code: string | null) => {
    const key = (code ?? "").toLowerCase().trim();
    const fullName = posNames[key] ?? key;
    const found = posList.find((p) => p.name_en === fullName || p.name_vi.toLowerCase() === fullName);
    return found?.id ?? otherId;
  };

  const shortMeanings = [...new Set(meanings.map((m) => m.definition.trim()).filter(Boolean))]
    .slice(0, 3)
    .map((text) => text.slice(0, 255));

  await sql.begin(async (tx) => {

    const [word] = await tx<{ id: number }[]>`
      INSERT INTO words (headword, created_by) VALUES (${headword}, NULL)
      ON CONFLICT DO NOTHING RETURNING id`;

    if (!word) return;

    const pronRows = prons
      .filter((p) => p.ipa)
      .map((p) => ({
        word_id: word.id,
        ipa: p.ipa!.slice(0, 100),
        region: p.region ? p.region.slice(0, 30) : null,
      }));
    if (pronRows.length > 0) {
      await tx`INSERT INTO pronunciations ${tx(pronRows, "word_id", "ipa", "region")}`;
    }

    if (shortMeanings.length > 0) {
      const rows = shortMeanings.map((translation) => ({ word_id: word.id, translation }));
      await tx`INSERT INTO translations ${tx(rows, "word_id", "translation")}`;
    }

    const defRows = meanings.map((m) => ({
      word_id: word.id,
      pos_id: posIdOf(m.pos),
      definition_en: null,
      definition_vi: m.definition,
    }));
    const defs = await tx<{ id: number }[]>`
      INSERT INTO definitions ${tx(defRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

    const exampleRows = meanings.flatMap((m, i) =>
      m.example ? [{ definition_id: defs[i].id, sentence_en: m.example.slice(0, 500), sentence_vi: null }] : [],
    );
    if (exampleRows.length > 0) {
      await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
    }
  });
}

export const findOrImportWord = cache(async (headword: string, uid: number): Promise<Word | null> => {

  const existing = await findVisible(headword, uid);
  if (existing) return existing;

  await importFromSqlite(headword);

  return findVisible(headword, uid);
});
