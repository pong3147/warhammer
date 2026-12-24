import React from "react";
import type { ActionStance, CareerDoctrineSummary, FocusMeta, StanceMeta } from "./types";

interface Props {
  currentFocus: string;
  focuses: Record<string, FocusMeta>;
  doctrine?: CareerDoctrineSummary | null;
  currentStance?: string;
  stances?: Record<string, StanceMeta>;
  onSelectFocus: (focusId: string) => void;
  onSelectStance?: (stanceId: ActionStance) => void;
}

function toActionStance(val: string): ActionStance {
  if (val === "cautious" || val === "bold") return val;
  return "balanced";
}

const DEFAULT_STANCE_LIST: StanceMeta[] = [
  {
    id: "cautious",
    name: "신중",
    shortLabel: "신중",
    desc: "위험한 도박을 피하고 안전하게 일상을 처리한다."
  },
  {
    id: "balanced",
    name: "균형",
    shortLabel: "균형",
    desc: "자신 있는 능력치 영역에서만 도전하고 불리한 판정은 회피한다."
  },
  {
    id: "bold",
    name: "과감",
    shortLabel: "과감",
    desc: "공훈과 성장을 노려 적극 도전한다(승부처 간격 단축 · 경미한 부상 감수)."
  }
];

/**
 * 영문 특성치 약어 (WS), (BS), (T), (Ag), (Int), (WP), (Fel), (Inf)는 시각 표시만 유지하고
 * 스크린 리더에서는 aria-hidden으로 차단한다 (AGENTS.md 2.2 #3).
 */
function renderDescWithHiddenAbbrs(desc: string): React.ReactNode[] {
  const parts = desc.split(/(\([A-Za-z]{1,4}\))/g);
  return parts.map((part, i) =>
    /^\([A-Za-z]{1,4}\)$/.test(part) ? (
      <span key={i} aria-hidden="true">
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export default function FocusGrid({
  currentFocus,
  focuses,
  doctrine = null,
  currentStance = "balanced",
  stances,
  onSelectFocus,
  onSelectStance
}: Props) {
  const stanceList: StanceMeta[] = stances
    ? (["cautious", "balanced", "bold"] as const)
        .map((id) => stances[id])
        .filter((s): s is StanceMeta => Boolean(s))
    : DEFAULT_STANCE_LIST;

  return (
    <>
      {onSelectStance && (
        <div className="stance-section">
          <h3 id="heading-stance" className="sub-panel-title" style={{ marginTop: 0 }}>
            행동 방침 (일상 자동 처리)
          </h3>
          <div id="stance-grid" className="stance-grid" role="group" aria-labelledby="heading-stance">
            {stanceList.map((s) => {
              const active = currentStance === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`stance-btn${active ? " active" : ""}`}
                  data-stance={s.id}
                  aria-pressed={active}
                  onClick={() => onSelectStance(toActionStance(s.id))}
                >
                  {s.name}: {s.desc}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <h3 id="heading-focus" className="sub-panel-title" style={{ marginTop: onSelectStance ? "8px" : 0 }}>
        연간 삶의 초점
      </h3>
      <div id="focus-grid" className="focus-grid" role="group" aria-labelledby="heading-focus">
        {Object.entries(focuses).map(([key, f]) => {
          const focusId = f.id || key;
          const active = currentFocus === focusId;
          const isDoctrineMatch = Boolean(doctrine && doctrine.focusId === focusId);
          return (
            <button
              key={focusId}
              type="button"
              className={`focus-card${active ? " active" : ""}${focusId === "forbidden" ? " forbidden" : ""}${isDoctrineMatch ? " doctrine-match" : ""}`}
              data-focus={focusId}
              aria-pressed={active}
              onClick={() => onSelectFocus(focusId)}
            >
              <span className="focus-title">
                {f.name}
                {isDoctrineMatch ? " (직군 특화)" : ""}
              </span>
              <span className="sr-only">{": "}</span>
              <span className="focus-desc">
                {renderDescWithHiddenAbbrs(f.desc)}
                {isDoctrineMatch ? " · 직군 사건·전공 우대" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
