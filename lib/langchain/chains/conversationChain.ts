import { RunnableWithMessageHistory } from "@langchain/core/runnables";
import { qwenModel } from "../model";
import { chatPrompt } from "../prompts/chatPrompt";
import { getMessageHistory } from "../memory";
import type { FuturePersona } from "@/types";

/**
 * Build a streaming chat chain with Redis-backed message history.
 *
 * RunnableWithMessageHistory (LangChain 1.x) replaces the deprecated
 * BufferWindowMemory pattern. It automatically loads past messages into
 * the prompt's `chat_history` placeholder and appends the new exchange
 * after the run completes.
 */
function renderPersonaCard(p: FuturePersona): string {
  const traits = p.personality_traits.join(", ");
  const lessons = p.key_lessons.map((l) => `- ${l}`).join("\n");
  return [
    `Name: ${p.name}`,
    `Age: ${p.age}`,
    `Where you ended up: ${p.scenario_outcome}`,
    `Personality: ${traits}`,
    `Tone: ${p.tone}`,
    `Speaking style: ${p.speaking_style}`,
    `Things you've learned along the way:\n${lessons}`,
  ].join("\n");
}

function renderGroundingFacts(p: FuturePersona): string {
  const g = p.grounding;
  const lines = [
    g.nickname ? `They go by: ${g.nickname}` : null,
    `What was keeping them stuck in ${new Date().getFullYear()}: ${g.stuck_point}`,
    `Their own definition of winning in 5 years: ${g.win_looks_like}`,
    `A value they refuse to lose: ${g.core_value}`,
  ].filter(Boolean);
  return lines.join("\n");
}

export function createConversationChain(persona: FuturePersona) {
  const currentYear = new Date().getFullYear();
  const base = chatPrompt.pipe(qwenModel);

  const chain = new RunnableWithMessageHistory({
    runnable: base,
    getMessageHistory,
    inputMessagesKey: "input",
    historyMessagesKey: "chat_history",
  });

  return {
    chain,
    getStaticVars: () => ({
      persona_card: renderPersonaCard(persona),
      grounding_facts: renderGroundingFacts(persona),
      current_year: currentYear.toString(),
      future_year: (currentYear + 5).toString(),
    }),
  };
}
