/**
 * @summary Trang tìm kiếm ngược từ tiếng Việt sang tiếng Anh (Việt → Anh).
 * @purpose Khi người dùng nhập từ tiếng Việt có dấu vào ô tìm kiếm, trang này tra từ điển SQLite và liệt kê các từ tiếng Anh có nghĩa tương ứng.
 * @role Next.js Page (Server Component)
 * @usedIn /search?q=<nghĩa_tiếng_việt>
 * @flow `await searchParams` để lấy `q` -> gọi `searchByMeaning(query)` tìm trong SQLite -> nếu không có kết quả hiện `Empty`, ngược lại hiển thị danh sách từ kèm liên kết `?from=search` (tắt prefetch).
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { searchByMeaning } from "@/lib/data/dictionary-search";
// Tiện ích dùng chung (lib/utils.ts): parseQuery
import { parseQuery } from "@/lib/utils";

// Tiêu đề SEO cho trang tìm kiếm Việt -> Anh
export const metadata: Metadata = { title: "Tìm theo nghĩa tiếng Việt" };

// SearchPage nhận `searchParams` bất đồng bộ để đọc tham số `?q=...`
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  // Chờ searchParams và chuẩn hóa chuỗi tìm kiếm `q`
  const query = parseQuery((await searchParams).q);
  // Nếu có từ khóa thì tìm các từ tiếng Anh có nghĩa tiếng Việt khớp trong SQLite; ngược lại trả mảng rỗng
  const results = query ? searchByMeaning(query) : [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Kết quả cho “{query}”</h1>

      {/* Hiển thị thông báo gợi ý nếu không tìm thấy từ nào, hoặc danh sách thẻ kết quả nếu có */}
      {results.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyDescription>
              Không tìm thấy từ tiếng Anh nào có nghĩa chứa “{query}”. Hãy nhớ gõ có dấu và thử một từ ngắn hơn.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((result) => (
            <li key={result.word}>
              <Card size="sm">
                <CardContent className="flex flex-col gap-2">
                  {/* Gắn ?from=search để trang đích ghi nhận vào lịch sử tra cứu; bắt buộc prefetch={false} để Next không tải trước làm ghi nhầm lịch sử */}
                  <Link
                    href={`/word/${encodeURIComponent(result.word)}?from=search`}
                    prefetch={false}
                    className="text-xl font-heading break-words hover:underline"
                  >
                    {result.word}
                  </Link>
                  {/* Hiển thị tối đa 2 dòng cho mỗi định nghĩa tìm thấy */}
                  {result.definitions.map((definition) => (
                    <p key={definition} className="line-clamp-2 text-sm text-foreground/80">
                      {definition}
                    </p>
                  ))}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
