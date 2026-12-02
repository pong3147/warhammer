import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CORE_DATA } from "../../data/core/index.js";
import { createCoreFormatters } from "../../engine/formatters.js";
import { groupCareersByTree } from "../../lib/codexMeta";
import { lexicanumUrl, withBase } from "../../lib/links";
import type {
  CareerSummary,
  ChapterSummary,
  NamedCharacter,
  SegmentumSummary,
  TimelineDataSummary,
  WorldSummary
} from "../game/types";

export type CodexSection = "worlds" | "careers" | "chapters" | "timeline" | "characters";

const coreFmt = createCoreFormatters(CORE_DATA);
const CORE_WORLDS = CORE_DATA.WORLDS as WorldSummary[];
const CORE_CAREERS = CORE_DATA.CAREERS as CareerSummary[];
const CORE_CHAPTERS = CORE_DATA.CHAPTERS as ChapterSummary[];
const CORE_TIMELINE = CORE_DATA.TIMELINE as TimelineDataSummary[];
const CORE_CHARACTERS = CORE_DATA.CHARACTERS as NamedCharacter[];
const CORE_SEGMENTA = CORE_DATA.SEGMENTA as Record<string, SegmentumSummary>;

interface Props {
  section: CodexSection;
}

export default function CodexExplorer({ section }: Props) {
  const [query, setQuery] = useState("");
  const [openTrees, setOpenTrees] = useState<Set<string>>(() => new Set(["civil"]));
  const [pendingHash, setPendingHash] = useState<{ id: string; isInitial: boolean } | null>(null);
  const [liveMsg, setLiveMsg] = useState("");
  const didMountRef = useRef(false);
  const seqRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const q = query.trim().toLowerCase();

  const requestHashFocus = useCallback(
    (rawHash: string, isInitial: boolean) => {
      let hash = (rawHash || "").replace(/^#/, "");
      if (!hash) return;
      try {
        hash = decodeURIComponent(hash);
      } catch {
        // keep raw hash if malformed
      }
      if (section === "careers") {
        if (hash.startsWith("tree-")) {
          const treeId = hash.slice("tree-".length);
          setOpenTrees((prev) => new Set([...prev, treeId]));
          setQuery("");
          setPendingHash({ id: hash, isInitial });
          return;
        }
        const found = CORE_CAREERS.find((c) => c.id === hash);
        if (found && found.tree) {
          setOpenTrees((prev) => new Set([...prev, found.tree!]));
          setQuery("");
          setPendingHash({ id: hash, isInitial });
        }
        return;
      }

      const pool: ReadonlyArray<{ id: string }> =
        section === "worlds"
          ? CORE_WORLDS
          : section === "chapters"
          ? CORE_CHAPTERS
          : section === "timeline"
          ? CORE_TIMELINE
          : CORE_CHARACTERS;

      if (pool.some((item) => item.id === hash)) {
        setQuery("");
        setPendingHash({ id: hash, isInitial });
      }
    },
    [section]
  );

  // 전 5개 코덱스 섹션 해시 진입 및 hashchange 시 필터 해제 · 아코디언 개방 후 대상 <h3>/<summary> 포커스
  useEffect(() => {
    if (typeof window === "undefined") return;
    requestHashFocus(window.location.hash, true);
    const onHashChange = () => requestHashFocus(window.location.hash, false);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [requestHashFocus]);

  useEffect(() => {
    if (!pendingHash || typeof document === "undefined") return;
    const el = document.getElementById(pendingHash.id);
    if (!el) return;
    const active = document.activeElement;
    const allowFocus =
      !pendingHash.isInitial || active === null || active === document.body;
    if (allowFocus) {
      if (typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const target =
        section === "careers" && pendingHash.id.startsWith("tree-")
          ? el.querySelector("summary")
          : el.querySelector("h3") || el;
      if (target instanceof HTMLElement) {
        target.focus();
      }
    }
    setPendingHash(null);
  }, [pendingHash, section, query, openTrees]);

  const worlds = useMemo(
    () =>
      CORE_WORLDS.filter((w) =>
        `${w.name} ${w.en || ""} ${w.worldClass || ""} ${w.desc || ""} ${w.guardRegiment || ""} ${w.astartesChapter || ""} ${w.source || ""}`
          .toLowerCase()
          .includes(q)
      ),
    [q]
  );

  const careerGroups = useMemo(() => {
    const items = CORE_CAREERS.filter((c) => Boolean(c.selectable)).filter((c) =>
      `${c.name} ${c.en || ""} ${c.faction || ""} ${c.treeName || ""} ${c.desc || ""} ${c.source || ""}`
        .toLowerCase()
        .includes(q)
    );
    return groupCareersByTree(items);
  }, [q]);

  const chapters = useMemo(
    () =>
      CORE_CHAPTERS.filter((ch) =>
        `${ch.name} ${ch.en || ""} ${ch.primarch || ""} ${ch.homeworld || ""} ${ch.battleCry || ""} ${ch.desc || ""} ${ch.source || ""}`
          .toLowerCase()
          .includes(q)
      ),
    [q]
  );

  const timeline = useMemo(
    () =>
      CORE_TIMELINE.filter((t) =>
        `${t.title} ${t.en || ""} ${t.scope || ""} ${t.summary || ""} ${t.source || ""}`.toLowerCase().includes(q)
      ),
    [q]
  );

  const characters = useMemo(
    () =>
      CORE_CHARACTERS.filter((c) =>
        `${c.name} ${c.en || ""} ${c.title || ""} ${c.faction || ""} ${c.desc || ""} ${c.source || ""}`.toLowerCase().includes(q)
      ),
    [q]
  );

  const count =
    section === "worlds"
      ? worlds.length
      : section === "careers"
      ? careerGroups.reduce((s, g) => s + g.list.length, 0)
      : section === "chapters"
      ? chapters.length
      : section === "timeline"
      ? timeline.length
      : characters.length;

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      seqRef.current += 1;
      setLiveMsg(`코덱스 검색 결과 ${count}건이 표시되었다.${seqRef.current % 2 === 0 ? "\u200B" : ""}`);
    }, 350);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [q, count]);

  const toggleTree = (treeId: string, isOpen: boolean) => {
    setOpenTrees((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(treeId);
      else next.delete(treeId);
      return next;
    });
  };

  return (
    <section className="panel" aria-label="제국 코덱스 목록">
      <div id="sr-live" className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMsg}
      </div>

      <div className="codex-toolbar">
        <label htmlFor="codex-search" className="sr-only">
          코덱스 항목 검색
        </label>
        <input
          id="codex-search"
          className="codex-search"
          type="search"
          placeholder="이름, 영문명, 세력, 출처 키워드 검색..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="glossary-result-count">검색 결과 {count}건</span>
        <a className="btn-ghost" style={{ textDecoration: "none" }} href={withBase("/glossary/")}>
          워해머 개념 사전 보기
        </a>
      </div>

      {section === "worlds" && (
        <div className="codex-grid">
          {worlds.length === 0 ? (
            <p style={{ color: "var(--text-muted)", gridColumn: "1 / -1" }}>
              검색 조건에 맞는 행성이 없다.
            </p>
          ) : (
            worlds.map((w) => {
              const seg = w.segmentum ? CORE_SEGMENTA[w.segmentum] : undefined;
              const segLabel = seg
                ? seg.name
                : w.segmentum === "random"
                ? "은하 전역 (무작위 성역)"
                : w.segmentum || "";
              return (
                <article key={w.id} id={w.id} className="codex-card">
                  <div>
                    <h3 tabIndex={-1}>{w.name}</h3>
                    <div className="codex-en">
                      <span aria-hidden="true">
                        {w.en} · {w.classCode} ·{" "}
                      </span>
                      <span>{w.worldClass}</span>
                    </div>
                    <div className="codex-body">
                      <p style={{ marginBottom: "6px" }}>{w.desc}</p>
                      <div style={{ fontSize: "11.5px", color: "var(--text-sub)" }}>
                        성역: {segLabel} · 인구: {w.population} · 기본 수명:{" "}
                        {w.baseLifeExpectancy}세
                        <br />
                        고유 연대: {w.guardRegiment || "-"}
                        {w.astartesChapter ? (
                          <>
                            <br />
                            징병 챕터: {w.astartesChapter}
                          </>
                        ) : null}
                        {w.perk ? (
                          <>
                            <br />
                            모성 평생 특전: {w.perk.name} ({w.perk.desc})
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="codex-foot">
                    <span>{w.source}</span>
                    <a
                      className="codex-link"
                      href={lexicanumUrl(w.en || w.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${w.name} — Lexicanum 대조 (새 탭)`}
                    >
                      Lexicanum 대조 (새 탭)
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {section === "careers" && (
        <div className="codex-grid">
          {careerGroups.length === 0 ? (
            <p style={{ color: "var(--text-muted)", gridColumn: "1 / -1" }}>
              검색 조건에 맞는 병종·계급이 없다.
            </p>
          ) : (
            careerGroups.map((g) => (
              <details
                key={g.tree}
                id={`tree-${g.tree}`}
                className="codex-tree-group"
                open={q.length > 0 || openTrees.has(g.tree)}
                onToggle={(e) => {
                  if (q.length === 0) {
                    toggleTree(g.tree, (e.currentTarget as HTMLDetailsElement).open);
                  }
                }}
              >
                <summary>
                  {g.treeName} ({g.list.length}종 · Tier {g.list[0].tier}~
                  {g.list[g.list.length - 1].tier})
                </summary>
                <div className="codex-grid codex-tree-grid">
                  {g.list.map((c) => {
                    const modeLabel = c.entryMode === "event" ? "발탁 이벤트 전용" : "직접 지원 가능";
                    const lifeBonus = c.lifeBonus ?? 0;
                    return (
                      <article key={c.id} id={c.id} className="codex-card">
                        <div>
                          <h3 tabIndex={-1}>{c.name}</h3>
                          <div className="codex-en">
                            <span aria-hidden="true">{c.en} · </span>
                            <span>
                              {c.faction} · Tier {c.tier} · {modeLabel}
                            </span>
                          </div>
                          <div className="codex-body">
                            <p style={{ marginBottom: "6px" }}>{c.desc}</p>
                            <div style={{ fontSize: "11.5px", color: "var(--gold)" }}>
                              해금 조건: {coreFmt.describeReq(c.req) || "조건 없음"} · 수명 보정{" "}
                              {lifeBonus >= 0 ? `+${lifeBonus}` : lifeBonus}년
                            </div>
                          </div>
                        </div>
                        <div className="codex-foot">
                          <span>{c.source}</span>
                          <a
                            className="codex-link"
                            href={lexicanumUrl(c.en || c.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${c.name} — Lexicanum 대조 (새 탭)`}
                          >
                            Lexicanum 대조 (새 탭)
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </details>
            ))
          )}
        </div>
      )}

      {section === "chapters" && (
        <div className="codex-grid">
          {chapters.length === 0 ? (
            <p style={{ color: "var(--text-muted)", gridColumn: "1 / -1" }}>
              검색 조건에 맞는 챕터가 없다.
            </p>
          ) : (
            chapters.map((ch) => {
              const statMetaMap = coreFmt.STAT_META as Record<string, { name?: string }>;
              const mods = Object.entries(ch.statMods || {})
                .map(
                  ([k, v]) =>
                    `${(statMetaMap[k] && statMetaMap[k].name) || k} ${v > 0 ? `+${v}` : v}`
                )
                .join(", ");
              const extra = [
                ch.faithBonus ? `신앙 +${ch.faithBonus}` : "",
                ch.allowPsyker === false ? "사이커 입단 불가" : ""
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <article key={ch.id} id={ch.id} className="codex-card">
                  <div>
                    <h3 tabIndex={-1}>{ch.name}</h3>
                    <div className="codex-en">
                      <span aria-hidden="true">{ch.en} · </span>
                      <span>
                        프라이마크 {ch.primarch} · 모성 {ch.homeworld}
                      </span>
                    </div>
                    <div className="codex-body">
                      <p style={{ marginBottom: "6px", fontStyle: "italic", color: "var(--gold)" }}>
                        "{ch.battleCry}"
                      </p>
                      <p style={{ marginBottom: "6px" }}>{ch.desc}</p>
                      <div style={{ fontSize: "11.5px", color: "var(--cogitator)" }}>
                        보정: {mods}
                        {extra ? ` · ${extra}` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="codex-foot">
                    <span>{ch.source}</span>
                    <a
                      className="codex-link"
                      href={lexicanumUrl(ch.en || ch.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${ch.name} — Lexicanum 대조 (새 탭)`}
                    >
                      Lexicanum 대조 (새 탭)
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {section === "timeline" && (
        <div className="codex-grid">
          {timeline.length === 0 ? (
            <p style={{ color: "var(--text-muted)", gridColumn: "1 / -1" }}>
              검색 조건에 맞는 역사 사건이 없다.
            </p>
          ) : (
            timeline.map((t) => (
              <article key={t.id} id={t.id} className="codex-card">
                <div>
                  <h3 tabIndex={-1}>
                    {coreFmt.formatImperialYear(t.year)} — {t.title}
                  </h3>
                  <div className="codex-en">
                    <span aria-hidden="true">{t.en} · </span>
                    <span>범위: {t.scope}</span>
                  </div>
                  <div className="codex-body">
                    <p>{t.summary}</p>
                  </div>
                </div>
                <div className="codex-foot">
                  <span>{t.source}</span>
                  <a
                    className="codex-link"
                    href={lexicanumUrl(t.en || t.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.title} — Lexicanum 대조 (새 탭)`}
                  >
                    Lexicanum 대조 (새 탭)
                  </a>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {section === "characters" && (
        <div className="codex-grid">
          {characters.length === 0 ? (
            <p style={{ color: "var(--text-muted)", gridColumn: "1 / -1" }}>
              검색 조건에 맞는 네임드 인물이 없다.
            </p>
          ) : (
            characters.map((c) => (
              <article key={c.id} id={c.id} className="codex-card">
                <div>
                  <h3 tabIndex={-1}>{c.name}</h3>
                  <div className="codex-en">
                    <span aria-hidden="true">{c.en} · </span>
                    <span>{c.title}</span>
                  </div>
                  <div className="codex-body">
                    <p style={{ marginBottom: "6px", fontStyle: "italic", color: "var(--gold)" }}>
                      "{c.quote}"
                    </p>
                    <p style={{ marginBottom: "6px" }}>{c.desc}</p>
                    <div style={{ fontSize: "11.5px", color: "var(--text-sub)" }}>
                      소속: {c.faction} · 활동기: {c.era}
                    </div>
                  </div>
                </div>
                <div className="codex-foot">
                  <span>{c.source}</span>
                  <a
                    className="codex-link"
                    href={lexicanumUrl(c.en || c.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${c.name} — Lexicanum 대조 (새 탭)`}
                  >
                    Lexicanum 대조 (새 탭)
                  </a>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
