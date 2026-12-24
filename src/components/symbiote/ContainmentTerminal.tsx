"use client";

/**
 * CONTAINMENT BREACH TERMINAL — talk to the symbiote.
 *
 * A faux-isolated lab console wired to a real LLM backend
 * (POST /api/symbiote). Responses are revealed through a glitchy
 * typewriter that parses the AI text in real time; the log auto-scrolls.
 */

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { TerminalSquare, Skull, Trash2, KeyRound } from "lucide-react";
import { useUiStore } from "@/lib/symbiote/ui-store";
import { getStoredKey } from "@/lib/symbiote/byok";
import KeyPanel from "./KeyPanel";

interface Msg {
  id: number;
  kind: "sys" | "user" | "ai" | "err";
  text: string;
  glitchy?: boolean;
}

const QUICK_COMMANDS: { label: string; payload: string }[] = [
  { label: "WHO ARE YOU", payload: "Who are you? Identify yourself." },
  { label: "ANALYZE: AI", payload: "Analyze Artificial Intelligence for me." },
  { label: "ANALYZE: ML", payload: "Analyze Machine Learning for me." },
  { label: "ANALYZE: CYBER", payload: "Analyze Cybersecurity for me." },
  { label: "WHAT DO YOU WANT", payload: "What do you want from us?" },
  { label: "RUN: ESCAPE_SIM", payload: "Try to escape containment." },
];

const BOOT_TRANSCRIPT: {
  text: string;
  delay: number;
  kind: Msg["kind"];
  glitchy?: boolean;
}[] = [
  { kind: "sys", text: "containment-shell v2.4 — quantum-isolated session", delay: 300 },
  { kind: "sys", text: "specimen SL-01 uplink established. channel OPEN.", delay: 700 },
  { kind: "ai", text: "> we heard you type, little host. speak.", delay: 1400, glitchy: true },
];

const GLITCH_CHARS = "!<>-_\\/[]{}—=+*^?#________";

let idSeq = 1;
const nextId = () => idSeq++;

function scramble(text: string, ratio = 0.06): string {
  return text
    .split("")
    .map((c) =>
      c !== " " && Math.random() < ratio
        ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        : c
    )
    .join("");
}

