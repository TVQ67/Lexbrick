import { auth } from "@/lib/auth";

import { sql } from "@/lib/db/postgres";

import { sampleAccounts, sampleDataSql } from "@/lib/db/sample-data";

import { createTablesSql } from "@/lib/db/schema";

export async function GET(request: Request) {
  const secret = new URL(request.url).searchParams.get("secret");

  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return Response.json({ message: "Không được phép." }, { status: 403 });
  }

  try {
    await sql.unsafe(createTablesSql);

    const context = await auth.$context;

    for (const account of sampleAccounts) {
      const [existing] = await sql`SELECT id FROM "user" WHERE email = ${account.email}`;

      if (existing) continue;

      const passwordHash = await context.password.hash(account.password);

      const [user] = await sql<{ id: number }[]>`
        INSERT INTO "user" (name, email, "emailVerified", role)
        VALUES (${account.name}, ${account.email}, TRUE, ${account.role}) RETURNING id`;

      await sql`
        INSERT INTO "account" ("accountId", "providerId", "userId", password, "updatedAt")
        VALUES (${String(user.id)}, 'credential', ${user.id}, ${passwordHash}, CURRENT_TIMESTAMP)`;
    }

    await sql.unsafe(sampleDataSql);

    return Response.json({ message: "Đã tạo dữ liệu mẫu. Hãy xóa biến SEED_SECRET sau khi dùng." });
  } catch (error) {
    return Response.json({ message: "Seed thất bại.", error: String(error) }, { status: 500 });
  }
}
