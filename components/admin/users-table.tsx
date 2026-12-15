/**
 * @summary Component bảng quản lý danh sách tài khoản người dùng trong hệ thống.
 * @purpose Hiển thị thông tin cơ bản của từng tài khoản (tên, email, vai trò, ngày tạo) và cho phép quản trị viên xóa tài khoản khác.
 * @role Server Component (bất đồng bộ `async`, lấy dữ liệu trực tiếp từ cơ sở dữ liệu)
 * @usedIn app/admin/users/page.tsx
 * @flow Nhận `query`, `page`, `adminId` -> gọi `listUsers` -> nếu rỗng hiện `Empty` -> ngược lại render bảng người dùng; ẩn nút Xóa đối với chính tài khoản admin đang đăng nhập (`user.id !== adminId`).
 */
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { deleteUserAction } from "@/lib/actions/admin";
import { listUsers } from "@/lib/data/users";
// Tiện ích dùng chung (lib/utils.ts): formatDate
import { formatDate } from "@/lib/utils";

// Async Server Component: truy vấn danh sách người dùng trên server theo từ khóa và trang
export async function UsersTable({ query, page, adminId }: { query: string; page: number; adminId: number }) {
  const users = await listUsers(query, page);

  // Nếu không tìm thấy tài khoản nào khớp từ khóa thì hiển thị giao diện trống
  if (users.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyDescription>Không có tài khoản nào khớp với từ khóa.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tên</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Vai trò</TableHead>
          <TableHead>Ngày tạo</TableHead>
          <TableHead className="text-right">Thao tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-heading break-all">{user.name}</TableCell>
            <TableCell className="break-all">{user.email}</TableCell>
            <TableCell>
              {/* Phân biệt trực quan giữa Quản trị viên (nền nổi bật) và Thành viên thường */}
              {user.role === "admin" ? <Badge variant="main">Quản trị viên</Badge> : <Badge variant="neutral">Thành viên</Badge>}
            </TableCell>
            <TableCell className="whitespace-nowrap">{formatDate.format(user.createdAt)}</TableCell>
            <TableCell>
              <div className="flex justify-end">
                {/* Chặn admin tự xóa chính tài khoản của mình bằng điều kiện user.id !== adminId */}
                {user.id !== adminId && (
                  <ConfirmAction
                    action={deleteUserAction.bind(null, user.id)}
                    variant="destructive"
                    title={`Xóa tài khoản “${user.name}”?`}
                    description="Tài khoản, từ đã lưu, từ riêng và lịch sử của người này sẽ bị xóa. Không thể hoàn tác."
                    confirmLabel="Xóa tài khoản"
                    ariaLabel={`Xóa tài khoản ${user.name}`}
                  >
                    <Trash2 />
                    Xóa
                  </ConfirmAction>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
