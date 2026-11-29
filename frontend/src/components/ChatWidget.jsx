import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Bot, RefreshCw } from "lucide-react";
import { useApp } from "../AppContext.jsx";
import { sendChat } from "../api.js";

const SUGGESTIONS = [
  "What can I cook with potatoes and onions?",
  "How can I replace butter in a recipe?",
  "How should I store tomatoes?",
  "What are some vegetarian dinner ideas?",
  "How can I reduce food waste?",
];
const WELCOME = "Hi! I'm SafeBite AI 🌿 Ask me about cooking, ingredients, recipes, substitutions, storing food or reducing waste.";

// Minimal, safe formatting for the answers: paragraphs, bullet lists and **bold** (no raw HTML).
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>
  );
}
function Formatted({ text }) {
  const blocks = [];
  let list = null;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/^#{1,6}\s+/, "");
    const m = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (m) {
      if (!list) { list = { type: /^\s*\d/.test(line) ? "ol" : "ul", items: [] }; blocks.push(list); }
      list.items.push(m[1]);
    } else {
      list = null;
      if (line.trim()) blocks.push({ type: "p", text: line.trim() });
    }
  }
  return blocks.map((b, i) =>
    b.type === "p" ? <p key={i}><Inline text={b.text} /></p>
      : b.type === "ul" ? <ul key={i}>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>
      : <ol key={i}>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ol>
  );
}

export default function ChatWidget() {
  const { chatOpen, setChatOpen, chatSeed, chatContext, preferences } = useApp();
  const [messages, setMessages] = useState([{ role: "assistant", text: WELCOME, welcome: true }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, loading, chatOpen]);
  useEffect(() => {
    if (chatSeed.nonce) { setInput(chatSeed.text); setTimeout(() => inputRef.current?.focus(), 150); }
  }, [chatSeed.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e) => { if (e.key === "Escape") setChatOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chatOpen, setChatOpen]);

  const send = async (textArg, base = messages) => {
    const text = (textArg ?? input).trim();
    if (!text || loading) return;
    const userMsg = { role: "user", text };
    const history = [...base.filter((m) => !m.welcome && !m.error), userMsg];
    setMessages([...base, userMsg]);
    setInput(""); setLoading(true);
    try {
      const { reply } = await sendChat(history.map(({ role, text: t }) => ({ role, text: t })), chatContext, preferences);
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", text: e.message || "Something went wrong. Please try again.", error: true, retry: text }]);
    } finally { setLoading(false); }
  };

  // "Try again": drop the failed answer and the question that caused it, then ask once more.
  const retry = (i) => {
    const base = messages.filter((_, j) => j !== i && j !== i - 1);
    setMessages(base);
    send(messages[i].retry, base);
  };

  const reset = () => setMessages([{ role: "assistant", text: WELCOME, welcome: true }]);
  const onKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
  const started = messages.some((m) => m.role === "user");

  return (
    <>
      {!chatOpen && (
        <button type="button" className="chat-fab" onClick={() => setChatOpen(true)} aria-label="Open Ask SafeBite AI">
          <MessageCircle size={24} /><span>Ask SafeBite AI</span>
        </button>
      )}
      {chatOpen && (
        <section className="chat-panel" role="dialog" aria-label="Ask SafeBite AI">
          <header className="chat-head">
            <span className="chat-avatar"><Bot size={20} /></span>
            <div><b>Ask SafeBite AI</b><small>{chatContext?.name ? `Viewing: ${chatContext.name}` : "Food & cooking assistant"}</small></div>
            <button type="button" onClick={reset} aria-label="Start a new chat" title="New chat"><RefreshCw size={17} /></button>
            <button type="button" onClick={() => setChatOpen(false)} aria-label="Close chat"><X size={20} /></button>
          </header>
          <div className="chat-body" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role} ${m.error ? "error" : ""}`}>
                {m.role === "assistant" ? <Formatted text={m.text} /> : <p>{m.text}</p>}
                {m.error && m.retry && <button type="button" className="retry" onClick={() => retry(i)} disabled={loading}>Try again</button>}
              </div>
            ))}
            {loading && <div className="bubble assistant typing" role="status" aria-label="SafeBite AI is typing"><div className="dots"><span /><span /><span /></div></div>}
            {!started && (
              <div className="chat-suggest">
                {SUGGESTIONS.map((s) => <button type="button" key={s} onClick={() => send(s)} disabled={loading}>{s}</button>)}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="chat-input">
            <textarea ref={inputRef} rows={1} value={input} maxLength={500} placeholder="Ask about food, cooking or storage…"
              onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} aria-label="Your question" />
            <button type="button" onClick={() => send()} disabled={loading || !input.trim()} aria-label="Send"><Send size={18} /></button>
          </div>
          <p className="chat-note">General food guidance only — not medical or official food-safety advice. When in doubt, throw it out.</p>
        </section>
      )}
    </>
  );
}
