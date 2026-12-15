import { NextResponse, type NextRequest } from "next/server";

import { suggestWords } from "@/lib/data/words";

import { getSessionUser } from "@/lib/session";

import { cleanKeyword } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = cleanKeyword(request.nextUrl.searchParams.get("q"));

  if (q.length < 2) return NextResponse.json([]);

  const user = await getSessionUser();

  return NextResponse.json(await suggestWords(q, user?.id ?? 0));
}
