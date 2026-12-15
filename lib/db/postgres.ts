import "server-only";

import postgres from "postgres";

const globalForDb = globalThis as unknown as {
  lexbrickSql?: postgres.Sql;
};

const connectionString = process.env.POSTGRES_URL!;

export const sql: postgres.Sql = (globalForDb.lexbrickSql ??= postgres(connectionString, {
  ssl: connectionString.includes("@localhost") ? false : "require",

  max: 5,

  idle_timeout: 20,

  onnotice: () => {},
}));
