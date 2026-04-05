import { NextRequest, NextResponse } from "next/server";
import { callAnthropic } from "@/lib/anthropic";
import type { GiftIdea } from "@/lib/types";

const GIFT_IDEAS_PROMPT = `Based on the gift direction brief and full conversation,
suggest exactly 3 specific gift ideas as JSON only.
Each must directly reflect the direction and signals.
Never suggest generic items.

Return this JSON structure only, no markdown, no backticks:
{
  "gifts": [
    {
      "title": "specific gift name",
      "why": "one line why this fits based on conversation",
      "priceRange": "e.g. ₹800–₹1,200",
      "category": "experience/object/digital/handmade"
    }
  ]
}`;

function parseGiftIdeas(raw: string): GiftIdea[] | null {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    const parsed = JSON.parse(trimmed.slice(start, end + 1)) as {
      gifts?: GiftIdea[];
    };
    if (Array.isArray(parsed.gifts) && parsed.gifts.length > 0) {
      return parsed.gifts.slice(0, 3);
    }
  } catch {
    /* ignore */
  }
  return null;
}

function mockGiftIdeas(context: string): GiftIdea[] {
  // Generic fallback when no API key
  return [
    {
      title: "Personalised leather journal with engraved initials",
      why: "Reflects a sentimental, handcrafted quality that resonates with the emotional direction you described.",
      priceRange: "₹1,200–₹2,500",
      category: "object",
    },
    {
      title: "Curated experience — a cooking or art workshop",
      why: "Experiential gifts create lasting memories that match the 'I see who you are' intent from your conversation.",
      priceRange: "₹1,800–₹4,000",
      category: "experience",
    },
    {
      title: "A handwritten letter with a vintage keepsake item",
      why: "Low cost, high meaning — speaks directly to the emotional goal of being unmistakably seen.",
      priceRange: "₹300–₹800",
      category: "handmade",
    },
  ];
  void context;
}

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY;
  const body = (await req.json()) as {
    context: string; // stringified context / transcript / profile for prompt
    theme?: "giver" | "receiver";
  };

  const contextText = body.context ?? "";

  if (!key) {
    return NextResponse.json({ gifts: mockGiftIdeas(contextText) });
  }

  const system = `${GIFT_IDEAS_PROMPT}

Context from user:
${contextText}`;

  try {
    const text = await callAnthropic({
      apiKey: key,
      system: "You output only valid JSON for CareCue gift ideas.",
      messages: [{ role: "user", content: system }],
      maxTokens: 800,
    });
    const gifts = parseGiftIdeas(text);
    if (!gifts) {
      return NextResponse.json(
        { error: "Could not parse gift ideas" },
        { status: 502 }
      );
    }
    return NextResponse.json({ gifts });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Gift ideas failed" }, { status: 502 });
  }
}
