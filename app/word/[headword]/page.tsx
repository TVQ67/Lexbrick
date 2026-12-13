// Suspense: hiện khung chờ trong lúc ảnh đang tải; Metadata: kiểu thông tin trang
import { Suspense } from "react";
import type { Metadata } from "next";
// khung chờ ảnh
import { PanelSkeleton } from "@/components/skeletons/panel-skeleton";
// các phần giao diện của trang từ
import { WordCard } from "@/components/words/word-card";
import { WordNotFound } from "@/components/words/word-not-found";
import { WordThumb } from "@/components/words/word-thumb";
// các hàm lấy và ghi dữ liệu từ vựng
import { similarWords } from "@/lib/data/dictionary-search";
import { logSearch } from "@/lib/data/history";
import { isSaved } from "@/lib/data/saved";
import { getWordDetail } from "@/lib/data/word-detail";
import { ensureImage } from "@/lib/data/word-image";
import { findOrImportWord } from "@/lib/data/word-import";
import { suggestWords } from "@/lib/data/words";
// kiểu Word
import type { Word } from "@/lib/definitions";
// cleanKeyword: làm sạch từ khóa
import { cleanKeyword } from "@/lib/keyword";
// getSessionUser: người dùng hiện tại
import { getSessionUser } from "@/lib/session";

// luôn chạy mới mỗi lần vì phụ thuộc đăng nhập và ghi lịch sử
export const dynamic = "force-dynamic";

// các tham số Next truyền cho trang (từ Next 15 trở đi là Promise nên phải await)
interface WordPageProps {
  params: Promise<{ headword: string }>; // phần [headword] của địa chỉ
  searchParams: Promise<{ from?: string | string[] }>; // phần ?from= của địa chỉ
}

// readHeadword: lấy từ khóa từ địa chỉ, giải mã %xx và làm sạch
async function readHeadword(params: WordPageProps["params"]): Promise<string> {
  const { headword } = await params; // chờ tham số

  let decoded = headword; // mặc định dùng nguyên giá trị nhận được
  try {
    decoded = decodeURIComponent(headword); // giải mã %xx
  } catch {
    // chuỗi mã hóa không hợp lệ thì dùng nguyên giá trị
  }

  return cleanKeyword(decoded);
}

// generateMetadata: tiêu đề và mô tả của trang; không ghi lịch sử ở đây vì hàm này chạy cả khi chỉ cần siêu dữ liệu
export async function generateMetadata({ params }: Pick<WordPageProps, "params">): Promise<Metadata> {
  const headword = await readHeadword(params); // từ khóa
  const user = await getSessionUser(); // người dùng hiện tại
  const word = headword ? await findOrImportWord(headword, user?.id ?? 0) : null; // tìm từ (dùng chung kết quả với trang nhờ cache)

  if (!word) {
    return { title: headword ? `Không tìm thấy “${headword}”` : "Không tìm thấy từ" };
  }

  return {
    title: `${word.headword} - Tra từ điển Anh-Việt`,
    description: `Nghĩa tiếng Việt, phiên âm và ví dụ của từ “${word.headword}” trong từ điển Anh-Việt Lexbrick.`,
  };
}

// WordImage: lấy ảnh từ Wikipedia (có thể chậm) nên tách riêng để bọc Suspense
async function WordImage({ word }: { word: Word }) {
  const { image_url, headword } = await ensureImage(word);
  return <WordThumb src={image_url} headword={headword} size="panel" />;
}

// WordPage: trang chi tiết của một từ
export default async function WordPage({ params, searchParams }: WordPageProps) {
  const headword = await readHeadword(params); // từ khóa
  const { from } = await searchParams; // ?from=search nghĩa là người dùng vừa tra từ
  const user = await getSessionUser(); // người dùng hiện tại
  const uid = user?.id ?? 0; // khách dùng mã 0

  const word = headword ? await findOrImportWord(headword, uid) : null; // tìm từ

  // chỉ tra từ qua ô tìm kiếm, lịch sử và từ liên quan (?from=search) mới được ghi lại, kể cả khi không tìm thấy (word_id NULL)
  if (from === "search" && headword) {
    await logSearch(user?.id ?? null, headword, word?.id ?? null);
  }

  // không tìm thấy thì hiện trang báo kèm gợi ý
  if (!word) {
    const suggestions = headword ? [...new Set([...similarWords(headword), ...(await suggestWords(headword, uid))])].slice(0, 8) : [];
    return <WordNotFound keyword={headword} suggestions={suggestions} />;
  }

  // lấy chi tiết và trạng thái đã lưu cùng lúc
  const [detail, saved] = await Promise.all([getWordDetail(word.id), user ? isSaved(user.id, word.id) : Promise.resolve(false)]);

  return (
    <WordCard
      word={word}
      detail={detail}
      saved={saved}
      currentUserId={user?.id ?? null}
      canEdit={Boolean(user) && (word.created_by === user?.id || (word.created_by === null && user?.role === "admin"))}
      thumb={
        // ảnh tải xong sau, trong lúc chờ hiện khung xám
        <Suspense fallback={<PanelSkeleton />}>
          <WordImage word={word} />
        </Suspense>
      }
    />
  );
}
