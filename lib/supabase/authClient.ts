import type { AuthSessionState } from "@/types";
import { supabaseBrowser } from "./client";

function toSessionState(session: {
  access_token?: string;
  user?: { id?: string } | null;
} | null): AuthSessionState | null {
  if (!session?.access_token || !session.user?.id) {
    return null;
  }
  return {
    accessToken: session.access_token,
    userId: session.user.id,
  };
}

/**
 * Ensure there is an authenticated browser session.
 * Uses anonymous auth to keep onboarding frictionless.
 */
export async function ensureBrowserAuthSession(): Promise<AuthSessionState> {
  const supabase = supabaseBrowser();

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();
  if (sessionError) {
    throw new Error(`Failed to read auth session: ${sessionError.message}`);
  }

  const existing = toSessionState(session);
  if (existing) {
    return existing;
  }

  const { data, error } = await supabase.auth.signInAnonymously({
    options: {
      data: {
        source: "futureyou-web",
      },
    },
  });

  if (error) {
    throw new Error(`Failed to sign in anonymously: ${error.message}`);
  }

  const created = toSessionState(data.session);
  if (!created) {
    throw new Error("Supabase did not return a usable auth session");
  }

  return created;
}
