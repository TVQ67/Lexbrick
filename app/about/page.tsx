/**
 * @summary Trang giới thiệu về ứng dụng Lexbrick, hướng dẫn sử dụng và nguồn dữ liệu từ điển.
 * @purpose Giúp người dùng hiểu rõ cách dùng các tính năng chính và ghi nhận bản quyền nguồn dữ liệu mở (CC BY-SA 4.0, Wikipedia).
 * @role Next.js Page (Server Component tĩnh)
 * @usedIn /about
 * @flow Hiển thị các thẻ thông tin tĩnh: Lexbrick là gì -> Cách dùng -> Nguồn dữ liệu.
 */

import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";

// Khai báo tiêu đề trang cho thẻ <title> (sẽ được ghép thành "Giới thiệu và nguồn dữ liệu | Lexbrick" nhờ template ở layout.tsx)
export const metadata: Metadata = { title: "Giới thiệu và nguồn dữ liệu" };

// AboutPage: trang thông tin tĩnh, không cần truy vấn cơ sở dữ liệu
export default function AboutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Giới thiệu và nguồn dữ liệu</h1>

      {/* Thẻ 1: Giới thiệu tổng quan về mục tiêu của Lexbrick */}
      <Card>
        <CardContent className="flex flex-col gap-3">
          <h2 className="text-xl">Lexbrick là gì?</h2>
          <p>
            Lexbrick là từ điển Anh–Việt cho người mới học: tra nghĩa, xem phiên âm và ví dụ, nghe phát âm, lưu từ và xem lại lịch sử tra
            cứu.
          </p>
        </CardContent>
      </Card>

      {/* Thẻ 2: Hướng dẫn nhanh các thao tác tra cứu, tài khoản và báo lỗi */}
      <Card>
        <CardContent className="flex flex-col gap-3">
          <h2 className="text-xl">Cách dùng</h2>
          <ul className="list-disc pl-6">
            <li>Gõ từ tiếng Anh vào ô tìm kiếm để xem nghĩa. Gõ tiếng Việt có dấu để tìm các từ tiếng Anh có nghĩa đó.</li>
            <li>Đăng ký tài khoản để lưu từ, xem lịch sử, thêm từ riêng và xuất danh sách từ đã lưu ra CSV.</li>
            <li>Thấy nghĩa sai? Bấm “Báo lỗi nghĩa” trên trang từ để quản trị viên xem xét.</li>
          </ul>
        </CardContent>
      </Card>

      {/* Thẻ 3: Ghi nhận bản quyền dữ liệu từ điển, hình ảnh và cơ chế lưu bản sao cục bộ */}
      <Card>
        <CardContent className="flex flex-col gap-3">
          <h2 className="text-xl">Nguồn dữ liệu</h2>
          <p>
            Dữ liệu từ điển lấy từ dự án{" "}
            <a
              className="underline underline-offset-4"
              href="https://github.com/skypediacode/english-vietnamese-dictionary"
              target="_blank"
              rel="noreferrer"
            >
              skypediacode/english-vietnamese-dictionary
            </a>
            , phát hành theo giấy phép CC BY-SA 4.0.
          </p>
          <p>
            Hình minh họa lấy từ{" "}
            <a className="underline underline-offset-4" href="https://www.wikipedia.org" target="_blank" rel="noreferrer">
              Wikipedia
            </a>
            .
          </p>
          <p>
            Khi quản trị viên hoặc bạn sửa một từ, thay đổi chỉ áp dụng cho bản sao trong cơ sở dữ liệu của Lexbrick, không ảnh hưởng đến dữ
            liệu gốc.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
