import type { SupabaseClient } from "@supabase/supabase-js";
import type { FuturePersona, UserProfile } from "@/types";

export function getBearerToken(authorizationHeader: string | null): string | null {
  if (!authorizationHeader) return null;
  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

export async function saveProfileAndSession({
  client,
  sessionId,
  userId,
  profile,
  persona,
}: {
  client: SupabaseClient;
  sessionId: string;
  userId: string;
  profile: UserProfile;
  persona: FuturePersona;
}) {
  const now = new Date().toISOString();

  const { error: profileError } = await client.from("profiles").upsert(
    {
      id: userId,
      age: profile.age,
      nickname: profile.nickname ?? null,
      job: profile.job,
      goals: profile.goals,
      stuck_point: profile.stuckPoint,
      win_looks_like: profile.winLooksLike,
      core_value: profile.coreValue,
      scenario: profile.scenario,
      updated_at: now,
    },
    { onConflict: "id" }
  );

  if (profileError) {
    throw new Error(`Failed to save profile: ${profileError.message}`);
  }

  const { error: sessionError } = await client.from("chat_sessions").upsert(
    {
      id: sessionId,
      user_id: userId,
      scenario: profile.scenario,
      persona: persona,
      updated_at: now,
      last_activity_at: now,
    },
    { onConflict: "id" }
  );

  if (sessionError) {
    throw new Error(`Failed to save chat session: ${sessionError.message}`);
  }
}

export async function saveChatMessage({
  client,
  sessionId,
  userId,
  role,
  content,
  model,
}: {
  client: SupabaseClient;
  sessionId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
}) {
  const now = new Date().toISOString();

  const { error: messageError } = await client.from("chat_messages").insert({
    session_id: sessionId,
    user_id: userId,
    role,
    content,
    model: model ?? null,
  });

  if (messageError) {
    throw new Error(`Failed to save chat message: ${messageError.message}`);
  }

  const { error: sessionError } = await client
    .from("chat_sessions")
    .update({ updated_at: now, last_activity_at: now })
    .eq("id", sessionId)
    .eq("user_id", userId);

  if (sessionError) {
    throw new Error(`Failed to update chat session timestamp: ${sessionError.message}`);
  }
}
