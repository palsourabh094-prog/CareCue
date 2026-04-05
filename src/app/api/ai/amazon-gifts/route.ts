import { NextRequest, NextResponse } from "next/server";
import { callAnthropic } from "@/lib/anthropic";

// ─── Types ────────────────────────────────────────────────────────────────────

type SearchPlan = {
  query: string;
  why: string;
  label: string;
  minPrice: number;
  maxPrice: number;
};

export type AmazonProduct = {
  title: string;
  price: string;
  image: string;
  url: string;
  rating: string;
  why: string;
  label: string;
  query: string; // fallback for error state
};

// ─── Claude: Generate search plan ────────────────────────────────────────────

const SEARCH_PLAN_SYSTEM = `You are CareCue gift analyst. Based on all context provided, generate 3 Amazon India search queries for real gift products. Return JSON only, no markdown:
{
  "searches": [
    {
      "query": "specific Amazon search string in English",
      "why": "one line why this fits the person",
      "label": "short gift category name",
      "minPrice": number,
      "maxPrice": number
    }
  ]
}

Rules:
- Queries must be specific and actionable on Amazon India (e.g. "leather notebook journal A5" not just "notebook")
- Price ranges must reflect the stated budget in INR
- Vary the 3 ideas — different categories, different angles
- Never suggest generic items`;

function parseSearchPlan(raw: string): SearchPlan[] | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1)) as {
      searches?: SearchPlan[];
    };
    if (Array.isArray(parsed.searches) && parsed.searches.length > 0) {
      return parsed.searches.slice(0, 3);
    }
  } catch {
    /* ignore */
  }
  return null;
}

const MOCK_POOL: SearchPlan[] = [
  {
    query: "personalised premium leather journal",
    why: "A thoughtful, curated option that reflects care and intention",
    label: "Personalised Gift",
    minPrice: 500,
    maxPrice: 2000,
  },
  {
    query: "aromatherapy essential oil diffuser set",
    why: "Creates a warm sensory experience — a gift that lingers",
    label: "Sensory Experience",
    minPrice: 800,
    maxPrice: 1500,
  },
  {
    query: "bestselling hardcover book self development",
    why: "Timeless, personal — signals you know what they value",
    label: "Book / Learning",
    minPrice: 300,
    maxPrice: 1000,
  },
  {
    query: "gourmet specialty coffee beans sampler",
    why: "Elevates their morning routine with something premium",
    label: "Gourmet Coffee",
    minPrice: 600,
    maxPrice: 1500,
  },
  {
    query: "minimalist desk organiser wood",
    why: "Practical but beautiful, supporting their daily focus",
    label: "Desk Accessory",
    minPrice: 800,
    maxPrice: 2500,
  },
  {
    query: "noise cancelling wireless earbuds",
    why: "Gives them the gift of quiet and focus",
    label: "Audio Tech",
    minPrice: 3000,
    maxPrice: 10000,
  },
  {
    query: "indoor potted plant succulent set",
    why: "Brings life into their space without requiring too much upkeep",
    label: "Indoor Plant",
    minPrice: 400,
    maxPrice: 1200,
  },
  {
    query: "premium matcha green tea powder",
    why: "A mindful addition to their wellness and evening routines",
    label: "Wellness Drink",
    minPrice: 800,
    maxPrice: 2000,
  },
  {
    query: "ceramic pour over coffee maker",
    why: "Turns a quick habit into an intentional daily ritual",
    label: "Coffee Ritual",
    minPrice: 1000,
    maxPrice: 3000,
  },
];

function mockSearchPlan(contextText: string, excludeQueries: string[]): SearchPlan[] {
  // fallback when no Anthropic key
  // filter out existing
  let available = MOCK_POOL.filter(p => !excludeQueries.includes(p.query));
  
  // if we run out, just reset so we don't return empty arrays forever
  if (available.length < 3) {
    available = MOCK_POOL;
  }
  
  // simple scramble logic: prioritize wellness/creative if mentioned, else just slice the next 3
  const hasWellness = contextText.toLowerCase().includes("wellness");
  const hasCreative = contextText.toLowerCase().includes("creative");
  
  if (hasWellness || hasCreative) {
    available = available.sort((a, b) => {
      const aMatch = (hasWellness && a.query.includes("aromatherapy")) || (hasCreative && a.query.includes("journal")) ? -1 : 1;
      const bMatch = (hasWellness && b.query.includes("aromatherapy")) || (hasCreative && b.query.includes("journal")) ? -1 : 1;
      return aMatch - bMatch;
    });
  }
  
  return available.slice(0, 3);
}