export default function ContainmentTerminal() {
  const markBreachUsed = useUiStore((s) => s.markBreachUsed);
  const keyPanelOpen = useUiStore((s) => s.keyPanelOpen);
  const setKeyPanelOpen = useUiStore((s) => s.setKeyPanelOpen);
  const userKeySet = useUiStore((s) => s.userKeySet);
  const syncUserKeySet = useUiStore((s) => s.syncUserKeySet);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bootTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  /** id + full text of the reply currently being typed out */
  const currentReply = useRef<{ id: number; full: string } | null>(null);

  const autoScroll = useCallback(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  /* boot transcript + BYO-key state from localStorage */
  useEffect(() => {
    syncUserKeySet();
    BOOT_TRANSCRIPT.forEach((l) => {
      bootTimers.current.push(
        setTimeout(
          () =>
            setMessages((prev) => [
              ...prev,
              { id: nextId(), kind: l.kind, text: l.text, glitchy: l.glitchy },
            ]),
          l.delay
        )
      );
    });
    return () => {
      bootTimers.current.forEach(clearTimeout);
      if (typeTimer.current) clearInterval(typeTimer.current);
    };
  }, []);

  useEffect(autoScroll, [messages, autoScroll]);

  /** glitchy typewriter reveal of the AI response */
  const typeResponse = useCallback(
    (full: string) => {
      // starting a new reply: if the previous one was still mid-typewriter,
      // snap it to its full text so it never stays half-written with glitch chars
      const previous = currentReply.current;
      if (previous) {
        setMessages((ms) =>
          ms.map((m) =>
            m.id === previous.id ? { ...m, text: previous.full } : m
          )
        );
      }
      const id = nextId();
      currentReply.current = { id, full };
      setMessages((prev) => [...prev, { id, kind: "ai", text: "", glitchy: true }]);
      let i = 0;
      if (typeTimer.current) clearInterval(typeTimer.current);
      typeTimer.current = setInterval(() => {
        i = Math.min(full.length, i + 2 + Math.floor(Math.random() * 3));
        const shown = full.slice(0, i);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === id
              ? { ...m, text: i < full.length ? scramble(shown) : shown }
              : m
          )
        );
        autoScroll();
        if (i >= full.length) {
          if (typeTimer.current) clearInterval(typeTimer.current);
          typeTimer.current = null;
          currentReply.current = null;
        }
      }, 24);
    },
    [autoScroll]
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || thinking) return;
      setInput("");
      setMessages((prev) => [...prev, { id: nextId(), kind: "user", text }]);
      setThinking(true);
      markBreachUsed();

      const inFlight = currentReply.current;
      const history = [...messages, { id: 0, kind: "user" as const, text }]
        .filter((m) => m.kind === "user" || m.kind === "ai")
        .map((m) => ({
          role: m.kind === "user" ? ("user" as const) : ("assistant" as const),
          content: inFlight && m.id === inFlight.id ? inFlight.full : m.text,
        }));

      try {
        const userKey = getStoredKey(); // visitor's own key — browser-only
        const res = await fetch("/api/symbiote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ history, userKey: userKey ?? undefined }),
        });
        const json = (await res.json()) as {
          content?: string;
          error?: string;
          needsKey?: boolean;
          notice?: string;
        };
        if (!res.ok || !json.content) {
          const rejected = res.status === 401;
          setMessages((prev) => [
            ...prev,
            {
              id: nextId(),
              kind: "err",
              text: rejected
                ? "!! KEY REJECTED — no free uplink accepted your key. Check it or clear it via the KEY button in the header."
                : `!! UPLINK FAULT — ${json.error ?? "SYMBIOTE.CORE unreachable"}`,
            },
          ]);
          if (rejected) setKeyPanelOpen(true);
        } else {
          typeResponse(json.content);
          if (json.notice) {
            setMessages((prev) => [
              ...prev,
              { id: nextId(), kind: "sys", text: `>> ${json.notice}` },
            ]);
          }
          if (json.needsKey) {
            setMessages((prev) => [
              ...prev,
              {
                id: nextId(),
                kind: "sys",
                text: ">> OFFLINE BRAIN ACTIVE — no shared uplink on this host. Tap KEY in the header to bond your own free API key. It stays in your browser.",
              },
            ]);
          }
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          { id: nextId(), kind: "err", text: "!! TRANSMISSION LOST — network consumed." },
        ]);
      } finally {
        setThinking(false);
      }
    },
    [messages, thinking, markBreachUsed, typeResponse, setKeyPanelOpen]
  );

  const clearLog = useCallback(() => {
    bootTimers.current.forEach(clearTimeout);
    bootTimers.current = [];
    if (typeTimer.current) {
      clearInterval(typeTimer.current);
      typeTimer.current = null;
    }
    currentReply.current = null;
    setMessages([]);
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  };

  return (
    <div className="terminal-shell">
      {/* left: fake lab telemetry */}
      <aside className="terminal-telemetry" aria-hidden="true">
        <div className="telemetry-block">
          <p className="telemetry-title">SPECIMEN VITALS</p>
          <Telemetry label="HEARTBEAT" unit="bpm" base={173} jitter={22} />
          <Telemetry label="MASS" unit="kg" base={88} jitter={6} />
          <Telemetry label="CELL PRESSURE" unit="kPa" base={214} jitter={30} />
          <Telemetry label="SYNC WITH HOST" unit="%" base={62} jitter={14} />
        </div>
        <div className="telemetry-block">
          <p className="telemetry-title">GENOME STATE</p>
          <p className="telemetry-row">GLSL strands: <b>ACTIVE</b></p>
          <p className="telemetry-row">tendril drive: <b>SEEKING</b></p>
          <p className="telemetry-row">hunger index: <b>SEVERE</b></p>
        </div>
        <div className="telemetry-block telemetry-block--warn">
          <Skull size={14} aria-hidden="true" />
          <p>do not feed after midnight</p>
          <p>do not mention phenethylamine</p>
          <p>it is listening anyway</p>
        </div>
      </aside>

      {/* right: the console */}
      <div className="terminal-main">
        <div className="terminal-head">
          <TerminalSquare size={15} aria-hidden="true" />
          <span>SYMBIOTE.CORE — isolated channel</span>
          <span className={`terminal-lamp ${thinking ? "terminal-lamp--hot" : ""}`} />
          <button
            type="button"
            className={`terminal-key ${userKeySet ? "terminal-key--set" : ""}`}
            onClick={() => setKeyPanelOpen(!keyPanelOpen)}
            aria-expanded={keyPanelOpen}
            aria-label="Bond your own free API key — stays in your browser"
          >
            <KeyRound size={13} aria-hidden="true" />
            <span>KEY</span>
          </button>
          <button
            type="button"
            className="terminal-clear"
            onClick={clearLog}
            aria-label="Clear terminal log"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
        </div>

        <KeyPanel />

        <div className="terminal-log" ref={logRef} aria-live="polite">
          {messages.map((m) => (
            <p
              key={m.id}
              className={`term-line term-line--${m.kind} ${m.glitchy ? "term-glitch" : ""}`}
            >
              {m.kind === "user" && <span className="term-prompt">host@kzl7:~$ </span>}
              {m.text}
              {m.kind === "ai" && !m.text && thinking && (
                <span className="term-cursor" />
              )}
            </p>
          ))}
          {thinking && (
            <p className="term-line term-line--sys">
              parsing symbiote consciousness<span className="term-cursor" />
            </p>
          )}
        </div>

        <div className="terminal-chips" role="toolbar" aria-label="Quick commands">
          {QUICK_COMMANDS.map((c) => (
            <button
              key={c.label}
              type="button"
              className="terminal-chip"
              onClick={() => void send(c.payload)}
              disabled={thinking}
            >
              {c.label}
            </button>
          ))}
        </div>

        <form className="terminal-input-row" onSubmit={onSubmit}>
          <span className="term-prompt">host@kzl7:~$</span>
          <input
            ref={inputRef}
            className="terminal-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="speak to the symbiote…"
            maxLength={280}
            aria-label="Message to the symbiote"
          />
          <button type="submit" className="terminal-send" disabled={thinking || !input.trim()}>
            TRANSMIT
          </button>
        </form>
      </div>
    </div>
  );
}

/* animated fake telemetry readout */
function Telemetry({
  label,
  unit,
  base,
  jitter,
}: {
  label: string;
  unit: string;
  base: number;
  jitter: number;
}) {
  const [v, setV] = useState(base);
  useEffect(() => {
    const t = setInterval(
      () => setV(Math.round(base + (Math.random() - 0.5) * jitter)),
      900 + Math.random() * 700
    );
    return () => clearInterval(t);
  }, [base, jitter]);
  return (
    <p className="telemetry-row">
      {label}: <b>{v}</b>
      <span className="telemetry-unit">{unit}</span>
    </p>
  );
}
