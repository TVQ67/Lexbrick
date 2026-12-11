import type { Metadata } from "next";
import Link from "next/link";
import { searchByMeaning } from "@/app/lib/data";
import { parseQuery } from "@/app/lib/utils";
import { Card } from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Tìm theo nghĩa tiếng Việt" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const query = parseQuery((await searchParams).q);
  const results = query ? searchByMeaning(query) : [];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Kết quả cho “{query}”</h1>

      {results.length === 0 ? (
        <Card tone="soft" className="p-6">
          <p>Không tìm thấy từ tiếng Anh nào có nghĩa chứa “{query}”. Hãy nhớ gõ có dấu và thử một từ ngắn hơn.</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((result) => (
            <li key={result.word}>
              <Card className="flex flex-col gap-2 p-4">
                <Link href={`/word/${encodeURIComponent(result.word)}?from=search`} prefetch={false} className="break-words text-xl font-heading hover:underline">
                  {result.word}
                </Link>
                {result.definitions.map((definition) => (
                  <p key={definition} className="line-clamp-2 text-sm text-foreground/80">
                    {definition}
                  </p>
                ))}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
