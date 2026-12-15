import "server-only";

import path from "node:path";

import Database from "better-sqlite3";

const globalForDb = globalThis as unknown as {
  lexbrickDictionary?: Database.Database;
};

export function getDictionary(): Database.Database {
  return (globalForDb.lexbrickDictionary ??= new Database(
    path.join(process.cwd(), "dictionary_en_vi.db"),

    { readonly: true, fileMustExist: true },
  ));
}
