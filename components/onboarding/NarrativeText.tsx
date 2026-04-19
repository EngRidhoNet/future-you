"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { SceneAct } from "@/types";

const ACT_COPY: Record<
  SceneAct,
  { label: string; title: string; body: string; cue: string }
> = {
  1: {
    label: "Act I",
    title: "The Crossroads",
    body: "Kamu berdiri di persimpangan keputusan. Ceritakan siapa dirimu hari ini sebelum melihat masa depanmu.",
    cue: "Isi profil dasar untuk membuka jalur cerita.",
  },
  2: {
    label: "Act II",
    title: "The Path",
    body: "Arah mulai terbentuk. Semakin jujur tujuanmu, semakin tajam persona masa depan yang muncul.",
    cue: "Jelaskan ambisi dan ketakutanmu secara spesifik.",
  },
  3: {
    label: "Act III",
    title: "Arrival",
    body: "Gerbang percakapan terbuka. Versi dirimu lima tahun ke depan siap menjawab dengan nada dan pelajaran yang personal.",
    cue: "Pilih skenario lalu mulai percakapan lintas waktu.",
  },
};

export function NarrativeText({ act }: { act: SceneAct }) {
  const content = ACT_COPY[act];

  return (
    <div className="max-w-xl text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key={act}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-4"
        >
          <p className="inline-flex rounded-full border border-cyan-200/40 bg-cyan-200/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/90">
            {content.label}
          </p>

          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            {content.title}
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-slate-100/90 sm:text-lg">
            {content.body}
          </p>

          <p className="text-sm text-cyan-100/70">{content.cue}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
