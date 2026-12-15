"use server";

import { headers } from "next/headers";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";

import type { State } from "@/lib/definitions";

import { requireAdmin } from "@/lib/session";

export async function deleteUserAction(targetId: number): Promise<State> {
  const admin = await requireAdmin();

  if (targetId === admin.id) return { message: "Không thể xóa tài khoản đang đăng nhập." };

  await auth.api.removeUser({ body: { userId: String(targetId) }, headers: await headers() });

  revalidatePath("/admin");
  revalidatePath("/admin/users");

  return { success: "Đã xóa tài khoản." };
}
