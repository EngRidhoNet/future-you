import { createClient, type User } from "@supabase/supabase-js";

type ServerEnvName =
  | "NEXT_PUBLIC_SUPABASE_URL"
  | "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  | "SUPABASE_SERVICE_ROLE_KEY";

function readEnv(name: ServerEnvName): string | null {
  return process.env[name] ?? null;
}

function requireEnv(name: Exclude<ServerEnvName, "SUPABASE_SERVICE_ROLE_KEY">): string {
  const value = readEnv(name);
  if (!value) {
    throw new Error(`Missing env var: ${name}`);
  }
  return value;
}

/**
 * Server-only Supabase client with the service role key.
 * NEVER import this from a client component.
 */
export function supabaseServer() {
  const serviceRoleKey = readEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) {
    throw new Error(
      "Missing env var: SUPABASE_SERVICE_ROLE_KEY (required for service role access)"
    );
  }

  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Build a server-side client that acts as an authenticated user.
 * We pass the user's bearer token so Row Level Security (RLS) applies.
 */
export function supabaseServerForUser(accessToken: string) {
  const publishableKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    publishableKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    }
  );
}

export async function requireSupabaseUser(accessToken: string): Promise<{
  user: User;
  client: ReturnType<typeof supabaseServerForUser>;
}> {
  const client = supabaseServerForUser(accessToken);
  const {
    data: { user },
    error,
  } = await client.auth.getUser();

  if (error || !user) {
    throw new Error("Unauthorized");
  }

  return { user, client };
}
