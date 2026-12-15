/**
 * @summary Component nút bấm phát âm từ hoặc câu tiếng Anh bằng giọng đọc của trình duyệt.
 * @purpose Giúp người học nghe cách phát âm chuẩn Mỹ (en-US) trực tiếp trên trình duyệt mà không cần tải file âm thanh từ server.
 * @role Client Component (sử dụng `"use client"`, `useState` và Web Speech API trên trình duyệt)
 * @usedIn components/words/word-card.tsx, components/words/word-of-the-day.tsx
 * @flow Người dùng bấm nút -> kiểm tra trình duyệt có hỗ trợ `window.speechSynthesis` không -> hủy âm đang đọc dở -> tạo `SpeechSynthesisUtterance` với giọng `en-US`, tốc độ `0.9` -> cập nhật state `speaking` để đổi màu nút khi đang phát.
 */
"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

// Nhận `text` (chuỗi cần đọc) và `label` (nhãn nút, mặc định là "Nghe")
export function AudioButton({ text, label = "Nghe" }: { text: string; label?: string }) {
  // State theo dõi trạng thái đang phát âm để đổi màu nút cho người dùng nhận biết
  const [speaking, setSpeaking] = useState(false);

  function speak() {
    // Kiểm tra môi trường trình duyệt (`window`) và API `speechSynthesis` (Web Speech API)
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.add({ title: "Trình duyệt của bạn không hỗ trợ phát âm.", type: "error" });
      return;
    }
    // Dừng mọi lượt đọc trước đó nếu người dùng bấm liên tiếp nhiều lần
    window.speechSynthesis.cancel();
    // Tạo đối tượng phát âm từ chuỗi văn bản `text`
    const utterance = new SpeechSynthesisUtterance(text);
    // Chọn giọng tiếng Anh Mỹ và chỉnh tốc độ 0.9 (hơi chậm một chút để người học dễ nghe)
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    // Lắng nghe các sự kiện vòng đời phát âm để bật/tắt trạng thái `speaking`
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    // Ra lệnh cho trình duyệt bắt đầu đọc
    window.speechSynthesis.speak(utterance);
  }

  return (
    // Khi `speaking` là true, nút đổi sang variant "default" (màu nổi bật) thay vì "neutral"
    <Button type="button" variant={speaking ? "default" : "neutral"} size="sm" aria-label={`${label} phát âm: ${text}`} onClick={speak}>
      <Volume2 />
      {label}
    </Button>
  );
}
