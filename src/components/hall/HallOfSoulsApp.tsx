import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CORE_DATA } from "../../data/core/index.js";
import { createCoreFormatters } from "../../engine/formatters.js";
import { copyTextWithFallback } from "../../lib/chronicleText";
import type {
  CareerSummary,
  ChapterSummary,
  NamedCharacter,
  StatMetaItem,
  StorageEngineView,
  TimelineDataSummary,
  WorldSummary
} from "../game/types";
import {
  applyImportedBackup,
  buildBackupPayload,
  clearHall,
  downloadTextFile,
  loadHall,
  type HallEntry
} from "../../lib/storage";

const coreFmt = createCoreFormatters(CORE_DATA);
const CORE_WORLDS = CORE_DATA.WORLDS as WorldSummary[];
const CORE_CAREERS = CORE_DATA.CAREERS as CareerSummary[];
const CORE_CHAPTERS = CORE_DATA.CHAPTERS as ChapterSummary[];
const CORE_TIMELINE = CORE_DATA.TIMELINE as TimelineDataSummary[];
const CORE_CHARACTERS = CORE_DATA.CHARACTERS as NamedCharacter[];
const STAT_META_LIST = Object.values(coreFmt.STAT_META) as StatMetaItem[];

export default function HallOfSoulsApp() {
  const [list, setList] = useState<HallEntry[]>([]);
  const [clearArmed, setClearArmed] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupEngineRef = useRef<StorageEngineView | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const seqRef = useRef(0);

  const getBackupEngine = useCallback(async (): Promise<StorageEngineView> => {
    if (!backupEngineRef.current) {
      const { createImperiumEngine } = await import("../../engine/createEngine.js");
      backupEngineRef.current = createImperiumEngine(CORE_DATA) as unknown as StorageEngineView;
    }
    return backupEngineRef.current;
  }, []);

  const announce = useCallback((msg: string) => {
    if (!msg) return;
    seqRef.current += 1;
    setLiveMsg(msg + (seqRef.current % 2 === 0 ? "\u200B" : ""));
  }, []);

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
    setList(loadHall());
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectableCareers = useMemo(
    () => CORE_CAREERS.filter((c) => Boolean(c.selectable)),
    []
  );

  const validIdSets = useMemo(
    () => ({
      worlds: new Set(CORE_WORLDS.map((w) => w.id)),
      careers: new Set(selectableCareers.map((c) => c.id)),
      chapters: new Set(CORE_CHAPTERS.map((ch) => ch.id)),
      timeline: new Set(CORE_TIMELINE.map((t) => t.id)),
      chars: new Set(CORE_CHARACTERS.map((c) => c.id))
    }),
    [selectableCareers]
  );

  const stats = useMemo(() => {
    const uniqueWorlds = new Set(
      list
        .flatMap((x) =>
          Array.isArray(x.visitedWorlds) && x.visitedWorlds.length ? x.visitedWorlds : [x.homeWorldId]
        )
        .filter((id) => validIdSets.worlds.has(id))
    );
    const uniqueCareers = new Set(
      list
        .flatMap((x) =>
          Array.isArray(x.careerHistory) && x.careerHistory.length ? x.careerHistory : [x.careerId]
        )
        .filter((id) => id && id !== "child" && validIdSets.careers.has(id))
    );
    const uniqueChapters = new Set(
      list.map((x) => x.chapterId).filter((id): id is string => Boolean(id) && validIdSets.chapters.has(id))
    );
    const uniqueTimeline = new Set(
      list
        .flatMap((x) => (Array.isArray(x.seenTimeline) ? x.seenTimeline : []))
        .filter((id) => validIdSets.timeline.has(id))
    );
    const uniqueChars = new Set(
      list
        .flatMap((x) => (Array.isArray(x.metCharacters) ? x.metCharacters : []))
        .filter((id) => validIdSets.chars.has(id))
    );

    const totalTargets =
      CORE_WORLDS.length +
      selectableCareers.length +
      CORE_CHAPTERS.length +
      CORE_TIMELINE.length +
      CORE_CHARACTERS.length;
    const totalCollected =
      uniqueWorlds.size +
      uniqueCareers.size +
      uniqueChapters.size +
      uniqueTimeline.size +
      uniqueChars.size;
    const totalPct = totalTargets > 0 ? Math.round((totalCollected / totalTargets) * 100) : 0;

    return {
      uniqueWorlds,
      uniqueCareers,
      uniqueChapters,
      uniqueTimeline,
      uniqueChars,
      totalTargets,
      totalCollected,
      totalPct,
      missingCareers: selectableCareers.filter((c) => !uniqueCareers.has(c.id)),
      missingChapters: CORE_CHAPTERS.filter((ch) => !uniqueChapters.has(ch.id)),
      missingChars: CORE_CHARACTERS.filter((c) => !uniqueChars.has(c.id)),
      missingTimeline: CORE_TIMELINE.filter((t) => !uniqueTimeline.has(t.id)),
      missingWorlds: CORE_WORLDS.filter((w) => !uniqueWorlds.has(w.id)),
      milestones: [
        { id: "first_soul", name: "첫 영혼의 기록", desc: "영혼의 전당에 생애 1회 이상 기록", done: list.length >= 1 },
        { id: "career_10", name: "백전의 노병", desc: "서로 다른 병종·계급 10종 이상 달성", done: uniqueCareers.size >= 10 },
        { id: "career_30", name: "제국의 만능인", desc: "서로 다른 병종·계급 30종 이상 달성", done: uniqueCareers.size >= 30 },
        { id: "world_15", name: "은하의 산증인", desc: "제국 행성 15곳 이상 탐방", done: uniqueWorlds.size >= 15 },
        { id: "timeline_10", name: "역사의 목격자", desc: "M41~M42 역사 대사건 10건 이상 직접 체험", done: uniqueTimeline.size >= 10 },
        { id: "char_10", name: "전설과의 조우", desc: "네임드 인물 10인 이상 조우", done: uniqueChars.size >= 10 },
        { id: "chapter_vow", name: "엔젤 오브 데스", desc: "아스타르테스 챕터 서약 달성", done: uniqueChapters.size >= 1 },
        { id: "centenarian", name: "백세의 영걸", desc: "100세 이상 초장수 생애 기록", done: list.some((x) => (x.age || 0) >= 100) },
        {
          id: "high_lord",
          name: "테라의 정점",
          desc: "테라의 하이 로드 12석 직책 취임",
          done: list.some((x) => {
            const hasTag = Array.isArray(x.tags) && x.tags.includes("high_lord_terra");
            const careers = Array.isArray(x.careerHistory) && x.careerHistory.length ? x.careerHistory : [x.careerId];
            const hasCareer = careers.some((cid: string) => {
              const c = coreFmt.getCareer(cid);
              return Boolean(c && c.onJoin && Array.isArray(c.onJoin.addTags) && c.onJoin.addTags.includes("high_lord_terra"));
            });
            return hasTag || hasCareer;
          })
        },
        {
          id: "apex_transcendent",
          name: "초월적 존재",
          desc: "쿠스토데스·그레이 나이트·살아 있는 성인·데몬 프린스 중 1종 이상 달성",
          done: list.some((x) => {
            const hasTag =
              Array.isArray(x.tags) &&
              (x.tags.includes("custodes") ||
                x.tags.includes("grey_knight") ||
                x.tags.includes("living_saint") ||
                x.tags.includes("daemon_prince"));
            const careers = Array.isArray(x.careerHistory) && x.careerHistory.length ? x.careerHistory : [x.careerId];
            const hasCareer = careers.some((cid: string) => {
              const c = coreFmt.getCareer(cid);
              return Boolean(
                c &&
                  (["custodes", "grey_knights"].includes(c.tree) ||
                    c.id === "living_saint" ||
                    c.id === "daemon_prince")
              );
            });
            return hasTag || hasCareer;
          })
        },
        {
          id: "grimdark_survivor",
          name: "그림다크 생환",
          desc: "그림다크(하드코어) 모드에서 35세 이상 생존 기록",
          done: list.some((x) => x.difficulty === "grimdark" && (x.age || 0) >= 35)
        }
      ]
    };
  }, [list, selectableCareers]);

  const handleExportBackup = async () => {
    try {
      const eng = await getBackupEngine();
      const payload = buildBackupPayload(null, eng);
      const dateStamp = new Date().toISOString().slice(0, 10);
      downloadTextFile(
        `imperialis_vita_backup_${dateStamp}.json`,
        JSON.stringify(payload, null, 2),
        "application/json;charset=utf-8"
      );
      showToast(
        `저장본 백업을 내보냈다 (영혼 ${payload.hall.length}명${payload.activeState ? ", 진행 중 생애 포함" : ""}).`,
        true
      );
    } catch {
      showToast("백업 도구를 불러오지 못했다. 잠시 후 다시 시도하라.", true);
    }
  };

  const handleImportFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const eng = await getBackupEngine();
        const res = applyImportedBackup(String(reader.result || ""), eng);
        if (!res.ok) {
          showToast(res.error || "백업 불러오기에 실패했다.", true);
          return;
        }
        setList(loadHall());
        const skippedNote = res.skippedHallCount ? `, 손상 항목 ${res.skippedHallCount}건 제외` : "";
        showToast(
          `백업을 불러왔다 (영혼 ${res.restoredHallCount}명${res.restoredActive ? `, 진행 중 생애 '${res.restoredActive.name}' 복원` : ""}${skippedNote}).`,
          true
        );
      } catch {
        showToast("백업 복원 도구를 불러오지 못했다. 잠시 후 다시 시도하라.", true);
      }
    };
    reader.readAsText(file, "utf-8");
  };

  const handleClearHall = () => {
    if (!clearArmed) {
      setClearArmed(true);
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => {
        setClearArmed(false);
      }, 5000);
      showToast("정말 영혼의 전당 기록을 모두 삭제하려면 5초 안에 한 번 더 누르라.", true);
      return;
    }
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    setClearArmed(false);
    clearHall();
    setList([]);
    showToast("영혼의 전당 기록을 초기화했다.", true);
  };

  return (
    <>
      <div id="sr-live" className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMsg}
      </div>

      <section className="panel" aria-labelledby="heading-hall">
        <div className="panel-header">
          <h2 id="heading-hall" className="panel-title">
            영혼의 전당 (역대 생애 기록)
          </h2>
          <div className="header-btn-group">
            <button id="btn-export-save" type="button" className="btn-ghost" onClick={handleExportBackup}>
              저장본 백업 (.json)
            </button>
            <button
              id="btn-import-save"
              type="button"
              className="btn-ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              백업 불러오기 (.json)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              id="inp-import-save"
              accept=".json,application/json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                handleImportFile(file);
                e.target.value = "";
              }}
            />
            <button id="btn-clear-hall" type="button" className="btn-ghost" onClick={handleClearHall}>
              {clearArmed ? "초기화 재확인 (5초 내 다시 선택)" : "기록 초기화"}
            </button>
          </div>
        </div>

        <div id="hall-summary" className="hall-summary-grid">
          <div className="meta-box">
            <span className="meta-label">기록된 생애 수</span>
            <span className="meta-val">{list.length}명</span>
          </div>
          <div className="meta-box">
            <span className="meta-label">탐방한 행성</span>
            <span className="meta-val">
              {stats.uniqueWorlds.size} / {CORE_DATA.WORLDS.length}
            </span>
          </div>
          <div className="meta-box">
            <span className="meta-label">달성한 병종·계급</span>
            <span className="meta-val">
              {stats.uniqueCareers.size} / {selectableCareers.length}
            </span>
          </div>
          <div className="meta-box">
            <span className="meta-label">서약한 챕터</span>
            <span className="meta-val">
              {stats.uniqueChapters.size} / {CORE_DATA.CHAPTERS.length}
            </span>
          </div>
          <div className="meta-box">
            <span className="meta-label">목격한 역사 / 인물</span>
            <span className="meta-val">
              역사 {stats.uniqueTimeline.size}/{CORE_DATA.TIMELINE.length} · 인물{" "}
              {stats.uniqueChars.size}/{CORE_DATA.CHARACTERS.length}
            </span>
          </div>
        </div>

        <div id="hall-codex-wrap">
          <details className="hall-codex-box" style={{ marginBottom: "10px" }}>
            <summary>
              제국 도전 마일스톤 — {stats.milestones.filter((m) => m.done).length} /{" "}
              {stats.milestones.length} 달성
            </summary>
            <div className="hall-codex-body">
              <ul className="hall-hint-list">
                {stats.milestones.map((m) => (
                  <li
                    key={m.id}
                    style={{ color: m.done ? "var(--cogitator)" : "var(--text-muted)" }}
                  >
                    <strong>[{m.done ? "달성" : "미달성"}] {m.name}</strong> — {m.desc}
                  </li>
                ))}
              </ul>
            </div>
          </details>

          <details className="hall-codex-box">
            <summary>
              제국 도감 달성 현황 및 미수집 해금 힌트 — 전체 수집률 {stats.totalPct}% (
              {stats.totalCollected} / {stats.totalTargets})
            </summary>
            <div className="hall-codex-body">
              <div className="hall-codex-group">
                <h3>미달성 병종·계급 ({stats.missingCareers.length}종 남음)</h3>
                {stats.missingCareers.length ? (
                  <ul className="hall-hint-list">
                    {stats.missingCareers.map((c) => (
                      <li key={c.id}>
                        <strong>{c.name}</strong> ({c.treeName || c.faction} · Tier {c.tier}
                        {c.entryMode === "event" ? " · 발탁 이벤트" : ""}) —{" "}
                        {coreFmt.describeReq(c.req) || "조건 없음"}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "12px", color: "var(--cogitator)" }}>
                    모든 선택 가능 병종·계급({selectableCareers.length}종)을 달성했다.
                  </p>
                )}
              </div>

              <div className="hall-codex-group">
                <h3>미서약 챕터 ({stats.missingChapters.length}개 남음)</h3>
                {stats.missingChapters.length ? (
                  <ul className="hall-hint-list">
                    {stats.missingChapters.map((ch) => (
                      <li key={ch.id}>
                        <strong>{ch.name}</strong> — 프라이마크 {ch.primarch} · 모성 {ch.homeworld}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "12px", color: "var(--cogitator)" }}>
                    {CORE_CHAPTERS.length}대 아스타르테스 챕터에 모두 서약했다.
                  </p>
                )}
              </div>

              <div className="hall-codex-group">
                <h3>미조우 네임드 인물 ({stats.missingChars.length}명 남음)</h3>
                {stats.missingChars.length ? (
                  <ul className="hall-hint-list">
                    {stats.missingChars.map((c) => (
                      <li key={c.id}>
                        <strong>{c.name}</strong> — {c.faction} ({c.era})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "12px", color: "var(--cogitator)" }}>
                    {CORE_CHARACTERS.length}인의 전설적 인물과 모두 조우했다.
                  </p>
                )}
              </div>

              <div className="hall-codex-group">
                <h3>미목격 역사 대사건 ({stats.missingTimeline.length}건 남음)</h3>
                {stats.missingTimeline.length ? (
                  <ul className="hall-hint-list">
                    {stats.missingTimeline.map((t) => (
                      <li key={t.id}>
                        <strong>
                          {coreFmt.formatImperialYear(t.year)} {t.title}
                        </strong>{" "}
                        — {t.scope}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "12px", color: "var(--cogitator)" }}>
                    M41~M42 {CORE_TIMELINE.length}대 역사 사건을 모두 목격했다.
                  </p>
                )}
              </div>

              <div className="hall-codex-group">
                <h3>미방문 행성 ({stats.missingWorlds.length}곳 남음)</h3>
                {stats.missingWorlds.length ? (
                  <ul className="hall-hint-list">
                    {stats.missingWorlds.map((w) => (
                      <li key={w.id}>
                        <strong>{w.name}</strong> — {w.worldClass} ({coreFmt.getWorldShortTag(w)})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: "12px", color: "var(--cogitator)" }}>
                    {CORE_WORLDS.length}개 제국 행성을 모두 탐방했다.
                  </p>
                )}
              </div>
            </div>
          </details>
        </div>

        <div id="hall-list" className="codex-grid">
          {list.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>
              아직 기록된 영혼이 없다. 인류제국에서 첫 생애를 살아 보라.
            </p>
          ) : (
            list.map((item) => {
              const visitedNames = (
                Array.isArray(item.visitedWorlds) && item.visitedWorlds.length
                  ? item.visitedWorlds
                  : [item.homeWorldId]
              )
                .filter(Boolean)
                .map((id: string) => coreFmt.getWorld(id).name);
              const careerPathNames = (
                Array.isArray(item.careerHistory) && item.careerHistory.length
                  ? item.careerHistory
                  : [item.careerId]
              )
                .filter((id: string) => id && id !== "child")
                .map((id: string) => coreFmt.getCareer(id).name);
              const seenTimeline = Array.isArray(item.seenTimeline) ? item.seenTimeline : [];
              const metCharacters = Array.isArray(item.metCharacters) ? item.metCharacters : [];
              const tags = Array.isArray(item.tags) ? item.tags : [];
              const tlNames = seenTimeline
                .map((id: string) => CORE_TIMELINE.find((t) => t.id === id))
                .filter((t): t is TimelineDataSummary => Boolean(t))
                .map((t) => `${coreFmt.formatImperialYear(t.year)} ${t.title}`);
              const charNames = metCharacters
                .map((id: string) => coreFmt.getCharacter(id) as NamedCharacter | null)
                .filter((c): c is NamedCharacter => Boolean(c))
                .map((c) => c.name);
              const chap = item.chapterId ? coreFmt.getChapter(item.chapterId) : null;
              const tagNames = tags.map((t: string) =>
                coreFmt.formatBondTagLabel(t, item.bonds, coreFmt.TAG_LABELS, "paren")
              );
              const careerDisplay = item.careerTitle || coreFmt.getCareer(item.careerId).name;
              const alignInfo = item.alignment
                ? coreFmt.getAlignmentInfo({ alignment: item.alignment, lastAlignKey: item.lastAlignKey ?? null })
                : null;
              const verdictFull = item.grade && typeof item.grade.verdict === "string" ? item.grade.verdict.trim() : "";
              const firstDotIdx = verdictFull.indexOf(". ");
              const epitaph =
                firstDotIdx > 0 ? verdictFull.slice(0, firstDotIdx + 1) : verdictFull;
              const highlights = Array.isArray(item.highlights) ? item.highlights : [];
              const chapSuffix = chap && !careerDisplay.includes(chap.name) ? ` (${chap.name})` : "";

              const handleCopySoulSummary = async () => {
                const lines: string[] = [
                  `[${item.name}] (${item.age}세 · ${coreFmt.formatImperialYear(item.birthYear)} ~ ${coreFmt.formatImperialYear(item.deathYear)})`,
                  `직책: ${careerDisplay}${chapSuffix}`,
                  `출생: ${coreFmt.getWorld(item.homeWorldId).name} | 방문 행성: ${visitedNames.join(", ")}`,
                  `사인: ${item.deathCause}`
                ];
                if (item.grade && item.grade.title) {
                  lines.push(`부고: ${item.grade.rank || ""} — ${item.grade.title}`);
                }
                if (verdictFull) lines.push(`평결: ${verdictFull}`);
                if (item.grade && item.grade.officialRecord) {
                  lines.push(`제국 공식 기록서: ${item.grade.officialRecord}`);
                }
                if (alignInfo) lines.push(`도덕 성향: ${alignInfo.fullLabel} (${alignInfo.detail})`);
                if (tagNames.length > 0) lines.push(`주요 이력: ${tagNames.join(", ")}`);
                if (item.deceasedBonds && typeof item.deceasedBonds === "object") {
                  const decNames = Object.entries(item.deceasedBonds)
                    .filter(([, v]) => typeof v === "string" && v.trim().length > 0)
                    .map(([k, v]) => `${(coreFmt.TAG_LABELS && coreFmt.TAG_LABELS[k]) || k}(${v.trim()})`);
                  if (decNames.length > 0) lines.push(`영면한 인연: ${decNames.join(", ")}`);
                }
                if (highlights.length > 0) {
                  lines.push("", "[핵심 생애 연대기]");
                  for (const h of highlights) {
                    const ctxTitle = h.eventTitle ? ` [${h.eventTitle}]` : h.badge ? ` [${h.badge}]` : "";
                    lines.push(`${h.year}, ${h.age}세${ctxTitle}`);
                    if (h.eventPremise) lines.push(`상황: ${h.eventPremise}`);
                    if (h.choiceSummary) lines.push(`선택: "${h.choiceSummary}"`);
                    lines.push(h.eventPremise || h.choiceSummary ? `결과: ${h.text}` : h.text);
                    lines.push("");
                  }
                }
                const ok = await copyTextWithFallback(lines.join("\n").trimEnd());
                showToast(
                  ok
                    ? `${item.name}의 생애 요약을 클립보드에 복사했다.`
                    : "클립보드 복사에 실패했다.",
                  true
                );
              };

              return (
                <article key={item.id} className="codex-card">
                  <div>
                    <h3>
                      {item.name} ({item.age}세)
                      {item.difficulty === "grimdark" ? " [그림다크]" : ""}
                    </h3>
                    <div className="codex-en">
                      {coreFmt.formatImperialYear(item.birthYear)} ~{" "}
                      {coreFmt.formatImperialYear(item.deathYear)} · {careerDisplay}
                    </div>
                    <div className="codex-body">
                      <p style={{ color: "var(--gold)", marginBottom: "4px" }}>
                        {item.grade && item.grade.title ? item.grade.title : ""}
                      </p>
                      <p style={{ fontSize: "12px", color: "var(--text-sub)" }}>{item.deathCause}</p>
                      {epitaph && <p className="hall-epitaph">{epitaph}</p>}
                      <details className="hall-detail">
                        <summary>
                          상세 생애 조서 펼치기
                          <span className="sr-only"> ({item.name}, {item.age}세)</span>
                        </summary>
                        <div className="hall-detail-body">
                          {item.grade && Array.isArray(item.grade.scorecardLines) && item.grade.scorecardLines.length > 0 && (
                            <ul className="hall-scorecard" aria-label="생애 핵심 성적표">
                              {item.grade.scorecardLines.slice(0, 5).map((ln, idx) => (
                                <li key={idx}>{ln}</li>
                              ))}
                            </ul>
                          )}
                          {verdictFull && <p className="hall-verdict">{verdictFull}</p>}
                          {item.grade && item.grade.officialRecord && (
                            <p className="hall-official-record">
                              <strong>제국 공식 기록서:</strong> {item.grade.officialRecord}
                            </p>
                          )}
                          {item.deceasedBonds && Object.keys(item.deceasedBonds).length > 0 && (
                            <p className="hall-verdict">
                              <strong>영면한 인연:</strong>{" "}
                              {Object.entries(item.deceasedBonds)
                                .filter(([, v]) => typeof v === "string" && v.trim().length > 0)
                                .map(([k, v]) => `${(coreFmt.TAG_LABELS && coreFmt.TAG_LABELS[k]) || k}(${v.trim()})`)
                                .join(", ")}
                            </p>
                          )}
                          <div className="hall-card-actions">
                            <button
                              type="button"
                              className="btn-ghost hall-copy-btn"
                              onClick={handleCopySoulSummary}
                            >
                              생애 요약 복사<span className="sr-only"> ({item.name}, {item.age}세)</span>
                            </button>
                          </div>
                          {item.stats && typeof item.stats === "object" && (
                            <div className="hall-mini-stats">
                              {STAT_META_LIST.map((m) => (
                                <span key={m.key} className="hall-mini-stat">
                                  <span>{m.name}</span>{" "}
                                  <strong>
                                    {item.stats && item.stats[m.key] !== undefined ? item.stats[m.key] : "-"}
                                  </strong>
                                </span>
                              ))}
                            </div>
                          )}
                          {alignInfo && (
                            <div>
                              <strong>도덕 성향:</strong> {alignInfo.fullLabel} ({alignInfo.detail})
                            </div>
                          )}
                          {careerPathNames.length > 1 && (
                            <div>
                              <strong>거쳐 간 계급 ({careerPathNames.length}):</strong>{" "}
                              {careerPathNames.map((name: string, i: number) => (
                                <React.Fragment key={`${name}-${i}`}>
                                  {i > 0 && (
                                    <>
                                      <span aria-hidden="true"> · </span>
                                      <span className="sr-only">, 다음 </span>
                                    </>
                                  )}
                                  {name}
                                </React.Fragment>
                              ))}
                            </div>
                          )}
                          {chap && (
                            <div>
                              <strong>소속 챕터:</strong> {chap.name}
                            </div>
                          )}
                          <div>
                            <strong>방문 행성 ({visitedNames.length}):</strong>{" "}
                            {visitedNames.join(", ")}
                          </div>
                          <div>
                            <strong>목격한 역사 ({tlNames.length}):</strong>{" "}
                            {tlNames.length ? tlNames.join(" / ") : "없음"}
                          </div>
                          <div>
                            <strong>조우한 인물 ({charNames.length}):</strong>{" "}
                            {charNames.length ? charNames.join(", ") : "없음"}
                          </div>
                          {tagNames.length > 0 && (
                            <div>
                              <strong>주요 이력 ({tagNames.length}):</strong> {tagNames.join(", ")}
                            </div>
                          )}
                          {highlights.length > 0 && (
                            <div className="hall-highlights">
                              <strong>핵심 생애 연대기 ({highlights.length}건):</strong>
                              <ul className="hall-highlight-list">
                                {highlights.map((h, hIdx) => (
                                  <li key={hIdx}>
                                    <div className="hall-hl-meta">
                                      {h.year}, {h.age}세
                                      {h.eventTitle
                                        ? ` [${h.eventTitle}]`
                                        : h.badge
                                        ? ` [${h.badge}]`
                                        : ""}
                                    </div>
                                    {h.eventPremise ? (
                                      <div className="hall-hl-premise">상황: {h.eventPremise}</div>
                                    ) : null}
                                    {h.choiceSummary ? (
                                      <div className="hall-hl-choice">선택: "{h.choiceSummary}"</div>
                                    ) : null}
                                    <div className="hall-hl-text">{h.text}</div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </details>
                    </div>
                  </div>
                  <div className="codex-foot">
                    <span>출생: {coreFmt.getWorld(item.homeWorldId).name}</span>
                    <span>
                      역사 {tlNames.length}건 · 인물 {charNames.length}명
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      <div id="toast-msg" className={`toast-msg${toastVisible ? " show" : ""}`} aria-hidden="true">
        {toastMsg}
      </div>
    </>
  );
}
