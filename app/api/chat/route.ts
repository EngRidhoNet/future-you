import { NextRequest } from "next/server";
import { createConversationChain } from "@/lib/langchain/chains/conversationChain";
import { assertModelEnv } from "@/lib/langchain/model";
import { rateLimiter } from "@/lib/utils/rateLimiter";
import { requireSupabaseUser } from "@/lib/supabase/server";
import { getBearerToken, saveChatMessage } from "@/lib/supabase/persistence";
import type { FuturePersona } from "@/types";

// LangChain + Node crypto utils need the Node runtime, not Edge.
export const runtime = "nodejs";

interface ChatRequest {
  message: string;
  sessionId: string;
  persona: FuturePersona;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { success } = await rateLimiter.limit(ip);
  if (!success) {
    return new Response("Rate limited", { status: 429 });
  }

  try {
    const accessToken = getBearerToken(req.headers.get("authorization"));
    if (!accessToken) {
      return new Response("Unauthorized", { status: 401 });
    }

    assertModelEnv();
    const { message, sessionId, persona } = (await req.json()) as ChatRequest;

    if (!message || !sessionId || !persona) {
      return new Response("Missing required fields", { status: 400 });
    }

    const { user, client } = await requireSupabaseUser(accessToken);
    const modelId = process.env.NVIDIA_MODEL_ID ?? "qwen/qwen3.5-122b-a10b";

    await saveChatMessage({
      client,
      userId: user.id,
      sessionId,
      role: "user",
      content: message,
      model: modelId,
    });

    const { chain, getStaticVars } = createConversationChain(persona);

    // RunnableWithMessageHistory loads history from Upstash via sessionId,
    // streams the LLM response, and appends the exchange back when done.
    const stream = await chain.stream(
      { input: message, ...getStaticVars() },
      { configurable: { sessionId } }
    );

    const encoder = new TextEncoder();
    const transformStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let aiText = "";

        try {
          for await (const chunk of stream) {
            // AIMessageChunk | string depending on chain output
            const text =
              typeof chunk === "string"
                ? chunk
                : typeof chunk?.content === "string"
                ? chunk.content
                : "";
            if (text) {
              aiText += text;
              controller.enqueue(encoder.encode(text));
            }
          }

          const trimmed = aiText.trim();
          if (trimmed) {
            await saveChatMessage({
              client,
              userId: user.id,
              sessionId,
              role: "assistant",
              content: trimmed,
              model: modelId,
            });
          }

          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(transformStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    if (error instanceof Error && error.message === "Unauthorized") {
      return new Response("Unauthorized", { status: 401 });
    }
    return new Response("Internal server error", { status: 500 });
  }
}
