/**
 * @summary Trang tổng quan (Dashboard) dành riêng cho quản trị viên.
 * @purpose Hiển thị các số liệu thống kê hoạt động của hệ thống (tổng số từ, lượt tra cứu, người dùng, báo lỗi) và lối tắt tới trang quản lý người dùng.
 * @role Next.js Page (Server Component)
 * @usedIn /admin
 * @flow Kiểm tra quyền admin bằng `requireAdmin()` -> render tiêu đề và nút điều hướng -> tải bất đồng bộ số liệu qua `<Stats />` bên trong `<Suspense>`.
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardStats } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/session";

// Tiêu đề SEO cho trang quản trị
export const metadata: Metadata = { title: "Dashboard quản trị" };
// Bắt buộc render động mỗi lần truy cập vì cần kiểm tra phiên đăng nhập và lấy số liệu mới nhất từ DB
export const dynamic = "force-dynamic";

// Component con bất đồng bộ: tách riêng việc gọi getDashboardStats() để Suspense có thể hiện skeleton trước khi dữ liệu về
async function Stats() {
  return <AdminDashboard stats={await getDashboardStats()} />;
}

// AdminPage: trang chủ của khu vực quản trị
export default async function AdminPage() {
  // Xác thực người dùng hiện tại phải có vai trò admin; nếu chưa đăng nhập hoặc không phải admin sẽ tự động chuyển hướng
  await requireAdmin();

  return (
    <div className="flex flex-col gap-6">
      {/* Thanh tiêu đề trang và nút dẫn nhanh sang trang quản lý tài khoản */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-foreground/70">Tổng quan hoạt động tra cứu và người dùng của Lexbrick.</p>
        </div>
        <Link href="/admin/users" className={buttonVariants({ variant: "neutral" })}>
          <Users />
          Quản lý người dùng
        </Link>
      </div>

      {/* Bọc Stats trong Suspense để hiển thị khung xương DashboardSkeleton trong lúc chờ truy vấn SQL */}
      <Suspense fallback={<DashboardSkeleton />}>
        <Stats />
      </Suspense>
    </div>
  );
}
