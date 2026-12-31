import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ARCHETYPES_META, getRankTitle } from "../data/archetypes";
import { V4_TRIALS } from "../data/chaptersStage1A";
import { getV4World } from "../data/worldsAndEras";
import { formatImperialYear, getAptitudeRank } from "../engine/koreanJosa";
import {
  advanceOneYear,
  buildPlainTextV4Chronicle,
  computeChoiceChance,
  createV4Life,
  resolveV4Decision,
  triggerProactiveAction
} from "../engine/v4Engine";
import {
  clearV4ActiveState,
  computeMyImperiumStats,
  getClearedTrialIds,
  loadV4ActiveState,
  loadV4Hall,
  loadV4Prefs,
  saveV4ActiveState,
  saveV4Prefs,
  saveV4SoulToHall,
  updateSoulEpitaph
} from "../lib/v4Storage";
import {
  APTITUDE_LABELS,
  APTITUDE_RANK_LABELS,
  FLOW_SPEED_LABELS,
  FLOW_SPEED_MS,
  FOCUS_META,
  STANCE_LABELS,
  type AptitudeKey,
  type FateCostKind,
  type FlowSpeed,
  type FocusId,
  type StanceId,
  type V4HallSoul,
  type V4Prefs,
  type V4StartConfig,
  type V4State
} from "../types";
import V4ObituaryModal from "./V4ObituaryModal";
import V4StartScreen from "./V4StartScreen";

type SubView = "stream" | "bonds" | "map" | "full";

