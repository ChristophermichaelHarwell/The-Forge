"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ModeConfig = {
  title: string;
  subtitle: string;
  placeholder: string;
  quickPrompt: string;
  eyebrow: string;
  helperText: string;
  shellClass: string;
  headerBarClass: string;
  buttonClass: string;
  secondaryButtonClass: string;
  inputClass: string;
};

const MODES: Record<string, ModeConfig> = {
  struggle: {
    title: "I'm Struggling",
    subtitle: "Interrupt the pattern before it grows.",
    placeholder:
      "What is happening right now? What are you tempted to do or justify?",
    quickPrompt:
      "I'm feeling tempted and close to slipping. Help me right now.",
    eyebrow: "Warning / Interruption",
    helperText:
      "This space is for real-time interruption when your thoughts start negotiating with something destructive.",
    shellClass:
      "border-red-900 bg-gradient-to-b from-black via-red-950/30 to-yellow-950/20",
    headerBarClass: "border-yellow-700/40 bg-black/30",
    buttonClass: "bg-red-700 text-white hover:bg-red-600",
    secondaryButtonClass:
      "border border-yellow-600 bg-yellow-950/40 text-yellow-200 hover:bg-yellow-900/50",
    inputClass:
      "w-full rounded-2xl border border-red-900/60 bg-black/70 p-4 text-sm text-red-50 outline-none placeholder:text-red-200/40 focus:border-yellow-600",
  },

  sleep: {
    title: "I Can't Sleep",
    subtitle: "Slow the spiral and settle your mind.",
    placeholder: "What is keeping you awake right now?",
    quickPrompt:
      "I can't sleep and my mind is running. Help me settle down.",
    eyebrow: "Rest / Night Watch",
    helperText:
      "This space is for racing thoughts, nighttime restlessness, and late-hour mental drift.",
    shellClass:
      "border-indigo-950 bg-gradient-to-b from-black via-indigo-950/30 to-blue-950/20",
    headerBarClass: "border-indigo-700/40 bg-black/30",
    buttonClass: "bg-indigo-600 text-white hover:bg-indigo-500",
    secondaryButtonClass:
      "border border-blue-700 bg-blue-950/40 text-blue-200 hover:bg-blue-900/50",
    inputClass:
      "w-full rounded-2xl border border-indigo-900/60 bg-black/70 p-4 text-sm text-indigo-50 outline-none placeholder:text-indigo-200/40 focus:border-blue-500",
  },

  guidance: {
    title: "Guidance",
    subtitle:
      "Seek wise action, grounded direction, and prayer for others in need.",
    placeholder: "What needs wise action right now, or who is on your heart?",
    quickPrompt:
      "I need grounded guidance for what to do next, or how to pray for someone who is struggling.",
    eyebrow: "Discernment / Intercession",
    helperText:
      "This space is for next steps, practical discernment, and prayerful concern for someone else who may be struggling.",
    shellClass:
      "border-stone-400/20 bg-gradient-to-b from-stone-950 via-amber-950/10 to-stone-900",
    headerBarClass: "border-stone-500/30 bg-black/20",
    buttonClass: "bg-stone-200 text-stone-900 hover:bg-stone-100",
    secondaryButtonClass:
      "border border-stone-500/40 bg-amber-100/10 text-stone-200 hover:bg-amber-100/20",
    inputClass:
      "w-full rounded-2xl border border-stone-600/40 bg-black/30 p-4 text-sm text-stone-100 outline-none placeholder:text-stone-300/40 focus:border-amber-300/40",
  },

  growth: {
    title: "I Want to Grow",
    subtitle:
      "Sit with wisdom. Grow in discipline, maturity, and faithfulness.",
    placeholder: "Where do you want to grow right now?",
    quickPrompt:
      "I want to grow in discipline, consistency, and wisdom. Give me a grounded next step.",
    eyebrow: "Wisdom / Formation",
    helperText:
      "This space is for deeper formation: character, discipline, theology, and faithful real-world application.",
    shellClass:
      "border-emerald-900 bg-gradient-to-b from-black via-emerald-950/30 to-green-950/20",
    headerBarClass: "border-emerald-700/40 bg-black/30",
    buttonClass: "bg-emerald-700 text-white hover:bg-emerald-600",
    secondaryButtonClass:
      "border border-green-700 bg-green-950/40 text-green-100 hover:bg-green-900/50",
    inputClass:
      "w-full rounded-2xl border border-emerald-900/60 bg-black/50 p-4 text-sm text-green-50 outline-none placeholder:text-green-200/40 focus:border-green-500",
  },
};

