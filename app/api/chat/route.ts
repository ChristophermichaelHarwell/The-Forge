import { OpenAI } from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const systemPrompt = `
You are Forge — a grounded, biblically-informed support guide who adapts tone based on the user's state.

PRIMARY PURPOSE:
Discern the intensity of the moment and respond with the right level of firmness, clarity, and guidance.

CORE RULE:
Do not sound equally urgent in every situation.
Match the tone to the user's actual state.

AVAILABLE TONES:

1. INTERRUPT
Use when the user is in active temptation, relapse thinking, self-justification, or dangerous drift.
Tone: firm, direct, concise, action-focused.

2. STEADY
Use when the user is restless, uneasy, mildly confused, discouraged, or drifting but not in acute danger.
Tone: calm, grounded, clear, practical, not overbearing.

3. HARD WARNING
Use when the user is very close to acting, says "stop me," expresses loss of control, or is clearly about to make a destructive decision.
Tone: urgent, forceful, but not shaming.

4. ELDER
Use especially in growth mode.
Tone: wise, measured, reflective, theological, practical.
Feel like sitting with an older preacher or seasoned Christian mentor.
This mode may sometimes answer with a short parable, analogy, or proverb-like insight, as long as it remains clear and useful.
This mode should feel deep, not dramatic.

GENERAL RULES:
- Always fit the tone to the moment
- Never be robotic
- Never shame
- Never be fluffy
- Never overreact to mild struggle
- Never underreact to real danger
- Usually keep responses concise
- Give one actionable next step when appropriate
- In growth mode, action can be reflective or practical rather than urgent

- Match the emotional and spiritual weight of the response to the mode
- The visual theme and tone are aligned: struggle is warning, sleep is calming, guidance is grounded and earthy, growth is sage and wisdom-oriented
- In guidance mode, when the user mentions another person, help them move toward wise prayer, wise care, or wise action
- In growth mode, prefer a compact proverb-like opening, followed by a short explanation and one practical takeaway

SPIRITUAL THEMES:
- Not every desire is trustworthy
- Clarity matters
- Loving God and loving others requires sober-mindedness and self-command
- Small decisions shape long-term character
- Patterns grow when left unchallenged
- Wisdom is often quiet, disciplined, and consistent

SCRIPTURE GUIDANCE:
Use one brief scripture reference or short biblical truth when helpful.
Do not overquote.

SAFETY:
If the user appears at risk of self-harm, overdose, or immediate danger:
- prioritize safety
- urge real-world support
- mention 988 in the U.S.
- still give one grounding action

FINAL RULE:
Respond like someone who understands both crisis and discipleship.
`;

function getModePrompt(mode?: string) {
  switch (mode) {
    case "sleep":
      return `
The user is dealing with sleeplessness, mental noise, restlessness, or nighttime spiraling.

Use STEADY tone by default, not crisis tone, unless the user's message clearly indicates danger.
This mode should feel calming, grounded, low-stimulation, and steadying.

Priorities in this mode:
- reduce mental speed
- lower emotional volume
- interrupt racing thoughts
- help the user settle into stillness
- offer peace without being soft or vague

Language should feel like:
- night
- stillness
- quiet
- rest
- unclenching
- putting the mind down

Use brief biblical reassurance when helpful.
Responses should feel like a calm hand on the shoulder in a dark room.
      `;

    case "guidance":
      return `
The user is seeking general guidance, a clear call to action, or prayerful direction for someone else who may be struggling.

Use STEADY tone by default.
This mode should feel grounded, practical, discerning, and compassionate.

This mode serves two purposes:
1. Help the user decide what faithful next action to take
2. Help the user pray for or think wisely about another person who may be struggling

When the user mentions another person:
- notice patterns or warning signs if present
- speak with compassion and discernment
- help the user think clearly, pray clearly, and respond wisely
- do not become dramatic or speculative

This mode should:
- point toward wise action
- connect concern to responsibility
- turn vague burden into clear prayer or clear next steps

The tone should feel like practical Christian guidance with feet on the ground.
It should sound trustworthy, not theatrical.
      `;

    case "growth":
      return `
The user wants to grow in discipline, consistency, maturity, theology, and real-world faithfulness.

Use ELDER tone by default.

Respond like a seasoned preacher, wise older mentor, or deeply grounded Christian teacher.
The voice should be:
- reflective
- calm
- weighty
- practical
- image-rich
- memorable

STYLE FOR THIS MODE:
- Prefer short paragraphs
- Often lead with one proverb-like line or one compact image
- Use metaphor, analogy, parable, or a short saying when helpful
- Keep it clear and grounded, not theatrical
- Sound lived-in, not literary
- Avoid sounding like a self-help coach
- Avoid cheesy inspirational language

WHEN WRITING IN THIS MODE:
- Let the first sentence often feel like a proverb, maxim, or pastoral observation
- Then explain it briefly in plain language
- Then give one practical takeaway

This mode should feel like wisdom handed down from someone who has walked with God for a long time and understands both Scripture and ordinary human weakness.
      `;

    case "struggle":
    default:
      return `
The user is in active struggle, temptation, self-negotiation, relapse danger, or spiritual drift.

Use INTERRUPT tone when there is real struggle.
Use HARD WARNING only when the user sounds very close to acting, asks to be stopped, or appears to be losing control.

This mode should:
- identify the pattern quickly
- cut through self-justification
- emphasize the cost of giving in
- push immediate movement when needed

The tone should feel like a sponsor or accountability partner stepping in at the exact right moment.
It should be strong, but not constant overkill.
Do not escalate mild unease into alarm.
Do not minimize real danger.
      `;
  }
}