export default function V4App() {
  const [state, setState] = useState<V4State | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState<V4State | null>(null);
  const [hall, setHall] = useState<V4HallSoul[]>([]);
  const [prefs, setPrefs] = useState<V4Prefs>(() => loadV4Prefs());
  const [playing, setPlaying] = useState<boolean>(false);
  const [subView, setSubView] = useState<SubView>("stream");
  const [obitOpen, setObitOpen] = useState<boolean>(false);
  const [useFate, setUseFate] = useState<boolean>(false);
  const [fateCost, setFateCost] = useState<FateCostKind>("scar");
  const [liveMsg, setLiveMsg] = useState<string>("");

  const activeEventHeadingRef = useRef<HTMLHeadingElement>(null);
  const recentHeadingRef = useRef<HTMLHeadingElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef<number>(0);

  const announce = useCallback(
    (msg: string) => {
      if (!msg || !prefs.srAnnounce) return;
      seqRef.current += 1;
      setLiveMsg(msg + (seqRef.current % 2 === 0 ? "\u200B" : ""));
    },
    [prefs.srAnnounce]
  );

  useEffect(() => {
    setSavedSnapshot(loadV4ActiveState());
    setHall(loadV4Hall());
  }, []);

  // 모달 열림 시 배경 inert 동기화
  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    if (obitOpen) {
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
    } else {
      el.removeAttribute("inert");
      el.removeAttribute("aria-hidden");
    }
  }, [obitOpen]);

  // 갈림길 발생 시 최상단 헤딩으로 포커스 이동
  useEffect(() => {
    if (state && state.pendingDecision) {
      setPlaying(false);
      setUseFate(false);
      setSubView("stream");
      const timer = window.setTimeout(() => {
        activeEventHeadingRef.current?.focus();
      }, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [state?.pendingDecision?.id]);

  // 자동 흐름 기본 타이머 (1년 1문단 간격)
  useEffect(() => {
    if (!playing || !state || !state.alive || state.pendingDecision) return undefined;
    const ms = FLOW_SPEED_MS[prefs.speed];
    const timer = window.setInterval(() => {
      setState((prev) => {
        if (!prev || !prev.alive || prev.pendingDecision) return prev;
        const next = advanceOneYear(prev);
        if (next.alive) {
          saveV4ActiveState(next);
        } else {
          clearV4ActiveState();
          setHall(saveV4SoulToHall(next));
          setObitOpen(true);
          setPlaying(false);
        }
        const latest = next.logs[0];
        if (latest) {
          announce(`${latest.age}세, ${latest.text}`);
        }
        return next;
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [playing, state?.alive, state?.pendingDecision, prefs.speed, announce]);

  const clearedTrials = useMemo(() => getClearedTrialIds(hall), [hall]);
  const populationStats = useMemo(() => computeMyImperiumStats(hall), [hall]);

  const handleStart = useCallback(
    (config: V4StartConfig) => {
      const next = createV4Life(config, hall, clearedTrials);
      setState(next);
      setSavedSnapshot(next);
      saveV4ActiveState(next);
      setSubView("stream");
      setObitOpen(false);
      // 자동 흐름 기본으로 즉시 시작
      setPlaying(true);
      announce(`${next.name}의 생애가 ${next.worldName}에서 시작되었습니다.`);
    },
    [hall, clearedTrials, announce]
  );

  const handleResume = useCallback(() => {
    if (!savedSnapshot) return;
    setState(savedSnapshot);
    setSubView("stream");
    setObitOpen(!savedSnapshot.alive);
    setPlaying(savedSnapshot.alive && !savedSnapshot.pendingDecision);
  }, [savedSnapshot]);

  const handleStepYear = useCallback(() => {
    setState((prev) => {
      if (!prev || !prev.alive || prev.pendingDecision) return prev;
      const next = advanceOneYear(prev);
      if (next.alive) {
        saveV4ActiveState(next);
      } else {
        clearV4ActiveState();
        setHall(saveV4SoulToHall(next));
        setObitOpen(true);
        setPlaying(false);
      }
      const latest = next.logs[0];
      if (latest) {
        announce(`${latest.age}세, ${latest.text}`);
      }
      return next;
    });
  }, [announce]);

  const handleResolveChoice = useCallback(
    (choiceId: string) => {
      setState((prev) => {
        if (!prev || !prev.pendingDecision) return prev;
        const next = resolveV4Decision(prev, choiceId, {
          useFatePoint: useFate,
          fateCost
        });
        if (next.alive) {
          saveV4ActiveState(next);
          if (prefs.autoResume) setPlaying(true);
        } else {
          clearV4ActiveState();
          setHall(saveV4SoulToHall(next));
          setObitOpen(true);
          setPlaying(false);
        }
        const latest = next.logs[0];
        if (latest) {
          announce(`${latest.badge}. ${latest.text}`);
        }
        return next;
      });
    },
    [useFate, fateCost, prefs.autoResume, announce]
  );

  const handleProactive = useCallback(
    (actionId: string) => {
      setState((prev) => {
        if (!prev || !prev.alive || prev.pendingDecision) return prev;
        const next = triggerProactiveAction(prev, actionId);
        if (next === prev) return prev;
        if (next.alive) {
          saveV4ActiveState(next);
        } else {
          clearV4ActiveState();
          setHall(saveV4SoulToHall(next));
          setObitOpen(true);
          setPlaying(false);
        }
        const latest = next.logs[0];
        if (latest) announce(`${latest.title}. ${latest.text}`);
        return next;
      });
    },
    [announce]
  );

  const handleUpdatePrefs = useCallback((patch: Partial<V4Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveV4Prefs(next);
      return next;
    });
  }, []);

  const handleDownloadChronicle = useCallback(() => {
    if (!state) return;
    const text = buildPlainTextV4Chronicle(state);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `imperialis_vita_v4_${state.name.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state]);

  const decadeMap = useMemo(() => {
    if (!state) return [];
    const chronological = [...state.logs].reverse();
    const groups = new Map<number, { startAge: number; endAge: number; ranks: Set<string>; highlights: string[] }>();
    for (const log of chronological) {
      const bucket = Math.floor(log.age / 10) * 10;
      let g = groups.get(bucket);
      if (!g) {
        g = { startAge: bucket, endAge: bucket + 9, ranks: new Set<string>(), highlights: [] };
        groups.set(bucket, g);
      }
      g.ranks.add(log.rankTitle);
      if (log.isHighlight && log.title) {
        g.highlights.push(log.title);
      }
    }
    return [...groups.values()];
  }, [state]);

  const currentRankTitle = state
    ? getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(getV4World(state.worldId).isKrieg))
    : "";
  const currentArch = state ? ARCHETYPES_META[state.archetypeId] : null;
  const currentTrial = state?.trialId ? V4_TRIALS.find((t) => t.id === state.trialId) || null : null;
  const livingBondsCount = state ? state.bonds.filter((b) => b.alive).length : 0;
  const proactiveReady = state
    ? state.year - state.lastProactiveYear >= state.proactiveCooldownYears && !state.pendingDecision && state.alive
    : false;

  const existingEpitaph = useMemo(() => {
    if (!state) return "";
    return hall.find((s) => s.id === state.id)?.epitaph || "";
  }, [hall, state]);

  return (
    <>
      <div id="sr-live" className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMsg}
      </div>

      <div ref={shellRef} className="v4-shell">
        {!state ? (
          <V4StartScreen
            savedState={savedSnapshot}
            clearedTrials={clearedTrials}
            populationStats={populationStats}
            onStart={handleStart}
            onResume={handleResume}
          />
        ) : (
          <>
            {/* 상단 1줄 상태 헤더 */}
            <section className="v4-card v4-header-bar" aria-label="인물 핵심 상태">
              <div className="v4-identity-row">
                <h2 className="v4-char-title">
                  {state.name} — {currentRankTitle}
                </h2>
                <span className="v4-meta-inline">
                  {state.age}세 · {formatImperialYear(state.year)} · {state.worldName} · {state.eraName}
                </span>
              </div>

              <div className="v4-axis-strip" aria-label="핵심 생존 축">
                <span className="v4-axis-item">육신 {state.gauges.body}</span>
                <span className="v4-axis-item">
                  {currentArch?.standingLabel} {state.gauges.standing}
                </span>
                <span className="v4-axis-item">황제 신앙 {state.gauges.faith}</span>
                <span className="v4-axis-item">결속 {livingBondsCount}명 생존</span>
                {state.gauges.corruptionIgnited && (
                  <span className="v4-axis-item v4-axis-corruption" data-testid="v4-corruption-axis">
                    워프 오염 {state.gauges.corruption}
                  </span>
                )}
              </div>

              <div className="v4-aptitude-strip" aria-label="3대 역량 등급">
                {(["might", "cunning", "authority"] as AptitudeKey[]).map((k) => {
                  const r = getAptitudeRank(state.aptitudePoints[k]);
                  return (
                    <span key={k}>
                      {APTITUDE_LABELS[k]} {APTITUDE_RANK_LABELS[r]}
                    </span>
                  );
                })}
                <span>황제의 은총 {state.fatePoints}회</span>
              </div>

              <details className="v4-details">
                <summary>상태 상세 — 서사 양상, 생애 서원, 진행 목표</summary>
                <div className="v4-details-body">
                  <div>생애 서원: {state.vowLabel}</div>
                  {currentTrial && <div>진행 중 시련: {currentTrial.title} — {currentTrial.goalText}</div>}
                  <div>
                    서사 양상:{" "}
                    {state.aspects.length === 0
                      ? "없음"
                      : state.aspects.map((a) => `${a.label} (${a.effectSummary})`).join(" · ")}
                  </div>
                </div>
              </details>

              <div className="v4-btn-row" role="group" aria-label="전기 보기 전환">
                <button
                  type="button"
                  className="v4-btn"
                  aria-pressed={subView === "stream"}
                  onClick={() => setSubView("stream")}
                >
                  실시간 전기
                </button>
                <button
                  type="button"
                  className="v4-btn"
                  aria-pressed={subView === "bonds"}
                  onClick={() => setSubView("bonds")}
                >
                  결속 인연 ({state.bonds.length})
                </button>
                <button
                  type="button"
                  className="v4-btn"
                  aria-pressed={subView === "map"}
                  onClick={() => setSubView("map")}
                >
                  10년 전기 지도
                </button>
                <button
                  type="button"
                  className="v4-btn"
                  aria-pressed={subView === "full"}
                  onClick={() => setSubView("full")}
                >
                  전체 전기 완독
                </button>
                {!state.alive && (
                  <button type="button" className="v4-btn v4-btn-primary" onClick={() => setObitOpen(true)}>
                    이중 부고 다시 보기
                  </button>
                )}
              </div>
            </section>

            {/* 중앙 단일 전기 스트림 */}
            {subView === "stream" && (
              <>
                {state.pendingDecision && (
                  <section className="v4-card v4-decision-card" aria-labelledby="active-event-heading">
                    <h2 id="active-event-heading" ref={activeEventHeadingRef} tabIndex={-1} className="v4-char-title">
                      진행 중인 갈림길: {state.pendingDecision.title}
                    </h2>
                    <p className="v4-log-sub">{state.pendingDecision.subtitle}</p>
                    <p className="v4-log-text" style={{ marginTop: "0.5rem" }}>
                      {state.pendingDecision.text}
                    </p>

                    {state.pendingDecision.allowFatePoint && state.fatePoints > 0 && (
                      <div className="v4-fate-box">
                        <label>
                          <input
                            type="checkbox"
                            checked={useFate}
                            onChange={(e) => setUseFate(e.target.checked)}
                          />{" "}
                          극한 판정 실패 시 황제의 은총 사용 (남은 횟수 {state.fatePoints}회)
                        </label>
                        {useFate && (
                          <div className="v4-btn-row" role="group" aria-label="황제의 은총 대가 선택">
                            <button
                              type="button"
                              className="v4-btn"
                              aria-pressed={fateCost === "scar"}
                              onClick={() => setFateCost("scar")}
                            >
                              대가: 영구 상흔 각인
                            </button>
                            <button
                              type="button"
                              className="v4-btn"
                              aria-pressed={fateCost === "bond"}
                              onClick={() => setFateCost("bond")}
                            >
                              대가: 결속 동료 희생
                            </button>
                            <button
                              type="button"
                              className="v4-btn"
                              aria-pressed={fateCost === "corruption"}
                              onClick={() => setFateCost("corruption")}
                            >
                              대가: 워프 오염 점화
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="v4-choice-list">
                      {state.pendingDecision.choices.map((c) => {
                        const chance = c.mode === "gamble" ? computeChoiceChance(state, c) : null;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            className="v4-btn v4-choice-btn"
                            onClick={() => handleResolveChoice(c.id)}
                          >
                            <span>{c.label}</span>
                            <span className="v4-choice-cost">
                              {chance !== null ? `극한 판정 성공률 ${chance}% · ` : ""}
                              {c.costSummary}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                <section className="v4-card" aria-labelledby="recent-chronicle-heading">
                  <h2 id="recent-chronicle-heading" ref={recentHeadingRef} tabIndex={-1} className="v4-char-title">
                    실시간 전기
                  </h2>
                  <ol className="v4-stream-list">
                    {state.logs.slice(0, 12).map((entry) => (
                      <li
                        key={entry.id}
                        className={`v4-log-item${entry.isHighlight ? " v4-log-highlight" : ""}`}
                      >
                        <div className="v4-log-meta">
                          {entry.yearSpanLabel} · {entry.age}세 · {entry.rankTitle} · {entry.badge}
                        </div>
                        {entry.title && <h3 className="v4-log-title">{entry.title}</h3>}
                        <p className="v4-log-text">{entry.text}</p>
                        {entry.choiceSummary && <p className="v4-log-sub">선택: {entry.choiceSummary}</p>}
                        {entry.deltaSummary && <p className="v4-log-sub">변화: {entry.deltaSummary}</p>}
                      </li>
                    ))}
                  </ol>
                </section>
              </>
            )}

            {subView === "bonds" && (
              <section className="v4-card" aria-labelledby="v4-bonds-heading">
                <h2 id="v4-bonds-heading" className="v4-char-title">
                  결속 인연 로스터
                </h2>
                <ul className="v4-stream-list">
                  {state.bonds.map((b) => (
                    <li key={b.id} className="v4-log-item">
                      <h3 className="v4-log-title">
                        {b.name} — {b.role}
                      </h3>
                      <p className="v4-log-text">
                        상태: {b.alive ? `생존 · 신뢰도 ${b.trust}` : `영면 (${b.diedAge}세 시점 · ${b.deathNote || "기록 없음"})`}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {subView === "map" && (
              <section className="v4-card" aria-labelledby="v4-map-heading">
                <h2 id="v4-map-heading" className="v4-char-title">
                  10년 단위 전기 요약 지도
                </h2>
                <ol className="v4-stream-list">
                  {decadeMap.map((row) => (
                    <li key={row.startAge} className="v4-log-item">
                      <h3 className="v4-log-title">
                        {row.startAge}~{row.endAge}세 — {[...row.ranks].join(" / ")}
                      </h3>
                      <p className="v4-log-text">
                        {row.highlights.length > 0 ? row.highlights.join(", ") : "일상의 소모와 세월을 버텨 낸 시기"}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {subView === "full" && (
              <section className="v4-card" aria-labelledby="v4-full-heading">
                <div className="v4-identity-row">
                  <h2 id="v4-full-heading" className="v4-char-title">
                    전체 전기 시간순 완독
                  </h2>
                  <button type="button" className="v4-btn" onClick={handleDownloadChronicle}>
                    .txt 파일 내려받기
                  </button>
                </div>
                <ol className="v4-stream-list">
                  {[...state.logs].reverse().map((entry) => (
                    <li key={entry.id} className="v4-log-item">
                      <div className="v4-log-meta">
                        {entry.yearSpanLabel} · {entry.age}세 · {entry.rankTitle} · {entry.badge}
                      </div>
                      {entry.title && <h3 className="v4-log-title">{entry.title}</h3>}
                      <p className="v4-log-text">{entry.text}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 하단 3그룹 조타 바 */}
            <section className="v4-card v4-helm-bar" aria-label="삶의 조타 바">
              <div className="v4-helm-group">
                <span className="v4-helm-label">시간 조타</span>
                <div className="v4-btn-row">
                  <button
                    type="button"
                    className="v4-btn v4-btn-primary"
                    disabled={!state.alive || Boolean(state.pendingDecision)}
                    onClick={() => setPlaying((p) => !p)}
                  >
                    {playing ? "일시정지" : "자동 흐름 재생"}
                  </button>
                  <button
                    type="button"
                    id="btn-v4-next-year"
                    className="v4-btn"
                    disabled={!state.alive || Boolean(state.pendingDecision)}
                    onClick={handleStepYear}
                  >
                    다음 해
                  </button>
                  {(["slow", "normal", "fast", "turbo"] as FlowSpeed[]).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      className="v4-btn"
                      aria-pressed={prefs.speed === sp}
                      onClick={() => handleUpdatePrefs({ speed: sp })}
                    >
                      {FLOW_SPEED_LABELS[sp]}
                    </button>
                  ))}
                </div>
                <div className="v4-btn-row">
                  <label className="v4-log-sub">
                    <input
                      type="checkbox"
                      checked={prefs.srAnnounce}
                      onChange={(e) => handleUpdatePrefs({ srAnnounce: e.target.checked })}
                    />{" "}
                    새 해 자동 알림
                  </label>
                  <label className="v4-log-sub">
                    <input
                      type="checkbox"
                      checked={prefs.autoResume}
                      onChange={(e) => handleUpdatePrefs({ autoResume: e.target.checked })}
                    />{" "}
                    결단 후 자동 흐름 재개
                  </label>
                </div>
              </div>

              <div className="v4-helm-group">
                <span className="v4-helm-label">삶의 방향 — 연간 초점과 행동 방침</span>
                <div className="v4-btn-row">
                  {(Object.keys(FOCUS_META) as FocusId[]).map((fid) => (
                    <button
                      key={fid}
                      type="button"
                      className="v4-btn"
                      aria-pressed={state.focus === fid}
                      disabled={!state.alive}
                      onClick={() =>
                        setState((prev) => {
                          if (!prev) return prev;
                          const next = { ...prev, focus: fid };
                          saveV4ActiveState(next);
                          return next;
                        })
                      }
                    >
                      {FOCUS_META[fid].label}
                    </button>
                  ))}
                </div>
                <div className="v4-btn-row">
                  {(["cautious", "balanced", "bold"] as StanceId[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className="v4-btn"
                      aria-pressed={state.stance === st}
                      disabled={!state.alive}
                      onClick={() =>
                        setState((prev) => {
                          if (!prev) return prev;
                          const next = { ...prev, stance: st };
                          saveV4ActiveState(next);
                          return next;
                        })
                      }
                    >
                      방침: {STANCE_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              {currentArch && currentArch.proactiveActions.length > 0 && (
                <div className="v4-helm-group">
                  <span className="v4-helm-label">
                    가능한 결단 ({proactiveReady ? "지금 실행 가능" : "재실행 대기 중"})
                  </span>
                  <div className="v4-btn-row">
                    {currentArch.proactiveActions.map((act) => {
                      const canRun =
                        proactiveReady &&
                        state.age >= act.minAge &&
                        (typeof act.minStanding !== "number" || state.gauges.standing >= act.minStanding);
                      return (
                        <button
                          key={act.id}
                          type="button"
                          className="v4-btn"
                          disabled={!canRun}
                          onClick={() => handleProactive(act.id)}
                        >
                          {act.label} — {act.summary}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="v4-btn-row">
                <button
                  type="button"
                  className="v4-btn"
                  onClick={() => {
                    setPlaying(false);
                    setState(null);
                    setSavedSnapshot(loadV4ActiveState());
                  }}
                >
                  모드 선택 화면으로
                </button>
              </div>
            </section>
          </>
        )}
      </div>

      {obitOpen && state && state.obituary && (
        <V4ObituaryModal
          state={state}
          initialEpitaph={existingEpitaph}
          onSaveEpitaph={(text) => {
            setHall(updateSoulEpitaph(state.id, text));
            announce("추모 비문이 저장되었습니다.");
          }}
          onDownloadText={handleDownloadChronicle}
          onStartNew={() => {
            setObitOpen(false);
            setState(null);
            setSavedSnapshot(null);
          }}
          onClose={() => {
            setObitOpen(false);
            window.setTimeout(() => {
              recentHeadingRef.current?.focus();
            }, 0);
          }}
        />
      )}
    </>
  );
}
