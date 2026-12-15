/**
 * @summary Tạo ảnh xem trước OpenGraph (OG Image) tự động cho trang web khi chia sẻ lên mạng xã hội.
 * @purpose Sinh ra tệp ảnh PNG kích thước chuẩn 1200x630 mang nhận diện thương hiệu Lexbrick thay vì phải lưu ảnh tĩnh thủ công.
 * @role OpenGraph Image (Next.js File Convention `opengraph-image.tsx`)
 * @usedIn Tự động gắn vào thẻ `<meta property="og:image">` cho toàn bộ ứng dụng (nếu route con không ghi đè).
 * @flow Khi có yêu cầu lấy ảnh OG -> Next.js chạy hàm `Image()` trên server -> dùng `ImageResponse` chuyển đổi JSX thành ảnh PNG.
 */

// ImageResponse: tiện ích của Next.js giúp render JSX thành ảnh PNG trên server
import { ImageResponse } from "next/og";

// Mô tả thay thế (alt text) cho ảnh OpenGraph
export const alt = "Lexbrick - English-Vietnamese dictionary";
// Kích thước chuẩn khuyến nghị cho ảnh chia sẻ Facebook/Zalo/Twitter (1200x630 px)
export const size = { width: 1200, height: 630 };
// Định dạng tệp ảnh trả về
export const contentType = "image/png";

// Hàm mặc định trả về đối tượng ImageResponse để Next.js phục vụ như một tệp ảnh PNG
export default function Image() {
  return new ImageResponse(
    // Khung nền màu Cyan đặc trưng (#00C8F0) với viền đen dày 16px theo phong cách Neobrutalism
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#00C8F0",
        border: "16px solid #000000",
      }}
    >
      {/* Tên thương hiệu cỡ lớn ở giữa ảnh */}
      <div style={{ fontSize: 140, fontWeight: 800, color: "#000000" }}>Lexbrick</div>
      {/* Dòng mô tả ngắn bên dưới */}
      <div style={{ fontSize: 48, color: "#000000", marginTop: 16 }}>English - Vietnamese dictionary</div>
    </div>,
    size,
  );
}
