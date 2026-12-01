import React, { useEffect, useMemo, useRef, useState } from "react";
import { formatRollOutcomeLabel } from "../../engine/formatters.js";
import { getLifeChapter } from "../../lib/chronicleText";
import type { CharacterSummaryState, ChronicleEngineView, LogEntry } from "./types";

export type ChronicleFilter = "highlights" | "all" | "major" | "chronicle";

interface Props {
  state: CharacterSummaryState;
  engine: ChronicleEngineView;
  initialFilter?: ChronicleFilter;
  onCopyChronicle: () => void;
  onExportTxt: () => void;
  onBackToGame: () => void;
  onAnnounce: (msg: string) => void;
}

export default function FullChronicleView({
  state,
  engine,
  initialFilter = "all",
  onCopyChronicle,
  onExportTxt,
  onBackToGame,
  onAnnounce
}: Props) {
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [filter, setFilter] = useState<ChronicleFilter>(initialFilter);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const filteredLogs = useMemo(() => {
    let logs: LogEntry[] = [...(state.logs || [])];
    if (order === "asc") logs.reverse();
    const isDaily = (kind: string) => kind === "chronicle" || kind === "chronicle-grim";
    const isHighlightLog = (l: LogEntry) =>
      Boolean(l.isHighlight) ||
      l.kind === "birth" ||
      l.kind === "career" ||
      l.kind === "death" ||
      (typeof l.badge === "string" &&
        (l.badge.includes("역사") ||
          l.badge.includes("챕터") ||
          l.badge.includes("직군") ||
          l.badge.includes("진로")));
    if (filter === "highlights") logs = logs.filter(isHighlightLog);
    else if (filter === "chronicle") logs = logs.filter((l) => isDaily(l.kind));
    else if (filter === "major") logs = logs.filter((l) => !isDaily(l.kind));
    return logs;
  }, [state.logs, order, filter]);

  const chapters = useMemo(() => {
    const groups: { id: string; title: string; items: LogEntry[] }[] = [];
    let current: { id: string; title: string; items: LogEntry[] } | null = null;
    for (const item of filteredLogs) {
      const ch = getLifeChapter(item.age);
      if (!current || current.title !== ch) {
        current = { id: `chron-chap-${groups.length}`, title: ch, items: [] };
        groups.push(current);
      }
      current.items.push(item);
    }
    return groups;
  }, [filteredLogs]);

  const homeWorld = engine.getWorld(state.homeWorldId);
  const curWorld = engine.getWorld(state.worldId);
  const alignInfo = engine.getAlignmentInfo(state);
  const finalGrade = !state.alive ? state.finalGrade || engine.evaluateLifeGrade(state) : null;

  const handleToggleOrder = () => {
    const next = order === "asc" ? "desc" : "asc";
    setOrder(next);
    onAnnounce(
      next === "asc"
        ? "기록을 출생순으로 정렬했다."
        : "기록을 최신순으로 정렬했다."
    );
  };

  const handleFilterChange = (next: ChronicleFilter, label: string) => {
    setFilter(next);
    onAnnounce(`${label} 필터를 적용했다.`);
  };

  const handleJumpToHeading = (targetId: string, label: string) => {
    const el = document.getElementById(targetId);
    if (el instanceof HTMLElement) {
      if (typeof el.scrollIntoView === "function") {
        const reduceMotion =
          typeof window !== "undefined" &&
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
      el.focus();
      onAnnounce(`${label} 구간으로 이동했다.`);
    }
  };

  return (
    <section id="view-chronicle" className="view-section active" aria-labelledby="chron-char-title">
      <div className="panel chronicle-page">
        <div className="chronicle-hero-bar">
          <div>
            <h2 id="chron-char-title" ref={titleRef} className="chron-title" tabIndex={-1}>
              {state.name}의 전체 인생 기록서
            </h2>
            <p id="chron-char-sub" className="chron-sub">
              {engine.getCareerDisplayTitle(state)} · {engine.formatImperialYear(state.birthYear)} ~{" "}
              {engine.formatImperialDate(state.year, state.quarter)} ({state.age}세 ·{" "}
              {state.alive ? "생존" : "사망"}) · 출생 {homeWorld.name} / 현재 {curWorld.name} · 성향{" "}
              {alignInfo.fullLabel}
            </p>
          </div>
          <div className="chron-controls">
            <button id="btn-chron-order" type="button" className="btn-gold" onClick={handleToggleOrder}>
              {order === "asc" ? "정렬: 출생순 (0세부터)" : "정렬: 최신순 (현재부터)"}
            </button>
            <button id="btn-copy-chronicle" type="button" className="btn-ghost" onClick={onCopyChronicle}>
              기록 텍스트 복사
            </button>
            <button id="btn-export-chronicle" type="button" className="btn-ghost" onClick={onExportTxt}>
              .txt 파일 저장
            </button>
            <button id="btn-back-to-game" type="button" className="btn-ghost" onClick={onBackToGame}>
              시뮬레이션으로 복귀
            </button>
          </div>
        </div>

        <div className="chron-filter-bar" id="full-log-filters" role="group" aria-label="기록 필터">
          {(
            [
              ["highlights", "핵심 전기 (하이라이트)"],
              ["all", "전체 기록"],
              ["major", "중대 사건 · 전직"],
              ["chronicle", "일상 · 부조리"]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn-ghost${filter === key ? " active" : ""}`}
              data-flfilter={key}
              aria-pressed={filter === key}
              onClick={() => handleFilterChange(key, label)}
            >
              {label}
            </button>
          ))}
          <span
            id="full-log-count"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
              color: "var(--gold)",
              marginLeft: "auto"
            }}
          >
            {filteredLogs.length}건
          </span>
        </div>

        {(chapters.length > 0 || finalGrade) && (
          <nav className="chron-toc" aria-label="생애 장 목차">
            <span className="chron-toc-label">장 바로가기</span>
            <ul className="chron-toc-list">
              {chapters.map((ch) => (
                <li key={ch.id}>
                  <button
                    type="button"
                    className="chron-toc-btn"
                    onClick={() => handleJumpToHeading(ch.id, ch.title)}
                  >
                    {ch.title} ({ch.items.length})
                  </button>
                </li>
              ))}
              {finalGrade && (
                <li>
                  <button
                    type="button"
                    className="chron-toc-btn chron-toc-obit"
                    onClick={() => handleJumpToHeading("chron-final-obit-heading", "최종 부고 및 평결")}
                  >
                    최종 부고 및 평결
                  </button>
                </li>
              )}
            </ul>
          </nav>
        )}

        <div id="full-chronicle-body" className="full-chronicle-body">
          {chapters.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>선택한 분류의 기록이 아직 없다.</p>
          ) : (
            chapters.map((ch) => (
              <div key={ch.id} className="chron-chapter">
                <h3 id={ch.id} className="chapter-heading" tabIndex={-1}>
                  {ch.title}
                </h3>
                <ul className="log-list">
                  {ch.items.map((item, j) => (
                    <li key={j} className={`log-item ${item.kind}`}>
                      <div className="log-head">
                        <span>
                          {item.year}, {item.age}세
                          {item.badge ? (
                            <>
                              {" "}
                              <span className="log-badge">{item.badge}</span>
                            </>
                          ) : null}
                        </span>
                        {item.meta ? (
                          <span>
                            d100 {item.meta.roll}/{item.meta.target}{" "}
                            {formatRollOutcomeLabel(item.meta)}
                          </span>
                        ) : null}
                      </div>
                      {(item.eventTitle || item.choiceSummary) && (
                        <div className="log-context">
                          {item.eventTitle ? <strong className="log-event-title">[{item.eventTitle}]</strong> : null}
                          {item.choiceSummary ? (
                            <span className="log-choice-summary">
                              {item.eventTitle ? " " : ""}선택: "{item.choiceSummary}"
                            </span>
                          ) : null}
                        </div>
                      )}
                      <div>{item.text}</div>
                      {item.deltaText ? <div className="log-delta">{item.deltaText}</div> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}

          {finalGrade && (
            <section
              id="chron-final-obituary"
              className="chron-final-obituary"
              aria-labelledby="chron-final-obit-heading"
            >
              <h3 id="chron-final-obit-heading" className="chapter-heading" tabIndex={-1}>
                최종 부고 및 평결
              </h3>
              <div className="chron-obit-rank">
                {finalGrade.rank} — {finalGrade.title}
              </div>
              <p className="chron-obit-cause">
                <strong>사인:</strong> {state.deathCause}
              </p>
              <p className="chron-obit-verdict">{finalGrade.verdict}</p>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
