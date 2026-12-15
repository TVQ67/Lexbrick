import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="flex flex-col items-start gap-4">
        <h1 className="text-3xl">Không tìm thấy từ</h1>

        <p>Từ này không tồn tại hoặc không phải từ do bạn thêm.</p>

        <Link href="/profile" className={buttonVariants()}>
          Về hồ sơ
        </Link>
      </CardContent>
    </Card>
  );
}
