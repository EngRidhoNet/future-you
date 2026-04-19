"use client";

import { motion } from "framer-motion";
import type { FuturePersona } from "@/types";

export function PersonaCard({
  persona,
  onClose,
}: {
  persona: FuturePersona;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 flex flex-col gap-4"
      >
        <div>
          <p className="text-xs uppercase tracking-widest text-purple-500">
            Future self
          </p>
          <h2 className="text-xl font-semibold mt-1">
            {persona.name}, {persona.age}
          </h2>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">
          {persona.scenario_outcome}
        </p>

        <div>
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-1.5">
            Traits
          </p>
          <div className="flex flex-wrap gap-1.5">
            {persona.personality_traits.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 text-xs rounded-full bg-purple-50 text-purple-700 border border-purple-100"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-1.5">
            Lessons
          </p>
          <ul className="space-y-1.5">
            {persona.key_lessons.map((l) => (
              <li key={l} className="text-sm text-gray-700">
                — {l}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={onClose}
          className="mt-2 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200"
        >
          Close
        </button>
      </motion.div>
    </motion.div>
  );
}
