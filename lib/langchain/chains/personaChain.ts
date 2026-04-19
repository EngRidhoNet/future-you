import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { jsonrepair } from "jsonrepair";
import { qwenModelSync } from "../model";
import { personaPrompt } from "../prompts/personaPrompt";
import type { FuturePersona, UserProfile } from "@/types";

const personaChain = RunnableSequence.from([
  personaPrompt,
  qwenModelSync,
  new StringOutputParser(),
]);

/**
 * Extract JSON from a model response. Qwen's thinking mode sometimes emits
 * <think>...</think> blocks or wraps output in code fences. We strip both
 * before parsing, but we do NOT fall back to a generic persona — if parsing
 * fails, we surface it so the caller can return a real error.
 */
function stripResponseNoise(raw: string): string {
  let s = raw;
  // Strip thinking blocks
  s = s.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  // Strip markdown fences
  s = s.replace(/```json\s?|```/g, "").trim();
  return s;
}

function findFirstBalancedObject(source: string): string | null {
  const start = source.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === "{") {
      depth += 1;
      continue;
    }

    if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(start, i + 1);
      }
    }
  }

  return null;
}

function parsePersonaJson(raw: string): FuturePersona {
  const cleaned = stripResponseNoise(raw);
  const candidate = findFirstBalancedObject(cleaned) ?? cleaned;

  const directAttempts = [
    candidate,
    // Normalize smart quotes that occasionally appear in model output.
    candidate
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'"),
  ];

  for (const attempt of directAttempts) {
    try {
      return JSON.parse(attempt) as FuturePersona;
    } catch {
      // Try next strategy.
    }
  }

  try {
    return JSON.parse(jsonrepair(candidate)) as FuturePersona;
  } catch {
    throw new Error("Persona JSON parse failed after repair attempts");
  }
}

export async function generatePersona(
  profile: UserProfile
): Promise<FuturePersona> {
  const raw = await personaChain.invoke({
    age: profile.age,
    nickname: profile.nickname?.trim() || "not given",
    job: profile.job,
    goals: profile.goals,
    stuck_point: profile.stuckPoint,
    win_looks_like: profile.winLooksLike,
    core_value: profile.coreValue,
    scenario: profile.scenario,
  });

  const parsed = parsePersonaJson(raw);

  // Cheap shape check so the UI never renders a half-persona.
  if (
    !parsed.name ||
    !parsed.scenario_outcome ||
    !Array.isArray(parsed.personality_traits) ||
    !Array.isArray(parsed.key_lessons)
  ) {
    throw new Error("Persona JSON missing required fields");
  }

  // Attach grounding server-side (not LLM-generated) so the chat layer
  // can refer to verbatim user facts without trusting the model to echo them.
  parsed.grounding = {
    nickname: profile.nickname?.trim() || undefined,
    stuck_point: profile.stuckPoint,
    win_looks_like: profile.winLooksLike,
    core_value: profile.coreValue,
  };

  return parsed;
}
