import React, { useState } from "react";
import { ARCHETYPES_META, STAGE1_ARCHETYPES } from "../data/archetypes";
import { V4_TRIALS } from "../data/chaptersStage1A";
import { V4_ERAS, V4_WORLDS } from "../data/worldsAndEras";
import type {
  ImperiumPopulationStats,
  PlayMode,
  Stage1ArchetypeId,
  V4StartConfig,
  V4State
} from "../types";

interface V4StartScreenProps {
  savedState: V4State | null;
  clearedTrials: string[];
  populationStats: ImperiumPopulationStats;
  onStart: (config: V4StartConfig) => void;
  onResume: () => void;
}

export default function V4StartScreen({
  savedState,
  clearedTrials,
  populationStats,
  onStart,
  onResume
}: V4StartScreenProps) {
  const [mode, setMode] = useState<PlayMode>("fate");
  const [selectedTrialId, setSelectedTrialId] = useState<string>(V4_TRIALS[0].id);
  const [eraId, setEraId] = useState<string>(V4_ERAS[0].id);
  const [worldId, setWorldId] = useState<string>(V4_WORLDS[0].id);
  const [archetypeId, setArchetypeId] = useState<Stage1ArchetypeId>("menial_citizen");

  return (
    <section className="v4-card" aria-labelledby="v4-start-heading">
      <h2 id="v4-start-heading" tabIndex={-1} className="v4-char-title">
        1 / QUADRILLION v4.0 프로토타입 — 단일 전기 스트림
      </h2>
      <p className="v4-log-text">
        필멸자 1년 1문단 호흡, 4축과 오염 점화형, 대가 거래 중심의 새 코어 프로토타입입니다. 기존 v3 저장 데이터와 완전히 분리되어 동작합니다.
      </p>

      {savedState && savedState.alive && (
        <div className="v4-trial-card" role="region" aria-label="진행 중인 v4 생애 이어하기">
          <p className="v4-log-text">
            진행 중인 생애: {savedState.name}, {savedState.age}세, {savedState.worldName} ({savedState.eraName})
          </p>
          <div className="v4-btn-row" style={{ marginTop: "0.5rem" }}>
            <button type="button" className="v4-btn v4-btn-primary" onClick={onResume}>
              저장된 v4 생애 이어하기
            </button>
          </div>
        </div>
      )}

      <div className="v4-helm-group" style={{ marginTop: "0.9rem" }}>
        <span className="v4-helm-label">플레이 모드 선택</span>
        <div className="v4-btn-row">
          <button
            type="button"
            className="v4-btn"
            aria-pressed={mode === "fate"}
            onClick={() => setMode("fate")}
          >
            운명 연대기
          </button>
          <button
            type="button"
            className="v4-btn"
            aria-pressed={mode === "trial"}
            onClick={() => setMode("trial")}
          >
            제국 시련
          </button>
          <button
            type="button"
            className="v4-btn"
            aria-pressed={mode === "free"}
            onClick={() => setMode("free")}
          >
            자유 서사
          </button>
        </div>
      </div>

      {mode === "fate" && (
        <div className="v4-trial-card" style={{ marginTop: "0.75rem" }}>
          <h3 className="v4-log-title">운명 연대기 — 순수 무작위 출생</h3>
          <p className="v4-log-text">
            M41 초기 고딕 전쟁기부터 인도미투스 격동기까지 5대 시대와 23개 행성 중 한 곳에 무작위로 태어나 한 사람의 전기를 살아냅니다. 공식 인구 통계에 기록됩니다.
          </p>
          <div className="v4-btn-row" style={{ marginTop: "0.7rem" }}>
            <button
              type="button"
              id="btn-v4-start-fate"
              className="v4-btn v4-btn-primary"
              onClick={() => onStart({ mode: "fate" })}
            >
              운명 연대기 시작
            </button>
          </div>
        </div>
      )}

      {mode === "trial" && (
        <div className="v4-trial-grid">
          {V4_TRIALS.map((trial) => {
            const cleared = clearedTrials.includes(trial.id);
            const selected = selectedTrialId === trial.id;
            return (
              <div key={trial.id} className="v4-trial-card">
                <h3 className="v4-log-title">
                  {trial.title} {cleared ? "— 달성 완료" : ""}
                </h3>
                <p className="v4-log-text">{trial.summary}</p>
                <p className="v4-log-sub">목표: {trial.goalText}</p>
                <p className="v4-log-sub">보상: 칭호 {trial.rewardTitle} · {trial.rewardNote}</p>
                <div className="v4-btn-row" style={{ marginTop: "0.55rem" }}>
                  <button
                    type="button"
                    className="v4-btn"
                    aria-pressed={selected}
                    onClick={() => setSelectedTrialId(trial.id)}
                  >
                    이 시련 선택
                  </button>
                  {selected && (
                    <button
                      type="button"
                      className="v4-btn v4-btn-primary"
                      onClick={() => onStart({ mode: "trial", trialId: trial.id })}
                    >
                      선택한 시련 출정
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mode === "free" && (
        <div className="v4-trial-card" style={{ marginTop: "0.75rem" }}>
          <h3 className="v4-log-title">자유 서사 — 시대와 행성 직접 지정</h3>
          <p className="v4-log-sub">
            원하는 시대, 행성, 대표 5원형을 직접 골라 체험합니다. 공식 인구 통계 및 시련 업적과는 별도로 기록됩니다.
          </p>
          <div className="v4-form-grid">
            <label className="v4-field">
              <span>출생 시대</span>
              <select className="v4-select" value={eraId} onChange={(e) => setEraId(e.target.value)}>
                {V4_ERAS.map((era) => (
                  <option key={era.id} value={era.id}>
                    {era.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="v4-field">
              <span>출생 행성</span>
              <select className="v4-select" value={worldId} onChange={(e) => setWorldId(e.target.value)}>
                {V4_WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="v4-field">
              <span>출발 원형</span>
              <select
                className="v4-select"
                value={archetypeId}
                onChange={(e) => setArchetypeId(e.target.value as Stage1ArchetypeId)}
              >
                {STAGE1_ARCHETYPES.map((id) => (
                  <option key={id} value={id}>
                    {ARCHETYPES_META[id].name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="v4-btn-row">
            <button
              type="button"
              className="v4-btn v4-btn-primary"
              onClick={() => onStart({ mode: "free", eraId, worldId, archetypeId })}
            >
              자유 서사 시작
            </button>
          </div>
        </div>
      )}

      <div className="v4-trial-card" style={{ marginTop: "0.9rem" }}>
        <h3 className="v4-log-title">나의 제국 인구 통계</h3>
        {populationStats.totalOfficialSouls === 0 ? (
          <p className="v4-log-sub">
            아직 기록된 공식 생애가 없습니다. 운명 연대기나 제국 시련을 마치면 평균 수명과 최다 사망 행성이 이곳에 집계됩니다.
          </p>
        ) : (
          <p className="v4-log-text">
            공식 영혼 {populationStats.totalOfficialSouls}명 · 평균 수명 {populationStats.avgAge}세 · 폭력·소모 사망률{" "}
            {populationStats.violentOrAttritionPct}% · 가장 많은 영혼을 삼킨 행성 {populationStats.deadliestWorldName} · 시련 달성{" "}
            {populationStats.trialsClearedCount}종
          </p>
        )}
      </div>
    </section>
  );
}
