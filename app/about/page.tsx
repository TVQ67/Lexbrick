import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Giới thiệu và nguồn dữ liệu" };

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Giới thiệu và nguồn dữ liệu</h1>

      <Card>
        <CardContent className="flex flex-col gap-3">
          <h2 className="text-xl">Lexbrick là gì?</h2>
          <p>
            Lexbrick là từ điển Anh–Việt cho người mới học: tra nghĩa, xem phiên âm và ví dụ, nghe phát âm, lưu từ và xem lại lịch sử tra
            cứu.
          </p>
        </CardContent>
      </Card>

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
