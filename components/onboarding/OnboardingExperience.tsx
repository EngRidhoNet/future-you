"use client";

import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { CrossroadsScene } from "@/components/three/CrossroadsScene";
import { NarrativeText } from "./NarrativeText";
import { OnboardingFlow } from "./OnboardingFlow";

export function OnboardingExperience() {
  const currentAct = useAppStore((state) => state.currentAct);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#020712]">
      <CrossroadsScene act={currentAct} />

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(170deg,rgba(2,7,18,0.06)_0%,rgba(2,7,18,0.74)_68%,rgba(2,7,18,0.9)_100%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-between gap-8 px-4 py-6 sm:px-8 sm:py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,500px)] lg:items-center lg:gap-12">
        <section className="pt-8 sm:pt-10 lg:pt-0">
          <NarrativeText act={currentAct} />
        </section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="rounded-[2rem] border border-white/15 bg-white/82 shadow-[0_26px_72px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <OnboardingFlow />
        </motion.section>
      </div>
    </main>
  );
}
