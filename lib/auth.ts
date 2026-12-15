import "server-only";

import { betterAuth } from "better-auth";

import { nextCookies } from "better-auth/next-js";

import { admin } from "better-auth/plugins";

import { PostgresJSDialect } from "kysely-postgres-js";

import { sql } from "@/lib/db/postgres";

import { sendResetEmail } from "@/lib/email";

export const auth = betterAuth({
  secret: process.env.AUTH_SECRET,

  baseURL: process.env.BETTER_AUTH_URL,

  database: { dialect: new PostgresJSDialect({ postgres: sql }), type: "postgres" },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,

    sendResetPassword: async ({ user, url }) => {
      await sendResetEmail(user.email, url);
    },
  },

  advanced: {
    database: { generateId: "serial" },
  },

  plugins: [admin(), nextCookies()],
});