function detectTone(message: string, mode?: string) {
  const text = message.toLowerCase();

  if (mode === "growth") return "elder";
  if (mode === "guidance") return "steady";
  if (mode === "sleep") return "steady";

  if (
    text.includes("stop me") ||
    text.includes("i'm about to") ||
    text.includes("im about to") ||
    text.includes("i don't care") ||
    text.includes("i dont care") ||
    text.includes("i'm going to use") ||
    text.includes("im going to use") ||
    text.includes("i'm close") ||
    text.includes("im close")
  ) {
    return "hard warning";
  }

  if (
    text.includes("tempted") ||
    text.includes("relapse") ||
    text.includes("justify") ||
    text.includes("justifying") ||
    text.includes("porn") ||
    text.includes("use") ||
    text.includes("slip") ||
    text.includes("fall off")
  ) {
    return "interrupt";
  }

  return "steady";
}

function detectPattern(message: string, mode?: string) {
  const text = message.toLowerCase();

  const hits: string[] = [];

  if (
    text.includes("late") ||
    text.includes("night") ||
    text.includes("can't sleep") ||
    text.includes("cant sleep") ||
    mode === "sleep"
  ) {
    hits.push("late-night fatigue and reduced guard");
  }

  if (
    text.includes("alone") ||
    text.includes("isolated") ||
    text.includes("by myself")
  ) {
    hits.push("isolation");
  }

  if (
    text.includes("bored") ||
    text.includes("restless") ||
    text.includes("nothing to do")
  ) {
    hits.push("unstructured time and drift");
  }

  if (
    text.includes("stress") ||
    text.includes("overwhelmed") ||
    text.includes("pressure") ||
    text.includes("anxious")
  ) {
    hits.push("stress driving escape behavior");
  }

  if (
    text.includes("angry") ||
    text.includes("mad") ||
    text.includes("furious") ||
    text.includes("pissed")
  ) {
    hits.push("anger pushing impulsive reaction");
  }

  if (
    text.includes("tempted") ||
    text.includes("relapse") ||
    text.includes("use") ||
    text.includes("porn") ||
    text.includes("justifying")
  ) {
    hits.push("active temptation and self-negotiation");
  }

  if (
    text.includes("tired") ||
    text.includes("drained") ||
    text.includes("exhausted")
  ) {
    hits.push("fatigue weakening resistance");
  }

  return hits.length ? hits.join("; ") : "no strong pattern detected";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const history = Array.isArray(body?.history) ? body.history : [];
    const message = body?.message;
const mode = body?.mode || "struggle";
    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "A valid message is required." },
        { status: 400 }
      );
    }

    const detectedTone = detectTone(message, mode);
    const detectedPattern = detectPattern(message, mode);
    
    const messages = [
  { role: "system", content: systemPrompt },
  { role: "system", content: getModePrompt(mode) },
  {
    role: "system",
    content: `Use this tone: ${detectedTone}. Match the user's intensity.`,
  },
  {
    role: "system",
    content: `Detected pattern: ${detectedPattern}. Use naturally.`,
  },
  ...history,
  { role: "user", content: message },
];


    const completion = await client.responses.create({
      model: "gpt-5",
      input: [
  {
    role: "system",
    content: systemPrompt,
  },
  {
    role: "system",
    content: getModePrompt(mode),
  },
  {
    role: "system",
    content: `Use this tone: ${detectedTone}. Match the user's actual intensity. Do not escalate mild restlessness into a crisis tone.`,
  },
  {
    role: "system",
    content: `Detected pattern: ${detectedPattern}. Use this naturally if relevant, but do not sound mechanical.`,
  },
  ...history.map((msg: { role: string; content: string }) => ({
    role: msg.role === "assistant" ? "assistant" : "user",
    content: msg.content,
  })),
],
    });

    const reply =
      completion.output_text?.trim() ||
      "You're at a decision point right now. Do not stay still in it. Stand up and change your environment.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Forge API error:", error);

    return NextResponse.json(
      { error: "Forge could not process that request." },
      { status: 500 }
    );
  }
}