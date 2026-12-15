/**
 * @summary Truy vấn và tổng hợp toàn bộ số liệu thống kê cho trang Dashboard quản trị (/admin).
 * @purpose Cung cấp cái nhìn tổng quan về người dùng, lượt tra cứu trong ngày/7 ngày, từ vựng phổ biến và hoạt động gần đây.
 * @role Server Data Query
 * @usedIn app/admin/page.tsx
 * @flow Chạy đồng thời 12 câu truy vấn SQL bằng Promise.all (đếm tổng user, user mới 7 ngày, lượt tìm, biểu đồ 7 ngày, top từ, top người dùng, lượt tìm gần nhất, từ của ngày) -> Trả về object DashboardStats.
 */

// "server-only": Bảo vệ tệp này không bao giờ bị import nhầm vào Client Component (trình duyệt), vì có chứa truy vấn DB trực tiếp.
import "server-only";
// sql: Kết nối PostgreSQL dạng tagged template literal (chống SQL injection).
import { sql } from "@/lib/db/postgres";
// Tiện ích dùng chung (lib/utils.ts): vietnamToday
import { vietnamToday } from "@/lib/utils";
// DashboardStats: Kiểu dữ liệu trả về cho giao diện trang quản trị.
import type { DashboardStats } from "@/lib/definitions";
// getWordOfTheDay: Lấy Từ của ngày theo số ngày trong tháng.
import { getWordOfTheDay } from "./words";

// getDashboardStats: Gom 12 truy vấn độc lập chạy song song qua Promise.all để giảm tối đa thời gian chờ tải trang.
export async function getDashboardStats(): Promise<DashboardStats> {
  const [users, newUsers, searchesToday, searchesTotal, searchesFound, saved, memberWords, days, topWords, topUsers, recent, todayWord] =
    await Promise.all([
      // 1. Đếm tổng số tài khoản trong bảng "user" (ép kiểu COUNT(*)::int vì thư viện postgres mặc định trả bigint dạng chuỗi).
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM "user"`,
      // 2. Đếm số tài khoản đăng ký trong 7 ngày gần nhất.
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM "user" WHERE "createdAt" >= NOW() - INTERVAL '7 days'`,
      // 3. Đếm số lượt tra cứu trong ngày hôm nay (chuyển múi giờ sang Asia/Ho_Chi_Minh trước khi lấy phần ngày).
      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM search_history
        WHERE (searched_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`,
      // 4. Đếm tổng số lượt tra cứu từ trước đến nay.
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history`,
      // 5. Đếm số lượt tra cứu tìm thấy từ (word_id khác NULL).
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history WHERE word_id IS NOT NULL`,
      // 6. Đếm tổng số lượt lưu từ của tất cả người dùng.
      sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM saved_words`,
      // 7. Đếm số từ vựng do thành viên thường (role = 'user') tự đóng góp, không tính từ của admin hay từ chung.
      sql<{ c: number }[]>`
        SELECT COUNT(*)::int AS c FROM words w
        JOIN "user" u ON u.id = w.created_by
        WHERE COALESCE(u.role, 'user') = 'user'`,
      // 8. Thống kê số lượt tra cứu từng ngày trong 7 ngày qua:
      // Dùng generate_series tạo đủ 7 ngày liên tiếp để ngày nào không có lượt tra vẫn hiện số 0 trên biểu đồ.
      sql<{ day: string; total: number }[]>`
        WITH today AS (SELECT (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS d)
        SELECT to_char(g.d, 'DD/MM') AS day, COUNT(h.id)::int AS total
        FROM today
        CROSS JOIN generate_series((today.d - 6)::timestamp, today.d::timestamp, INTERVAL '1 day') AS g(d)
        LEFT JOIN search_history h
          ON (h.searched_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = g.d::date
        GROUP BY g.d ORDER BY g.d`,
      // 9. Top 5 từ vựng được tra cứu nhiều nhất (chỉ thống kê từ chung hoặc từ của admin, không lộ từ riêng tư của thành viên).
      sql<{ headword: string; total: number }[]>`
        SELECT w.headword, COUNT(*)::int AS total
        FROM search_history h JOIN words w ON w.id = h.word_id
        WHERE w.created_by IS NULL
           OR w.created_by IN (SELECT u.id FROM "user" u WHERE u.role = 'admin')
        GROUP BY w.id, w.headword ORDER BY total DESC, w.headword LIMIT 5`,
      // 10. Top 5 người dùng tra cứu nhiều nhất.
      sql<{ name: string; total: number }[]>`
        SELECT u.name, COUNT(*)::int AS total
        FROM search_history h JOIN "user" u ON u.id = h.user_id
        GROUP BY u.id, u.name ORDER BY total DESC, u.name LIMIT 5`,
      // 11. 6 lượt tra cứu gần nhất (LEFT JOIN để giữ cả lượt tra của khách chưa đăng nhập nếu có).
      sql<DashboardStats["recent"]>`
        SELECT h.keyword, (h.word_id IS NOT NULL) AS found, h.searched_at, u.name
        FROM search_history h LEFT JOIN "user" u ON u.id = h.user_id
        ORDER BY h.id DESC LIMIT 6`,
      // 12. Lấy Từ của ngày hôm nay theo ngày trong tháng ở Việt Nam.
      getWordOfTheDay(vietnamToday().day),
    ]);

  // Trả về object phẳng chứa đầy đủ số liệu cho Dashboard; trải mảng bằng [...rows] để thành mảng JavaScript thuần.
  return {
    users: users[0].c,
    newUsers: newUsers[0].c,
    searchesToday: searchesToday[0].c,
    searchesTotal: searchesTotal[0].c,
    searchesFound: searchesFound[0].c,
    saved: saved[0].c,
    memberWords: memberWords[0].c,
    days: [...days],
    topWords: [...topWords],
    topUsers: [...topUsers],
    recent: [...recent],
    todayWord,
  };
}
