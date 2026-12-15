import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";

import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;

  return <LoginForm callbackUrl={safeRedirectPath(callbackUrl)} />;
}
