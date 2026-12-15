/**
 * @summary Giao diện khung chờ (Skeleton Loading) cho trang chi tiết từ vựng.
 * @purpose Hiển thị khung giữ chỗ có hình dáng giống trang chi tiết từ trong khi server đang truy vấn PostgreSQL hoặc nhập từ từ SQLite.
 * @role Loading UI (Next.js App Router convention: `loading.tsx`)
 * @usedIn Route `/word/[headword]` (Next.js tự động bọc trang trong `<Suspense fallback={<Loading />}>`)
 * @flow Khi người dùng chuyển sang `/word/[headword]` -> Next.js hiển thị ngay `WordSkeleton` -> Thay thế bằng nội dung thật khi dữ liệu tải xong.
 */

// WordSkeleton: component hiển thị khung chờ mô phỏng bố cục trang chi tiết từ
import { WordSkeleton } from "@/components/skeletons/word-skeleton";

// loading.tsx: tên file đặc biệt của Next.js App Router để tự động tạo màn hình chờ khi tải route này
export default function Loading() {
  // Trả về khung xương tải trang (skeleton)
  return <WordSkeleton />;
}
