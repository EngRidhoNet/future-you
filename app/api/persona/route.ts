import { NextRequest, NextResponse } from "next/server";
import { generatePersona } from "@/lib/langchain/chains/personaChain";
import { assertModelEnv } from "@/lib/langchain/model";
import { rateLimiter } from "@/lib/utils/rateLimiter";
import { requireSupabaseUser } from "@/lib/supabase/server";
import {
  getBearerToken,
  saveProfileAndSession,
} from "@/lib/supabase/persistence";
import type { UserProfile } from "@/types";

export const runtime = "nodejs";

interface PersonaRequest extends Partial<UserProfile> {
  sessionId?: string;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { success } = await rateLimiter.limit(ip);
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const accessToken = getBearerToken(req.headers.get("authorization"));
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    assertModelEnv();
    const body = (await req.json()) as PersonaRequest;

    if (
      !body.age ||
      !body.job ||
      !body.goals ||
      !body.stuckPoint ||
      !body.winLooksLike ||
      !body.coreValue ||
      !body.scenario ||
      !body.sessionId
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const { user, client } = await requireSupabaseUser(accessToken);
    const profile = {
      age: body.age,
      nickname: body.nickname?.trim() || undefined,
      job: body.job,
      goals: body.goals,
      stuckPoint: body.stuckPoint,
      winLooksLike: body.winLooksLike,
      coreValue: body.coreValue,
      scenario: body.scenario,
    } as UserProfile;

    const persona = await generatePersona(profile);

    await saveProfileAndSession({
      client,
      userId: user.id,
      sessionId: body.sessionId,
      profile,
      persona,
    });

    return NextResponse.json({ persona });
  } catch (error) {
    console.error("Persona generation failed:", error);
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : "Failed to generate persona";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
