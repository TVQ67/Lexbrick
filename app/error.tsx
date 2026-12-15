"use client";

import { useEffect } from "react";

import Link from "next/link";

import { TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card className="mx-auto my-auto max-w-xl">
      <CardContent className="flex flex-col items-center gap-4 p-2 text-center sm:p-4">
        <span className="flex size-16 items-center justify-center rounded-base border-2 border-border bg-main shadow-shadow">
          <TriangleAlert className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl">Đã xảy ra lỗi</h1>
        <p>Hệ thống không thể xử lý yêu cầu này. Hãy thử lại hoặc quay về trang chủ.</p>

        {error.digest && <p className="font-mono text-xs text-foreground/60">Mã lỗi: {error.digest}</p>}

        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={reset}>
            Thử lại
          </Button>
          <Link href="/" className={buttonVariants({ variant: "neutral" })}>
            Về trang chủ
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
