import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { deleteUserAction } from "@/lib/actions/admin";
import { listUsers } from "@/lib/data/users";

import { formatDate } from "@/lib/utils";

export async function UsersTable({ query, page, adminId }: { query: string; page: number; adminId: number }) {
  const users = await listUsers(query, page);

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
              {user.role === "admin" ? <Badge variant="main">Quản trị viên</Badge> : <Badge variant="neutral">Thành viên</Badge>}
            </TableCell>
            <TableCell className="whitespace-nowrap">{formatDate.format(user.createdAt)}</TableCell>
            <TableCell>
              <div className="flex justify-end">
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
