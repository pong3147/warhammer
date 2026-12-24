import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CORE_DATA, coreEngine, loadFullGameRuntime } from "../../data/index.js";
import { formatRollOutcomeLabel } from "../../engine/formatters.js";
import {
  CHRONICLE_SCOPE_LABELS,
  buildPlainTextChronicle,
  copyTextWithFallback,
  type ChronicleExportScope
} from "../../lib/chronicleText";
import {
  clearActiveState,
  downloadTextFile,
  loadActiveState,
  loadHall,
  loadPrefs,
  saveActiveState,
  savePrefs,
  saveToHall,
  type SrAnnounceMode,
  type UserPrefs
} from "../../lib/storage";
import ActiveEventPanel from "./ActiveEventPanel";
import AutonomousPanel from "./AutonomousPanel";
import DossierPanel from "./DossierPanel";
import FocusGrid from "./FocusGrid";
import FullChronicleView, { type ChronicleFilter } from "./FullChronicleView";
import ObituaryModal from "./ObituaryModal";
import RecentChronicleList from "./RecentChronicleList";
import StartScreen from "./StartScreen";
import TimeControlPanel, { type BooleanPrefKey } from "./TimeControlPanel";
import type {
  ActionResult,
  ActionStance,
  ContextualCareerOption,
  ContextualOptions,
  GameDataBundle,
  GameRuntime,
  GameState,
  ImperiumEngine,
  LogEntry,
  StartConfig
} from "./types";

export interface NarrativeCounts {
  events: number;
  chronicles: number;
}

export interface GameAppProps {
  engineOverride?: ImperiumEngine;
  dataOverride?: GameDataBundle;
  narrativeCounts?: NarrativeCounts;
}

const CHOICE_ANNOUNCE_DELAY_MS = 80;
const HIGH_SPEED_BREATHER_MS = 2500;

function isMajorAutoLog(l: LogEntry): boolean {
  return Boolean(
    l.isHighlight ||
      l.isEpochMontage ||
      l.kind === "death" ||
      l.kind === "career" ||
      l.kind === "danger" ||
      l.kind === "event" ||
      (typeof l.badge === "string" &&
        (l.badge === "유아기 역사 목격" ||
          l.badge === "자동 승급" ||
          l.badge === "제국 동기" ||
          l.badge === "동기 궤적" ||
          l.badge === "전생의 흔적" ||
          l.badge === "은하 속보" ||
          l.badge === "성역 속보" ||
          l.badge === "은하 위기 속보" ||
          l.badge === "은하 위기 종결" ||
          l.badge === "서사 아크" ||
          l.badge === "인연 소식" ||
          l.badge === "전역 정박" ||
          l.badge === "도약 사다리" ||
          l.badge === "복리 청산" ||
          l.badge === "영구 상흔" ||
          l.badge.includes("역사") ||
          l.badge.includes("챕터") ||
          l.badge.includes("직군") ||
          l.badge.includes("진로")))
  );
}

function logPriorityRank(l: LogEntry): number {
  if (l.kind === "death") return 4;
  if (l.kind === "career" || l.badge === "유아기 역사 목격" || l.badge === "자동 승급") return 3;
  if (l.isEpochMontage) return 3;
  if (l.kind === "danger" || l.badge === "복리 청산" || l.badge === "영구 상흔") return 2;
  if (
    l.kind === "event" ||
    l.badge === "제국 동기" ||
    l.badge === "동기 궤적" ||
    l.badge === "전생의 흔적" ||
    l.badge === "은하 속보" ||
    l.badge === "성역 속보" ||
    l.badge === "은하 위기 속보" ||
    l.badge === "은하 위기 종결" ||
    l.badge === "서사 아크" ||
    l.badge === "인연 소식" ||
    l.badge === "전역 정박" ||
    l.badge === "도약 사다리"
  ) {
    return 1;
  }
  return 0;
}

