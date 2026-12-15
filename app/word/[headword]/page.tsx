/**
 * @summary Trang chi tiết của một từ vựng tiếng Anh (`/word/[headword]`).
 * @purpose Tra cứu từ trong Neon PostgreSQL (tự động nhập từ SQLite nếu chưa có), ghi lịch sử tra cứu khi đến từ ô tìm kiếm, hiển thị nghĩa, phiên âm, ví dụ, từ liên quan và ảnh minh họa.
 * @role Next.js Page (Server Component, dynamic)
 * @usedIn Route `/word/[headword]` (vd: `/word/hello`, `/word/apple?from=search`)
 * @flow Đọc & giải mã `headword` -> Kiểm tra session -> Tìm/nhập từ (`findOrImportWord`, có `React.cache()`) -> Ghi `search_history` nếu `?from=search` -> Nếu không thấy hiện gợi ý (`WordNotFound`) -> Nếu thấy tải song song chi tiết + trạng thái đã lưu -> Hiển thị `WordCard` kèm ảnh bọc trong `Suspense`.
 */

// Suspense: cho phép một phần trang (ảnh) tải sau và hiện khung chờ trong lúc đợi; Metadata: kiểu dữ liệu thẻ <title>, <meta>
import { Suspense } from "react";
import type { Metadata } from "next";
// PanelSkeleton: khung chờ hình chữ nhật cho ảnh minh họa
import { PanelSkeleton } from "@/components/skeletons/panel-skeleton";
// Các component giao diện chính của trang chi tiết từ
import { WordCard } from "@/components/words/word-card";
import { WordNotFound } from "@/components/words/word-not-found";
import { WordThumb } from "@/components/words/word-thumb";
// Các hàm truy vấn dữ liệu từ SQLite và Neon PostgreSQL
import { similarWords } from "@/lib/data/dictionary-search";
import { logSearch } from "@/lib/data/history";
import { isSaved } from "@/lib/data/saved";
import { getWordDetail } from "@/lib/data/word-detail";
import { ensureImage } from "@/lib/data/word-image";
import { findOrImportWord } from "@/lib/data/word-import";
import { canEdit, suggestWords } from "@/lib/data/words";
// Kiểu dữ liệu TypeScript đại diện cho một từ vựng
import type { Word } from "@/lib/definitions";
// Tiện ích dùng chung (lib/utils.ts): cleanKeyword
import { cleanKeyword } from "@/lib/utils";
// getSessionUser: lấy thông tin người dùng hiện tại từ cookie (trả null nếu chưa đăng nhập)
import { getSessionUser } from "@/lib/session";

// Kiểu props do Next.js truyền vào trang; từ Next 15+, params và searchParams là Promise nên bắt buộc dùng await
interface WordPageProps {
  // Phần động `[headword]` trên URL
  params: Promise<{ headword: string }>;
  // Các tham số sau dấu `?` trên URL (vd: `?from=search`)
  searchParams: Promise<{ from?: string | string[] }>;
}

// readHeadword: hàm phụ lấy từ khóa từ params, giải mã ký tự URL (%20 -> dấu cách) và làm sạch chuỗi
async function readHeadword(params: WordPageProps["params"]): Promise<string> {
  // Chờ giải nén params
  const { headword } = await params;

  // Mặc định giữ nguyên chuỗi nếu giải mã thất bại
  let decoded = headword;
  try {
    // Giải mã các ký tự mã hóa URL như %20, %C3%A9...
    decoded = decodeURIComponent(headword);
  } catch {
    // Nếu URL chứa chuỗi mã hóa lỗi (Malformed URI) thì bỏ qua và giữ nguyên giá trị gốc
  }

  // Trả về từ khóa đã được chuẩn hóa
  return cleanKeyword(decoded);
}

