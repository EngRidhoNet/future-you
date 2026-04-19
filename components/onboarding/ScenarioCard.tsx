"use client";

interface Props {
  title: string;
  blurb: string;
  selected: boolean;
  onSelect: () => void;
}

export function ScenarioCard({ title, blurb, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`text-left p-4 rounded-2xl border transition-all ${
        selected
          ? "border-purple-400 bg-purple-50/70 shadow-sm"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <p className="font-semibold text-gray-900">{title}</p>
      <p className="text-sm text-gray-500 mt-1">{blurb}</p>
    </button>
  );
}
