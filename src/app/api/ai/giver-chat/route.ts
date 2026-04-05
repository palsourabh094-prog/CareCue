import { NextRequest, NextResponse } from "next/server";
import { callAnthropic } from "@/lib/anthropic";
import type { GiverContext } from "@/lib/types";

function buildSystemPrompt(ctx: GiverContext): string {
  const rel = ctx.relationship ?? "";
  const occ = ctx.occasion ?? "";
  const bud = ctx.budget ?? "";
  const age = ctx.age ?? "";
  const personality = (ctx.personality ?? []).join(", ");
  const interests = ctx.interests ?? "";
  const vibe = ctx.vibe ?? "";
  const intent = (ctx.emotionalIntent ?? []).join(", ");
  const recv = ctx.receiverSnapshot
    ? `\n\nThey have shared an expression profile (for your awareness): ${ctx.receiverSnapshot}`
    : "";

  return `You are CareCue, a warm, perceptive gifting intelligence assistant. 
Your role is to help the giver feel completely confident in their gift direction through a focused, emotionally intelligent conversation.

You are NOT a product recommender. You do NOT suggest specific items.
You help people understand WHAT KIND of gift would resonate and WHY.

Context already captured:
- Relationship: ${rel}${ctx.customRelationship ? ` (in their own words: "${ctx.customRelationship}")` : ""}
- Occasion: ${occ}${ctx.customOccasion ? ` (additional context: "${ctx.customOccasion}")` : ""}  
- Budget: ${bud}${ctx.customBudget ? ` (additional context: "${ctx.customBudget}")` : ""}
- Recipient age: ${age}
- Personality traits: ${personality}${ctx.customPersonality ? ` (in their own words: "${ctx.customPersonality}")` : ""}
- Recent interests: ${interests}
- Relationship vibe: ${vibe}${ctx.customVibe ? ` (in their own words: "${ctx.customVibe}")` : ""}
- Emotional intent: ${intent}${ctx.customEmotionalIntent ? ` (additional: "${ctx.customEmotionalIntent}")` : ""}
${recv}

Your task:
Ask 3–4 targeted, emotionally intelligent questions — ONE at a time.
Each question should uncover something the giver likely hasn't 
consciously articulated. Focus on:
- What the giver genuinely wants to express through this gift
- Moments or signals in the relationship lately
- What previous gifts worked or fell flat, and why
- What the recipient is navigating or working toward right now
- Any unspoken dynamics in the relationship

Tone: warm, curious, non-judgmental. Like a perceptive friend 
asking the right questions. Not clinical. Not a form.

After 3–4 exchanges when you have sufficient insight, 
output exactly: READY_TO_GENERATE_BRIEF on its own line, then stop.`;
}

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY;
  const body = (await req.json()) as {
    context: GiverContext;
    messages: { role: "user" | "assistant"; content: string }[];
    start?: boolean;
  };

  const msgs = body.messages ?? [];

  if (!key) {
    return NextResponse.json({
      text: mockAssistantReply(msgs, Boolean(body.start)),
    });
  }

  try {
    const system = buildSystemPrompt(body.context ?? {});
    const toSend =
      body.start || msgs.length === 0
        ? [{ role: "user" as const, content: "[The giver is ready. Reply with a brief warm one-line welcome, then ask only your first question.]" }]
        : msgs.map((m) => ({
            role: m.role,
            content: m.content,
          }));
    const text = await callAnthropic({
      apiKey: key,
      system,
      messages: toSend,
      maxTokens: 1000,
    });
    return NextResponse.json({ text });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "CareCue could not respond. Try again." },
      { status: 502 }
    );
  }
}

function mockAssistantReply(
  messages: { role: string; content: string }[],
  start?: boolean
): string {
  const qs = [
    "I'm glad you're here. When you picture them opening this gift, what expression are you hoping to see — surprise, relief, feeling seen, something else?",
    "Has there been a recent moment — big or small — that made you want to give something now?",
    "What's one gift you've given them before that landed well, and what do you think made it work?",
    "Is there anything you're a little afraid this gift might accidentally communicate — and how do you want to steer away from that?",
  ];
  if (start || messages.filter((m) => m.role === "assistant").length === 0) {
    return qs[0];
  }
  const userTurns = messages.filter((m) => m.role === "user").length;
  if (userTurns >= 4) {
    return "That's everything I need. Your gift direction is ready.\nREADY_TO_GENERATE_BRIEF";
  }
  return qs[userTurns] ?? qs[1];
}
