/**
 * @summary Component nút bấm Lưu / Bỏ lưu từ vựng vào danh sách cá nhân của người dùng.
 * @purpose Hỗ trợ thao tác lưu/bỏ lưu từ tức thì (Optimistic UI) ở cả trang chi tiết từ lẫn dạng nút nhỏ trong bảng danh sách từ đã lưu.
 * @role Client Component (sử dụng `"use client"`, `useOptimistic`, `useTransition` và `toast`)
 * @usedIn components/words/word-card.tsx, app/saved/page.tsx (hoặc component danh sách từ đã lưu)
 * @flow Người dùng bấm nút -> `startTransition` chạy bất đồng bộ -> `setOptimisticSaved` đảo trạng thái hiển thị ngay lập tức -> gọi `toggleSaveAction(wordId)` -> hiện toast thông báo kết quả từ server.
 */
"use client";

import { useOptimistic, useTransition } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { toggleSaveAction } from "@/lib/actions/saved";
import { cn } from "@/lib/utils";

// Props: `wordId` (ID từ), `saved` (trạng thái đã lưu từ server), `compact` (hiển thị dạng nút xóa nhỏ), `headword` (tên từ để đọc aria-label)
export function SaveButton({
  wordId,
  saved,
  compact = false,
  headword,
}: {
  wordId: number;
  saved: boolean;
  compact?: boolean;
  headword?: string;
}) {
  // useOptimistic giúp giao diện đổi trạng thái ("Đã lưu" <-> "Lưu từ") ngay lập tức khi bấm, không cần chờ server trả về
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(saved);
  // useTransition quản lý trạng thái đang xử lý (`pending`) khi gọi Server Action bất đồng bộ
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      // Cập nhật lạc quan trạng thái trước khi gửi request
      setOptimisticSaved(!optimisticSaved);
      const result = await toggleSaveAction(wordId);
      // Hiển thị thông báo nổi (toast) tùy theo server trả về lỗi (`message`) hay thành công (`success`)
      if (result.message) toast.add({ title: result.message, type: "error" });
      else if (result.success) toast.add({ title: result.success, type: "success" });
    });
  }

  // Chế độ thu gọn (`compact`): chỉ hiện nút icon thùng rác dùng trong danh sách từ đã lưu để bỏ lưu nhanh
  if (compact) {
    return (
      <Button
        type="button"
        variant="destructive"
        size="icon"
        disabled={pending}
        aria-label={headword ? `Bỏ lưu từ ${headword}` : "Bỏ lưu từ"}
        title="Bỏ lưu"
        onClick={toggle}
      >
        <Trash2 />
      </Button>
    );
  }

  // Chế độ đầy đủ: hiện nút bấm kèm icon Bookmark (tô đậm khi đã lưu) và chữ "Đã lưu" / "Lưu từ"
  return (
    <Button
      type="button"
      variant={optimisticSaved ? "default" : "neutral"}
      disabled={pending}
      aria-pressed={optimisticSaved}
      onClick={toggle}
    >
      <Bookmark className={cn(optimisticSaved && "fill-current")} />
      {optimisticSaved ? "Đã lưu" : "Lưu từ"}
    </Button>
  );
}