function getLoadingText(slug: string, loading: boolean) {
  if (!loading) return "Quick Help";

  switch (slug) {
    case "struggle":
      return "Interrupting...";
    case "sleep":
      return "Settling...";
    case "guidance":
      return "Considering...";
    case "growth":
      return "Reflecting...";
    default:
      return "Working...";
  }
}

function getTypingText(slug: string) {
  switch (slug) {
    case "struggle":
      return "Forge is interrupting the spiral";
    case "sleep":
      return "Forge is helping your mind settle";
    case "guidance":
      return "Forge is considering the next wise step";
    case "growth":
      return "Forge is reflecting with you";
    default:
      return "Forge is typing";
  }
}

function getStarterPrompt(slug: string) {
  switch (slug) {
    case "struggle":
      return "What are you starting to justify?";
    case "sleep":
      return "What thought will not let you rest?";
    case "guidance":
      return "Who or what needs wise care right now?";
    case "growth":
      return "What kind of person are you trying to become?";
    default:
      return "";
  }
}

function getUserBubbleClass(slug: string) {
  switch (slug) {
    case "struggle":
      return "ml-auto max-w-[85%] rounded-2xl border border-red-700/50 bg-red-900/30 px-4 py-3 text-sm leading-7 text-red-50";
    case "sleep":
      return "ml-auto max-w-[85%] rounded-2xl border border-indigo-700/50 bg-indigo-900/30 px-4 py-3 text-sm leading-7 text-indigo-50";
    case "guidance":
      return "ml-auto max-w-[85%] rounded-2xl border border-stone-500/40 bg-stone-800/40 px-4 py-3 text-sm leading-7 text-stone-100";
    case "growth":
      return "ml-auto max-w-[85%] rounded-2xl border border-emerald-700/50 bg-emerald-900/30 px-4 py-3 text-sm leading-7 text-green-50";
    default:
      return "ml-auto max-w-[85%] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-7 text-white";
  }
}

function getAssistantBubbleClass(slug: string) {
  switch (slug) {
    case "struggle":
      return "mr-auto max-w-[85%] rounded-2xl border border-yellow-700/50 bg-gradient-to-br from-red-950/40 to-yellow-950/20 px-4 py-3 text-sm leading-7 text-red-50";
    case "sleep":
      return "mr-auto max-w-[85%] rounded-2xl border border-indigo-700/50 bg-gradient-to-br from-indigo-950/40 to-blue-950/20 px-4 py-3 text-sm leading-7 text-indigo-50";
    case "guidance":
      return "mr-auto max-w-[85%] rounded-2xl border border-stone-500/30 bg-gradient-to-br from-stone-900 to-amber-950/10 px-4 py-3 text-sm leading-7 text-stone-100";
    case "growth":
      return "mr-auto max-w-[85%] rounded-2xl border border-emerald-700/50 bg-gradient-to-br from-emerald-950/40 to-green-950/20 px-4 py-3 text-sm leading-7 text-green-50";
    default:
      return "mr-auto max-w-[85%] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-7 text-white";
  }
}

function getMessageAnimationStyle(index: number) {
  return {
    animation: "fadeSlideUp 350ms ease-out",
    animationDelay: `${Math.min(index * 40, 180)}ms`,
    animationFillMode: "both" as const,
  };
}

export default function ModePage() {
  const params = useParams();
  const rawSlug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const slug = typeof rawSlug === "string" ? rawSlug : "struggle";

  const mode = useMemo(() => MODES[slug] ?? MODES.struggle, [slug]);

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const threadRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function resizeTextarea() {
  const el = textareaRef.current;
  if (!el) return;

  el.style.height = "0px";
  const nextHeight = Math.min(el.scrollHeight, 220);
  el.style.height = `${nextHeight}px`;
}
  
  useEffect(() => {
  bottomRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "end",
  });
}, [messages, loading]);

