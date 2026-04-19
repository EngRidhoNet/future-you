import { ChatOpenAI } from "@langchain/openai";

/**
 * Qwen via NVIDIA NIM.
 *
 * NIM exposes an OpenAI-compatible /v1/chat/completions endpoint, so we can
 * use ChatOpenAI with a custom baseURL. No custom adapter needed.
 *
 * The exact model slug varies by catalog — we read it from NVIDIA_MODEL_ID
 * so we can correct it without a code change. Verify against your NIM
 * catalog (e.g. "qwen/qwen3-235b-a22b", "qwen/qwen2.5-coder-32b-instruct").
 *
 * Non-standard OpenAI params (top_p beyond 1, thinking mode toggles) go
 * through modelKwargs, not the root constructor options.
 */
function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

const syncMaxTokens = parsePositiveInt(process.env.NVIDIA_MAX_TOKENS, 16384);
const chatMaxTokens = parsePositiveInt(process.env.NVIDIA_CHAT_MAX_TOKENS, 512);

const common = {
  apiKey: process.env.NVIDIA_API_KEY ?? "",
  model: process.env.NVIDIA_MODEL_ID ?? "qwen/qwen3.5-122b-a10b",
  configuration: {
    baseURL: process.env.NVIDIA_BASE_URL ?? "https://integrate.api.nvidia.com/v1",
  },
  // Non-standard params go through modelKwargs so the OpenAI SDK
  // passes them through to NIM verbatim.
  modelKwargs: {
    top_p: 0.95,
  },
};

// Chat: thinking mode off — it adds seconds of latency and encourages
// long, essay-like replies. We want short, in-character messages.
export const qwenModel = new ChatOpenAI({
  ...common,
  maxTokens: chatMaxTokens,
  modelKwargs: {
    ...common.modelKwargs,
    chat_template_kwargs: { enable_thinking: false },
  },
  temperature: 0.8,
  streaming: true,
});

export const qwenModelSync = new ChatOpenAI({
  ...common,
  maxTokens: Math.min(syncMaxTokens, 2048),
  modelKwargs: {
    ...common.modelKwargs,
    chat_template_kwargs: { enable_thinking: false },
  },
  temperature: 0.7,
  streaming: false,
});

/** Call this at API entry to fail fast with a clear error. */
export function assertModelEnv() {
  requireEnv("NVIDIA_API_KEY");
}
