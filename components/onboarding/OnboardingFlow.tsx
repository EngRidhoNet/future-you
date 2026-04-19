"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ensureBrowserAuthSession } from "@/lib/supabase/authClient";
import { useAppStore } from "@/store/useAppStore";
import { ScenarioCard } from "./ScenarioCard";
import type { UserProfile } from "@/types";

const TOTAL_STEPS = 8;
const LAST_STEP = TOTAL_STEPS - 1;

// Map each step to one of the three narrative acts driving the Three.js scene.
// Act 1 (identity): age, nickname, job. Act 2 (depth): goals, stuck, win, value.
// Act 3 (choice): scenario.
function stepToAct(step: number): 1 | 2 | 3 {
  if (step <= 2) return 1;
  if (step <= 6) return 2;
  return 3;
}

export function OnboardingFlow() {
  const router = useRouter();
  const {
    profile,
    setProfile,
    setPersona,
    ensureSessionId,
    currentAct,
    setCurrentAct,
    authSession,
    setAuthSession,
  } = useAppStore();
  const [step, setStep] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = () => setStep((s) => Math.min(s + 1, LAST_STEP));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const canAdvance = (() => {
    if (step === 0) return profile.age.trim().length > 0;
    if (step === 1) return true; // nickname optional
    if (step === 2) return profile.job.trim().length > 0;
    if (step === 3) return profile.goals.trim().length > 0;
    if (step === 4) return profile.stuckPoint.trim().length > 0;
    if (step === 5) return profile.winLooksLike.trim().length > 0;
    if (step === 6) return profile.coreValue.trim().length > 0;
    return true;
  })();

  useEffect(() => {
    const act = stepToAct(step);
    if (currentAct !== act) {
      setCurrentAct(act);
    }
  }, [currentAct, setCurrentAct, step]);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const session = await ensureBrowserAuthSession();
        if (!alive) return;
        setAuthSession(session);
      } catch (e) {
        if (!alive) return;
        setError(
          e instanceof Error
            ? e.message
            : "Could not initialize authenticated session"
        );
      }
    })();

    return () => {
      alive = false;
    };
  }, [setAuthSession]);

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const session = authSession ?? (await ensureBrowserAuthSession());
      setAuthSession(session);

      const sessionId = ensureSessionId();

      const res = await fetch("/api/persona", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ ...profile, sessionId }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }
      const { persona } = (await res.json()) as {
        persona: Parameters<typeof setPersona>[0];
      };
      setPersona(persona);
      router.push("/chat");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const scenarios: Array<{
    value: UserProfile["scenario"];
    title: string;
    blurb: string;
  }> = [
    {
      value: "current",
      title: "Stay the course",
      blurb: "Keep walking the path you're on. See where it leads.",
    },
    {
      value: "career",
      title: "Change careers",
      blurb: "A bold pivot. New field, new rhythm.",
    },
    {
      value: "business",
      title: "Start a business",
      blurb: "Build something of your own from zero.",
    },
  ];

  return (
    <>
    <AnimatePresence>
      {loading && <CallingOverlay />}
    </AnimatePresence>
    <div className="max-w-lg mx-auto w-full px-6 py-12 flex flex-col gap-8">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= step ? "bg-purple-500" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col gap-4"
        >
          {step === 0 && (
            <Field
              label="How old are you today?"
              sub="We'll speak to you from 5 years ahead."
            >
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                className="input"
                value={profile.age}
                onChange={(e) => setProfile({ age: e.target.value })}
                placeholder="e.g. 27"
                autoFocus
              />
            </Field>
          )}

          {step === 1 && (
            <Field
              label="What should future-you call you?"
              sub="Optional. A nickname, your first name, or nothing at all."
            >
              <input
                className="input"
                value={profile.nickname ?? ""}
                onChange={(e) => setProfile({ nickname: e.target.value })}
                placeholder="Skip if you'd rather stay just 'you'"
                autoFocus
              />
            </Field>
          )}

          {step === 2 && (
            <Field label="What do you do right now?">
              <input
                className="input"
                value={profile.job}
                onChange={(e) => setProfile({ job: e.target.value })}
                placeholder="Your job, studies, or main focus"
                autoFocus
              />
            </Field>
          )}

          {step === 3 && (
            <Field
              label="What are you chasing?"
              sub="Dreams and ambitions you're walking toward."
            >
              <textarea
                className="input min-h-[110px] resize-none"
                value={profile.goals}
                onChange={(e) => setProfile({ goals: e.target.value })}
                placeholder="Be specific. Vague in, vague out."
                autoFocus
              />
            </Field>
          )}

          {step === 4 && (
            <Field
              label="What's keeping you stuck right now?"
              sub="The real fear, the recurring doubt, the thing you almost didn't type."
            >
              <textarea
                className="input min-h-[110px] resize-none"
                value={profile.stuckPoint}
                onChange={(e) => setProfile({ stuckPoint: e.target.value })}
                placeholder="e.g. 'Takut kode saya nggak ada yang pakai.'"
                autoFocus
              />
            </Field>
          )}

          {step === 5 && (
            <Field
              label="What does 'winning' actually look like in 5 years?"
              sub="Concrete. A number, a scene, a feeling you can picture."
            >
              <textarea
                className="input min-h-[110px] resize-none"
                value={profile.winLooksLike}
                onChange={(e) => setProfile({ winLooksLike: e.target.value })}
                placeholder="e.g. 'SaaS with 1,000 active users and quiet mornings.'"
                autoFocus
              />
            </Field>
          )}

          {step === 6 && (
            <Field
              label="One thing about you that you never want to lose."
              sub="A value, a habit, a way of seeing things."
            >
              <input
                className="input"
                value={profile.coreValue}
                onChange={(e) => setProfile({ coreValue: e.target.value })}
                placeholder="e.g. 'Rasa penasaran.' or 'Jujur sama diri sendiri.'"
                autoFocus
              />
            </Field>
          )}

          {step === 7 && (
            <Field
              label="Which path do you want to explore?"
              sub="You can try others later."
            >
              <div className="flex flex-col gap-3">
                {scenarios.map((s) => (
                  <ScenarioCard
                    key={s.value}
                    title={s.title}
                    blurb={s.blurb}
                    selected={profile.scenario === s.value}
                    onSelect={() => setProfile({ scenario: s.value })}
                  />
                ))}
              </div>
            </Field>
          )}
        </motion.div>
      </AnimatePresence>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex items-center justify-between gap-3 mt-2">
        <button
          onClick={back}
          disabled={step === 0 || loading}
          className="px-4 py-2 rounded-xl text-gray-500 disabled:opacity-40"
        >
          Back
        </button>
        {step < LAST_STEP ? (
          <button
            onClick={next}
            disabled={!canAdvance}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-white font-medium disabled:opacity-40"
          >
            {step === 1 && !profile.nickname?.trim() ? "Skip" : "Continue"}
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-white font-medium disabled:opacity-60"
          >
            {loading ? "Calling the future…" : "Meet future you"}
          </button>
        )}
      </div>
    </div>
    </>
  );
}