export default function GameApp({ engineOverride, dataOverride, narrativeCounts }: GameAppProps = {}) {
  const [runtime, setRuntime] = useState<GameRuntime | null>(() =>
    engineOverride && dataOverride ? { engine: engineOverride, data: dataOverride } : null
  );
  const [narrativeLoading, setNarrativeLoading] = useState(false);

  const [state, setState] = useState<GameState | null>(null);
  const [renderRev, setRenderRev] = useState(0);
  const [speed, setSpeedState] = useState<number>(0);
  const [breatherUntil, setBreatherUntil] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"play" | "chronicle">("play");
  const [chronicleInitialFilter, setChronicleInitialFilter] = useState<ChronicleFilter>("all");
  const [obitOpen, setObitOpen] = useState(false);
  const [prefs, setPrefs] = useState<UserPrefs>(() => loadPrefs());
  const [savedSummary, setSavedSummary] = useState<GameState | null>(null);
  const [liveMsg, setLiveMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [progressResetToken, setProgressResetToken] = useState(0);

  const stateRef = useRef<GameState | null>(null);
  stateRef.current = state;
  const speedRef = useRef<number>(speed);
  speedRef.current = speed;
  const prefsRef = useRef<UserPrefs>(prefs);
  prefsRef.current = prefs;
  const runtimeRef = useRef<GameRuntime | null>(runtime);
  runtimeRef.current = runtime;

  const startHeadingRef = useRef<HTMLHeadingElement>(null);
  const announceSeqRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const choiceAnnounceTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const resumeSpeedRef = useRef<number>(0);
  const storageWarnedRef = useRef(false);
  const knownUnlockedRef = useRef<Set<string>>(new Set());
  const pendingNarrativeMsgRef = useRef<string | null>(null);

  const bump = useCallback(() => setRenderRev((n) => n + 1), []);

  useEffect(() => {
    pendingNarrativeMsgRef.current = null;
  }, [renderRev]);

  const clearChoiceAnnounceTimer = useCallback(() => {
    if (choiceAnnounceTimerRef.current !== null) {
      window.clearTimeout(choiceAnnounceTimerRef.current);
      choiceAnnounceTimerRef.current = null;
    }
  }, []);

  const clearFocusTimer = useCallback(() => {
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
  }, []);

  const scheduleFocus = useCallback(
    (fn: () => void) => {
      clearFocusTimer();
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null;
        fn();
      }, 0);
    },
    [clearFocusTimer]
  );

  const announce = useCallback(
    (msg: string) => {
      if (!msg) return;
      clearChoiceAnnounceTimer();
      announceSeqRef.current += 1;
      const suffix = announceSeqRef.current % 2 === 0 ? "\u200B" : "";
      setLiveMsg(msg + suffix);
    },
    [clearChoiceAnnounceTimer]
  );

  const announceFocusShift = useCallback(
    (msg: string) => {
      if (!msg) return;
      const pending = pendingNarrativeMsgRef.current;
      if (pending) {
        pendingNarrativeMsgRef.current = null;
        announce(`${pending} ${msg}`);
        return;
      }
      announce(msg);
    },
    [announce]
  );

  const showToast = useCallback(
    (msg: string, speak = true) => {
      setToastMsg(msg);
      setToastVisible(true);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2800);
      if (speak) announce(msg);
    },
    [announce]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      clearChoiceAnnounceTimer();
      clearFocusTimer();
    };
  }, [clearChoiceAnnounceTimer, clearFocusTimer]);

  const persistState = useCallback(
    (charState: GameState | null, eng: ImperiumEngine): boolean => {
      if (!charState || !eng) return false;
      const ok = saveActiveState(charState, eng);
      if (!ok && !storageWarnedRef.current) {
        storageWarnedRef.current = true;
        showToast("브라우저 저장 공간이 부족해 자동 저장에 실패했다. 영혼의 전당에서 백업을 권장한다.", true);
      }
      return ok;
    },
    [showToast]
  );

  const ensureRuntime = useCallback(async (): Promise<GameRuntime> => {
    if (runtimeRef.current) return runtimeRef.current;
    setNarrativeLoading(true);
    announce("제국 연대기 및 분기 사건 데이터를 불러오는 중이다.");
    try {
      const loaded = (await loadFullGameRuntime()) as GameRuntime;
      runtimeRef.current = loaded;
      setRuntime(loaded);
      return loaded;
    } finally {
      setNarrativeLoading(false);
    }
  }, [announce]);

  // 마운트 시 기존 진행 저장본 확인 + 2.3MB 사건/연대기 청크 백그라운드 프리로드
  useEffect(() => {
    const existing = loadActiveState(engineOverride || coreEngine);
    if (existing) setSavedSummary(existing);
    if (!engineOverride) {
      loadFullGameRuntime()
        .then((loaded) => {
          const typed = loaded as GameRuntime;
          runtimeRef.current = typed;
          setRuntime(typed);
        })
        .catch(() => {
          // 시작 버튼 클릭 시 재시도
        });
    }
  }, [engineOverride]);

  // 페이지 이탈 시 안전 자동 저장
  useEffect(() => {
    const handleUnload = () => {
      if (stateRef.current && runtimeRef.current) {
        saveActiveState(stateRef.current, runtimeRef.current.engine);
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    window.addEventListener("pagehide", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      window.removeEventListener("pagehide", handleUnload);
    };
  }, []);

  // 상단 Astro 헤더 상태 알약 동기화
  useEffect(() => {
    const hdrYear = document.getElementById("hdr-year");
    const hdrRealm = document.getElementById("hdr-realm");
    if (!hdrYear || !hdrRealm) return;
    if (!state || !runtime) {
      hdrYear.textContent = "대기 중 · M41";
      hdrRealm.textContent = "임페리움 상크투스";
      hdrRealm.className = "status-pill";
      return;
    }
    const { engine } = runtime;
    hdrYear.textContent = `${engine.formatImperialDate(state.year, state.quarter)} · ${state.age}세`;
    const epochSuffix = state.activeEpoch && state.activeEpoch.shortName ? ` · ${state.activeEpoch.shortName}` : "";
    if (state.tags.includes("imperial_nihilus")) {
      hdrRealm.textContent = `임페리움 니힐루스 (암흑 제국)${epochSuffix}`;
      hdrRealm.className = "status-pill nihilus";
    } else if (state.globalFlags && state.globalFlags.greatRiftOpened) {
      hdrRealm.textContent = `임페리움 상크투스 (대균열 이후)${epochSuffix}`;
      hdrRealm.className = "status-pill";
    } else {
      hdrRealm.textContent = `임페리움 상크투스${epochSuffix}`;
      hdrRealm.className = "status-pill";
    }
  }, [state, runtime, renderRev]);

  const getActionableUnlockedIds = useCallback((charState: GameState, eng: ImperiumEngine): ContextualCareerOption[] => {
    const opts = eng.getContextualOptions(charState);
    const serviceLeft = opts.manualCareerCooldownLeft || 0;
    const retryMap = opts.careerRetryAfter || {};
    return (opts.unlockedCareers || []).filter((c) => {
      const retryLeft = Number.isFinite(retryMap[c.id]) ? Math.max(0, retryMap[c.id] - charState.year) : 0;
      const blockedByService = !c.isTranshuman && c.tree !== "chaos" && serviceLeft > 0;
      return retryLeft === 0 && !blockedByService;
    });
  }, []);

  const syncKnownUnlocked = useCallback((charState: GameState | null, eng: ImperiumEngine) => {
    if (!charState || !charState.alive) {
      knownUnlockedRef.current = new Set();
      return;
    }
    const actionable = getActionableUnlockedIds(charState, eng);
    knownUnlockedRef.current = new Set(actionable.map((c) => c.id));
  }, [getActionableUnlockedIds]);

  const detectNewCareerUnlocks = useCallback((charState: GameState | null, eng: ImperiumEngine): ContextualCareerOption[] => {
    if (!charState || !charState.alive) return [];
    const actionable = getActionableUnlockedIds(charState, eng);
    const newly: ContextualCareerOption[] = [];
    for (const c of actionable) {
      if (!knownUnlockedRef.current.has(c.id)) newly.push(c);
    }
    knownUnlockedRef.current = new Set(actionable.map((c) => c.id));
    return newly;
  }, [getActionableUnlockedIds]);

  const handleSetSpeed = useCallback(
    (nextSpeed: number) => {
      const cur = stateRef.current;
      if (nextSpeed > 0 && cur && cur.pendingEvent) {
        showToast("진행 중인 사건의 선택지를 먼저 결정하라.", true);
        return;
      }
      if (nextSpeed > 0 && cur && !cur.alive) {
        showToast("이미 종료된 생애다.", true);
        return;
      }
      if (nextSpeed === 0) {
        resumeSpeedRef.current = 0;
      }
      setBreatherUntil(0);
      setSpeedState(nextSpeed);
      setProgressResetToken((t) => t + 1);
      if (nextSpeed === 0 && cur && runtimeRef.current) {
        persistState(cur, runtimeRef.current.engine);
      }
    },
    [persistState, showToast]
  );

  const handleDeath = useCallback(
    (charState: GameState, eng: ImperiumEngine) => {
      clearChoiceAnnounceTimer();
      resumeSpeedRef.current = 0;
      setBreatherUntil(0);
      setSpeedState(0);
      clearActiveState();
      const saved = saveToHall(charState, eng);
      setSavedSummary(null);
      setObitOpen(true);
      const deathSummary = `${charState.name}, ${charState.age}세로 생애 마감. 사인: ${charState.deathCause}`;
      const announceMsg = !saved
        ? `${deathSummary}. 브라우저 저장 공간이 부족해 영혼의 전당 등록에 실패했다. 기록을 복사·백업하라.`
        : deathSummary;
      if (!saved) {
        showToast("브라우저 저장 공간이 부족해 영혼의 전당 등록에 실패했다. 기록을 복사·백업하라.", false);
      }
      choiceAnnounceTimerRef.current = window.setTimeout(() => {
        choiceAnnounceTimerRef.current = null;
        announce(announceMsg);
      }, CHOICE_ANNOUNCE_DELAY_MS);
    },
    [announce, clearChoiceAnnounceTimer, showToast]
  );

  const stepOneQuarter = useCallback(
    (isManual = false) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.alive) {
        resumeSpeedRef.current = 0;
        setBreatherUntil(0);
        setSpeedState(0);
        return;
      }
      if (cur.pendingEvent) {
        setBreatherUntil(0);
        setSpeedState(0);
        return;
      }

      const { engine } = rt;
      const prevTopLog = cur.logs[0] || null;
      const res = engine.advanceQuarter(cur);
      setProgressResetToken((t) => t + 1);

      if (res.status === "dead" || !cur.alive) {
        bump();
        handleDeath(cur, engine);
        return;
      }

      const newlyUnlocked = detectNewCareerUnlocks(cur, engine);
      const hasNewAutoEvent = Boolean(
        cur.logs[0] && cur.logs[0] !== prevTopLog && cur.logs[0].isAutoResolvedEvent
      );
      const shouldPersist = res.status === "event" || Boolean(res.isNewYear) || hasNewAutoEvent;

      if (res.status === "event" && cur.pendingEvent) {
        clearChoiceAnnounceTimer();
        if (speedRef.current > 0) {
          resumeSpeedRef.current = speedRef.current;
        }
        setBreatherUntil(0);
        setSpeedState(0);
        persistState(cur, engine);
        bump();
        return;
      }

      if (newlyUnlocked.length > 0 && prefsRef.current.careerAlert) {
        resumeSpeedRef.current = 0;
        setBreatherUntil(0);
        setSpeedState(0);
        persistState(cur, engine);
        bump();
        const unlockMsg = `새 진로 해금: ${newlyUnlocked.map((c) => c.name).join(", ")}. 자율 선택에서 확인하라.`;
        pendingNarrativeMsgRef.current = unlockMsg;
        showToast(unlockMsg, true);
        return;
      }

      if (shouldPersist) persistState(cur, engine);
      bump();

      if (isManual || prefsRef.current.srAnnounce) {
        const newLogs: LogEntry[] = [];
        if (cur.logs[0] && cur.logs[0] !== prevTopLog) {
          for (let i = 0; i < cur.logs.length && i < 12; i++) {
            if (cur.logs[i] === prevTopLog) break;
            newLogs.push(cur.logs[i] as LogEntry);
          }
        }
        if (newLogs.length > 0) {
          const candidates =
            !isManual && prefsRef.current.srAnnounceMode === "major"
              ? newLogs.filter(isMajorAutoLog)
              : newLogs;
          if (candidates.length > 0) {
            const ranked = [...candidates].sort((a, b) => logPriorityRank(b) - logPriorityRank(a));
            const topItems = ranked.slice(0, 2);
            const parts = topItems.map((item) => {
              const badgePrefix = item.badge ? `[${item.badge}] ` : "";
              const deltaSuffix = item.deltaText ? ` (${item.deltaText})` : "";
              return `${badgePrefix}${item.text}${deltaSuffix}`;
            });
            const head = topItems[0];
            const logMsg = `${head.year}, ${head.age}세: ${parts.join(" / ")}`;
            pendingNarrativeMsgRef.current = logMsg;
            announce(logMsg);
          }
        } else if (isManual && res.quietCompressed) {
          const quietMsg = `${engine.formatImperialDate(cur.year, cur.quarter)}, ${cur.age}세: 평온하게 지나갔다.`;
          pendingNarrativeMsgRef.current = quietMsg;
          announce(quietMsg);
        }
      }
    },
    [announce, bump, clearChoiceAnnounceTimer, detectNewCareerUnlocks, handleDeath, persistState, showToast]
  );

  const handleAutoQuarterElapsed = useCallback(() => {
    stepOneQuarter(false);
  }, [stepOneQuarter]);

  const handleFastForward = useCallback(() => {
    const cur = stateRef.current;
    const rt = runtimeRef.current;
    if (!cur || !rt || !cur.alive) {
      showToast("진행할 수 있는 생애가 없다.", true);
      return;
    }
    if (cur.pendingEvent) {
      showToast("먼저 현재 사건의 선택지를 결정하라.", true);
      return;
    }
    const { engine } = rt;
    const prevTopLog = cur.logs[0] || null;
    clearChoiceAnnounceTimer();
    clearFocusTimer();
    resumeSpeedRef.current = 0;
    setBreatherUntil(0);
    setSpeedState(0);
    let unlockedNames: string[] = [];

    for (let i = 0; i < 30; i++) {
      const res = engine.advanceQuarter(cur);
      if (res.status === "dead" || !cur.alive) {
        bump();
        handleDeath(cur, engine);
        return;
      }
      const newly = detectNewCareerUnlocks(cur, engine);
      if (newly.length > 0 && prefsRef.current.careerAlert) {
        unlockedNames = newly.map((c) => c.name);
        break;
      }
      if (res.status === "event" && cur.pendingEvent) break;
    }

    persistState(cur, engine);
    setProgressResetToken((t) => t + 1);
    bump();

    const dateLabel = `${engine.formatImperialDate(cur.year, cur.quarter)}, ${cur.age}세`;
    if (!cur.pendingEvent) {
      const newLogs: LogEntry[] = [];
      if (cur.logs[0] && cur.logs[0] !== prevTopLog) {
        for (let i = 0; i < cur.logs.length && i < 30; i++) {
          if (cur.logs[i] === prevTopLog) break;
          newLogs.push(cur.logs[i] as LogEntry);
        }
      }
      const majorLogs = newLogs.filter(isMajorAutoLog);
      let bestMajor: LogEntry | null = null;
      if (majorLogs.length > 0) {
        bestMajor = majorLogs[0];
        let bestRank = logPriorityRank(bestMajor);
        for (let i = 1; i < majorLogs.length; i++) {
          const r = logPriorityRank(majorLogs[i]);
          if (r > bestRank) {
            bestRank = r;
            bestMajor = majorLogs[i];
          }
        }
      }
      let summaryMsg: string;
      if (unlockedNames.length > 0) {
        summaryMsg = `${dateLabel}: 새 진로 해금 — ${unlockedNames.join(", ")}`;
      } else if (bestMajor) {
        const badgePrefix = bestMajor.badge ? `[${bestMajor.badge}] ` : "";
        summaryMsg = `${dateLabel}까지 진행 완료. 주요 기록: ${badgePrefix}${bestMajor.text}`;
      } else {
        summaryMsg = `${dateLabel}까지 진행 완료. 특별한 분기 사건은 없었다.`;
      }
      pendingNarrativeMsgRef.current = summaryMsg;
      showToast(summaryMsg, true);
    }
  }, [bump, clearChoiceAnnounceTimer, clearFocusTimer, detectNewCareerUnlocks, handleDeath, persistState, showToast]);

  const startWithRuntime = useCallback(
    (rt: GameRuntime, config: StartConfig) => {
      clearChoiceAnnounceTimer();
      resumeSpeedRef.current = 0;
      setBreatherUntil(0);
      const hallEntries = !config.prevLifeLegacy ? loadHall() : [];
      const charState = rt.engine.createCharacter(config);
      if (!config.prevLifeLegacy && hallEntries.length > 0) {
        const maxCrossingYear = charState.birthYear + 45;
        const matchedHall = hallEntries.find((h) => h && Number.isFinite(h.deathYear) && h.deathYear <= maxCrossingYear);
        if (matchedHall) {
          const hallCareer = rt.engine.getCareer(matchedHall.careerId);
          charState.prevLifeLegacy = {
            name: matchedHall.name,
            homeWorldId: matchedHall.homeWorldId,
            careerTitle: matchedHall.careerTitle,
            deathCause: matchedHall.deathCause,
            deathYear: matchedHall.deathYear,
            age: matchedHall.age,
            isHeretic: Boolean(
              (hallCareer && hallCareer.tree === "chaos") ||
                (Array.isArray(matchedHall.tags) && matchedHall.tags.includes("heretic")) ||
                (matchedHall.corruption || 0) >= 65 ||
                /EXCOMMUNICATE|DAMNATUS|CHAOS SPAWN|APOTHEOSIS|DAEMON PRINCE/.test(matchedHall.grade?.rank || "")
            )
          };
        }
      }
      stateRef.current = charState;
      setState(charState);
      setObitOpen(false);
      setViewMode("play");
      setSpeedState(1);
      setProgressResetToken((t) => t + 1);
      syncKnownUnlocked(charState, rt.engine);
      const savedOk = persistState(charState, rt.engine);
      setSavedSummary(null);
      bump();
      const homeWorld = rt.engine.getWorld(charState.homeWorldId);
      const birthVerb = charState.homeWorldId === "krieg" ? "배양·등록" : "탄생";
      const startMsg = `${charState.name} ${birthVerb}. ${homeWorld.name}, ${rt.engine.formatImperialYear(charState.birthYear)}. 1배속으로 생애를 시작한다.`;
      announce(
        savedOk ? startMsg : `${startMsg} 브라우저 저장 공간 부족으로 자동 저장에 실패했다.`
      );
      scheduleFocus(() => {
        if (!stateRef.current?.pendingEvent) {
          const target =
            document.getElementById("recent-chronicle-heading") ||
            document.getElementById("heading-control");
          if (target instanceof HTMLElement) target.focus();
        }
      });
    },
    [announce, bump, clearChoiceAnnounceTimer, persistState, scheduleFocus, syncKnownUnlocked]
  );

  const handleStartGame = useCallback(
    (config: StartConfig) => {
      if (runtimeRef.current) {
        startWithRuntime(runtimeRef.current, config);
        return;
      }
      void ensureRuntime()
        .then((rt) => startWithRuntime(rt, config))
        .catch(() => {
          showToast("사건 데이터를 불러오지 못했다. 잠시 후 다시 시도하라.", true);
        });
    },
    [ensureRuntime, showToast, startWithRuntime]
  );

  const resumeWithRuntime = useCallback(
    (rt: GameRuntime) => {
      const restored = loadActiveState(rt.engine);
      if (!restored) {
        setSavedSummary(null);
        showToast("이어할 수 있는 저장본이 없다.", true);
        return;
      }
      clearChoiceAnnounceTimer();
      resumeSpeedRef.current = 0;
      setBreatherUntil(0);
      stateRef.current = restored;
      setState(restored);
      setObitOpen(false);
      setViewMode("play");
      setSpeedState(0);
      setProgressResetToken((t) => t + 1);
      syncKnownUnlocked(restored, rt.engine);
      setSavedSummary(null);
      bump();
      showToast(`${restored.name} (${restored.age}세)의 생애를 일시정지 상태로 불러왔다.`, true);
      scheduleFocus(() => {
        if (!stateRef.current?.pendingEvent) {
          const target =
            document.getElementById("heading-control") ||
            document.getElementById("recent-chronicle-heading");
          if (target instanceof HTMLElement) target.focus();
        }
      });
    },
    [bump, clearChoiceAnnounceTimer, scheduleFocus, showToast, syncKnownUnlocked]
  );

  const handleResumeSaved = useCallback(() => {
    if (runtimeRef.current) {
      resumeWithRuntime(runtimeRef.current);
      return;
    }
    void ensureRuntime()
      .then((rt) => resumeWithRuntime(rt))
      .catch(() => {
        showToast("사건 데이터를 불러오지 못했다. 잠시 후 다시 시도하라.", true);
      });
  }, [ensureRuntime, resumeWithRuntime, showToast]);

  const handleDiscardSaved = useCallback(() => {
    clearActiveState();
    setSavedSummary(null);
    showToast("진행 중이던 저장본을 삭제했다.", true);
    scheduleFocus(() => {
      startHeadingRef.current?.focus();
    });
  }, [scheduleFocus, showToast]);

  const handleNewLife = useCallback(() => {
    const cur = stateRef.current;
    const rt = runtimeRef.current;
    clearChoiceAnnounceTimer();
    resumeSpeedRef.current = 0;
    setBreatherUntil(0);
    setSpeedState(0);
    if (cur && cur.alive && rt) {
      persistState(cur, rt.engine);
      setSavedSummary(cur);
    } else {
      setSavedSummary(loadActiveState(rt ? rt.engine : coreEngine));
    }
    stateRef.current = null;
    setState(null);
    setObitOpen(false);
    setViewMode("play");
    announce("새로운 영혼 탄생 화면으로 돌아왔다.");
    scheduleFocus(() => {
      startHeadingRef.current?.focus();
    });
  }, [announce, clearChoiceAnnounceTimer, persistState, scheduleFocus]);

  const handleSelectFocus = useCallback(
    (focusId: string) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.alive) return;
      cur.focus = focusId;
      persistState(cur, rt.engine);
      bump();
      const meta = rt.engine.FOCUSES[focusId];
      if (meta) showToast(`연간 삶의 초점을 변경했다: ${meta.name}.`, true);
    },
    [bump, persistState, showToast]
  );

  const handleSelectStance = useCallback(
    (stanceId: ActionStance) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.alive) return;
      if (typeof rt.engine.setStance === "function") {
        rt.engine.setStance(cur, stanceId);
      } else {
        cur.stance = stanceId;
      }
      persistState(cur, rt.engine);
      bump();
      const meta = rt.engine.STANCES && rt.engine.STANCES[stanceId];
      const stanceName = meta
        ? meta.name
        : stanceId === "cautious"
        ? "신중"
        : stanceId === "bold"
        ? "과감"
        : "균형";
      showToast(`행동 방침을 변경했다: ${stanceName}.`, true);
    },
    [bump, persistState, showToast]
  );

  const handleChooseEvent = useCallback(
    (choiceIdx: number) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.pendingEvent) return;
      clearChoiceAnnounceTimer();
      const prevTopLog = cur.logs[0];
      const res = rt.engine.resolvePendingChoice(cur, choiceIdx);
      if (!res) {
        showToast("선택할 수 없는 선택지다.", true);
        return;
      }
      if (!cur.alive) {
        bump();
        handleDeath(cur, rt.engine);
        return;
      }
      syncKnownUnlocked(cur, rt.engine);
      persistState(cur, rt.engine);
      bump();

      const newChoiceLogs: LogEntry[] = [];
      for (let i = 0; i < cur.logs.length && i < 6; i++) {
        if (cur.logs[i] === prevTopLog) break;
        newChoiceLogs.push(cur.logs[i] as LogEntry);
      }
      newChoiceLogs.reverse();
      let conciseMsg = "";
      if (newChoiceLogs.length > 0) {
        conciseMsg = newChoiceLogs
          .map((entry, idx) => {
            const rollPrefix = entry.meta
              ? `${formatRollOutcomeLabel(entry.meta)}(${entry.meta.roll}/${entry.meta.target}). `
              : "";
            const badgePrefix = idx > 0 && entry.badge ? `[${entry.badge}] ` : "";
            return `${badgePrefix}${rollPrefix}${entry.text}${entry.deltaText ? " 변화: " + entry.deltaText : ""}`;
          })
          .join(" ");
      }

      if (!cur.pendingEvent) {
        // 포커스를 먼저 이동하고 ~80ms 뒤 라이브 영역에 결과를 송출해 스크린 리더 발화 잘림을 방지한다.
        const target = document.getElementById("recent-chronicle-heading");
        if (target instanceof HTMLElement) target.focus();

        if (conciseMsg) {
          choiceAnnounceTimerRef.current = window.setTimeout(() => {
            choiceAnnounceTimerRef.current = null;
            announce(conciseMsg);
          }, CHOICE_ANNOUNCE_DELAY_MS);
        }

        const savedSpeed = resumeSpeedRef.current;
        resumeSpeedRef.current = 0;
        if (prefsRef.current.autoResumeAfterEvent && savedSpeed > 0) {
          const nextBreather = savedSpeed >= 4 ? performance.now() + HIGH_SPEED_BREATHER_MS : 0;
          setBreatherUntil(nextBreather);
          setSpeedState(savedSpeed);
          setProgressResetToken((t) => t + 1);
        }
      } else {
        // 연쇄 사건 발생: ActiveEventPanel 헤딩 포커스 직후 직전 선택 결과를 짧게 송출한다.
        setBreatherUntil(0);
        if (conciseMsg) {
          choiceAnnounceTimerRef.current = window.setTimeout(() => {
            choiceAnnounceTimerRef.current = null;
            announce(conciseMsg);
          }, CHOICE_ANNOUNCE_DELAY_MS);
        }
      }
    },
    [announce, bump, clearChoiceAnnounceTimer, handleDeath, persistState, showToast, syncKnownUnlocked]
  );

  const formatActionFeedback = (
    res: ActionResult | null | undefined,
    cur: GameState | null,
    prevTopLog: LogEntry | undefined,
    fallback: string
  ) => {
    if (res && typeof res.msg === "string" && res.msg.trim().length > 0) return res.msg;
    const top = cur && Array.isArray(cur.logs) ? cur.logs[0] : null;
    if (top && top !== prevTopLog && top.text) {
      return `${top.text}${top.deltaText ? " 변화: " + top.deltaText : ""}`;
    }
    return fallback;
  };

  const pauseForTriggeredEvent = useCallback(() => {
    clearChoiceAnnounceTimer();
    if (speedRef.current > 0) {
      resumeSpeedRef.current = speedRef.current;
    }
    setBreatherUntil(0);
    setSpeedState(0);
  }, [clearChoiceAnnounceTimer]);

  const handleApplyCareer = useCallback(
    (careerId: string) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.alive) return;
      if (cur.pendingEvent) {
        showToast("먼저 현재 진행 중인 사건을 해결하라.", true);
        return;
      }
      const prevTopLog = cur.logs[0];
      const res = rt.engine.attemptCareerChange(cur, careerId);
      if (!cur.alive || (res && res.dead)) {
        bump();
        handleDeath(cur, rt.engine);
        return;
      }
      if (!res || !res.ok) {
        persistState(cur, rt.engine);
        bump();
        showToast((res && (res.msg || res.reason)) || "지원할 수 없다.", true);
        return;
      }
      syncKnownUnlocked(cur, rt.engine);
      persistState(cur, rt.engine);
      bump();
      if (cur.pendingEvent) {
        pauseForTriggeredEvent();
      } else {
        showToast(formatActionFeedback(res, cur, prevTopLog, "전직을 완료했다."), true);
      }
    },
    [bump, handleDeath, pauseForTriggeredEvent, persistState, showToast, syncKnownUnlocked]
  );

  const handlePerformAction = useCallback(
    (actionId: string) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.alive) return;
      if (cur.pendingEvent) {
        showToast("먼저 현재 진행 중인 사건을 해결하라.", true);
        return;
      }
      const prevTopLog = cur.logs[0];
      const res = rt.engine.performAction(cur, actionId);
      if (!cur.alive || (res && res.dead)) {
        bump();
        handleDeath(cur, rt.engine);
        return;
      }
      if (!res || !res.ok) {
        persistState(cur, rt.engine);
        bump();
        showToast((res && (res.msg || res.reason)) || "수행할 수 없다.", true);
        return;
      }
      syncKnownUnlocked(cur, rt.engine);
      persistState(cur, rt.engine);
      bump();
      if (cur.pendingEvent) {
        pauseForTriggeredEvent();
      } else {
        showToast(formatActionFeedback(res, cur, prevTopLog, "행동을 완료했다."), true);
      }
    },
    [bump, handleDeath, pauseForTriggeredEvent, persistState, showToast, syncKnownUnlocked]
  );

  const handleAttemptTravel = useCallback(
    (targetWorldId: string) => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt || !cur.alive) return;
      if (cur.pendingEvent) {
        showToast("먼저 현재 진행 중인 사건을 해결하라.", true);
        return;
      }
      const prevTopLog = cur.logs[0];
      const res = rt.engine.performAction(cur, "travel", targetWorldId);
      if (!cur.alive || (res && res.dead)) {
        bump();
        handleDeath(cur, rt.engine);
        return;
      }
      if (!res || !res.ok) {
        persistState(cur, rt.engine);
        bump();
        showToast((res && (res.msg || res.reason)) || "이동할 수 없다.", true);
        return;
      }
      syncKnownUnlocked(cur, rt.engine);
      persistState(cur, rt.engine);
      bump();
      if (cur.pendingEvent) {
        pauseForTriggeredEvent();
      } else {
        showToast(formatActionFeedback(res, cur, prevTopLog, "성간 이동을 마쳤다."), true);
      }
    },
    [bump, handleDeath, pauseForTriggeredEvent, persistState, showToast, syncKnownUnlocked]
  );

  const handleTogglePref = useCallback(
    (key: BooleanPrefKey, checked: boolean) => {
      const next: UserPrefs = { ...prefsRef.current, [key]: checked };
      prefsRef.current = next;
      setPrefs(next);
      savePrefs(next);
      if (key === "autoResumeAfterEvent" && !checked) {
        resumeSpeedRef.current = 0;
        setBreatherUntil(0);
      }
      if (key === "careerAlert" && checked && stateRef.current && runtimeRef.current) {
        syncKnownUnlocked(stateRef.current, runtimeRef.current.engine);
      }
    },
    [syncKnownUnlocked]
  );

  const handleChangeSrAnnounceMode = useCallback(
    (mode: SrAnnounceMode) => {
      const next: UserPrefs = { ...prefsRef.current, srAnnounceMode: mode };
      prefsRef.current = next;
      setPrefs(next);
      savePrefs(next);
      announce(
        mode === "major"
          ? "자동 알림 범위를 중대 기록 중심으로 변경했다."
          : "자동 알림 범위를 모든 일상 포함으로 변경했다."
      );
    },
    [announce]
  );

  const handleStatusSummary = useCallback(() => {
    const cur = stateRef.current;
    const rt = runtimeRef.current;
    if (!cur || !rt) {
      announce("현재 진행 중인 생애가 없다.");
      return;
    }
    announce(rt.engine.buildStatusSummary(cur));
  }, [announce]);

  const handleCopyChronicle = useCallback(
    async (scope: ChronicleExportScope = "all") => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt) return;
      const scopeLabel = CHRONICLE_SCOPE_LABELS[scope] || "전체 기록";
      const text = buildPlainTextChronicle(cur, rt.engine, rt.data, { filter: scope });
      const ok = await copyTextWithFallback(text);
      showToast(ok ? `${scopeLabel} 텍스트를 클립보드에 복사했다.` : "클립보드 복사에 실패했다.", true);
    },
    [showToast]
  );

  const handleExportTxt = useCallback(
    (scope: ChronicleExportScope = "all") => {
      const cur = stateRef.current;
      const rt = runtimeRef.current;
      if (!cur || !rt) return;
      const scopeLabel = CHRONICLE_SCOPE_LABELS[scope] || "전체 기록";
      const text = buildPlainTextChronicle(cur, rt.engine, rt.data, { filter: scope });
      const safeName = (cur.name || "imperial_soul").replace(/[^가-힣a-zA-Z0-9_-]/g, "_");
      const suffix = scope === "all" ? "" : `_${scope}`;
      downloadTextFile(`imperialis_vita_${safeName}_${cur.age}yr${suffix}.txt`, text);
      showToast(`${scopeLabel} 텍스트 파일을 저장했다.`, true);
    },
    [showToast]
  );

  const handleCopyObituary = useCallback(() => {
    void handleCopyChronicle("highlights");
  }, [handleCopyChronicle]);

  const contextualOptions = useMemo<ContextualOptions | null>(() => {
    if (!state || !runtime) return null;
    return runtime.engine.getContextualOptions(state);
  }, [state, runtime, renderRev]);

  const openChronicleView = useCallback(
    (initialFilter: ChronicleFilter = "all") => {
      clearChoiceAnnounceTimer();
      resumeSpeedRef.current = 0;
      setBreatherUntil(0);
      if (speedRef.current > 0) setSpeedState(0);
      setChronicleInitialFilter(initialFilter);
      setObitOpen(false);
      setViewMode("chronicle");
    },
    [clearChoiceAnnounceTimer]
  );

  const handleOpenRecentChronicle = useCallback(() => {
    openChronicleView("all");
  }, [openChronicleView]);

  const handleOpenObituaryChronicle = useCallback(() => {
    openChronicleView("highlights");
  }, [openChronicleView]);

  const handleManualStepQuarter = useCallback(() => {
    const cur = stateRef.current;
    if (!cur || !cur.alive) {
      setSpeedState(0);
      showToast("이미 생애가 마감되었다. 전체 기록서를 읽거나 새 운명을 시작하라.", true);
      return;
    }
    if (cur.pendingEvent) {
      setSpeedState(0);
      showToast("먼저 현재 사건의 선택지를 결정하라.", true);
      return;
    }
    setBreatherUntil(0);
    stepOneQuarter(true);
  }, [showToast, stepOneQuarter]);

  const handleBackToGame = useCallback(() => {
    setViewMode("play");
    scheduleFocus(() => {
      const target =
        document.getElementById("btn-open-full-chronicle") ||
        document.getElementById("recent-chronicle-heading");
      if (target instanceof HTMLElement) target.focus();
    });
  }, [scheduleFocus]);

  const handleCloseObituary = useCallback(() => {
    setObitOpen(false);
  }, []);

  const handleRestartRandom = useCallback(() => {
    const prevDifficulty = stateRef.current?.difficulty === "grimdark" ? "grimdark" : "standard";
    handleStartGame({ mode: "random", difficulty: prevDifficulty });
  }, [handleStartGame]);

  const effectiveNarrativeCounts = useMemo<NarrativeCounts | null>(() => {
    const d = runtime?.data || dataOverride;
    if (d && Array.isArray(d.EVENTS) && Array.isArray(d.CHRONICLES)) {
      return {
        events: d.EVENTS.length + (Array.isArray(d.TIMELINE) ? d.TIMELINE.length : CORE_DATA.TIMELINE.length),
        chronicles: d.CHRONICLES.length
      };
    }
    return narrativeCounts || null;
  }, [runtime, dataOverride, narrativeCounts]);

  const handleStartScreenNotify = useCallback(
    (msg: string) => {
      showToast(msg, true);
    },
    [showToast]
  );

  return (
    <>
      <div id="sr-live" className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMsg}
      </div>

      <div id="game-surface">
        {!state || !runtime ? (
          <StartScreen
            headingRef={startHeadingRef}
            savedSummary={savedSummary}
            narrativeLoading={narrativeLoading}
            narrativeCounts={effectiveNarrativeCounts}
            onStart={handleStartGame}
            onResume={handleResumeSaved}
            onDiscardSaved={handleDiscardSaved}
            onNotify={handleStartScreenNotify}
          />
        ) : viewMode === "chronicle" ? (
          <FullChronicleView
            state={state}
            engine={runtime.engine}
            initialFilter={chronicleInitialFilter}
            onCopyChronicle={handleCopyChronicle}
            onExportTxt={handleExportTxt}
            onBackToGame={handleBackToGame}
            onAnnounce={announce}
          />
        ) : (
          <div id="play-dashboard" className="game-grid">
            <section className="panel main-play-panel" aria-labelledby="heading-control">
              <TimeControlPanel
                speed={speed}
                alive={state.alive}
                hasPendingEvent={Boolean(state.pendingEvent)}
                activeView={viewMode === "play"}
                prefs={prefs}
                progressResetToken={progressResetToken}
                breatherUntil={breatherUntil}
                onSetSpeed={handleSetSpeed}
                onStepQuarter={handleManualStepQuarter}
                onFastForward={handleFastForward}
                onTogglePref={handleTogglePref}
                onChangeSrAnnounceMode={handleChangeSrAnnounceMode}
                onStatusSummary={handleStatusSummary}
                onNewLife={handleNewLife}
                onQuarterElapsed={handleAutoQuarterElapsed}
              />

              <FocusGrid
                currentFocus={state.focus}
                focuses={runtime.engine.FOCUSES}
                doctrine={runtime.engine.getCareerDoctrine ? runtime.engine.getCareerDoctrine(state) : null}
                currentStance={state.stance}
                stances={runtime.engine.STANCES}
                onSelectFocus={handleSelectFocus}
                onSelectStance={handleSelectStance}
              />

              <ActiveEventPanel state={state} engine={runtime.engine} onChoose={handleChooseEvent} />

              <RecentChronicleList logs={state.logs || []} onOpenFullChronicle={handleOpenRecentChronicle} />
            </section>

            <DossierPanel state={state} engine={runtime.engine} />

            {contextualOptions && (
              <AutonomousPanel
                state={state}
                engine={runtime.engine}
                options={contextualOptions}
                hasPendingEvent={Boolean(state.pendingEvent)}
                onApplyCareer={handleApplyCareer}
                onPerformAction={handlePerformAction}
                onAttemptTravel={handleAttemptTravel}
                onAnnounce={announceFocusShift}
              />
            )}
          </div>
        )}
      </div>

      <ObituaryModal
        open={obitOpen}
        state={state}
        engine={runtime?.engine || coreEngine}
        data={runtime?.data || CORE_DATA}
        onOpenChronicle={handleOpenObituaryChronicle}
        onCopyObituary={handleCopyObituary}
        onRestartRandom={handleRestartRandom}
        onRestartCustom={handleNewLife}
        onClose={handleCloseObituary}
      />

      <div id="toast-msg" className={`toast-msg${toastVisible ? " show" : ""}`} aria-hidden="true">
        {toastMsg}
      </div>
    </>
  );
}
