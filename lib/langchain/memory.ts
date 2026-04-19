import { Redis } from "@upstash/redis";
import {
  BaseMessage,
  mapChatMessagesToStoredMessages,
  mapStoredMessagesToChatMessages,
  type StoredMessage,
} from "@langchain/core/messages";
import { BaseListChatMessageHistory } from "@langchain/core/chat_history";

/**
 * Upstash-backed chat message history.
 *
 * The spec originally used an in-memory Map keyed by sessionId, which
 * resets on every Vercel cold start — memory would effectively never
 * persist in serverless. We keep last N messages in Redis under a TTL
 * so conversations survive cold starts and expire automatically.
 *
 * Extends BaseListChatMessageHistory so addUserMessage / addAIMessage
 * helpers come for free — we only implement the list primitives.
 */
const hasRedisEnv =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);
const redis = hasRedisEnv ? Redis.fromEnv() : null;
const inMemoryHistory = new Map<string, StoredMessage[]>();
const HISTORY_TTL_SECONDS = 60 * 60 * 24; // 24h
const MAX_MESSAGES = 20;

export class UpstashChatMessageHistory extends BaseListChatMessageHistory {
  lc_namespace = ["futureyou", "chat_history"];

  constructor(private readonly sessionId: string) {
    super();
  }

  private key() {
    return `futureyou:chat:${this.sessionId}`;
  }

  async getMessages(): Promise<BaseMessage[]> {
    if (!redis) {
      const stored = inMemoryHistory.get(this.key()) ?? [];
      return mapStoredMessagesToChatMessages(stored);
    }

    const raw = await redis.lrange<StoredMessage | string>(this.key(), 0, -1);
    const stored: StoredMessage[] = raw.map((entry) =>
      typeof entry === "string" ? (JSON.parse(entry) as StoredMessage) : entry
    );
    return mapStoredMessagesToChatMessages(stored);
  }

  async addMessage(message: BaseMessage): Promise<void> {
    const [stored] = mapChatMessagesToStoredMessages([message]);

    if (!redis) {
      const key = this.key();
      const current = inMemoryHistory.get(key) ?? [];
      const next = [...current, stored].slice(-MAX_MESSAGES);
      inMemoryHistory.set(key, next);
      return;
    }

    await redis.rpush(this.key(), JSON.stringify(stored));
    await redis.ltrim(this.key(), -MAX_MESSAGES, -1);
    await redis.expire(this.key(), HISTORY_TTL_SECONDS);
  }

  async clear(): Promise<void> {
    if (!redis) {
      inMemoryHistory.delete(this.key());
      return;
    }

    await redis.del(this.key());
  }
}

export function getMessageHistory(sessionId: string) {
  return new UpstashChatMessageHistory(sessionId);
}
