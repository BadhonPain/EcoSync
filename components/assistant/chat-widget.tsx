"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, ChevronDown, Leaf, Loader2, SendHorizontal, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/api";

type ChatRole = "user" | "assistant";
type ChatMessage = { id: string; role: ChatRole; content: string };

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const STARTER_PROMPTS = [
  "Which waste category fits broken glass bottles?",
  "How does EcoSync pickup work?",
  "How is plastic recycled?",
  "Tips to reduce household waste",
];
const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: "Hi! I'm EcoSync Assistant. I can help you choose the right waste category, understand pickup and recycling, and answer general waste-management questions.",
};
function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

export function AssistantChatWidget() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => { if (!open) return; const t = window.setTimeout(() => inputRef.current?.focus(), 120); return () => window.clearTimeout(t); }, [open]);
  useEffect(() => { const el = listRef.current; if (!el) return; el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" }); }, [messages, loading, open, reduceMotion]);

  const sendMessage = async (text: string) => {
    const message = text.trim();
    if (!message || loading) return;
    const userMessage: ChatMessage = { id: uid(), role: "user", content: message };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const history = nextMessages.filter((m) => m.id !== "welcome").slice(-12).map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch(`${API_BASE}/api/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message, history: history.slice(0, -1) }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) throw { response: { status: res.status, data: payload }, message: payload?.error?.message || "Request failed" };
      const reply = typeof payload?.data?.reply === "string" ? payload.data.reply.trim() : "";
      if (!reply) throw new Error("Empty reply");
      setMessages((prev) => [...prev, { id: uid(), role: "assistant", content: reply }]);
    } catch (error) {
      const msg = getApiErrorMessage(error, "The assistant couldn't respond right now. Please try again.");
      setMessages((prev) => [...prev, { id: uid(), role: "assistant", content: `Sorry - ${msg}` }]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => { e.preventDefault(); await sendMessage(input); };
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendMessage(input); } };
  const clearChat = () => { setMessages([INITIAL_MESSAGE]); setInput(""); toast.success("Chat cleared."); };

  return (
    <div className="fixed bottom-4 right-4 z-[70] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div key="chat-panel" initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.2, ease: "easeOut" }} className="mb-3 flex h-[min(70vh,680px)] w-[min(calc(100vw-2rem),24rem)] flex-col overflow-hidden rounded-[1.5rem] border border-border/70 bg-card/95 shadow-2xl backdrop-blur-xl sm:w-[24.5rem]">
            <div className="relative border-b border-border/70 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 px-4 py-4 text-white">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(163,230,53,0.28),transparent_45%)]" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/15"><Bot className="size-5 text-lime-200" /></span>
                  <div>
                    <p className="font-heading text-base font-semibold leading-tight">EcoSync Assistant</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-emerald-100/75"><span className="size-1.5 rounded-full bg-lime-300" />Waste & recycling help</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={clearChat} className="inline-flex size-8 items-center justify-center rounded-lg text-emerald-100/75 transition hover:bg-white/10 hover:text-white" aria-label="Clear chat" title="Clear chat"><Trash2 className="size-4" /></button>
                  <button type="button" onClick={() => setOpen(false)} className="inline-flex size-8 items-center justify-center rounded-lg text-emerald-100/75 transition hover:bg-white/10 hover:text-white" aria-label="Close assistant"><ChevronDown className="size-5" /></button>
                </div>
              </div>
            </div>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m) => (
                <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}> 
                  {m.role === "assistant" && <span className="mr-2 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-primary ring-1 ring-emerald-500/15"><Leaf className="size-3.5" /></span>}
                  <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed", m.role === "user" ? "rounded-br-md bg-primary text-primary-foreground shadow-sm" : "rounded-bl-md border border-border/70 bg-background/80 text-foreground shadow-sm")}>{m.content}</div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <span className="mr-2 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-primary ring-1 ring-emerald-500/15"><Leaf className="size-3.5" /></span>
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-border/70 bg-background/80 px-3.5 py-3 text-sm text-muted-foreground shadow-sm">
                    <span className="flex items-center gap-1"><span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0ms]" /><span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:150ms]" /><span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:300ms]" /></span>
                    Thinking...
                  </div>
                </div>
              )}
            </div>

            {messages.length <= 2 && !loading && (
              <div className="border-t border-border/60 px-4 py-3">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><Sparkles className="size-3.5 text-primary" />Suggested questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button key={prompt} type="button" onClick={() => void sendMessage(prompt)} className="rounded-full border border-border/70 bg-background px-2.5 py-1.5 text-[11px] text-muted-foreground transition hover:border-primary/30 hover:bg-primary/5 hover:text-foreground">{prompt}</button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={onSubmit} className="border-t border-border/70 bg-background/60 p-3">
              <div className="flex items-end gap-2 rounded-2xl border border-border/80 bg-card px-3 py-2 shadow-sm focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
                <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} rows={1} placeholder="Ask about recycling, pickup, or categories..." className="max-h-28 min-h-10 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground/80" maxLength={1200} />
                <button type="submit" disabled={loading || !input.trim()} className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50" aria-label="Send message">{loading ? <Loader2 className="size-4 animate-spin" /> : <SendHorizontal className="size-4" />}</button>
              </div>
              <p className="mt-2 px-1 text-[10px] leading-relaxed text-muted-foreground">General guidance only. For your personal requests or payments, check your dashboard.</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button type="button" onClick={() => setOpen((v) => !v)} whileHover={reduceMotion ? undefined : { scale: 1.03 }} whileTap={reduceMotion ? undefined : { scale: 0.97 }} className={cn("group relative ml-auto flex items-center gap-3 rounded-full border border-emerald-700/30 bg-gradient-to-r from-emerald-700 to-teal-700 px-4 py-3 text-white shadow-lg shadow-emerald-950/20 transition hover:shadow-xl", !open && "pr-5")} aria-label={open ? "Close EcoSync Assistant" : "Open EcoSync Assistant"} aria-expanded={open}>
        <span className="absolute -top-1 -right-1 flex size-3"><span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-300 opacity-60" /><span className="relative inline-flex size-3 rounded-full bg-lime-300" /></span>
        <span className="flex size-9 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/15">{open ? <X className="size-4.5" /> : <Bot className="size-5" />}</span>
        <span className={cn("text-left", open && "hidden sm:block")}><span className="block text-sm font-semibold leading-tight">{open ? "Close assistant" : "Need help?"}</span>{!open && <span className="block text-[11px] text-emerald-100/80">Ask EcoSync Assistant</span>}</span>
      </motion.button>
    </div>
  );
}