// ─── RapidAPI: Fetch Amazon Products ─────────────────────────────────────────

async function fetchAmazonProduct(
  plan: SearchPlan,
  rapidApiKey: string
): Promise<AmazonProduct | null> {
  try {
    const encodedQuery = encodeURIComponent(plan.query);
    const url =
      `https://real-time-amazon-data.p.rapidapi.com/search` +
      `?query=${encodedQuery}` +
      `&country=IN` +
      `&min_price=${plan.minPrice}` +
      `&max_price=${plan.maxPrice}` +
      `&sort_by=RELEVANCE` +
      `&page=1`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "x-rapidapi-key": rapidApiKey,
        "x-rapidapi-host": "real-time-amazon-data.p.rapidapi.com",
      },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      data?: {
        products?: Array<{
          product_title?: string;
          product_price?: string;
          product_original_price?: string;
          product_photo?: string;
          product_url?: string;
          product_star_rating?: string;
          product_num_ratings?: string;
        }>;
      };
    };

    const products = data?.data?.products;
    if (!products || products.length === 0) return null;

    const first = products[0];
    return {
      title: first.product_title ?? plan.label,
      price: first.product_price ?? first.product_original_price ?? "",
      image: first.product_photo ?? "",
      url: first.product_url ?? `https://www.amazon.in/s?k=${encodedQuery}`,
      rating: first.product_star_rating
        ? `${first.product_star_rating} (${first.product_num_ratings ?? "?"})`
        : "",
      why: plan.why,
      label: plan.label,
      query: plan.query,
    };
  } catch {
    return null;
  }
}

// ─── Mock Amazon Product (no RapidAPI key) ───────────────────────────────────

function mockAmazonProduct(plan: SearchPlan): AmazonProduct {
  return {
    title: `Search Amazon for: "${plan.query}"`,
    price: `₹${plan.minPrice}–₹${plan.maxPrice}`,
    image: "",
    url: `https://www.amazon.in/s?k=${encodeURIComponent(plan.query)}`,
    rating: "",
    why: plan.why,
    label: plan.label,
    query: plan.query,
  };
}

// ─── Route ────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const rapidApiKey = process.env.RAPIDAPI_KEY;

  const body = (await req.json()) as {
    contextText: string;
    theme?: "giver" | "receiver";
    excludeQueries?: string[];
  };
  const contextText = body.contextText ?? "";
  const excludeQueries = body.excludeQueries ?? [];

  let systemPrompt = SEARCH_PLAN_SYSTEM;
  if (excludeQueries.length > 0) {
    systemPrompt += `\n- STRICT RULE: Do NOT suggest any item similar to these previous searches: ${excludeQueries.map(q => `"${q}"`).join(", ")}`;
  }

  // Step 1: Get search plan from Claude (or mock)
  let plans: SearchPlan[];
  if (anthropicKey) {
    try {
      const raw = await callAnthropic({
        apiKey: anthropicKey,
        system: systemPrompt,
        messages: [{ role: "user", content: contextText }],
        maxTokens: 600,
      });
      plans = parseSearchPlan(raw) ?? mockSearchPlan(contextText, excludeQueries);
    } catch {
      plans = mockSearchPlan(contextText, excludeQueries);
    }
  } else {
    plans = mockSearchPlan(contextText, excludeQueries);
  }

  // Step 2: Fetch real Amazon products (or mock)
  let products: AmazonProduct[];
  if (rapidApiKey) {
    const settled = await Promise.allSettled(
      plans.map((p) => fetchAmazonProduct(p, rapidApiKey))
    );
    products = settled.map((r, i) => {
      if (r.status === "fulfilled" && r.value) return r.value;
      return mockAmazonProduct(plans[i]);
    });
  } else {
    products = plans.map(mockAmazonProduct);
  }

  return NextResponse.json({ products });
}
