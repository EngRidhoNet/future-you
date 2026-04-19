"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { ensureBrowserAuthSession } from "@/lib/supabase/authClient";
import { useAppStore } from "@/store/useAppStore";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { ChatInput } from "./ChatInput";
import { PersonaCard } from "./PersonaCard";

export function ChatContainer() {
  const router = useRouter();
  const {
    messages,
    addMessage,
    updateLastAIMessage,
    isTyping,
    setIsTyping,
    persona,
    ensureSessionId,
    authSession,
    setAuthSession,
    showPersonaCard,
    setShowPersonaCard,
  } = useAppStore();

  const chatEndRef = useRef<HTMLDivElement>(null);
  const currentYear = new Date().getFullYear();

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // If the user lands on /chat directly without a persona, send them home.
  useEffect(() => {
    if (!persona) router.replace("/");
  }, [persona, router]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const session = await ensureBrowserAuthSession();
        if (!alive) return;
        setAuthSession(session);
      } catch (error) {
        console.error("Auth bootstrap failed", error);
      }
    })();

    return () => {
      alive = false;
    };
  }, [setAuthSession]);

  const send = async (text: string) => {
    if (!persona) return;

    try {
      const session = authSession ?? (await ensureBrowserAuthSession());
      setAuthSession(session);

      const sessionId = ensureSessionId();

      addMessage({ role: "user", text, time: currentYear.toString() });
      setIsTyping(true);
      addMessage({ role: "ai", text: "", time: (currentYear + 5).toString() });

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ message: text, sessionId, persona }),
      });
      if (!res.ok || !res.body) throw new Error(`Chat failed (${res.status})`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      setIsTyping(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        updateLastAIMessage(decoder.decode(value, { stream: true }));
      }
    } catch (err) {
      console.error(err);
      setIsTyping(false);
      updateLastAIMessage(
        "I'm having trouble connecting across timelines right now. Try again?"
      );
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8f7ff] relative">
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-white/80 border-b border-purple-100/50 px-5 py-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-100"
            aria-label="Back"
          >
            ←
          </button>

          <div className="text-center">
            <p className="text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
              You ({currentYear}) ↔ You ({currentYear + 5})
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {persona?.tone ?? "Reflective conversation"}
            </p>
          </div>

          <button
            onClick={() => setShowPersonaCard(true)}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200/50 flex items-center justify-center text-purple-500 hover:shadow-lg hover:shadow-purple-200/30"
            aria-label="Show persona"
          >
            ✦
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3 max-w-lg mx-auto w-full">
        {messages.length === 0 && (
          <div className="text-center text-sm text-gray-400 mt-12">
            Say hello to yourself.
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} index={i} />
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={chatEndRef} />
      </div>

      <ChatInput onSend={send} disabled={isTyping} />

      <AnimatePresence>
        {showPersonaCard && persona && (
          <PersonaCard
            persona={persona}
            onClose={() => setShowPersonaCard(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
