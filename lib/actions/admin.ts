/**
 * @summary Xử lý các hành động quản trị viên liên quan đến tài khoản người dùng (xóa người dùng).
 * @purpose Cung cấp Server Action an toàn để admin xóa tài khoản vi phạm hoặc không còn dùng, đồng thời cập nhật lại giao diện trang quản trị.
 * @role Server Actions (Mutation)
 * @usedIn components/admin/users-table.tsx
 * @flow Kiểm tra quyền admin -> Chặn tự xóa chính mình -> Gọi Better Auth xóa user -> Làm mới cache trang admin -> Trả về thông báo.
 */

// "use server": Directive đặc biệt của Next.js, báo rằng mọi hàm export trong file này là Server Action (chỉ chạy trên máy chủ, không bao giờ gửi code xuống trình duyệt).
"use server";

// headers: Hàm của Next.js để đọc HTTP headers (chứa cookie phiên đăng nhập) gửi lên từ trình duyệt.
import { headers } from "next/headers";
// revalidatePath: Hàm xóa cache của một đường dẫn cụ thể để Next.js tải lại dữ liệu mới nhất sau khi DB thay đổi.
import { revalidatePath } from "next/cache";
// auth: Đối tượng cấu hình Better Auth của dự án, dùng để thao tác với tài khoản và phiên đăng nhập.
import { auth } from "@/lib/auth";
// State: Kiểu dữ liệu chuẩn cho kết quả trả về của Server Action (chứa message lỗi, errors theo từng ô, hoặc success).
import type { State } from "@/lib/definitions";
// requireAdmin: Hàm kiểm tra người gọi phải đang đăng nhập và có vai trò 'admin', nếu không sẽ chặn hoặc chuyển hướng.
import { requireAdmin } from "@/lib/session";

// deleteUserAction: Server Action cho phép quản trị viên xóa một tài khoản người dùng bất kỳ (trừ chính mình).
export async function deleteUserAction(targetId: number): Promise<State> {
  // Bắt buộc xác thực quyền quản trị viên ở phía server trước khi thực hiện thao tác nguy hiểm.
  const admin = await requireAdmin();

  // Quy tắc nghiệp vụ: Không cho phép admin tự xóa tài khoản mà chính mình đang đăng nhập.
  if (targetId === admin.id) return { message: "Không thể xóa tài khoản đang đăng nhập." };

  // Gọi API nội bộ của Better Auth để xóa tài khoản cùng toàn bộ phiên đăng nhập (session) liên quan; truyền headers để xác thực admin.
  await auth.api.removeUser({ body: { userId: String(targetId) }, headers: await headers() });

  // Làm mới dữ liệu trang tổng quan admin và trang danh sách người dùng để UI không hiển thị người đã xóa.
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  // Trả về thông báo thành công để giao diện hiển thị toast.
  return { success: "Đã xóa tài khoản." };
}
