import Link from "next/link";
import { House, Plus, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// WordNotFound: trang báo không tìm thấy từ, kèm các từ gợi ý và nút thêm từ mới
export function WordNotFound({ keyword, suggestions }: { keyword: string; suggestions: string[] }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-5 p-2 text-center sm:p-4">
        <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
          <Search className="size-8" aria-hidden="true" />
        </span>

        <h1 className="text-3xl break-all">{keyword ? `Không tìm thấy “${keyword}”` : "Không tìm thấy từ"}</h1>
        <p className="max-w-xl">
          {keyword
            ? "Từ này chưa có trong từ điển. Hãy kiểm tra lại chính tả hoặc chọn một gợi ý bên dưới."
            : "Hãy nhập một từ tiếng Anh hợp lệ để tra cứu."}
        </p>

        {suggestions.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((suggestion) => (
              <Link
                key={suggestion}
                href={`/word/${encodeURIComponent(suggestion)}?from=search`}
                prefetch={false}
                className={buttonVariants({ variant: "neutral", size: "sm" })}
              >
                {suggestion}
              </Link>
            ))}
          </div>
        )}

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
