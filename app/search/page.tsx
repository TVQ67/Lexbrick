import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { searchByMeaning } from "@/lib/data/dictionary-search";

import { parseQuery } from "@/lib/utils";

export const metadata: Metadata = { title: "Tìm theo nghĩa tiếng Việt" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const query = parseQuery((await searchParams).q);

  const results = query ? searchByMeaning(query) : [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Kết quả cho “{query}”</h1>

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
                  <Link
                    href={`/word/${encodeURIComponent(result.word)}?from=search`}
                    prefetch={false}
                    className="text-xl font-heading wrap-break-word hover:underline"
                  >
                    {result.word}
                  </Link>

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