// generateMetadata: hàm đặc biệt của Next.js để tạo thẻ <title> và <meta name="description"> động cho SEO
// Lưu ý: KHÔNG ghi lịch sử tìm kiếm ở đây vì Next.js có thể gọi hàm này chỉ để lấy siêu dữ liệu hoặc prefetch
export async function generateMetadata({ params }: Pick<WordPageProps, "params">): Promise<Metadata> {
  // Đọc từ khóa từ URL
  const headword = await readHeadword(params);
  // Lấy thông tin người dùng hiện tại (khách thì null)
  const user = await getSessionUser();
  // Tìm từ trong DB; dùng chung kết quả với hàm WordPage bên dưới nhờ React.cache() bên trong findOrImportWord
  const word = headword ? await findOrImportWord(headword, user?.id ?? 0) : null;

  // Nếu không tìm thấy từ, đặt tiêu đề thông báo tương ứng
  if (!word) {
    return { title: headword ? `Không tìm thấy “${headword}”` : "Không tìm thấy từ" };
  }

  // Nếu tìm thấy, trả về tiêu đề và mô tả tối ưu SEO cho từ đó
  return {
    title: `${word.headword} - Tra từ điển Anh-Việt`,
    description: `Nghĩa tiếng Việt, phiên âm và ví dụ của từ “${word.headword}” trong từ điển Anh-Việt Lexbrick.`,
  };
}

// WordImage: Server Component con tách riêng để tải ảnh từ Wikipedia (có thể chậm) mà không chặn phần chữ hiển thị trước
async function WordImage({ word }: { word: Word }) {
  // Tìm hoặc lưu URL ảnh minh họa cho từ vào database
  const { image_url, headword } = await ensureImage(word);
  // Hiển thị ảnh minh họa kích thước lớn (panel)
  return <WordThumb src={image_url} headword={headword} size="panel" />;
}

// WordPage: component chính hiển thị trang chi tiết một từ vựng
export default async function WordPage({ params, searchParams }: WordPageProps) {
  // Đọc từ khóa đã làm sạch từ URL
  const headword = await readHeadword(params);
  // Đọc query param `from` (`?from=search` cho biết người dùng vừa chủ động tra từ)
  const { from } = await searchParams;
  // Lấy user hiện tại từ session cookie
  const user = await getSessionUser();
  // Khách chưa đăng nhập dùng uid = 0 (chỉ thấy từ công khai/hệ thống)
  const uid = user?.id ?? 0;

  // Tìm từ trong Neon; nếu chưa có sẽ tự động tra từ điển SQLite và nhập vào Neon
  const word = headword ? await findOrImportWord(headword, uid) : null;

  // CHỈ ghi vào bảng search_history khi URL có `?from=search`, kể cả khi không tìm thấy từ (word_id = NULL)
  if (from === "search" && headword) {
    await logSearch(user?.id ?? null, headword, word?.id ?? null);
  }

  // Nếu không tìm thấy từ, gom gợi ý từ SQLite (sửa lỗi chính tả) + gợi ý từ PostgreSQL, loại bỏ trùng lặp và lấy tối đa 8 từ
  if (!word) {
    const suggestions = headword ? [...new Set([...similarWords(headword), ...(await suggestWords(headword, uid))])].slice(0, 8) : [];
    // Hiển thị giao diện không tìm thấy từ kèm danh sách gợi ý
    return <WordNotFound keyword={headword} suggestions={suggestions} />;
  }

  // Tải song song (Promise.all) chi tiết nghĩa/ví dụ và trạng thái đã lưu để tiết kiệm thời gian chờ DB
  const [detail, saved] = await Promise.all([getWordDetail(word.id), user ? isSaved(user.id, word.id) : Promise.resolve(false)]);

  return (
    // Hiển thị toàn bộ thẻ chi tiết từ vựng
    <WordCard
      word={word}
      detail={detail}
      saved={saved}
      currentUserId={user?.id ?? null}
      // Quy tắc quyền sửa từ nằm ở canEdit (lib/data/words.ts)
      canEdit={user !== null && canEdit(word, user)}
      thumb={
        // Bọc WordImage trong Suspense để chữ hiện ra trước, ảnh hiện khung chờ xám rồi xuất hiện sau khi tải xong
        <Suspense fallback={<PanelSkeleton />}>
          <WordImage word={word} />
        </Suspense>
      }
    />
  );
}
