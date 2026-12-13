// "use server": mọi hàm export trong tệp này là Server Action, chỉ chạy trên máy chủ
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { sql } from "@/lib/db/postgres";
import type { State } from "@/lib/definitions";
import { requireAdmin } from "@/lib/session";

// deleteUserAction: quản trị viên xóa một tài khoản
export async function deleteUserAction(formData: FormData): Promise<State> {
  const admin = await requireAdmin(); // phải là quản trị viên
  const targetId = Number(formData.get("id")); // mã tài khoản cần xóa

  if (targetId === admin.id) return { message: "Không thể xóa tài khoản đang đăng nhập." };

  // lấy tên trước khi xóa để hiện trong thông báo
  const [target] = await sql<{ name: string }[]>`SELECT name FROM "user" WHERE id = ${targetId}`;
  if (!target) return { message: "Không thể xóa: tài khoản không tồn tại." };

  // Better Auth xóa tài khoản và các phiên đăng nhập của họ
  await auth.api.removeUser({ body: { userId: String(targetId) }, headers: await headers() });

  revalidatePath("/admin"); // làm mới dashboard
  revalidatePath("/admin/users"); // làm mới danh sách người dùng
  return { success: `Đã xóa tài khoản “${target.name}”.` };
}
