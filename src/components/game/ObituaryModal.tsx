import React, { useEffect, useRef } from "react";
import type {
  AcquiredTraitSummary,
  CharacterSummaryState,
  ChronicleEngineView,
  StatMetaItem
} from "./types";

interface TimelineDataSummary {
  id: string;
  year: number;
  title: string;
}

interface Props {
  open: boolean;
  state: CharacterSummaryState | null;
  engine: ChronicleEngineView;
  data: { TIMELINE: TimelineDataSummary[] };
  onOpenChronicle: () => void;
  onCopyObituary: () => void;
  onRestartRandom: () => void;
  onRestartCustom: () => void;
  onClose: () => void;
}

export default function ObituaryModal({
  open,
  state,
  engine,
  data,
  onOpenChronicle,
  onCopyObituary,
  onRestartRandom,
  onRestartCustom,
  onClose
}: Props) {
  const modalRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const skipRestoreRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isVisible = Boolean(open && state);

  useEffect(() => {
    const bgTargets = [
      document.querySelector(".skip-link"),
      document.querySelector(".top-header"),
      document.querySelector(".site-footer"),
      document.getElementById("game-surface")
    ].filter(Boolean) as HTMLElement[];

    if (!isVisible) {
      for (const el of bgTargets) {
        el.removeAttribute("inert");
        el.removeAttribute("aria-hidden");
      }
      return;
    }

    skipRestoreRef.current = false;
    const isValidFocusTarget = (el: Element | null): el is HTMLElement =>
      el instanceof HTMLElement &&
      el !== document.body &&
      el !== document.documentElement &&
      !el.hasAttribute("disabled");

    lastFocusedRef.current = isValidFocusTarget(document.activeElement)
      ? document.activeElement
      : null;
    for (const el of bgTargets) {
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
    }
    titleRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const outsideModal = !active || !modalRef.current.contains(active);

        if (e.shiftKey) {
          if (outsideModal || active === first || active === titleRef.current) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (outsideModal || active === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      for (const el of bgTargets) {
        el.removeAttribute("inert");
        el.removeAttribute("aria-hidden");
      }
      if (skipRestoreRef.current) {
        skipRestoreRef.current = false;
        return;
      }
      const prev = lastFocusedRef.current;
      if (
        prev &&
        isValidFocusTarget(prev) &&
        document.contains(prev) &&
        !modalRef.current?.contains(prev)
      ) {
        prev.focus();
      } else {
        const fallback =
          document.getElementById("recent-chronicle-heading") ||
          document.getElementById("heading-control") ||
          document.getElementById("start-heading");
        if (fallback instanceof HTMLElement) fallback.focus();
      }
    };
  }, [isVisible]);

  if (!isVisible || !state) return null;

  const grade = state.finalGrade || engine.evaluateLifeGrade(state);
  const alignInfo = engine.getAlignmentInfo(state);
  const chap = state.chapterId ? engine.getChapter(state.chapterId) : null;
  const careerTrail = (state.careerHistory || [state.careerId])
    .filter((id: string) => id && id !== "child")
    .map((id: string) => engine.getCareer(id).name);
  const visitedNames = (state.visitedWorlds || [state.homeWorldId]).map(
    (id: string) => engine.getWorld(id).name
  );
  const metNames = (state.metCharacters || [])
    .map((id: string) => engine.getCharacter(id))
    .filter((c): c is { id: string; name: string } => Boolean(c))
    .map((c) => c.name);
  const tlNames = (state.seenTimeline || [])
    .map((id: string) => data.TIMELINE.find((t) => t.id === id))
    .filter((t): t is TimelineDataSummary => Boolean(t))
    .map((t) => `${engine.formatImperialYear(t.year)} ${t.title}`);
  const homeWorld = engine.getWorld(state.homeWorldId);
  const originObj = engine.getOrigin(state.originId);
  const acquiredTraits: AcquiredTraitSummary[] =
    typeof engine.getAcquiredTraits === "function" ? engine.getAcquiredTraits(state) : [];
  const permanentScars: AcquiredTraitSummary[] =
    typeof engine.getPermanentScars === "function" ? engine.getPermanentScars(state) : [];
  const completedCampaigns = Array.isArray(state.completedCampaigns) ? state.completedCampaigns : [];
  const activeBondTags = (state.tags || []).filter(
    (t: string) => typeof t === "string" && t.startsWith("bond_")
  );
  const activeBondSet = new Set(activeBondTags);
  const bondLabels = activeBondTags.map((t: string) =>
    engine.formatBondTagLabel
      ? engine.formatBondTagLabel(t, state.bonds, engine.TAG_LABELS, "paren")
      : (engine.TAG_LABELS && engine.TAG_LABELS[t]) || t
  );
  const fallenComradeName =
    activeBondSet.has("bond_fallen_comrade") && typeof state.bonds?.bond_fallen_comrade === "string"
      ? state.bonds.bond_fallen_comrade.trim()
      : "";
  const deceasedBondLabels =
    state.deceasedBonds && typeof state.deceasedBonds === "object"
      ? Object.entries(state.deceasedBonds)
          .filter(([k, v]) => {
            if (activeBondSet.has(k) || typeof v !== "string") return false;
            const trimmed = v.trim();
            if (!trimmed) return false;
            if (fallenComradeName && trimmed === fallenComradeName) return false;
            return true;
          })
          .map(([k, v]) => `${(engine.TAG_LABELS && engine.TAG_LABELS[k]) || k}(${(v as string).trim()})`)
      : [];
  const careerDisplayTitle = engine.getCareerDisplayTitle(state);
  const chapParenSuffix = chap && !careerDisplayTitle.includes(chap.name) ? ` (${chap.name})` : "";
  const scorecardLines: string[] =
    Array.isArray(grade.scorecardLines) && grade.scorecardLines.length > 0
      ? grade.scorecardLines
      : [
          `생애 등급: ${grade.title}`,
          `탄생과 고향: ${engine.formatImperialYear(state.birthYear)} ${homeWorld.name} (${originObj.name})`,
          `최종 신분: ${careerDisplayTitle}${chapParenSuffix}`,
          `최후 사인: ${state.deathCause || "기록 없음"}`,
          `핵심 발자취: 역사 ${tlNames.length}건 · 네임드 ${metNames.length}인 · 인연 ${bondLabels.length}건`
        ];

  return (
    <div
      id="obit-backdrop"
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="obit-title"
      aria-hidden="false"
    >
      <div className="obituary-modal" ref={modalRef}>
        <div id="obit-rank" className="obit-rank" aria-hidden="true">
          {grade.rank}
        </div>
        <h2 id="obit-title" ref={titleRef} className="obit-title" tabIndex={-1}>
          {state.name} ({state.age}세) — {grade.title}
          {state.difficulty === "grimdark" ? " [그림다크 기록]" : ""}
        </h2>

        <div className="obit-turning-points">
          <ul id="obit-scorecard" className="obit-scorecard" aria-label="생애 5줄 성적표">
            {scorecardLines.slice(0, 5).map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ul>
        </div>

        <section id="obit-dual-archive" className="obit-dual-archive" aria-label="이중 부고 비교">
          <div className="obit-dual-box">
            <h3 className="sub-panel-title" style={{ marginTop: 0 }}>
              진실의 생애 기록
            </h3>
            <p id="obit-verdict" className="obit-verdict">
              {grade.verdict}
            </p>
          </div>
          {grade.officialRecord && (
            <div className="obit-dual-box official">
              <h3 className="sub-panel-title" style={{ marginTop: 0 }}>
                제국 공식 기록서 (공보)
              </h3>
              <p id="obit-official-record" className="obit-official-record">
                {grade.officialRecord}
              </p>
            </div>
          )}
        </section>

        <div id="obit-body">
          <div className="obit-meta">
            <div>
              <strong>최종 신분:</strong> {careerDisplayTitle}
              {chapParenSuffix}
            </div>
            <div>
              <strong>생애 기간:</strong> {engine.formatImperialYear(state.birthYear)} ~{" "}
              {engine.formatImperialDate(state.year, state.quarter)}
            </div>
            <div>
              <strong>사인:</strong> {state.deathCause}
            </div>
            <div>
              <strong>도덕 성향:</strong> {alignInfo.fullLabel} ({alignInfo.detail})
            </div>
            {acquiredTraits.length > 0 && (
              <div>
                <strong>후천 특성 ({acquiredTraits.length}):</strong>{" "}
                {acquiredTraits.map((t) => t.name).join(", ")}
              </div>
            )}
            {permanentScars.length > 0 && (
              <div>
                <strong>영구 상흔 ({permanentScars.length}):</strong>{" "}
                {permanentScars.map((s) => s.name).join(", ")}
              </div>
            )}
            {completedCampaigns.length > 0 && (
              <div>
                <strong>참전 전역 ({completedCampaigns.length}):</strong>{" "}
                {completedCampaigns.map((c) => `${c.title}(${c.outcome})`).join(", ")}
              </div>
            )}
            {bondLabels.length > 0 && (
              <div>
                <strong>인연 기록 ({bondLabels.length}):</strong> {bondLabels.join(", ")}
              </div>
            )}
            {deceasedBondLabels.length > 0 && (
              <div>
                <strong>영면한 인연 ({deceasedBondLabels.length}):</strong> {deceasedBondLabels.join(", ")}
              </div>
            )}
            {careerTrail.length > 1 && (
              <div>
                <strong>거쳐 온 진로:</strong>{" "}
                {careerTrail.map((name: string, i: number) => (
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
            <div>
              <strong>방문 행성 ({visitedNames.length}):</strong> {visitedNames.join(", ")}
            </div>
            <div>
              <strong>조우한 네임드 인물 ({metNames.length}):</strong>{" "}
              {metNames.length ? metNames.join(", ") : "없음"}
            </div>
            <div>
              <strong>목격한 역사 대사건 ({tlNames.length}):</strong>{" "}
              {tlNames.length ? tlNames.join(", ") : "없음"}
            </div>
          </div>

          <div className="obit-stats-row">
            {Object.values(engine.STAT_META).map((m: StatMetaItem) => (
              <div key={m.key} className="meta-box">
                <span className="meta-label">{m.name}</span>
                <span className="meta-val">{Math.round(state.stats[m.key] || 0)}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            justifyContent: "center",
            marginTop: "20px",
            flexWrap: "wrap"
          }}
        >
          <button
            id="btn-obit-random"
            type="button"
            className="btn-primary"
            onClick={() => {
              skipRestoreRef.current = true;
              onRestartRandom();
            }}
          >
            새 운명으로 다시 태어나기
          </button>
          <button
            id="btn-obit-chronicle"
            type="button"
            className="btn-ghost"
            onClick={() => {
              skipRestoreRef.current = true;
              onOpenChronicle();
            }}
          >
            전체 인생 기록서 읽기
          </button>
          <button id="btn-obit-copy" type="button" className="btn-ghost" onClick={onCopyObituary}>
            부고·핵심 전기 복사
          </button>
          <button
            id="btn-obit-custom"
            type="button"
            className="btn-gold"
            onClick={() => {
              skipRestoreRef.current = true;
              onRestartCustom();
            }}
          >
            지정 출생으로 다시 시작
          </button>
          <button id="btn-obit-close" type="button" className="btn-ghost" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
