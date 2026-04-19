"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

type ChatMode = "support" | "debate";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const starterMessages: Record<ChatMode, ChatMessage[]> = {
  support: [
    {
      role: "assistant",
      content:
        "I’m here with you. Tell me what’s been heavy today, and we’ll take it one step at a time.",
    },
  ],
  debate: [
    {
      role: "assistant",
      content:
        "Present your idea, belief, or question, and I’ll help challenge it thoughtfully and respectfully.",
    },
  ],
};

export default function CompanionChat() {
  const [mode, setMode] = useState<ChatMode>("support");
  const [messages, setMessages] = useState<ChatMessage[]>(starterMessages.support);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const placeholder = useMemo(() => {
    return mode === "support"
      ? "Type what you’re going through..."
      : "Type an idea you want to examine or debate...";
  }, [mode]);

  function switchMode(nextMode: ChatMode) {
    setMode(nextMode);
    setError("");
    setInput("");
    setMessages(starterMessages[nextMode]);
  }

  async function sendMessage(e?: FormEvent) {
    e?.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          message: trimmed,
          mode,
          history: messages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to get response.");
      }

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply || "I’m sorry, I couldn’t generate a reply.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your message."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleQuickPrompt(text: string) {
    setInput(text);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 shadow-lg">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">AI Companion</h2>
          <p className="text-sm text-white/70">
            Choose support when you need care. Choose debate when you want your thinking challenged.
          </p>
        </div>

        <div className="flex rounded-2xl bg-white/10 p-1">
          <button
            type="button"
            onClick={() => switchMode("support")}
            className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
              mode === "support"
                ? "bg-white text-black"
                : "text-white/80 hover:bg-white/10"
            }`}
          >
            Support
          </button>
          <button
            type="button"
            onClick={() => switchMode("debate")}
            className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
              mode === "debate"
                ? "bg-white text-black"
                : "text-white/80 hover:bg-white/10"
            }`}
          >
            Debate
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {mode === "support" ? (
          <>
            <button
              type="button"
              onClick={() => handleQuickPrompt("I’m struggling today and need some encouragement.")}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/15"
            >
              I’m struggling
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("Can you help me pray about what I’m facing?")}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/15"
            >
              Help me pray
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("I messed up again and feel discouraged.")}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/15"
            >
              I messed up again
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => handleQuickPrompt("Challenge this belief: suffering always means God is disappointed in me.")}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/15"
            >
              Challenge a belief
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("Give me the strongest counterargument to my idea.")}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/15"
            >
              Strongest counterargument
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt("Help me test whether my reasoning is weak or emotional.")}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-sm text-white/85 hover:bg-white/15"
            >
              Test my reasoning
            </button>
          </>
        )}
      </div>

      <div className="min-h-[420px] rounded-3xl border border-white/10 bg-black/20 p-4">
        <div className="flex flex-col gap-3">
          {messages.map((message, index) => {
            const isUser = message.role === "user";

            return (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 shadow ${
                  isUser
                    ? "ml-auto bg-white text-black"
                    : "bg-white/10 text-white"
                }`}
              >
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide opacity-70">
                  {isUser ? "You" : mode === "support" ? "Companion" : "Debate Partner"}
                </div>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            );
          })}

          {loading && (
            <div className="max-w-[85%] rounded-2xl bg-white/10 px-4 py-3 text-sm text-white shadow">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide opacity-70">
                {mode === "support" ? "Companion" : "Debate Partner"}
              </div>
              <p>Thinking...</p>
            </div>
          )}
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <form onSubmit={sendMessage} className="flex flex-col gap-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-white/30"
        />

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-white/50">
            {mode === "support"
              ? "Encouraging, calm, faith-aware conversation."
              : "Respectful challenge, logic, and counterpoints."}
          </p>

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}