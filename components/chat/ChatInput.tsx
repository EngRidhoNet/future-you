"use client";

import { useState, FormEvent, KeyboardEvent } from "react";

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState("");

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={submit}
      className="sticky bottom-0 z-20 bg-white/90 backdrop-blur-xl border-t border-purple-100/50 px-4 py-3"
    >
      <div className="max-w-lg mx-auto flex items-end gap-2">
        <textarea
          rows={1}
          className="input flex-1 resize-none max-h-32"
          placeholder="Ask your future self…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled || value.trim().length === 0}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 text-white disabled:opacity-40 flex items-center justify-center"
          aria-label="Send"
        >
          →
        </button>
      </div>
    </form>
  );
}