// Persona generation takes ~15–20s on NIM. Without a visible state, that
// gap feels broken. This overlay covers the viewport, blurs the scene,
// and cycles through copy so the user sees progress instead of silence.
const CALLING_LINES = [
  "Menembus lima tahun ke depan…",
  "Mencari dirimu di 2031…",
  "Menjahit kenangan yang belum terjadi…",
  "Membuka gerbang percakapan…",
];

function CallingOverlay() {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLineIndex((i) => (i + 1) % CALLING_LINES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020712]/85 backdrop-blur-md"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-6 text-center text-slate-100">
        <div className="relative h-16 w-16">
          <motion.span
            className="absolute inset-0 rounded-full border border-cyan-200/30"
            animate={{ scale: [1, 1.6, 1], opacity: [0.8, 0, 0.8] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            className="absolute inset-0 rounded-full border border-purple-300/40"
            animate={{ scale: [1, 1.9, 1], opacity: [0.6, 0, 0.6] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeOut",
              delay: 0.7,
            }}
          />
          <motion.span
            className="absolute inset-3 rounded-full bg-gradient-to-br from-purple-400 to-cyan-300"
            animate={{ scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={lineIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45 }}
            className="text-lg font-medium tracking-wide text-slate-100"
          >
            {CALLING_LINES[lineIndex]}
          </motion.p>
        </AnimatePresence>

        <p className="max-w-xs text-xs text-slate-400">
          Ini bisa sampai 20 detik — kami sedang menyusun versi dirimu lima tahun ke depan.
        </p>
      </div>
    </motion.div>
  );
}

function Field({
  label,
  sub,
  children,
}: {
  label: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-base font-semibold text-gray-900">{label}</span>
      {sub && <span className="text-sm text-gray-500">{sub}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}
