"use client";

import { useCallback, useEffect, useState } from "react";
import type { AmazonProduct } from "@/app/api/ai/amazon-gifts/route";

type Theme = "purple" | "teal";

const T = {
  purple: {
    accent: "#534AB7",
    pillBg: "#EEEDFE",
    pillText: "#534AB7",
    border: "rgba(83,74,183,0.10)",
    sectionBorder: "rgba(83,74,183,0.12)",
    shimmer: "#EAE9F8",
  },
  teal: {
    accent: "#1D9E75",
    pillBg: "#E1F5EE",
    pillText: "#1D9E75",
    border: "rgba(29,158,117,0.10)",
    sectionBorder: "rgba(29,158,117,0.12)",
    shimmer: "#E1F5EE",
  },
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonRow({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "14px 0" }}>
      <div
        style={{
          height: 12,
          borderRadius: 6,
          width: "75%",
          background: `linear-gradient(90deg, ${color} 25%, #f5f5f5 50%, ${color} 75%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 1.4s infinite",
        }}
      />
      <div
        style={{
          height: 10,
          borderRadius: 6,
          width: "55%",
          opacity: 0.6,
          background: `linear-gradient(90deg, ${color} 25%, #f5f5f5 50%, ${color} 75%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 1.4s infinite 0.15s",
        }}
      />
    </div>
  );
}

// ─── Gift Row Card ────────────────────────────────────────────────────────────

function GiftRow({
  product,
  theme,
  index,
}: {
  product: AmazonProduct;
  theme: Theme;
  index: number;
}) {
  const t = T[theme];
  const isError = !product.image && product.title.startsWith("Search Amazon");
  const amazonUrl = isError
    ? `https://www.amazon.in/s?k=${encodeURIComponent(product.query)}`
    : product.url;

  return (
    <a
      href={amazonUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "13px 0",
        textDecoration: "none",
        borderBottom:
          index < 2 ? `1px solid rgba(0,0,0,0.06)` : undefined,
        transition: "opacity 0.15s",
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = "0.75")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = "1")}
    >
      {/* Number badge */}
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: t.pillBg,
          color: t.accent,
          fontSize: 12,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {index + 1}
      </div>

      {/* Text content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#1C1C1E",
            margin: 0,
            lineHeight: 1.35,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {isError ? product.query : product.title}
        </p>
        <p
          style={{
            fontSize: 12,
            color: "#6B6B6B",
            margin: "3px 0 0",
            fontStyle: "italic",
            lineHeight: 1.4,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {product.why}
        </p>
      </div>

      {/* Price + arrow */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 3,
          flexShrink: 0,
        }}
      >
        {product.price && !isError && (
          <span style={{ fontSize: 13, fontWeight: 600, color: t.accent }}>
            {product.price}
          </span>
        )}
        <span style={{ fontSize: 12, color: t.accent }}>→</span>
      </div>
    </a>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AmazonGiftCards({
  contextText,
  theme = "purple",
  autoLoad = false,
}: {
  contextText: string;
  theme?: Theme;
  autoLoad?: boolean;
}) {
  const t = T[theme];
  const [products, setProducts] = useState<AmazonProduct[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  const fetch_ = useCallback(async (append: boolean = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);

    const excludeQueries = products ? products.map(p => p.query) : [];

    try {
      const res = await fetch("/api/ai/amazon-gifts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ contextText, theme, excludeQueries }),
      });
      const data = (await res.json()) as {
        products?: AmazonProduct[];
        error?: string;
      };
      if (!res.ok || !data.products) throw new Error(data.error ?? "Failed");
      
      setProducts(prev => append && prev ? [...prev, ...data.products!] : data.products!);
      setShown(true);
    } catch {
      setError("Couldn't load suggestions — tap to retry");
    } finally {
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  }, [contextText, theme, products]);

  useEffect(() => {
    if (autoLoad) void fetch_();
  }, [autoLoad, fetch_]);

  return (
    <>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>

      <div
        style={{
          marginTop: 20,
          borderRadius: 16,
          border: `1px solid ${t.sectionBorder}`,
          background: "white",
          padding: "16px 18px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: shown || loading ? 4 : 0,
          }}
        >
          <div>
            <p
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#1C1C1E",
                margin: 0,
              }}
            >
              Gift suggestions
            </p>
            {!shown && !loading && (
              <p style={{ fontSize: 11, color: "#9B9B9B", margin: "2px 0 0" }}>
                Based on your direction
              </p>
            )}
          </div>

          {/* CTA button or retry */}
          {!loading && !shown && (
            <button
              type="button"
              onClick={() => void fetch_(false)}
              style={{
                background: t.pillBg,
                color: t.accent,
                border: "none",
                borderRadius: 20,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Find gifts ✦
            </button>
          )}

          {error && !loading && !loadingMore && (
            <button
              type="button"
              onClick={() => void fetch_(false)}
              style={{
                fontSize: 11,
                color: t.accent,
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
                padding: 0,
              }}
            >
              Retry
            </button>
          )}

          {shown && !loading && (
            <button
              type="button"
              onClick={() => void fetch_(false)}
              style={{
                fontSize: 11,
                color: "#9B9B9B",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              Refresh ↺
            </button>
          )}
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div style={{ marginTop: 8 }}>
            <p style={{ fontSize: 11, color: "#9B9B9B", marginBottom: 8 }}>
              Finding the best matches…
            </p>
            {[0, 1, 2].map((i) => (
              <SkeletonRow key={i} color={t.shimmer} />
            ))}
          </div>
        )}

        {/* Product rows */}
        {!loading && shown && products && (
          <div style={{ marginTop: 6 }}>
            {products.map((p, i) => (
              <GiftRow key={i} product={p} theme={theme} index={i} />
            ))}
            
            {/* Load more logic */}
            {loadingMore ? (
              <div style={{ marginTop: 12 }}>
                {[0, 1].map((i) => (
                  <SkeletonRow key={`more-${i}`} color={t.shimmer} />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", marginTop: 16 }}>
                 <button
                  type="button"
                  onClick={() => void fetch_(true)}
                  style={{
                    background: "transparent",
                    color: t.accent,
                    border: `1.5px solid ${t.accent}`,
                    borderRadius: 20,
                    padding: "6px 14px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = t.pillBg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  Load more ideas ↓
                </button>
              </div>
            )}
            
            <p
              style={{
                fontSize: 11,
                color: "#B0B0B0",
                textAlign: "center",
                marginTop: 16,
              }}
            >
              Opens Amazon India · Not sponsored
            </p>
          </div>
        )}
      </div>
    </>
  );
}
