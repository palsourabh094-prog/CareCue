"use client";

import { useCallback, useState } from "react";
import type { GiftIdea } from "@/lib/types";

type Theme = "purple" | "teal";

type Props = {
  contextText: string;
  theme?: Theme;
};

const THEME = {
  purple: {
    dot: "#534AB7",
    pillBg: "#EEEDFE",
    pillText: "#534AB7",
    buttonBorder: "#534AB7",
    buttonText: "#534AB7",
    buttonHoverBg: "#EEEDFE",
    sectionTitle: "#534AB7",
    regenText: "#534AB7",
  },
  teal: {
    dot: "#1D9E75",
    pillBg: "#E1F5EE",
    pillText: "#1D9E75",
    buttonBorder: "#1D9E75",
    buttonText: "#1D9E75",
    buttonHoverBg: "#E1F5EE",
    sectionTitle: "#1D9E75",
    regenText: "#1D9E75",
  },
};

function LoadingDots({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", gap: 5, padding: "20px 0" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: color,
            opacity: 0.4,
            display: "inline-block",
            animation: "bounce-dot 1s infinite",
            animationDelay: `${i * 0.15}s`,
          }}
          className="animate-bounce-dot"
        />
      ))}
    </div>
  );
}

export function GiftIdeasSection({ contextText, theme = "purple" }: Props) {
  const t = THEME[theme];
  const [gifts, setGifts] = useState<GiftIdea[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const fetchGifts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/gift-ideas", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ context: contextText, theme }),
      });
      const data = (await res.json()) as { gifts?: GiftIdea[]; error?: string };
      if (!res.ok || !data.gifts) throw new Error(data.error);
      setGifts(data.gifts);
      setExpanded(true);
    } catch {
      setError("Couldn't load ideas — tap to retry");
    } finally {
      setLoading(false);
    }
  }, [contextText, theme]);

  const handleReveal = () => {
    if (!expanded && !gifts) {
      void fetchGifts();
    } else {
      setExpanded((v) => !v);
    }
  };

  return (
    <div
      style={{
        marginTop: 24,
        borderRadius: 14,
        border: `1px solid rgba(83,74,183,0.1)`,
        background: "white",
        overflow: "hidden",
      }}
    >
      {/* Header — always visible */}
      <div
        style={{
          padding: "18px 20px 14px",
          borderBottom: expanded ? "1px solid rgba(0,0,0,0.06)" : undefined,
        }}
      >
        <p
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#1C1C1E",
            margin: 0,
          }}
        >
          Gift ideas based on your direction
        </p>
        <p style={{ fontSize: 12, color: "#6B6B6B", marginTop: 3 }}>
          Analysed from everything you shared
        </p>

        {!expanded && !loading && (
          <button
            type="button"
            onClick={handleReveal}
            style={{
              marginTop: 12,
              width: "100%",
              borderRadius: 10,
              border: `1.5px solid ${t.buttonBorder}`,
              background: "transparent",
              color: t.buttonText,
              fontSize: 13,
              fontWeight: 600,
              padding: "9px 0",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.background = t.buttonHoverBg)
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.background = "transparent")
            }
          >
            Show gift ideas ✦
          </button>
        )}

        {loading && <LoadingDots color={t.dot} />}

        {error && (
          <button
            type="button"
            onClick={() => void fetchGifts()}
            style={{
              marginTop: 10,
              fontSize: 12,
              color: t.buttonText,
              textDecoration: "underline",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {error}
          </button>
        )}
      </div>

      {/* Cards */}
      {expanded && gifts && (
        <div style={{ padding: "12px 16px 16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {gifts.map((g, i) => (
              <div
                key={i}
                style={{
                  background: "white",
                  borderRadius: 12,
                  border: `1px solid rgba(83,74,183,0.12)`,
                  padding: "14px 14px 12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                }}
              >
                {/* Title row */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: t.dot,
                      marginTop: 6,
                      flexShrink: 0,
                    }}
                  />
                  <p
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#1C1C1E",
                      margin: 0,
                      lineHeight: 1.35,
                    }}
                  >
                    {g.title}
                  </p>
                </div>

                {/* Why it fits */}
                <p
                  style={{
                    fontSize: 12,
                    color: "#6B6B6B",
                    margin: "0 0 0 14px",
                    lineHeight: 1.5,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {g.why}
                </p>

                {/* Bottom row: budget pill + CTA */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginLeft: 14,
                    marginTop: 4,
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      background: t.pillBg,
                      color: t.pillText,
                      fontSize: 11,
                      fontWeight: 600,
                      borderRadius: 20,
                      padding: "3px 10px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {g.priceRange}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "#9B9B9B",
                      fontStyle: "italic",
                      textTransform: "capitalize",
                    }}
                  >
                    {g.category}
                  </span>
                </div>

                {/* "This feels right" button */}
                <button
                  type="button"
                  style={{
                    marginTop: 8,
                    width: "100%",
                    borderRadius: 8,
                    border: `1.5px solid ${t.buttonBorder}`,
                    background: "transparent",
                    color: t.buttonText,
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "7px 0",
                    cursor: "pointer",
                    letterSpacing: "0.02em",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLButtonElement).style.background = t.buttonHoverBg)
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLButtonElement).style.background = "transparent")
                  }
                >
                  This feels right ✓
                </button>
              </div>
            ))}
          </div>

          {/* Regenerate */}
          <div style={{ marginTop: 16, textAlign: "center" }}>
            <p style={{ fontSize: 12, color: "#6B6B6B", marginBottom: 6 }}>
              Not quite right?
            </p>
            <button
              type="button"
              onClick={() => void fetchGifts()}
              disabled={loading}
              style={{
                background: "none",
                border: "none",
                color: loading ? "#9B9B9B" : t.regenText,
                fontSize: 13,
                fontWeight: 600,
                cursor: loading ? "default" : "pointer",
                padding: 0,
                letterSpacing: "0.01em",
              }}
            >
              {loading ? "Regenerating…" : "Regenerate ideas →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
