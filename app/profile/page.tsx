/**
 * @summary Trang hồ sơ cá nhân của người dùng đang đăng nhập.
 * @purpose Hiển thị thông tin tài khoản, thống kê từ đã lưu/lượt tra cứu, biểu mẫu đổi mật khẩu, danh sách từ do người dùng tự thêm và lịch sử báo lỗi nghĩa.
 * @role Next.js Page (Server Component)
 * @usedIn /profile
 * @flow Xác thực người dùng (`requireUser`) -> gọi song song 3 truy vấn DB bằng `Promise.all` -> render thẻ thông tin, thống kê, form đổi mật khẩu, bảng "Từ của tôi" và bảng "Báo cáo của tôi".
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import { PasswordForm } from "@/components/profile/password-form";
import { ReportStatus } from "@/components/reports/report-status";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteWordAction } from "@/lib/actions/words";
import { getProfileStats } from "@/lib/data/users";
import { listMyReports } from "@/lib/data/reports";
import { listMyWords } from "@/lib/data/words";
// Tiện ích dùng chung (lib/utils.ts): formatLongDate
import { formatLongDate } from "@/lib/utils";
import { requireUser } from "@/lib/session";

// Tiêu đề SEO của trang hồ sơ
export const metadata: Metadata = { title: "Hồ sơ của tôi" };

// ProfilePage: trang quản lý thông tin và đóng góp cá nhân của thành viên
export default async function ProfilePage() {
  // Kiểm tra phiên đăng nhập; chuyển hướng về /login nếu chưa đăng nhập
  const user = await requireUser();

  // thông tin tài khoản đã có sẵn trong user (lấy từ phiên Better Auth), chỉ cần lấy thêm số liệu, từ của tôi và báo cáo của tôi song song bằng Promise.all
  const [stats, myWords, myReports] = await Promise.all([getProfileStats(user.id), listMyWords(user.id), listMyReports(user.id)]);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl sm:text-4xl">Hồ sơ của tôi</h1>

      {/* Phần trên: Chia 12 cột gồm thông tin + thống kê bên trái (5 cột) và form đổi mật khẩu bên phải (7 cột) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Thẻ thông tin tài khoản (ảnh đại diện chữ cái đầu, tên, vai trò, email, ngày tham gia) */}
          <Card>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-base border-2 border-border bg-main text-2xl font-heading shadow-shadow"
                >
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h2 className="text-2xl break-all">{user.name}</h2>
                  <Badge variant={user.role === "admin" ? "default" : "neutral"} className="mt-1">
                    {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col gap-1 border-t-2 border-border pt-3 text-sm">
                <p className="break-all">
                  <strong>Email:</strong> {user.email}
                </p>
                <p className="text-foreground/80">
                  <strong>Tham gia:</strong> {formatLongDate.format(user.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Hai thẻ thống kê nhanh dẫn tới trang Từ đã lưu (/saved) và Lịch sử (/history) */}
          <div className="grid grid-cols-2 gap-4">
            <Link href="/saved" className="block">
              <Card size="sm" className="h-full bg-main hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                <CardContent>
                  <p className="text-4xl leading-none font-heading">{stats.saved}</p>
                  <p className="mt-1.5 text-sm font-heading">từ đã lưu</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/history" className="block">
              <Card size="sm" className="h-full hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                <CardContent>
                  <p className="text-4xl leading-none font-heading">{stats.searches}</p>
                  <p className="mt-1.5 text-sm font-heading">lượt tra cứu</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Cột phải: Biểu mẫu đổi mật khẩu */}
        <div className="lg:col-span-7">
          <Card className="h-full">
            <CardContent>
              <h2 className="mb-4 text-xl">Đổi mật khẩu</h2>
              <PasswordForm />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mục 1: Danh sách các từ vựng do chính người dùng tự thêm */}
      <section aria-labelledby="my-words" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="my-words" className="text-2xl">
              Từ của tôi
            </h2>
            <Badge variant="neutral">{myWords.length} từ</Badge>
          </div>
          <Link href="/words/new" className={buttonVariants()}>
            <Plus />
            Thêm từ mới
          </Link>
        </div>

        {/* Nếu chưa thêm từ nào thì hiện trạng thái trống (Empty); ngược lại hiện bảng danh sách kèm nút Sửa/Xóa */}
        {myWords.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyDescription>Bạn chưa thêm từ nào. Từ bạn thêm sẽ chỉ hiển thị với riêng bạn.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Từ</TableHead>
                <TableHead>Nghĩa</TableHead>
                <TableHead>Từ loại</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myWords.map((word) => (
                <TableRow key={word.id}>
                  <TableCell>
                    {/* Lưu ý: Liên kết từ Hồ sơ không gắn ?from=search nên không ghi nhận thêm lượt tra cứu vào lịch sử */}
                    <Link
                      href={`/word/${encodeURIComponent(word.headword)}`}
                      className="font-heading break-all underline-offset-4 hover:underline"
                    >
                      {word.headword}
                    </Link>
                  </TableCell>
                  <TableCell>{word.translation ?? "—"}</TableCell>
                  <TableCell>{word.pos_vi ? <Badge variant="neutral">{word.pos_vi}</Badge> : "—"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Link href={`/words/${word.id}/edit`} className={buttonVariants({ variant: "neutral", size: "sm" })}>
                        <SquarePen />
                        Sửa
                      </Link>
                      {/* Nút xóa từ kèm hộp thoại xác nhận */}
                      <ConfirmAction
                        action={deleteWordAction.bind(null, word.id)}
                        variant="destructive"
                        title={`Xóa từ “${word.headword}”?`}
                        description="Từ này sẽ bị xóa cùng bản dịch, giải nghĩa và các lượt lưu liên quan. Không thể hoàn tác."
                        confirmLabel="Xóa từ"
                        ariaLabel={`Xóa từ ${word.headword}`}
                      >
                        <Trash2 />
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

      {/* Mục 2: Danh sách các báo cáo lỗi nghĩa mà người dùng đã gửi */}
      <section aria-labelledby="my-reports" className="flex flex-col gap-4">
        <h2 id="my-reports" className="text-2xl">
          Báo cáo của tôi
        </h2>
        {myReports.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyDescription>Bạn chưa báo lỗi nghĩa nào. Mở một từ và bấm “Báo lỗi nghĩa” nếu thấy sai sót.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Từ</TableHead>
                <TableHead>Hạng mục</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày gửi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-heading break-all">{report.headword}</TableCell>
                  <TableCell>{report.category}</TableCell>
                  <TableCell>
                    <ReportStatus status={report.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatLongDate.format(report.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}