useEffect(() => {
  resizeTextarea();
}, [input]);

  async function sendPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    const recentHistory = nextMessages.slice(-8);

    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode: slug,
          message: trimmed,
          history: recentHistory,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Something went wrong.");
      }

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply ?? "Forge didn’t return a response.",
      };

      setMessages((prev) => [...prev, assistantMessage].slice(-12));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to get a response.";
      setError(message);

      setMessages((prev) =>
        [
          ...prev,
          {
            role: "assistant",
            content: "Something went wrong. Try again.",
          },
        ].slice(-12)
      );
    } finally {
      setLoading(false);
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  }

  async function submitCurrentInput() {
    if (!input.trim()) return;
    await sendPrompt(input.trim());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitCurrentInput();
  }

  async function handleQuickHelp() {
    await sendPrompt(mode.quickPrompt);
  }

  function clearConversation() {
  setMessages([]);
  setError("");
  setInput("");
  requestAnimationFrame(() => {
    resizeTextarea();
    textareaRef.current?.focus();
  });
}

  return (
    <main className="h-screen overflow-hidden bg-neutral-950 px-4 py-4 text-white sm:px-6">
      <style jsx>{`
  @keyframes fadeSlideUp {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`}</style>
      <div className="mx-auto flex h-full max-w-4xl flex-col">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-block text-sm text-neutral-400 hover:text-white"
          >
            ← Back to home
          </Link>

          {messages.length > 0 ? (
            <button
              onClick={clearConversation}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              Clear conversation
            </button>
          ) : null}
        </div>

        <div
          className={`flex min-h-0 flex-1 flex-col rounded-3xl border ${mode.shellClass}`}
        >
          <div
            className={`shrink-0 rounded-t-3xl border-b p-5 ${mode.headerBarClass}`}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">
              {mode.eyebrow}
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{mode.title}</h1>
            <p className="mt-2 text-neutral-200">{mode.subtitle}</p>
            <p className="mt-3 text-sm leading-6 text-neutral-300">
              {mode.helperText}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={handleQuickHelp}
                disabled={loading}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${mode.buttonClass}`}
              >
                {getLoadingText(slug, loading)}
              </button>

              {slug === "struggle" ? (
                <button
                  onClick={() =>
                    sendPrompt(
                      "Stop. I'm close to making a bad decision and need immediate help."
                    )
                  }
                  disabled={loading}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${mode.secondaryButtonClass}`}
                >
                  Stop Me
                </button>
              ) : null}
            </div>
          </div>

          <div
            ref={threadRef}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
          >
            {messages.length === 0 && !loading ? (
              <div className="flex h-full items-center justify-center">
                <div className="max-w-xl rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-center text-sm leading-7 text-white/65">
                  <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                    Start here
                  </p>
                  <p className="mt-3">{getStarterPrompt(slug)}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message, index) => (
  <div
    key={`${message.role}-${index}`}
    style={getMessageAnimationStyle(index)}
    className={
      message.role === "user"
        ? getUserBubbleClass(slug)
        : getAssistantBubbleClass(slug)
    }
  >
                    <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-white/40">
                      {message.role === "user" ? "You" : "Forge"}
                    </p>
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  </div>
                ))}

                {loading ? (
                  <div className={getAssistantBubbleClass(slug)}>
                    <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-white/40">
                      Forge
                    </p>
                    <div className="whitespace-pre-wrap">
                      {getTypingText(slug)}
                      <span className="animate-pulse">...</span>
                    </div>
                  </div>
                ) : null}

                <div ref={bottomRef} />
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-white/10 bg-neutral-950/85 p-4 backdrop-blur sm:p-5">
            {error ? (
              <div className="mb-3 rounded-2xl border border-red-800 bg-red-950/40 p-4">
                <h2 className="text-sm font-semibold text-red-300">Error</h2>
                <p className="mt-1 text-sm text-red-200">{error}</p>
              </div>
            ) : null}

            <form onSubmit={handleSubmit}>
              <label className="mb-2 block text-sm text-neutral-300">
                Tell Forge what is happening:
              </label>

              <textarea
  ref={textareaRef}
  value={input}
  onChange={(e) => setInput(e.target.value)}
  disabled={loading}
  onKeyDown={(e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      if (!loading && input.trim()) {
        void submitCurrentInput();
      }
    }
  }}
  placeholder={mode.placeholder}
  rows={1}
  className={`${mode.inputClass} max-h-[220px] min-h-[56px] resize-none overflow-y-auto disabled:cursor-not-allowed disabled:opacity-60`}
/>

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs leading-5 text-white/45">
                  Press Enter to send. Shift + Enter for a new line.
                </p>

                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${mode.buttonClass}`}
                >
                  {loading ? "Thinking..." : "Send"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}