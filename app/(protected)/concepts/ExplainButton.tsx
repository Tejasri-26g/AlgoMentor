"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ExplainButton({
  conceptId,
  conceptName,
  problemName,
}: {
  conceptId: string;
  conceptName: string;
  problemName: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setDraft("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conceptId, conceptName, problemName, messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleOpenClick() {
    setOpen(true);
    if (messages.length === 0) {
      sendMessage("I'm stuck on this problem — can you give me a hint to get started?");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;
    sendMessage(text);
  }

  if (!open) {
    return (
      <button
        onClick={handleOpenClick}
        className="flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 font-mono text-xs font-medium text-ink transition hover:bg-gold/25"
      >
        <Sparkles size={13} />
        Stuck? Explain
      </button>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gold/40 bg-gold/5">
      <div className="flex items-center justify-between border-b border-gold/25 px-3 py-1.5">
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-ink/60">
          <Sparkles size={11} />
           hint 
        </span>
        <button onClick={() => setOpen(false)} className="text-fog hover:text-ink">
          <X size={13} />
        </button>
      </div>

      <div ref={scrollRef} className="max-h-56 overflow-y-auto px-3 py-2.5">
        <div className="flex flex-col gap-3">
          {messages
            .filter((m, i) => !(i === 0 && m.role === "user"))
            .map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-6" : ""}>
                <span className="font-mono text-[10px] uppercase tracking-wide text-fog">
                  {m.role === "user" ? "You" : "Tutor"}
                </span>
                <p
                  className={`mt-0.5 whitespace-pre-wrap rounded-lg px-2.5 py-1.5 text-sm ${
                    m.role === "user" ? "bg-white text-ink" : "bg-transparent text-ink/90"
                  }`}
                >
                  {m.content}
                </p>
              </div>
            ))}
          {messages.length <= 1 && !loading && <p className="text-sm text-fog">Thinking...</p>}
          {loading && <p className="font-mono text-xs text-fog">Thinking...</p>}
          {error && <p className="text-sm text-rust">{error}</p>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-gold/25 px-2 py-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask a follow-up..."
          disabled={loading}
          className="flex-1 bg-transparent px-1.5 py-1 text-sm text-ink outline-none placeholder:text-fog"
        />
        <button
          type="submit"
          disabled={loading || !draft.trim()}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-paper transition disabled:bg-line disabled:text-fog"
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
}
