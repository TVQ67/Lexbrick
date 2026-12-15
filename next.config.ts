// NextConfig: kiểu dữ liệu của tệp cấu hình Next.js, giúp trình soạn thảo gợi ý đúng tên thuộc tính
import type { NextConfig } from "next";

// Danh sách tệp cần đóng gói cùng hàm chạy trên Vercel: chỉ có tệp từ điển SQLite
const dictionary = ["./dictionary_en_vi.db"];

// Tệp dictionary_en_vi.db (~45 MB, nằm ở thư mục gốc) chỉ được đóng gói vào 4 route cần tra từ điển:
// - "/word/[headword]", "/api/suggest" và "/search": khai báo ở đây (dấu [ ] của route động phải escape thành \\[ \\]);
// - "/" (Từ của ngày): khai báo trong app/page.tsx (DICTIONARY_FILE), vì khóa "/" ở đây sẽ khớp MỌI route;
// - lib/db/dictionary.ts có chú thích turbopackIgnore để Next không tự đóng gói tệp vào các route còn lại.
const nextConfig: NextConfig = {
  // better-sqlite3 là thư viện có phần mã native nên phải để Next dùng nguyên bản, không gộp vào bundle
  serverExternalPackages: ["better-sqlite3"],
  // đóng gói thêm tệp .db cho các route liệt kê bên dưới
  outputFileTracingIncludes: {
    // trang chi tiết một từ
    "/word/\\[headword\\]": dictionary,
    // API gợi ý từ khi gõ
    "/api/suggest": dictionary,
    // trang tìm theo nghĩa tiếng Việt
    "/search": dictionary,
  },
};

// xuất cấu hình để Next.js đọc
export default nextConfig;
