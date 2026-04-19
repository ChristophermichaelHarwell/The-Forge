"use client";

import Link from "next/link";

const cards = [
  {
    slug: "struggle",
    icon: "⚠️",
    title: "I'm Struggling",
    description: "Immediate help for temptation, relapse thoughts, or spiritual drift.",
    className:
      "border-red-900/70 bg-gradient-to-br from-red-950/50 via-black to-yellow-950/30 hover:border-yellow-600/60 hover:bg-red-950/60",
    iconWrapClass:
      "bg-red-900/40 border border-yellow-700/50 text-yellow-200",
    titleClass: "text-red-100",
    textClass: "text-red-50/80",
  },
  {
    slug: "sleep",
    icon: "😴",
    title: "I Can't Sleep",
    description: "Grounding help for racing thoughts, restlessness, and late-night spirals.",
    className:
      "border-indigo-900/70 bg-gradient-to-br from-indigo-950/50 via-black to-blue-950/30 hover:border-blue-500/60 hover:bg-indigo-950/60",
    iconWrapClass:
      "bg-indigo-900/40 border border-blue-700/50 text-blue-200",
    titleClass: "text-indigo-100",
    textClass: "text-indigo-50/80",
  },
  {
    slug: "guidance",
    icon: "🧭",
    title: "Guidance",
    description: "Call to action, grounded direction, and prayer for others in need.",
    className:
      "border-stone-600/40 bg-gradient-to-br from-stone-900 via-stone-950 to-amber-950/20 hover:border-amber-300/40 hover:bg-stone-900/80",
    iconWrapClass:
      "bg-stone-800/60 border border-amber-200/20 text-amber-100",
    titleClass: "text-stone-100",
    textClass: "text-stone-200/80",
  },
  {
    slug: "growth",
    icon: "🌿",
    title: "I Want to Grow",
    description: "Wisdom, discipline, maturity, and real-world Christian formation.",
    className:
      "border-emerald-900/70 bg-gradient-to-br from-emerald-950/50 via-black to-green-950/30 hover:border-green-500/60 hover:bg-emerald-950/60",
    iconWrapClass:
      "bg-emerald-900/40 border border-green-700/50 text-green-100",
    titleClass: "text-emerald-100",
    textClass: "text-green-50/80",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight">Forge</h1>
          <p className="mt-3 text-lg text-neutral-300">Faith under pressure.</p>
          <p className="mt-2 text-sm text-neutral-400">
            Real-time biblical support for struggle, guidance, rest, and growth.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.slug}
              href={`/mode/${card.slug}`}
              className={`rounded-2xl border p-5 transition duration-200 ${card.className}`}
            >
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${card.iconWrapClass}`}
              >
                {card.icon}
              </div>

              <h2 className={`mt-4 text-xl font-semibold ${card.titleClass}`}>
                {card.title}
              </h2>

              <p className={`mt-2 text-sm leading-6 ${card.textClass}`}>
                {card.description}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
          <h3 className="text-lg font-semibold">What this is</h3>
          <p className="mt-2 text-sm leading-6 text-neutral-300">
            Forge is not just a devotional reader. It is a sponsor-style support
            tool built for the moment when your mind is tired, pulled, confused,
            restless, or drifting.
          </p>
        </div>
      </div>
    </main>
  );
}