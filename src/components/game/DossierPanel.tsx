import React from "react";
import { getContextualGlossaryRefs } from "../../lib/contextualGlossary.js";
import { withBase } from "../../lib/links";
import type {
  AcquiredTraitSummary,
  AwakenedAnomalySummary,
  GameState,
  ImperiumEngine,
  StatMetaItem
} from "./types";

interface Props {
  state: GameState;
  engine: ImperiumEngine;
}

function cleanShortOrigin(name: string): string {
  return name.replace(/\s*\([^)]*\)/g, "").split(" · ")[0].trim();
}

function cleanShortTrait(name: string): string {
  return name.replace(/\s*\([^)]*\)/g, "").trim();
}

export default function DossierPanel({ state, engine }: Props) {
  const world = engine.getWorld(state.worldId);
  const homeWorld = engine.getWorld(state.homeWorldId || state.worldId);
  const career = engine.getCareer(state.careerId);
  const origin = engine.getOrigin(state.originId);
  const trait = engine.getTrait(state.traitId);
  const chap = state.chapterId ? engine.getChapter(state.chapterId) : null;
  const maxLife = engine.computeLifeExpectancy(state);
  const glossaryRefs = getContextualGlossaryRefs(state, career, world);
  const statCaps = engine.getAllStatCaps ? engine.getAllStatCaps(state) : null;
  const careerDoctrine = engine.getCareerDoctrine ? engine.getCareerDoctrine(state) : null;
  const acquiredTraits: AcquiredTraitSummary[] = engine.getAcquiredTraits ? engine.getAcquiredTraits(state) : [];
  const awakenedAnomalies: AwakenedAnomalySummary[] = engine.getAwakenedAnomalies
    ? engine.getAwakenedAnomalies(state)
    : [];

  const woundsPct = Math.max(0, Math.min(100, Math.round((state.wounds / Math.max(1, state.maxWounds)) * 100)));
  const faithPct = Math.max(0, Math.min(100, Math.round(state.faith)));
  const corrPct = Math.max(0, Math.min(100, Math.round(state.corruption)));

  const alignInfo = engine.getAlignmentInfo(state);
  const alignScores = alignInfo.scores || { humane: 0, dogmatic: 0, ruthless: 0 };
  const sH = alignScores.humane;
  const sD = alignScores.dogmatic;
  const sR = alignScores.ruthless;
  const sumA = sH + sD + sR;
  const pH = sumA > 0 ? (sH / sumA) * 100 : 33.3;
  const pD = sumA > 0 ? (sD / sumA) * 100 : 33.3;
  const pR = sumA > 0 ? Math.max(0, 100 - pH - pD) : 33.4;

  const bodyClass = engine.computeBodyClass ? engine.computeBodyClass(state, career) : "mortal";
  const isSupernatural = engine.isImmortalBodyClass
    ? engine.isImmortalBodyClass(bodyClass)
    : bodyClass === "transhuman" || bodyClass === "dreadnought" || bodyClass === "daemonic";

  const stanceKey = state.stance || "balanced";
  const stanceName =
    (engine.STANCES && engine.STANCES[stanceKey] && engine.STANCES[stanceKey].shortLabel) ||
    (stanceKey === "cautious" ? "신중" : stanceKey === "bold" ? "과감" : "균형");

  return (
    <aside className="panel dossier-panel" aria-labelledby="heading-dossier">
      <div className="panel-header">
        <h2 id="heading-dossier" className="panel-title">
          인물 상태
        </h2>
        <span id="lbl-mode-badge" className="ev-badge">
          {state.mode === "random" ? "운명" : "지정"}
          {state.difficulty === "grimdark" ? " · 그림다크" : ""}
          {!state.alive ? " · 사망" : ""}
        </span>
      </div>

      <div id="char-name" className="char-name">
        {state.name} ({state.gender === "male" ? "남" : "여"})
      </div>
      <div id="char-career" className="char-career">
        {engine.getCareerDisplayTitle(state)}
      </div>
      {chap && (
        <div id="char-chapter-cry" className="char-chapter-cry">
          "{chap.battleCry}"
        </div>
      )}

      <dl className="char-meta-grid">
        <div className="meta-box">
          <dt className="meta-label">현재 시점</dt>
          <dd id="meta-age" className="meta-val">
            {state.age}세 ({engine.formatImperialDate(state.year, state.quarter)})
          </dd>
        </div>
        <div className="meta-box">
          <dt className="meta-label">기대수명</dt>
          <dd id="meta-lifespan" className="meta-val">
            {isSupernatural ? `${maxLife}세 이상 (초장수)` : `약 ${maxLife}세`}
          </dd>
        </div>
        <div className="meta-box">
          <dt className="meta-label">현재 행성</dt>
          <dd id="meta-world" className="meta-val">
            {world.name}
          </dd>
        </div>
        <div className="meta-box">
          <dt className="meta-label">출생 / 자질</dt>
          <dd id="meta-origin" className="meta-val">
            {cleanShortOrigin(origin.name)} / {cleanShortTrait(trait.name)}
          </dd>
        </div>
      </dl>

      <div className="vital-block">
        <div className="vital-row">
          <span>생명력</span>
          <strong id="val-wounds">
            {Math.round(state.wounds)} / {Math.round(state.maxWounds)}
          </strong>
        </div>
        <div className="vital-bar" aria-hidden="true">
          <div id="bar-wounds" className="vital-fill wounds" style={{ width: `${woundsPct}%` }} />
        </div>
      </div>

      <div className="vital-block">
        <div className="vital-row">
          <span>황제 신앙</span>
          <strong id="val-faith">{Math.round(state.faith)} / 100</strong>
        </div>
        <div className="vital-bar" aria-hidden="true">
          <div id="bar-faith" className="vital-fill faith" style={{ width: `${faithPct}%` }} />
        </div>
      </div>

      <div className="vital-block">
        <div className="vital-row">
          <span>워프 오염</span>
          <strong id="val-corruption">{Math.round(state.corruption)} / 100</strong>
        </div>
        <div className="vital-bar" aria-hidden="true">
          <div id="bar-corruption" className="vital-fill corruption" style={{ width: `${corrPct}%` }} />
        </div>
      </div>

      <div className="vital-block align-block">
        <div className="vital-row">
          <span>도덕 성향 · 행동 방침</span>
          <strong id="val-alignment">
            {alignInfo.fullLabel} · {stanceName}
          </strong>
        </div>
        <div id="val-alignment-detail" className="align-detail">
          {alignInfo.detail}
        </div>
        <div className="align-tri-bar" aria-hidden="true">
          <div id="bar-align-humane" className="align-seg humane" style={{ width: `${pH.toFixed(1)}%` }} />
          <div id="bar-align-dogmatic" className="align-seg dogmatic" style={{ width: `${pD.toFixed(1)}%` }} />
          <div id="bar-align-ruthless" className="align-seg ruthless" style={{ width: `${pR.toFixed(1)}%` }} />
        </div>
      </div>

      <h3 className="sub-panel-title">8대 특성치 (현재 / 상한)</h3>
      <dl id="stats-grid" className="stats-grid">
        {Object.values(engine.STAT_META).map((m: StatMetaItem) => {
          const val = Math.round(state.stats[m.key] || 0);
          const cap = statCaps ? statCaps[m.key] : 100;
          const pct = Math.min(100, Math.round((val / Math.max(1, cap)) * 100));
          return (
            <div key={m.key} className="stat-item" title={`${m.desc} (현재 계급·체질 상한 ${cap})`}>
              <dt className="stat-key">
                {m.name}
                <span aria-hidden="true"> ({m.key})</span>
              </dt>
              <dd className="stat-num">
                {val} / {cap}
              </dd>
              <dd className="stat-mini-bar" aria-hidden="true">
                <div className="stat-mini-fill" style={{ width: `${pct}%` }} />
              </dd>
            </div>
          );
        })}
      </dl>

      <h3 className="sub-panel-title">모성 특전 · 교리 · 재능 · 후천 특성</h3>
      <ul id="trait-perks-list" className="trait-perks-list">
        {homeWorld && homeWorld.perk && (
          <li className="trait-perk-item">
            <strong>모성 특전({homeWorld.name})</strong>: {homeWorld.perk.name} — {homeWorld.perk.desc}
          </li>
        )}
        {careerDoctrine && (
          <li className="trait-perk-item positive">
            <strong>직군 교리</strong>: {careerDoctrine.name} — {careerDoctrine.summary}
          </li>
        )}
        {trait && trait.talent && (
          <li className="trait-perk-item">
            <strong>선천 재능</strong>: {trait.talent.name} — {trait.talent.desc}
          </li>
        )}
        {awakenedAnomalies.map((an) => (
          <li key={an.key} className="trait-perk-item positive">
            <strong>후천 각성 특이점</strong>: {an.name} — {an.summary}
          </li>
        ))}
        {acquiredTraits.map((at) => (
          <li
            key={at.key}
            className={`trait-perk-item ${at.kind === "negative" ? "negative" : "positive"}`}
          >
            <strong>{at.kind === "negative" ? "부정 특성" : "긍정 특성"}</strong>: {at.name} — {at.summary}
          </li>
        ))}
        {(engine.getPermanentScars ? engine.getPermanentScars(state) : []).map((sc) => (
          <li key={sc.key} className="trait-perk-item negative">
            <strong>영구 상흔</strong>: {sc.name} — {sc.summary}
          </li>
        ))}
        {(() => {
          const camp = engine.getCampaignSummary ? engine.getCampaignSummary(state) : null;
          if (!camp) return null;
          return (
            <li className="trait-perk-item">
              <strong>파병 전역</strong>: {camp.title} (제{camp.act}막, 총 4막 중 {camp.elapsedQ}/{camp.durationQ}분기 · {camp.roleLabel} · 전우 {camp.comradeName})
            </li>
          );
        })()}
        {(() => {
          const axes = engine.getActiveReckoningAxes ? engine.getActiveReckoningAxes(state, 25) : [];
          if (axes.length === 0) return null;
          return (
            <li className="trait-perk-item negative">
              <strong>누적 압박</strong>: {axes.map((a) => `${a.name} ${a.value}`).join(" · ")}
            </li>
          );
        })()}
        {state.preparedCheck && Number.isFinite(state.preparedCheck.bonus) && state.preparedCheck.bonus > 0 && (
          <li className="trait-perk-item positive">
            <strong>준비 태세</strong>: {state.preparedCheck.label || "사전 정비"} — 다음 판정 +{state.preparedCheck.bonus}% (
            {engine.formatImperialYear(state.preparedCheck.expiresYear || state.year)}까지)
          </li>
        )}
        {Array.isArray(state.activeArcs) &&
          state.activeArcs.map((arc) => (
            <li key={arc.id} className="trait-perk-item">
              <strong>진행 중인 서사</strong>: {arc.title} — {arc.step || 1}/3막 전개 중
            </li>
          ))}
        {state.activeEpoch && state.activeEpoch.name && (
          <li className="trait-perk-item negative">
            <strong>은하 위기</strong>: {state.activeEpoch.name}
          </li>
        )}
      </ul>

      <details id="dossier-tags-details" className="dossier-tags-details">
        <summary>보유 이력 및 특성 ({(state.tags || []).length}건)</summary>
        <ul id="tag-cloud" className="tag-cloud">
          {(state.tags || []).length === 0 ? (
            <li className="tag-chip">특이 이력 없음</li>
          ) : (
            state.tags.map((t: string) => {
              const actor =
                state.actors && Object.prototype.hasOwnProperty.call(state.actors, t)
                  ? state.actors[t]
                  : null;
              const distantWorldName =
                actor && actor.status === "distant" && actor.worldId && actor.worldId !== state.worldId
                  ? engine.getWorld(actor.worldId).name
                  : "";
              return (
                <li
                  key={t}
                  className={`tag-chip${t.startsWith("mark_") || t.startsWith("scar_") || t.startsWith("ladder_") || t === "heretic" || t === "reckoning_ruined" || t === "wanted_by_inquisition" || t === "crippled_limb" || t === "shell_shocked" || t === "warp_scarred" || t === "chronic_toxins" || t === "notorious_ruthless" || t === "imperial_debt" ? " danger" : ""}`}
                >
                  {engine.formatBondTagLabel
                    ? engine.formatBondTagLabel(t, state.bonds, engine.TAG_LABELS, "colon", distantWorldName)
                    : engine.TAG_LABELS?.[t] || t}
                </li>
              );
            })
          )}
        </ul>
      </details>

      {((Array.isArray(state.memoryHooks) && state.memoryHooks.length > 0) ||
        (state.worldLedger && Object.keys(state.worldLedger).length > 0)) && (() => {
        const hooks = Array.isArray(state.memoryHooks) ? state.memoryHooks : [];
        const ledgerEntries = state.worldLedger ? Object.entries(state.worldLedger) : [];
        const ledgerTotal = ledgerEntries.reduce((acc, [, arr]) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
        return (
          <details id="dossier-memory-details" className="dossier-memory-details">
            <summary>
              각인된 기억과 성계 발자취 (기억 {hooks.length} · 발자취 {ledgerTotal})
            </summary>
            {hooks.length > 0 && (
              <div className="dossier-memory-group">
                <p className="dossier-memory-title">전투·수사 기억 고리</p>
                <ul className="dossier-memory-list">
                  {hooks.map((h) => (
                    <li key={h.id}>
                      <strong>{h.label}</strong> ({h.category}, +{h.bonus}%, 잔여 {h.usesLeft}회)
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ledgerTotal > 0 && (
              <div className="dossier-memory-group">
                <p className="dossier-memory-title">성계에 남긴 발자취</p>
                <ul className="dossier-memory-list">
                  {ledgerEntries.flatMap(([wId, arr]) =>
                    (Array.isArray(arr) ? arr : []).map((deed, idx) => (
                      <li key={`${wId}_${idx}`}>
                        <strong>{engine.getWorld(wId).name}</strong> ({engine.formatImperialYear(deed.year)}): {deed.summary}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </details>
        );
      })()}

      {glossaryRefs.length > 0 && (
        <nav
          id="dossier-glossary"
          className="dossier-glossary"
          aria-labelledby="heading-dossier-glossary"
        >
          <h3 id="heading-dossier-glossary" className="sub-panel-title">
            현재 상황 관련 개념 사전
          </h3>
          <ul className="dossier-glossary-list">
            {glossaryRefs.map((ref) => (
              <li key={ref.id}>
                <a
                  className="dossier-glossary-link"
                  href={withBase(`/glossary/#${ref.id}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ref.label} (새 탭)
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}
