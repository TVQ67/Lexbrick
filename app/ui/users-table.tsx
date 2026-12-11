import { TrashIcon } from "@heroicons/react/24/outline";
import { deleteUserAction } from "@/app/lib/actions";
import { listUsers } from "@/app/lib/data";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/neobrutalism";

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeZone: "Asia/Ho_Chi_Minh" });

export default async function UsersTable({ query, page, adminId }: { query: string; page: number; adminId: number }) {
  const users = await listUsers(query, page);

  if (users.length === 0) {
    return (
      <Card tone="soft" className="p-6">
        <p>Không có tài khoản nào khớp với từ khóa.</p>
      </Card>
    );
  }

  return (
    <Table>
      <TableHead>
        <tr>
          <TableHeaderCell>Tên</TableHeaderCell>
          <TableHeaderCell>Email</TableHeaderCell>
          <TableHeaderCell>Vai trò</TableHeaderCell>
          <TableHeaderCell>Ngày tạo</TableHeaderCell>
          <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="break-all font-heading">{user.name}</TableCell>
            <TableCell className="break-all">{user.email}</TableCell>
            <TableCell>{user.role === "admin" ? <Badge>Quản trị viên</Badge> : <Badge tone="white">Thành viên</Badge>}</TableCell>
            <TableCell className="whitespace-nowrap">{dateFormat.format(user.createdAt)}</TableCell>
            <TableCell>
              <div className="flex justify-end">
                {user.id !== adminId && (
                  <ConfirmAction
                    action={deleteUserAction}
                    fields={{ id: user.id }}
                    title={`Xóa tài khoản “${user.name}”?`}
                    description="Tài khoản, từ đã lưu, từ riêng và lịch sử của người này sẽ bị xóa. Không thể hoàn tác."
                    confirmLabel="Xóa tài khoản"
                    ariaLabel={`Xóa tài khoản ${user.name}`}
                  >
                    <TrashIcon />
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
