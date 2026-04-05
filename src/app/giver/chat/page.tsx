"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlowHeader } from "@/components/FlowHeader";
import { GiverBriefView } from "@/components/GiverBriefView";
import { SelectChip } from "@/components/SelectChip";
import type { ChatMessage, GiftBrief, GiverContext } from "@/lib/types";
import {
  clearChatBoot,
  loadGiverChat,
  loadGiverContext,
  markChatBooted,
  saveGiverBrief,
  saveGiverChat,
  wasChatBooted,
} from "@/lib/giverSession";
import { formatBriefForCopy } from "@/lib/briefLinks";
import { uid } from "@/lib/id";
import { saveGiverSession, setLoggedIn } from "@/lib/storage";

const QUICK_REPLIES: string[][] = [
  [
    "Mostly feeling seen",
    "A little surprise",
    "Relief that I showed up",
    "I'm not sure — help me find it",
  ],
  [
    "They had a tough month",
    "A milestone I want to honour",
    "I just miss them",
    "No single moment — it builds",
  ],
  [
    "Something handwritten meant a lot",
    "Quality time landed best",
    "Something practical they use daily",
    "I'm not sure anything really has",
  ],
  [
    "Seeming like I'm buying love",
    "Feeling generic or lazy",
    "Overstepping or being too intense",
    "I'm not worried about that",
  ],
];

function stripReady(text: string): string {
  return text.replace(/\n*READY_TO_GENERATE_BRIEF\s*$/i, "").trim();
}

function hasReady(text: string): boolean {
  return /READY_TO_GENERATE_BRIEF/i.test(text);
}

