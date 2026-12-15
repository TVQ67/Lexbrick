import type { NextConfig } from "next";

const dictionary = ["./dictionary_en_vi.db"];

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],

  outputFileTracingIncludes: {
    "/word/\\[headword\\]": dictionary,

    "/api/suggest": dictionary,

    "/search": dictionary,
  },

  outputFileTracingExcludes: {
    "/admin": dictionary,
    "/admin/*": dictionary,
    "/profile": dictionary,
    "/saved": dictionary,
    "/words/*": dictionary,
  },
};

export default nextConfig;
