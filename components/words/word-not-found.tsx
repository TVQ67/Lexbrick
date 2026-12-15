/**
 * @summary Giao diện thông báo khi không tìm thấy từ khóa người dùng vừa tra cứu.
 * @purpose Đưa ra phản hồi thân thiện kèm danh sách từ gợi ý gần đúng (sửa lỗi chính tả) và nút chuyển nhanh sang trang thêm từ mới.
 * @role Server Component (Empty/Not-found UI)
 * @usedIn `app/word/[headword]/page.tsx`
 * @flow Hiển thị biểu tượng kính lúp + từ khóa không tìm thấy -> Liệt kê các nút gợi ý có `?from=search` và `prefetch={false}` -> Nút "Thêm từ mới" (kèm sẵn `?headword=...`) và nút "Về trang chủ".
 */

// Link: điều hướng nội bộ của Next.js
import Link from "next/link";
// House, Plus, Search: biểu tượng trang chủ, dấu cộng và kính lúp
import { House, Plus, Search } from "lucide-react";
// buttonVariants, Card: thành phần giao diện từ shadcn/ui
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// WordNotFound: hiển thị khi tra cứu không có kết quả, nhận từ khóa gốc và mảng từ gợi ý
export function WordNotFound({ keyword, suggestions }: { keyword: string; suggestions: string[] }) {
  return (
    <Card>
      {/* Căn giữa theo cả chiều ngang và nội dung chữ */}
      <CardContent className="flex flex-col items-center gap-5 p-2 text-center sm:p-4">
        {/* Ô vuông màu cyan chứa biểu tượng kính lúp */}
        <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
          <Search className="size-8" aria-hidden="true" />
        </span>

        {/* Tiêu đề báo không tìm thấy từ; break-all giúp chuỗi không có dấu cách vẫn không tràn màn hình */}
        <h1 className="text-3xl break-all">{keyword ? `Không tìm thấy “${keyword}”` : "Không tìm thấy từ"}</h1>
        {/* Đoạn hướng dẫn tương ứng tùy người dùng có nhập từ khóa hay chưa */}
        <p className="max-w-xl">
          {keyword
            ? "Từ này chưa có trong từ điển. Hãy kiểm tra lại chính tả hoặc chọn một gợi ý bên dưới."
            : "Hãy nhập một từ tiếng Anh hợp lệ để tra cứu."}
        </p>

        {/* Nếu có các từ gợi ý gần đúng thì hiển thị thành hàng nút bấm */}
        {suggestions.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((suggestion) => (
              <Link
                key={suggestion}
                // Gắn ?from=search để khi người dùng bấm chọn gợi ý sẽ ghi vào lịch sử tra cứu
                href={`/word/${encodeURIComponent(suggestion)}?from=search`}
                // prefetch={false}: bắt buộc tắt tải trước để Next.js không tự động gọi trang đích và ghi lịch sử nhầm
                prefetch={false}
                className={buttonVariants({ variant: "neutral", size: "sm" })}
              >
                {suggestion}
              </Link>
            ))}
          </div>
        )}

        {/* Hai nút hành động chính: Thêm từ mới (truyền sẵn từ khóa) hoặc quay về trang chủ */}
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={keyword ? `/words/new?headword=${encodeURIComponent(keyword)}` : "/words/new"} className={buttonVariants()}>
            <Plus />
            Thêm từ mới
          </Link>
          <Link href="/" className={buttonVariants({ variant: "neutral" })}>
            <House />
            Về trang chủ
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
