import type { Metadata } from "next";
import Link from "next/link";
import { PencilSquareIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline"; // Heroicons thay cho lucide-react
import { deleteWordAction } from "@/app/lib/actions";
import { requireUser } from "@/app/lib/session"; // requireUser nay nằm trong session.ts
import { getProfileStats, listMyReports, listMyWords } from "@/app/lib/data";
import { PasswordForm } from "@/app/profile/password-form";
import { ReportStatus } from "@/app/ui/report-status";
import { ConfirmAction } from "@/components/ui/confirm-action";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  buttonClass,
} from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Hồ sơ của tôi" };

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "long",
  timeZone: "Asia/Ho_Chi_Minh",
});

export default async function ProfilePage() {
  const user = await requireUser();

  // thông tin tài khoản đã có sẵn trong user (lấy từ phiên Better Auth), chỉ cần lấy thêm số liệu và từ của tôi
  const [stats, myWords, myReports] = await Promise.all([getProfileStats(user.id), listMyWords(user.id), listMyReports(user.id)]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <h1 className="text-3xl sm:text-4xl">Hồ sơ của tôi</h1>

      <Card tone="soft" className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <span
          aria-hidden="true"
          className="flex size-20 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-4xl font-heading shadow-shadow"
        >
          {user.name.charAt(0).toUpperCase()}
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="break-all text-2xl">{user.name}</h2>
            <Badge tone="white">{user.role === "admin" ? "Quản trị viên" : "Thành viên"}</Badge>
          </div>
          <p className="break-all text-sm">{user.email}</p>
          <p className="text-sm text-foreground/70">Tham gia ngày {dateFormat.format(user.createdAt)}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/saved" className="block">
            <Card className="p-3 text-center hover:bg-cyan-mid">
              <p className="text-2xl font-heading">{stats.saved}</p>
              <p className="text-xs">Từ đã lưu</p>
            </Card>
          </Link>
          <Link href="/history" className="block">
            <Card className="p-3 text-center hover:bg-cyan-mid">
              <p className="text-2xl font-heading">{stats.searches}</p>
              <p className="text-xs">Lượt tra cứu</p>
            </Card>
          </Link>
        </div>
      </Card>

      <section aria-labelledby="my-words" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="my-words" className="text-2xl">
              Từ của tôi
            </h2>
            <Badge tone="white">{myWords.length} từ</Badge>
          </div>
          <Link href="/words/new" className={buttonClass()}>
            <PlusIcon />
            Thêm từ mới
          </Link>
        </div>

        {myWords.length === 0 ? (
          <Card tone="soft" className="p-6">
            <p>Bạn chưa thêm từ nào. Từ bạn thêm sẽ chỉ hiển thị với riêng bạn.</p>
          </Card>
        ) : (
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Từ</TableHeaderCell>
                <TableHeaderCell>Nghĩa</TableHeaderCell>
                <TableHeaderCell>Từ loại</TableHeaderCell>
                <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {myWords.map((word) => (
                <TableRow key={word.id}>
                  <TableCell>
                    <Link
                      href={`/word/${encodeURIComponent(word.headword)}`}
                      className="break-all font-heading underline-offset-4 hover:underline"
                    >
                      {word.headword}
                    </Link>
                  </TableCell>
                  <TableCell>{word.translation ?? "—"}</TableCell>
                  <TableCell>{word.pos_vi ? <Badge tone="soft">{word.pos_vi}</Badge> : "—"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/words/${word.id}/edit`}
                        className={buttonClass({ variant: "neutral", size: "sm" })}
                      >
                        <PencilSquareIcon />
                        Sửa
                      </Link>
                      <ConfirmAction
                        action={deleteWordAction}
                        fields={{ id: word.id }}
                        title={`Xóa từ “${word.headword}”?`}
                        description="Từ này sẽ bị xóa cùng bản dịch, giải nghĩa và các lượt lưu liên quan. Không thể hoàn tác."
                        confirmLabel="Xóa từ"
                        ariaLabel={`Xóa từ ${word.headword}`}
                      >
                        <TrashIcon />
                        Xóa
                      </ConfirmAction>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section aria-labelledby="my-reports" className="flex flex-col gap-4">
        <h2 id="my-reports" className="text-2xl">
          Báo cáo của tôi
        </h2>
        {myReports.length === 0 ? (
          <Card tone="soft" className="p-6">
            <p>Bạn chưa báo lỗi nghĩa nào. Mở một từ và bấm “Báo lỗi nghĩa” nếu thấy sai sót.</p>
          </Card>
        ) : (
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Từ</TableHeaderCell>
                <TableHeaderCell>Hạng mục</TableHeaderCell>
                <TableHeaderCell>Trạng thái</TableHeaderCell>
                <TableHeaderCell>Ngày gửi</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {myReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="break-all font-heading">{report.headword}</TableCell>
                  <TableCell>{report.category}</TableCell>
                  <TableCell>
                    <ReportStatus status={report.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{dateFormat.format(report.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Đổi mật khẩu</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
