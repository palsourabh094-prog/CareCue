import { NextRequest, NextResponse } from "next/server";
import { callAnthropic } from "@/lib/anthropic";
import type { ExpressionProfile } from "@/lib/types";

function buildPrompt(
  values: string[],
  avoid: string[],
  goal: string,
  specific: string,
  customValues?: string,
  customAvoid?: string
) {
  return `Based on what this person has shared, generate their CareCue 
expression profile as valid JSON only. No markdown, no backticks.

Input: Values: ${values.join("; ")}${customValues ? `. Additional (in their own words): "${customValues}"` : ""}. Avoid: ${avoid.join("; ")}${customAvoid ? `. Additional avoid context: "${customAvoid}"` : ""}. Current goal: ${goal}. 
Specific need: ${specific}.

{
  "headline": "1 powerful sentence capturing the essence of 
    what kinds of gifts resonate with this person. 
    Should feel like their gift philosophy.",
  "values": "2-3 sentences about what they genuinely appreciate 
    in gifts — the feeling and meaning, not the category.",
  "direction": "Specific, helpful direction for anyone gifting 
    this person. What tone, what type, what intent works.",
  "avoid": "What gifters should steer away from and why — 
    phrased kindly, not as a complaint.",
  "goal": "How a gift could connect to or support their 
    current life chapter or goal. Framed as an opportunity 
    for the gifter, not a demand.",
  "feeling": "The feeling they want a gift to create. 
    Written as if they're speaking directly to the gifter."
}`;
}

function parseProfile(raw: string): ExpressionProfile | null {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    const p = JSON.parse(trimmed.slice(start, end + 1)) as ExpressionProfile;
    if (
      p.headline &&
      p.values &&
      p.direction &&
      p.avoid &&
      p.goal &&
      p.feeling
    ) {
      return p;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY;
  const body = (await req.json()) as {
    values: string[];
    avoid: string[];
    goal: string;
    specific_need: string;
    custom_values?: string;
    custom_avoid?: string;
  };

  const {
    values = [],
    avoid = [],
    goal = "",
    specific_need = "",
    custom_values,
    custom_avoid,
  } = body;

  if (!key) {
    return NextResponse.json({
      profile: mockProfile(values, avoid, goal, specific_need),
    });
  }

  try {
    const text = await callAnthropic({
      apiKey: key,
      system: "You output only valid JSON for CareCue expression profiles.",
      messages: [
        {
          role: "user",
          content: buildPrompt(values, avoid, goal, specific_need, custom_values, custom_avoid),
        },
      ],
      maxTokens: 1000,
    });
    const profile = parseProfile(text);
    if (!profile) {
      return NextResponse.json({ error: "Parse error" }, { status: 502 });
    }
    return NextResponse.json({ profile });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Generation failed" }, { status: 502 });
  }
}

function mockProfile(
  values: string[],
  avoid: string[],
  goal: string,
  specific: string
): ExpressionProfile {
  return {
    headline:
      "Gifts that support what I'm building — not just mark the occasion.",
    values: `You care about gifts that feel aligned with how you actually live. ${values.length ? `Themes you named — like ${values.slice(0, 3).join(", ")} — matter more than novelty.` : "Thoughtfulness beats spectacle."}`,
    direction:
      "Lean toward gifts that respect your time, space, and priorities. A short handwritten note with something modest often lands better than something flashy but impersonal.",
    avoid: avoid.length
      ? `Please steer clear of: ${avoid.join(", ")} — not as rules, but so the gift doesn't create friction or guilt.`
      : "Avoid anything that feels like a guess about my taste without conversation.",
    goal: goal
      ? `If a gift can quietly support this chapter — ${goal.slice(0, 180)}${goal.length > 180 ? "…" : ""} — that's deeply meaningful.`
      : "I'm in a season where alignment matters more than category.",
    feeling:
      specific && specific.length > 3
        ? `That you saw who I am right now — and noticed I could use ${specific.split(",")[0]?.trim() ?? "something practical"}.`
        : "That you saw who I am right now — not just who you remember.",
  };
}
