"use client";

import { motion } from "framer-motion";
import type { ChatMessage } from "@/types";

export function MessageBubble({
  message,
  index,
}: {
  message: ChatMessage;
  index: number;
}) {
  const isAI = message.role === "ai";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.2) }}
      className={`flex ${isAI ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`max-w-[80%] px-4 py-2.5 rounded-2xl whitespace-pre-wrap leading-relaxed text-[15px] ${
          isAI
            ? "bg-white border border-purple-100 text-gray-800 rounded-bl-md"
            : "bg-gradient-to-br from-purple-500 to-blue-500 text-white rounded-br-md"
        }`}
      >
        {message.text || (isAI ? "…" : "")}
        <span
          className={`block text-[10px] mt-1 opacity-60 ${
            isAI ? "text-gray-500" : "text-white"
          }`}
        >
          {message.time}
        </span>
      </div>
    </motion.div>
  );
}
