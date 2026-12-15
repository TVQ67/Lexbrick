/**
 * @summary Component hiển thị ảnh minh họa cho một từ vựng (có fallback chữ cái đầu).
 * @purpose Hiển thị ảnh lấy từ Wikipedia theo nhiều kích thước khác nhau (`sm`, `lg`, `square`, `panel`) và tự động chuyển sang ô chữ cái đầu màu cyan nếu từ không có ảnh hoặc ảnh bị lỗi tải.
 * @role Client Component (`"use client"`)
 * @usedIn `app/word/[headword]/page.tsx`, `components/words/word-of-the-day.tsx`, `components/saved/saved-list.tsx`
 * @flow Nhận `src`, `headword`, `size` -> Nếu không có `src` hoặc `src` từng tải lỗi (`failedSrc === src`) thì vẽ chữ cái đầu -> Ngược lại hiển thị thẻ `<img>` tải lười (`loading="lazy"`) kèm sự kiện `onError`.
 */

// "use client": bắt buộc vì component dùng useState và lắng nghe sự kiện onError của thẻ <img> trên trình duyệt
"use client";

// useState: ghi nhớ URL ảnh bị lỗi tải để tự động chuyển sang ô chữ cái đầu
import { useState } from "react";
// cn: hàm gộp nhiều class Tailwind CSS và loại bỏ xung đột
import { cn } from "@/lib/utils";

// WordThumb: hiển thị ảnh minh họa của từ vựng với 4 kích thước tùy chọn
export function WordThumb({
  src,
  headword,
  size = "lg",
}: {
  src: string | null; // URL ảnh minh họa (null nếu chưa tìm thấy ảnh)
  headword: string; // Từ khóa tiếng Anh (dùng cho alt text và chữ cái đầu fallback)
  size?: "sm" | "lg" | "square" | "panel"; // Kiểu khung ảnh theo ngữ cảnh hiển thị
}) {
  // Lưu URL ảnh bị lỗi (nếu có); so sánh với src để khi chuyển sang từ khác có src mới sẽ tự thử tải lại
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  // Cờ kiểm tra có phải dạng khung lớn cạnh phải của trang chi tiết từ hay không
  const panel = size === "panel";
  // Tính class CSS cho khung ảnh dựa trên prop `size`
  const box = panel
    ? "h-full min-h-56 w-full"
    : cn(
        "shrink-0 overflow-hidden rounded-base border-2 border-border shadow-shadow",
        size === "square" ? "aspect-square w-full max-w-44 sm:max-w-none" : size === "lg" ? "size-28 sm:size-36" : "size-14",
      );

  // Nếu không có URL ảnh hoặc ảnh này đã bị lỗi tải -> hiển thị chữ cái đầu in hoa trên nền màu cyan
  if (!src || failedSrc === src) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          box,
          "flex items-center justify-center bg-main font-heading",
          panel ? "text-9xl" : size === "square" || size === "lg" ? "text-5xl" : "text-2xl",
        )}
      >
        {/* Lấy ký tự đầu tiên của từ và viết hoa */}
        {headword.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    // Ảnh đến từ Wikipedia (tên miền ngoài không khai báo cố định) nên dùng thẻ <img> thuần thay vì next/image
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Hình minh họa cho từ ${headword}`}
      // loading="lazy": chỉ tải ảnh khi khung ảnh gần xuất hiện trên màn hình để tiết kiệm băng thông
      loading="lazy"
      // Nếu đường dẫn ảnh hỏng/bị chặn thì ghi nhớ src lỗi để React render lại ô chữ cái đầu
      onError={() => setFailedSrc(src)}
      // object-cover giúp ảnh luôn lấp đầy khung mà không bị méo tỷ lệ
      className={cn(box, "bg-secondary-background object-cover")}
    />
  );
}
