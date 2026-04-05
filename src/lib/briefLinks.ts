import type { GiftBrief, GiftRecommendation, PurchaseLink } from "./types";

/** Keep only safe https links for display */
export function sanitizePurchaseLinks(raw: unknown): PurchaseLink[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const out: PurchaseLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const label = typeof o.label === "string" ? o.label.trim() : "";
    const url = typeof o.url === "string" ? o.url.trim() : "";
    if (!label || !url) continue;
    try {
      const u = new URL(url);
      if (u.protocol !== "https:") continue;
    } catch {
      continue;
    }
    out.push({
      label: label.slice(0, 120),
      url,
      source:
        typeof o.source === "string" ? o.source.slice(0, 40) : undefined,
      hint: typeof o.hint === "string" ? o.hint.slice(0, 200) : undefined,
    });
    if (out.length >= 5) break;
  }
  return out.length ? out : undefined;
}

export function sanitizeGiftRecommendations(
  raw: unknown
): GiftRecommendation[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const out: GiftRecommendation[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const title = typeof o.title === "string" ? o.title.trim() : "";
    const whyItFits = typeof o.whyItFits === "string" ? o.whyItFits.trim() : "";
    const purchaseUrl = typeof o.purchaseUrl === "string" ? o.purchaseUrl.trim() : "";
    if (!title || !whyItFits || !purchaseUrl) continue;
    try {
      const u = new URL(purchaseUrl);
      if (u.protocol !== "https:") continue;
    } catch {
      continue;
    }
    out.push({
      title: title.slice(0, 140),
      whyItFits: whyItFits.slice(0, 400),
      purchaseUrl,
      retailer:
        typeof o.retailer === "string" ? o.retailer.slice(0, 40) : undefined,
      priceHint:
        typeof o.priceHint === "string" ? o.priceHint.slice(0, 80) : undefined,
    });
    if (out.length >= 4) break;
  }
  return out.length ? out : undefined;
}

export function formatBriefForCopy(brief: GiftBrief): string {
  const lines = [
    brief.direction,
    "",
    brief.why,
    "",
    ...brief.signals.map((s) => `• ${s}`),
    "",
    brief.emotionalGoal,
  ];
  if (brief.giftRecommendations?.length) {
    lines.push(
      "",
      "Suggested gifts (recommendations):",
      ...brief.giftRecommendations.map(
        (g, i) =>
          `${i + 1}. ${g.title}\n   ${g.whyItFits}${g.priceHint ? ` (${g.priceHint})` : ""}\n   ${g.purchaseUrl}`
      )
    );
  }
  if (brief.purchaseLinks?.length) {
    lines.push(
      "",
      "More places to browse:",
      ...brief.purchaseLinks.map((l) => `${l.label}: ${l.url}`)
    );
  }
  return lines.join("\n");
}
