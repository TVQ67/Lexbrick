/**
 * @summary Nhãn nổi bật hiển thị nghĩa tiếng Việt ngắn gọn của một từ vựng.
 * @purpose Làm nổi bật các nghĩa dịch ngắn (vd: "quả táo, cây táo") ngay dưới từ khóa tiếng Anh để người dùng nắm nhanh ý nghĩa chính.
 * @role Server Component (UI Display)
 * @usedIn `components/words/word-card.tsx`, `components/words/word-of-the-day.tsx`
 * @flow Nhận mảng chuỗi `translations` -> Nếu rỗng thì ẩn (`return null`) -> Nếu có thì hiển thị badge "VI" kèm các nghĩa nối bằng dấu phẩy.
 */

// Badge: nhãn nhỏ hiển thị chữ "VI"
import { Badge } from "@/components/ui/badge";

// TranslationPill: nhận mảng nghĩa tiếng Việt ngắn và hiển thị thành một khung nổi màu cyan
export function TranslationPill({ translations }: { translations: string[] }) {
  // Nếu từ không có nghĩa dịch ngắn nào thì không render gì ra giao diện
  if (translations.length === 0) return null;
  return (
    // w-fit ôm vừa nội dung, max-w-full tránh tràn khung trên màn hình nhỏ
    <p className="flex w-fit max-w-full items-center gap-3 rounded-base border-2 border-border bg-main px-4 py-2 text-lg font-heading shadow-shadow">
      {/* Huy hiệu ngôn ngữ tiếng Việt */}
      <Badge variant="neutral">VI</Badge>
      {/* min-w-0 và break-words giúp chữ dài tự xuống dòng bên trong flex container */}
      <span className="min-w-0 break-words">{translations.join(", ")}</span>
    </p>
  );
}
