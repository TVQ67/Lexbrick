import Link from "next/link";
import { Card, buttonClass } from "@/components/ui/neobrutalism";

export default function NotFound() {
  return (
    <Card tone="soft" className="mx-auto flex max-w-xl flex-col items-start gap-4 p-6">
      <h1 className="text-3xl">Không tìm thấy từ</h1>
      <p>Từ này không tồn tại hoặc không phải từ do bạn thêm.</p>
      <Link href="/profile" className={buttonClass()}>
        Về hồ sơ
      </Link>
    </Card>
  );
}
