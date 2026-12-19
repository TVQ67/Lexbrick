import { Suspense } from "react";
import type { Metadata } from "next";
import { after } from "next/server";

import { PanelSkeleton } from "@/components/skeletons/panel-skeleton";

import { WordCard } from "@/components/words/word-card";
import { WordNotFound } from "@/components/words/word-not-found";
import { WordThumb } from "@/components/words/word-thumb";

import { similarWords } from "@/lib/data/dictionary-search";
import { logSearch } from "@/lib/data/history";
import { isSaved } from "@/lib/data/saved";
import { getWordDetail } from "@/lib/data/word-detail";
import { ensureImage } from "@/lib/data/word-image";
import { findOrImportWord } from "@/lib/data/word-import";
import { canEdit, suggestWords } from "@/lib/data/words";

import type { Word } from "@/lib/definitions";

import { cleanKeyword } from "@/lib/utils";

import { getSessionUser } from "@/lib/session";

interface WordPageProps {
  params: Promise<{ headword: string }>;

  searchParams: Promise<{ from?: string | string[] }>;
}

async function readHeadword(params: WordPageProps["params"]): Promise<string> {
  const { headword } = await params;

  let decoded = headword;
  try {
    decoded = decodeURIComponent(headword);
  } catch {}

  return cleanKeyword(decoded);
}

export async function generateMetadata({ params }: Pick<WordPageProps, "params">): Promise<Metadata> {
  const headword = await readHeadword(params);

  const user = await getSessionUser();

  const word = headword ? await findOrImportWord(headword, user?.id ?? 0) : null;

  if (!word) {
    return { title: headword ? `Không tìm thấy “${headword}”` : "Không tìm thấy từ" };
  }

  return {
    title: `${word.headword} - Tra từ điển Anh-Việt`,
    description: `Nghĩa tiếng Việt, phiên âm và ví dụ của từ “${word.headword}” trong từ điển Anh-Việt Lexbrick.`,
  };
}

async function WordImage({ word }: { word: Word }) {
  const { image_url, headword } = await ensureImage(word);

  return <WordThumb src={image_url} headword={headword} size="panel" />;
}

export default async function WordPage({ params, searchParams }: WordPageProps) {
  const headword = await readHeadword(params);

  const { from } = await searchParams;

  const user = await getSessionUser();

  const uid = user?.id ?? 0;

  const word = headword ? await findOrImportWord(headword, uid) : null;

  if (from === "search" && headword) {
    after(() => logSearch(user?.id ?? null, headword, word?.id ?? null));
  }

  if (!word) {
    const suggestions = headword ? [...new Set([...similarWords(headword), ...(await suggestWords(headword, uid))])].slice(0, 8) : [];

    return <WordNotFound keyword={headword} suggestions={suggestions} />;
  }

  const [detail, saved] = await Promise.all([getWordDetail(word.id), user ? isSaved(user.id, word.id) : Promise.resolve(false)]);

  return (
    <WordCard
      word={word}
      detail={detail}
      saved={saved}
      currentUserId={user?.id ?? null}

      canEdit={user !== null && canEdit(word, user)}
      thumb={
        <Suspense fallback={<PanelSkeleton />}>
          <WordImage word={word} />
        </Suspense>
      }
    />
  );
}
