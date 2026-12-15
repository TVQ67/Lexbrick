"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function AudioButton({ text, label = "Nghe" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false);

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.add({ title: "Trình duyệt của bạn không hỗ trợ phát âm.", type: "error" });
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "en-US";
    utterance.rate = 0.9;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  return (
    <Button type="button" variant={speaking ? "default" : "neutral"} size="sm" aria-label={`${label} phát âm: ${text}`} onClick={speak}>
      <Volume2 />
      {label}
    </Button>
  );
}
