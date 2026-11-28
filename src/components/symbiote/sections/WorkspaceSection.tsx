"use client";

/**
 * WORKSPACE SECTION — the AI Workspace link lattice, ported from the
 * host's original single-file portal and grafted onto the bottom of the
 * symbiote experience.
 *
 * 72 curated free platforms across 5 categories, rendered as clickable
 * nodes: each card opens its target page in a new tab. Client-side
 * search + category filtering run entirely in React state; the panel
 * scrolls internally (same pattern as the codex panels) so the master
 * snap-scroll is never disturbed.
 */

import { useMemo, useState } from "react";
import { Search, RotateCcw, ArrowUpRight } from "lucide-react";
import { WORKSPACE_CATEGORIES } from "@/lib/symbiote/workspace-data";
import { goToTerminal } from "@/lib/symbiote/scroll-bus";

const TOTAL_CARDS = WORKSPACE_CATEGORIES.reduce((n, c) => n + c.cards.length, 0);

export default function WorkspaceSection() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKSPACE_CATEGORIES.filter((c) => active === "all" || c.id === active)
      .map((c) => ({
        ...c,
        cards: q
          ? c.cards.filter(
              (card) =>
                card.name.toLowerCase().includes(q) ||
                card.tag.toLowerCase().includes(q)
            )
          : c.cards,
      }))
      .filter((c) => c.cards.length > 0);
  }, [query, active]);

  const shown = results.reduce((n, c) => n + c.cards.length, 0);
  const reset = () => {
    setQuery("");
    setActive("all");
  };

  return (
    <section
      className="snap-section workspace"
      id="workspace"
      data-section="workspace"
      aria-label="AI Workspace link portal"
    >
      <div className="workspace-panel codex-panel">
        <header className="workspace-head">
          <p className="workspace-eyebrow" data-reveal>
            SECTOR 9 // LINK LATTICE — CLICK A NODE TO BREACH OUT
          </p>
          <h2 className="workspace-title" data-reveal>
            AI <em>WORKSPACE</em>
          </h2>
          <p className="workspace-copy" data-reveal>
            The symbiote&rsquo;s hoard: {TOTAL_CARDS} curated platforms for
            AI, ML and Cybersecurity — the same arsenal the specimen studies
            in its cell. Every node opens its target page.
          </p>
        </header>

        {/* search + category filters */}
        <div className="workspace-controls" data-reveal>
          <label className="workspace-search">
            <Search size={14} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search nodes, skills, tools…"
              aria-label="Search workspace nodes"
            />
          </label>
          <div className="workspace-filters" role="toolbar" aria-label="Category filters">
            <button
              type="button"
              className={`workspace-chip ${active === "all" ? "workspace-chip--on" : ""}`}
              onClick={() => setActive("all")}
            >
              ALL NODES
            </button>
            {WORKSPACE_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`workspace-chip ${active === c.id ? "workspace-chip--on" : ""}`}
                onClick={() => setActive(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="workspace-meta" aria-live="polite">
            <span>
              {shown} / {TOTAL_CARDS} NODES LINKED
            </span>
            {(query || active !== "all") && (
              <button type="button" className="workspace-reset" onClick={reset}>
                <RotateCcw size={11} aria-hidden="true" /> PURGE FILTERS
              </button>
            )}
          </div>
        </div>

        {/* the lattice */}
        {results.length === 0 ? (
          <p className="workspace-empty">
            &gt; no nodes match &ldquo;{query}&rdquo;. the lattice hungers for
            a different query.
          </p>
        ) : (
          results.map((cat) => (
            <div key={cat.id} className="workspace-group">
              <h3 className="workspace-group-title">{cat.label}</h3>
              <ul className="workspace-grid">
                {cat.cards.map((card) => (
                  <li key={card.url}>
                    <a
                      className="workspace-card"
                      href={card.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ ["--node" as string]: card.color }}
                    >
                      <span className="workspace-dot" aria-hidden="true" />
                      <span className="workspace-card-tag">{card.tag}</span>
                      <span className="workspace-card-name">{card.name}</span>
                      <ArrowUpRight
                        className="workspace-card-arrow"
                        size={15}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}

        <footer className="site-footer workspace-footer">
          <span>KZL-7 LABS — PROJECT SYMBIOTE</span>
          <span>specimen SL-01 // bonded via GLSL genome</span>
          <button type="button" className="site-footer-link" onClick={goToTerminal}>
            <span className="site-footer-link-dot" aria-hidden="true" />
            SECTOR 7G — TALK TO THE SYMBIOTE (FREE)
          </button>
          <span className="site-footer--red">
            containment: permanent &ldquo;fix requested&rdquo;
          </span>
        </footer>
      </div>
    </section>
  );
}