function TypingDots() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-light text-[11px] font-semibold text-purple">
        CC
      </div>
      <div className="flex gap-1 rounded-[4px_16px_16px_16px] border border-black/[0.08] bg-white px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-[#AFA9EC] animate-bounce-dot"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function GiverChatPage() {
  const router = useRouter();
  const ctxRef = useRef<GiverContext>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"chat" | "brief">("chat");
  const [brief, setBrief] = useState<GiftBrief | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing, scrollToBottom]);

  const persist = useCallback((m: ChatMessage[]) => {
    saveGiverChat(m);
    setMessages(m);
  }, []);

  const sendToApi = useCallback(
    async (nextMessages: ChatMessage[], start?: boolean) => {
      setError(null);
      setTyping(true);
      const t0 = Date.now();
      try {
        const res = await fetch("/api/ai/giver-chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            context: ctxRef.current,
            messages: nextMessages.map(({ role, content }) => ({ role, content })),
            start,
          }),
        });
        const data = (await res.json()) as { text?: string; error?: string };
        if (!res.ok) throw new Error(data.error || "Request failed");
        const elapsed = Date.now() - t0;
        if (elapsed < 800) {
          await new Promise((r) => setTimeout(r, 800 - elapsed));
        }
        setTyping(false);
        const raw = data.text ?? "";
        if (hasReady(raw)) {
          const visible = stripReady(raw);
          const withAssistant: ChatMessage[] = [
            ...nextMessages,
            { id: uid(), role: "assistant", content: visible },
          ];
          persist(withAssistant);
          await generateBrief(withAssistant);
          return;
        }
        persist([
          ...nextMessages,
          { id: uid(), role: "assistant", content: stripReady(raw) },
        ]);
      } catch {
        setTyping(false);
        setError("CareCue is thinking — tap to retry");
      }
    },
    [persist]
  );

  useEffect(() => {
    ctxRef.current = loadGiverContext();
    const saved = loadGiverChat();
    if (saved.length) {
      setMessages(saved);
      started.current = true;
      return;
    }
    if (wasChatBooted()) return;
    markChatBooted();
    void sendToApi([], true);
  }, [sendToApi]);

  const generateBrief = async (withAssistant: ChatMessage[]) => {
    setBriefLoading(true);
    try {
      const transcript = withAssistant
        .map((m) => `${m.role === "user" ? "Giver" : "CareCue"}: ${m.content}`)
        .join("\n");
      const res = await fetch("/api/ai/giver-brief", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          context: ctxRef.current,
          transcript,
        }),
      });
      const data = (await res.json()) as { brief?: GiftBrief; error?: string };
      if (!res.ok || !data.brief) throw new Error(data.error);
      saveGiverBrief(data.brief);
      setBrief(data.brief);
      setPhase("brief");
      setBriefLoading(false);
      setLoggedIn(true);
      saveGiverSession({
        id: uid(),
        createdAt: new Date().toISOString(),
        recipientName: ctxRef.current.relationship,
        occasion: ctxRef.current.occasion,
        brief: data.brief,
        context: ctxRef.current,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setBriefLoading(false);
      setError("CareCue is thinking — tap to retry");
    }
  };

  const submit = (text: string) => {
    const t = text.trim();
    if (!t || typing || briefLoading) return;
    const userMsg: ChatMessage = { id: uid(), role: "user", content: t };
    const next = [...messages, userMsg];
    persist(next);
    setInput("");
    void sendToApi(next);
  };

  const userTurns = messages.filter((m) => m.role === "user").length;
  const last = messages[messages.length - 1];
  const showQuick =
    phase === "chat" &&
    last?.role === "assistant" &&
    !typing &&
    !hasReady(last.content) &&
    userTurns < 4;
  const quickIdx = Math.min(userTurns, QUICK_REPLIES.length - 1);

  const onCopyBrief = () => {
    if (!brief) return;
    void navigator.clipboard.writeText(formatBriefForCopy(brief));
  };

  const onWhatsApp = () => {
    if (!brief) return;
    const body = formatBriefForCopy(brief);
    const text = encodeURIComponent(`CareCue gift direction\n\n${body}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const onNewSession = () => {
    sessionStorage.removeItem("carecue_giver_chat");
    sessionStorage.removeItem("carecue_giver_brief");
    clearChatBoot();
    router.push("/");
  };

  if (phase === "brief" && brief) {
    return (
      <div className="min-h-dvh bg-neutral-light pb-8 pt-4">
        <GiverBriefView
          brief={brief}
          context={ctxRef.current}
          stagger
          onCopy={onCopyBrief}
          onWhatsApp={onWhatsApp}
          onNewSession={onNewSession}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-light">
      <FlowHeader flow="giver" step={3} total={3} backHref="/giver/recipient" />
      <div className="mx-auto flex w-full max-w-[480px] md:max-w-3xl flex-1 flex-col px-4 md:px-8 pb-4 md:pb-8 pt-4 md:pt-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-purple">
          Giver · Step 3 of 3
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-neutral-dark">
          Let&apos;s find the right direction
        </h1>
        <p className="mt-2 text-base text-neutral-mid">
          3–4 questions. Under 3 minutes. No browsing required.
        </p>

        <div className="mt-6 flex flex-1 flex-col rounded-card border border-black/[0.08] bg-white shadow-card">
          <div className="chat-scroll max-h-[420px] min-h-[280px] flex-1 overflow-y-auto p-5">
            {messages.map((m) =>
              m.role === "assistant" ? (
                <div key={m.id} className="mb-4 flex gap-2 animate-fade-up">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-light text-[11px] font-semibold text-purple">
                    CC
                  </div>
                  <div className="max-w-[85%] rounded-[4px_16px_16px_16px] border border-black/[0.08] bg-white px-4 py-3 text-base text-neutral-dark leading-relaxed">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={m.id} className="mb-4 flex justify-end animate-fade-up">
                  <div className="max-w-[80%] rounded-[16px_4px_16px_16px] bg-purple px-4 py-3 text-base text-white leading-relaxed">
                    {m.content}
                  </div>
                </div>
              )
            )}
            {typing && (
              <div className="mb-4">
                <TypingDots />
              </div>
            )}
            {briefLoading && (
              <div className="mb-4">
                <TypingDots />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {showQuick && (
            <div className="flex flex-wrap gap-2 border-t border-black/[0.06] px-4 py-3">
              {QUICK_REPLIES[quickIdx].map((q) => (
                <SelectChip
                  key={q}
                  variant="quick"
                  selected={false}
                  onClick={() => submit(q)}
                >
                  {q}
                </SelectChip>
              ))}
            </div>
          )}

          {error && (
            <div className="border-t border-black/[0.06] px-4 py-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  void sendToApi(messages, messages.length === 0);
                }}
                className="text-sm text-purple underline"
              >
                {error}
              </button>
            </div>
          )}

          <div
            className={`border-t border-black/[0.06] bg-white p-3 transition duration-200 ${
              briefLoading ? "pointer-events-none translate-y-2 opacity-0" : ""
            }`}
          >
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit(input);
                  }
                }}
                placeholder="Type your answer…"
                rows={1}
                className="min-h-[44px] flex-1 resize-none border-0 bg-transparent px-2 py-2 text-base outline-none focus:ring-0"
              />
              <button
                type="button"
                disabled={!input.trim() || typing || briefLoading}
                onClick={() => submit(input)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple text-white transition duration-150 hover:brightness-95 active:scale-[0.98] disabled:opacity-40"
                aria-label="Send"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
