import { NextRequest, NextResponse } from "next/server";
import { callAnthropic } from "@/lib/anthropic";
import { sanitizeGiftRecommendations, sanitizePurchaseLinks } from "@/lib/briefLinks";
import type { GiftBrief, GiverContext } from "@/lib/types";

const BRIEF_PROMPT = `Based on the full conversation, generate a gift direction brief 
as valid JSON only. No markdown, no backticks, no extra text.

{
  "direction": "1-2 sentence gift direction. Describes the TYPE 
    and EMOTIONAL TONE of the right gift — never a specific product SKU. 
    Should feel like a revelation, not a category.",
  "why": "2-3 sentences explaining exactly why this direction fits 
    this person and this relationship at this moment.",
  "signals": [
    "Specific signal 1 from the conversation",
    "Specific signal 2 from the conversation", 
    "Specific signal 3 from the conversation"
  ],
  "emotionalGoal": "One sentence: what feeling should this gift 
    create in the recipient? Written as if spoken directly.",
  "giftRecommendations": [
    {
      "title": "Specific, shoppable gift idea (not vague — e.g. 'Brass desk lamp, warm light')",
      "whyItFits": "1-2 sentences: why this matches direction, person, and budget",
      "purchaseUrl": "https://... real https URL — Amazon.in or Flipkart search/category URL with encoded keywords so user lands on buyable results",
      "retailer": "Amazon.in",
      "priceHint": "e.g. Often ₹800–2,000 — within their band"
    }
  ],
  "purchaseLinks": [
    {
      "label": "Short button text, e.g. Search thoughtful stationery on Amazon",
      "url": "https://... full https URL only — prefer search or category pages",
      "source": "Amazon.in or Flipkart or Myntra etc.",
      "hint": "Optional one line: why this search matches the direction and budget"
    }
  ]
}

IMPORTANT for giftRecommendations:
- Include exactly 3 objects. These are the purchasable recommendation layer — concrete ideas, not duplicate of direction text alone.
- Each purchaseUrl MUST open real shopping results (search or category) on amazon.in, flipkart.com, myntra.com, nykaa.com, or similar — never fake product IDs, never affiliate/short links.
- Titles must sound like something you could find and buy; align priceHint with the user's stated budget (₹).
- Vary retailers or search angles so the user has real choice.

IMPORTANT for purchaseLinks:
- Include exactly 3 or 4 objects. User is in India (₹ budgets): prefer amazon.in, flipkart.com, myntra.com, nykaa.com, or similar — real working search URLs with encoded query parameters where needed.
- Each url MUST be a valid https link the user can tap to open in a browser (search results or category pages — NOT affiliate tags, NOT shortened links).
- Align searches with the gift DIRECTION and stated budget band — help them shop without confusion after they leave CareCue.
- Do not repeat the same URL twice.`;

