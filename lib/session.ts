import "server-only";

import { cache } from "react";

import { headers } from "next/headers";

import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

import type { User } from "@/lib/definitions";

export const getSessionUser = cache(async (): Promise<User | null> => {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return null;

  return {
    id: Number(session.user.id),
    name: session.user.name,
    email: session.user.email,
    role: session.user.role === "admin" ? "admin" : "user",
    createdAt: session.user.createdAt,
  };
});

export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
