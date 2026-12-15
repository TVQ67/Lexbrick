/**
 * @summary Component hiển thị danh sách các từ liên quan (đồng nghĩa, trái nghĩa...) được gom nhóm theo loại quan hệ.
 * @purpose Giúp người học mở rộng vốn từ bằng cách bấm trực tiếp sang các từ có liên hệ với từ đang xem.
 * @role Server Component
 * @usedIn components/words/word-card.tsx
 * @flow Nhận mảng `relations` -> dùng `Map` gom các từ theo `type_vi` -> render từng nhóm kèm các nút `<Link>` trỏ tới `/word/[word]?from=search` (tắt prefetch để không ghi nhầm lịch sử tìm kiếm).
 */
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { Relation } from "@/lib/definitions";

// RelatedWords: từ đồng nghĩa, trái nghĩa và liên quan, gom theo loại quan hệ
export function RelatedWords({ relations }: { relations: Relation[] }) {
  // Dùng Map để gom nhóm các từ theo tên loại quan hệ tiếng Việt (ví dụ: "Đồng nghĩa" -> ["big", "large"])
  const byType = new Map<string, string[]>();
  for (const relation of relations) {
    byType.set(relation.type_vi, [...(byType.get(relation.type_vi) ?? []), relation.related_word]);
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl">Từ liên quan</h2>
      {/* Chuyển Map thành mảng các cặp [type, words] để render từng hàng */}
      {[...byType.entries()].map(([type, words]) => (
        <div key={type} className="flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-sm text-foreground/70">{type}</span>
          {words.map((word) => (
            // Bắt buộc `prefetch={false}` vì URL có `?from=search`: tránh Next.js tự tải trước trang làm ghi nhầm vào lịch sử tra cứu
            <Link
              key={word}
              href={`/word/${encodeURIComponent(word)}?from=search`}
              prefetch={false}
              className={buttonVariants({ variant: "neutral", size: "sm" })}
            >
              {word}
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