function parseBrief(raw: string): GiftBrief | null {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    const parsed = JSON.parse(trimmed.slice(start, end + 1)) as GiftBrief;
    if (
      typeof parsed.direction === "string" &&
      typeof parsed.why === "string" &&
      Array.isArray(parsed.signals) &&
      typeof parsed.emotionalGoal === "string"
    ) {
      const links = sanitizePurchaseLinks(parsed.purchaseLinks);
      const recs = sanitizeGiftRecommendations(parsed.giftRecommendations);
      return { ...parsed, purchaseLinks: links, giftRecommendations: recs };
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY;
  const body = (await req.json()) as {
    context: GiverContext;
    transcript: string;
  };

  const ctx = body.context ?? {};
  const transcript = body.transcript ?? "";

  if (!key) {
    return NextResponse.json({
      brief: mockBrief(ctx, transcript),
    });
  }

  const system = `${BRIEF_PROMPT}

Context summary:
Relationship: ${ctx.relationship}${ctx.customRelationship ? ` (additional: ${ctx.customRelationship})` : ""}
Occasion: ${ctx.occasion}${ctx.customOccasion ? ` (additional: ${ctx.customOccasion})` : ""}
Budget: ${ctx.budget}${ctx.customBudget ? ` (additional: ${ctx.customBudget})` : ""}
Age: ${ctx.age}
Personality: ${(ctx.personality ?? []).join(", ")}${ctx.customPersonality ? ` (additional: ${ctx.customPersonality})` : ""}
Interests: ${ctx.interests}
Vibe: ${ctx.vibe}${ctx.customVibe ? ` (additional: ${ctx.customVibe})` : ""}
Emotional intent: ${(ctx.emotionalIntent ?? []).join(", ")}${ctx.customEmotionalIntent ? ` (additional: ${ctx.customEmotionalIntent})` : ""}
${ctx.receiverSnapshot ? `\nRecipient profile snapshot: ${ctx.receiverSnapshot}` : ""}

Conversation:
${transcript}`;

  try {
    const text = await callAnthropic({
      apiKey: key,
      system: "You output only valid JSON for CareCue gift direction briefs.",
      messages: [{ role: "user", content: system }],
      maxTokens: 1800,
    });
    const brief = parseBrief(text);
    if (!brief) {
      return NextResponse.json(
        { error: "Could not parse brief" },
        { status: 502 }
      );
    }
    return NextResponse.json({ brief });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Brief failed" }, { status: 502 });
  }
}

function mockBrief(ctx: GiverContext, transcript: string): GiftBrief {
  const rel = ctx.relationship ?? "them";
  return {
    direction: `Choose something that honors your ${rel.toLowerCase()} relationship right now — grounded in what you've shared, personal without being performative, and useful enough to earn a place in their week.`,
    why: `From your notes and conversation, the through-line is care expressed as attention: you want the gift to carry emotional clarity, not volume. This direction keeps you away from generic gestures and toward something that says you were listening.${transcript ? " Your answers pointed to moments and feelings worth protecting." : ""}`,
    signals: [
      "The occasion and relationship you described set a tone of intentionality.",
      "How you talked about them suggests they value being understood over being impressed.",
      "Your emotional intent anchors the gift in meaning, not price.",
    ],
    emotionalGoal:
      "That they feel unmistakably seen — not celebrated in the abstract, but recognized in the specific life they're living.",
    giftRecommendations: mockRecommendations(ctx),
    purchaseLinks: mockPurchaseLinks(ctx),
  };
}

function mockRecommendations(ctx: GiverContext) {
  const interest =
    (ctx.interests ?? "").slice(0, 40) || "thoughtful everyday gift";
  const occ = ctx.occasion ?? "gift";
  const q1 = encodeURIComponent(`${interest} gift India`.trim());
  const q2 = encodeURIComponent(`${occ} gift premium small`.trim());
  const q3 = encodeURIComponent(
    `personalized ${(ctx.personality ?? [])[0] ?? "creative"} gift`
  );
  return sanitizeGiftRecommendations([
    {
      title: `Search aligned with what they’re into: “${interest.slice(0, 35)}…”`,
      whyItFits:
        "Matches the direction you built — use filters on the results for your budget and delivery.",
      purchaseUrl: `https://www.amazon.in/s?k=${q1}`,
      retailer: "Amazon.in",
      priceHint: "Filter by price to match your CareCue budget",
    },
    {
      title: `Ideas for this occasion (${occ})`,
      whyItFits:
        "Browse vetted result sets; pick what feels closest to the emotional goal in your brief.",
      purchaseUrl: `https://www.amazon.in/s?k=${q2}`,
      retailer: "Amazon.in",
      priceHint: "Typical finds vary — compare 2–3 listings",
    },
    {
      title: "Compare on Flipkart",
      whyItFits:
        "Second marketplace view — good for electronics, home, and combo deals.",
      purchaseUrl: `https://www.flipkart.com/search?q=${q3}`,
      retailer: "Flipkart",
      priceHint: "Check ratings and return policy before checkout",
    },
  ]);
}

function mockPurchaseLinks(ctx: GiverContext) {
  const q = encodeURIComponent(
    `thoughtful personal gift ${ctx.occasion ?? ""} ${(ctx.personality ?? []).slice(0, 2).join(" ")}`.trim() ||
      "meaningful gift ideas"
  );
  return sanitizePurchaseLinks([
    {
      label: "Browse ideas on Amazon.in",
      url: `https://www.amazon.in/s?k=${q}`,
      source: "Amazon.in",
      hint: "Search results you can filter by price to match your budget.",
    },
    {
      label: "Explore on Flipkart",
      url: `https://www.flipkart.com/search?q=${q}`,
      source: "Flipkart",
      hint: "Compare options; use filters for price and rating.",
    },
    {
      label: "Google Shopping (compare prices)",
      url: `https://www.google.com/search?tbm=shop&q=${q}`,
      source: "Google",
      hint: "See multiple stores side by side.",
    },
  ]);
}
