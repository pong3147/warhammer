// Gate 9 (9A ~ 9I): 서사 정합성 불변량 통합 정본 QA 게이트 (CI 상시 승격)
// phase3Gate.mjs에서 이관된 9B·9C·9F·9I 단언 + 신규 9A·9D·9E·9G·9H 전수 검증
import { SUPERSEDE_TAG_RULES } from "../../src/engine/narrativeMemory.js";
import { ACQUIRED_TRAIT_EFFECTS } from "../../src/engine/statCaps.js";
import { runCoherenceSimGates } from "./coherenceSimGate.mjs";

const BANNED_TERMS = [
  /어뎁투스/g,
  /아비테스/g,
  /어드미니스트라툼/g,
  /인퀴지션/g,
  /스콜라 프로게니움/g,
  /임페리움 상투스/g,
  /키카트릭스/g,
  /배드압/g,
  /루그프트/g,
  /트라잔 발로리스/g,
  /로건 그림나르/g,
  /시기스문트/g,
  /캣찬 데블/g,
  /오크 노브/g,
  /크리그 데스 코어/g
];
const BANNED_SYMBOLS_RE = /[★↗←✓↑↓]/;

const ACQUIRED_NEG_SET = new Set(
  Object.entries(ACQUIRED_TRAIT_EFFECTS || {})
    .filter(([, meta]) => meta && meta.kind === "negative")
    .map(([k]) => k)
);
if (ACQUIRED_NEG_SET.size < 6) {
  throw new Error(`[coherenceGate] ACQUIRED_NEG_SET unexpectedly thin (${ACQUIRED_NEG_SET.size})`);
}

const FAIL_ALLOWED_SHARED_EXACT = new Set([
  "solemnace_debt",
  "sanctioned_psyker",
  "militarum",
  "imperial_military",
  "saint_mercy_aspect",
  "saint_wrath_aspect",
  "mark_khorne",
  "mark_tzeentch",
  "mark_nurgle",
  "mark_slaanesh",
  "bond_childhood_friend",
  "bond_guard_comrade",
  "bond_battle_brother",
  "bond_ordo_partner",
  "bond_void_companion",
  "bond_heretic_pact",
  "bond_comrade",
  "bond_mentor",
  "bond_rival",
  "bond_heir"
]);

const FAIL_STRUCTURAL_NO_FREEBIE_SET = new Set([
  "saint_mercy_aspect",
  "saint_wrath_aspect",
  "mark_khorne",
  "mark_tzeentch",
  "mark_nurgle",
  "mark_slaanesh",
  "bond_childhood_friend",
  "bond_guard_comrade",
  "bond_battle_brother",
  "bond_ordo_partner",
  "bond_void_companion",
  "bond_heretic_pact",
  "bond_comrade",
  "bond_mentor",
  "bond_rival",
  "bond_heir"
]);

function isAllowedSharedFailTag(tag) {
  if (!tag || typeof tag !== "string") return false;
  if (tag.startsWith("met_")) return true;
  if (tag.startsWith("scar_") || tag === "reckoning_ruined") return true;
  if (tag.endsWith("_survivor") || tag.endsWith("_scar")) return true;
  return FAIL_ALLOWED_SHARED_EXACT.has(tag);
}

function checkCleanText(owner, text, fail, gateCode = 3) {
  if (typeof text !== "string" || !text.trim()) {
    fail(gateCode, `Gate 9 empty/non-string text in ${owner}`);
    return;
  }
  for (const re of BANNED_TERMS) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) fail(3, `Gate 9 forbidden term "${m[0]}" in ${owner}`);
  }
  const sym = text.match(BANNED_SYMBOLS_RE);
  if (sym) fail(3, `Gate 9 decorative symbol "${sym[0]}" in ${owner}`);
}

function hasSubstantialFailCost(outcome) {
  if (!outcome || typeof outcome !== "object") return false;
  if (outcome.wounds && outcome.wounds < 0) return true;
  if (outcome.corruption && outcome.corruption > 0) return true;
  if (outcome.faith && outcome.faith < 0) return true;
  if (outcome.stats && Object.values(outcome.stats).some((v) => v < 0)) return true;
  if (outcome.reckoning && typeof outcome.reckoning === "object" && Object.values(outcome.reckoning).some((v) => v > 0)) return true;
  if (outcome.comradeDied) return true;
  if (
    Array.isArray(outcome.addTags) &&
    outcome.addTags.some(
      (t) =>
        ACQUIRED_NEG_SET.has(t) ||
        t.startsWith("scar_") ||
        t === "reckoning_ruined" ||
        t === "disowned_noble" ||
        t === "heretic"
    )
  ) {
    return true;
  }
  if (Array.isArray(outcome.removeTags) && outcome.removeTags.length > 0) return true;
  return false;
}

function buildCapabilityBanRegex(world) {
  const cap = world.capabilities || {};
  const parts = [];
  if (cap.urbanLevel === "none" || cap.urbanLevel === "outpost") {
    parts.push("하층\\s*하이브", "언더하이브", "상층\\s*첨탑", "임대료\\s*고지", "거주\\s*구역\\s*세입자", "배수로\\s*아래", "공업\\s*지구");
  }
  if (!cap.hasManufactorum) {
    parts.push("매뉴팩토룸", "압연\\s*라인", "주조\\s*용광로", "주조\\s*공장", "컨베이어\\s*벨트", "길드\\s*공방\\s*감독");
  }
  if (!cap.hasCivicMarkets) {
    parts.push("노점상", "장터\\s*골목", "시장\\s*한복판", "중고\\s*데이터\\s*슬레이트\\s*좌판", "임대료\\s*고지", "거주\\s*구역\\s*세입자");
  }
  if (cap.climate === "void") {
    parts.push("농작물", "추수", "밀밭", "방어선\\s*수문", "지표면\\s*행군");
  }
  if (world.id === "krieg") {
    parts.push("어머니(?!의\\s*품\\s*대신)", "아버지", "부모님", "자장가", "가족\\s*식탁", "가정식", "엄마", "아빠");
  }
  const uniq = [...new Set(parts)];
  return uniq.length ? new RegExp(uniq.join("|")) : null;
}

function hasTopLevelLocationLock(req) {
  if (!req || typeof req !== "object") return false;
  if (Array.isArray(req.anyWorlds) && req.anyWorlds.length > 0) return true;
  if (Array.isArray(req.anyHomeWorlds) && req.anyHomeWorlds.length > 0) return true;
  if (Array.isArray(req.anySegmenta) && req.anySegmenta.length > 0) return true;
  if (Array.isArray(req.anyWorldTags) && req.anyWorldTags.length > 0) return true;
  if (Array.isArray(req.or) && req.or.length > 0 && req.or.every((sub) => hasTopLevelLocationLock(sub))) {
    return true;
  }
  return false;
}

export async function runCoherenceGate({
  DATA,
  Engine,
  eventSourceByIndex,
  chronSourceByIndex,
  deepMode = false,
  fail
}) {
  const origRand = Math.random;
  const worldIdSet = new Set(DATA.WORLDS.map((w) => w.id));
  const allEvs = [
    ...DATA.EVENTS.map((ev, idx) => ({
      ev,
      src: (eventSourceByIndex && eventSourceByIndex[idx]) || ev.id,
      kind: "EV"
    })),
    ...DATA.TIMELINE.map((tl) => ({ ev: tl, src: `timeline:${tl.id}`, kind: "TL" }))
  ];

  try {
    // -------------------------------------------------------------------------
    // Gate 9I (정적): 전 899 사건 프레미스 <= 95자 · 전 2,820 선택지 요약 <= 80자 · 말줄임표 0건
    // -------------------------------------------------------------------------
    let premiseChecked = 0;
    let choiceSummaryChecked = 0;
    for (const { ev, src, kind } of allEvs) {
      const owner = `${src}#${ev.id}`;
      if (ev.logPremise !== undefined) {
        checkCleanText(`${owner}.logPremise`, ev.logPremise, fail, 3);
        const lp = String(ev.logPremise || "").trim();
        if (lp.length > 95) fail("9I", `logPremise > 95 chars (${lp.length}) in ${owner}`);
        if (/(\.\.\.|…)$/.test(lp)) fail("9I", `logPremise ends with ellipsis in ${owner}: ${lp}`);
      }
      const effPremise = Engine.extractEventPremise(ev.text || "", ev.logPremise || null);
      premiseChecked++;
      if (!effPremise) {
        fail("9I", `empty extractEventPremise in ${owner}`);
      } else {
        if (effPremise.length > 95) {
          fail("9I", `first-sentence premise > 95 chars (${effPremise.length}) without <=95 logPremise in ${owner}`);
        }
        if (/(\.\.\.|…)$/.test(effPremise)) {
          fail("9I", `premise has trailing ellipsis in ${owner}: ${effPremise}`);
        }
      }
      if (Array.isArray(ev.leadVariants)) {
        for (const [vi, lv] of ev.leadVariants.entries()) {
          if (!lv || typeof lv !== "object") continue;
          checkCleanText(`${owner}.leadVariants[${vi}].lead`, lv.lead || "", fail, 3);
          const combined = `${lv.lead || ""} ${ev.text || ""}`.trim();
          const lvPrem = Engine.extractEventPremise(combined, ev.logPremise || null);
          if (!lvPrem || lvPrem.length > 95 || /(\.\.\.|…)$/.test(lvPrem)) {
            fail("9I", `leadVariant[${vi}] premise invalid/over 95 chars (${(lvPrem || "").length}) in ${owner}: ${lvPrem}`);
          }
        }
      }
      if (Array.isArray(ev.textVariants)) {
        for (const [vi, tv] of ev.textVariants.entries()) {
          if (!tv || typeof tv !== "object") continue;
          checkCleanText(`${owner}.textVariants[${vi}].text`, tv.text || "", fail, 3);
          const tvPrem = Engine.extractEventPremise(tv.text || "", ev.logPremise || null);
          if (!tvPrem || tvPrem.length > 95 || /(\.\.\.|…)$/.test(tvPrem)) {
            fail("9I", `textVariant[${vi}] premise invalid/over 95 chars (${(tvPrem || "").length}) in ${owner}: ${tvPrem}`);
          }
        }
      }
      for (const [ci, ch] of (ev.choices || []).entries()) {
        const chOwner = `${owner}.c[${ci}]`;
        if (ch.logSummary !== undefined) {
          checkCleanText(`${chOwner}.logSummary`, ch.logSummary, fail, 3);
          const ls = String(ch.logSummary || "").trim();
          if (ls.length > 80) fail("9I", `logSummary > 80 chars (${ls.length}) in ${chOwner}`);
          if (/(\.\.\.|…)$/.test(ls)) fail("9I", `logSummary ends with ellipsis in ${chOwner}: ${ls}`);
        }
        const strippedLabel = String(ch.label || "")
          .replace(/^(?:\[[^\]]+\]\s*)+/, "")
          .trim();
        choiceSummaryChecked++;
        if (!ch.logSummary && strippedLabel.length > 80) {
          fail("9I", `choice label > 80 chars (${strippedLabel.length}) lacks ch.logSummary <= 80 in ${chOwner}`);
        }
      }
      if (kind === "TL") {
        if (ev.deployOffer !== undefined) {
          const dof = ev.deployOffer;
          if (!dof || typeof dof !== "object") {
            fail("9C", `invalid deployOffer in ${owner}`);
          } else {
            if (!dof.targetWorldId || !worldIdSet.has(dof.targetWorldId)) {
              fail("9C", `deployOffer invalid targetWorldId "${dof.targetWorldId}" in ${owner}`);
            }
            if (
              dof.targetSegmentum !== undefined &&
              !["solar", "obscurus", "ultima", "pacificus", "tempestus"].includes(dof.targetSegmentum)
            ) {
              fail("9C", `deployOffer invalid targetSegmentum "${dof.targetSegmentum}" in ${owner}`);
            }
            checkCleanText(`${owner}.deployOffer.offerTitle`, dof.offerTitle, fail, 3);
            checkCleanText(`${owner}.deployOffer.offerText`, dof.offerText, fail, 3);
            checkCleanText(`${owner}.deployOffer.acceptLabel`, dof.acceptLabel, fail, 3);
            checkCleanText(`${owner}.deployOffer.acceptText`, dof.acceptText, fail, 3);
            checkCleanText(`${owner}.deployOffer.declineLabel`, dof.declineLabel, fail, 3);
            if (!dof.declineEffect || typeof dof.declineEffect.text !== "string") {
              fail("9C", `deployOffer missing declineEffect.text in ${owner}`);
            } else {
              checkCleanText(`${owner}.deployOffer.declineEffect.text`, dof.declineEffect.text, fail, 3);
            }
          }
        } else if (
          ev.filter &&
          Array.isArray(ev.filter.or) &&
          ev.filter.or.some((sub) => Array.isArray(sub.anyWorlds)) &&
          ev.filter.or.some((sub) => Array.isArray(sub.anyTags) || Array.isArray(sub.anyCareers))
        ) {
          fail("9C", `TIMELINE ${ev.id} retains unguarded filter.or mixing anyWorlds and tags without deployOffer`);
        }
      }
    }

    // -------------------------------------------------------------------------
    // Gate 9B: 전 23행성 × 4서식지 대표 11직군 Capability-Lexical 계약 (누출 0건)
    // -------------------------------------------------------------------------
    const sampleCareers = [
      { id: "menial_worker", tags: [] },
      { id: "administratum", tags: ["administratum"] },
      { id: "astra_militarum", tags: ["militarum"] },
      { id: "ecclesiarchy_priest", tags: ["ecclesiarchy"] },
      { id: "underhive_ganger", tags: ["streetwise"] },
      { id: "guild_artisan", tags: [] },
      { id: "chaos_cultist", tags: ["heretic", "chaos_aligned"], corruption: 25 },
      { id: "rogue_trader", tags: ["rogue_trader", "noble"] },
      { id: "imperial_navy", tags: ["navy", "voidborn"] },
      { id: "tech_priest", tags: ["mechanicus"] },
      { id: "child", tags: [], age: 9 }
    ];
    let urbanLeaks = 0;
    let worldCapChecks = 0;
    for (const world of DATA.WORLDS) {
      const banRe = buildCapabilityBanRegex(world);
      if (!banRe) continue;
      for (const sc of sampleCareers) {
        worldCapChecks++;
        const st = Engine.createCharacter({
          mode: "custom",
          worldId: world.id,
          originId: "imperial_citizen",
          traitId: "none",
          eraId: world.id === "tanith" ? "eisenhorn" : "armageddon",
          gender: "male"
        });
        st.age = sc.age || 26;
        st.year = world.id === "tanith" ? 750 : 960;
        st.careerId = sc.id;
        if (sc.tags.length) st.tags = [...new Set([...st.tags, ...sc.tags])];
        if (sc.corruption) st.corruption = sc.corruption;

        for (const ch of DATA.CHRONICLES) {
          if (!Engine.checkReq(st, ch.req)) continue;
          const m = (ch.text || "").match(banRe);
          if (m) {
            urbanLeaks++;
            fail("9B", `Capability leak on ${world.id}/${sc.id} chronicle ${ch.id} [matched "${m[0]}"]`);
          }
        }
        for (const ev of DATA.EVENTS) {
          if (!Engine.checkReq(st, ev.req)) continue;
          const choiceTxts = (ev.choices || [])
            .filter((c) => !c.req || Engine.checkReq(st, c.req))
            .map((c) =>
              [
                c.label || "",
                (c.effect && c.effect.text) || "",
                (c.success && c.success.text) || "",
                (c.fail && c.fail.text) || "",
                (c.critSuccess && c.critSuccess.text) || "",
                (c.critFail && c.critFail.text) || ""
              ].join(" ")
            )
            .join(" ");
          const variantTxts = [];
          if (Array.isArray(ev.leadVariants)) {
            for (const lv of ev.leadVariants) {
              if (lv && typeof lv.lead === "string" && (!lv.req || Engine.checkReq(st, lv.req))) {
                variantTxts.push(lv.lead);
              }
            }
          }
          if (Array.isArray(ev.textVariants)) {
            for (const tv of ev.textVariants) {
              if (tv && typeof tv.text === "string" && (!tv.req || Engine.checkReq(st, tv.req))) {
                variantTxts.push(tv.text);
              }
            }
          }
          const txt = `${ev.title || ""} ${Engine.resolveEventText(ev, st)} ${variantTxts.join(" ")} ${choiceTxts}`;
          const m = txt.match(banRe);
          if (m) {
            urbanLeaks++;
            fail("9B", `Capability leak on ${world.id}/${sc.id} event ${ev.id} [matched "${m[0]}"]`);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // Gate 9C: 공간 연속성 · 고정 요새 지명 린터 · TIMELINE 3단계 왕복 · 네임드 잠금
    // (더 락 이동형 요새 수도원 및 '테라의 황제/카디아식/화성제' 단순 비유 제외)
    // -------------------------------------------------------------------------
    const FIXED_LANDMARK_RES = [
      { label: "Terra Palace", re: /황궁\s*(?:내부|회랑|정문|성벽|지하)|영원의\s*문/ },
      { label: "Fenris", re: /더\s*팽|펜리스\s*(?:궤도|설원|요새)/ },
      { label: "Baal", re: /바알\s*(?:요새|사막|궤도|본성)/ },
      { label: "Cadia", re: /카디아\s*(?:성채|카스르|궤도\s*요새)/ },
      { label: "Krieg", re: /크리그\s*지하|비타-움\s*배양실/ },
      { label: "Mars", re: /화성\s*(?:올림푸스|포지|적색\s*사막)/ },
      { label: "Macragge", re: /마크라그\s*(?:헤라\s*요새|수도|궤도)/ },
      { label: "Ophelia VII", re: /오펠리아\s*(?:콘벤트|대성당|시노드)/ },
      { label: "Necromunda", re: /네크로문다\s*(?:언더하이브|하이브\s*프라이무스)/ }
    ];
    let landmarkLeaks = 0;
    for (const ev of DATA.EVENTS) {
      const evLocked = hasTopLevelLocationLock(ev.req);
      if (!evLocked) {
        const body = `${ev.title || ""} ${ev.text || ""}`;
        for (const lp of FIXED_LANDMARK_RES) {
          const m = body.match(lp.re);
          if (m) {
            landmarkLeaks++;
            fail("9C", `Fixed-bastion landmark "${m[0]}" (${lp.label}) in event ${ev.id} lacks top-level location lock`);
          }
        }
      }
      if (Array.isArray(ev.leadVariants)) {
        for (const [vi, lv] of ev.leadVariants.entries()) {
          if (!lv || typeof lv !== "object" || evLocked || hasTopLevelLocationLock(lv.req)) continue;
          const body = String(lv.lead || "");
          for (const lp of FIXED_LANDMARK_RES) {
            const m = body.match(lp.re);
            if (m) {
              landmarkLeaks++;
              fail("9C", `Fixed-bastion landmark "${m[0]}" (${lp.label}) in event ${ev.id}.leadVariants[${vi}] lacks location lock`);
            }
          }
        }
      }
      if (Array.isArray(ev.textVariants)) {
        for (const [vi, tv] of ev.textVariants.entries()) {
          if (!tv || typeof tv !== "object" || evLocked || hasTopLevelLocationLock(tv.req)) continue;
          const body = String(tv.text || "");
          for (const lp of FIXED_LANDMARK_RES) {
            const m = body.match(lp.re);
            if (m) {
              landmarkLeaks++;
              fail("9C", `Fixed-bastion landmark "${m[0]}" (${lp.label}) in event ${ev.id}.textVariants[${vi}] lacks location lock`);
            }
          }
        }
      }
    }

    // TIMELINE 3단계 deployOffer 런타임 왕복 검증
    const runDeployRoundTrip = (opts) => {
      const st = Engine.createCharacter({
        mode: "custom",
        worldId: opts.startWorld,
        originId: opts.originId || "imperial_citizen",
        traitId: opts.traitId || "none",
        eraId: opts.eraId,
        gender: opts.gender || "male"
      });
      st.age = opts.age;
      st.birthYear = opts.year - opts.age;
      st.year = opts.year - 1;
      st.quarter = 3;
      st.careerId = opts.careerId;
      st.tags = [...new Set([...st.tags, ...(opts.tags || [])])];
      if (opts.corruption !== undefined) st.corruption = opts.corruption;
      if (opts.faith !== undefined) st.faith = opts.faith;
      st.seenTimeline = DATA.TIMELINE.filter((t) => t.year < opts.year).map((t) => t.id);
      const offerId = `dyn_tl_deploy_${opts.tlId}`;
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(st);
        if (st.pendingEvent && st.pendingEvent.id === offerId) break;
        st.pendingEvent = null;
      }
      if (!st.pendingEvent || st.pendingEvent.id !== offerId) {
        fail("9C", `${opts.label}: expected ${offerId} to fire`);
        return;
      }
      Engine.resolvePendingChoice(st, 0);
      if (st.worldId !== opts.targetWorld || (opts.targetSeg && st.segmentum !== opts.targetSeg) || st.pendingEvent?.id !== opts.tlId) {
        fail("9C", `${opts.label}: accept deploy mismatch (world=${st.worldId}, seg=${st.segmentum}, pending=${st.pendingEvent?.id})`);
        return;
      }
      const ui = st.pendingEvent.choices.findIndex((c) => !c.req);
      Engine.resolvePendingChoice(st, ui >= 0 ? ui : 0);
      if (st.worldId !== opts.targetWorld || st.deployReturn !== null) {
        fail("9C", `${opts.label}: deployed stay invariant failed (world=${st.worldId}, target=${opts.targetWorld}, ret=${JSON.stringify(st.deployReturn)})`);
      }
    };

    // Stage 1: 현지 아마겟돈 직접 조우
    {
      const armaSt = Engine.createCharacter({ mode: "custom", worldId: "armageddon", originId: "militarum_family", traitId: "none", eraId: "armageddon", gender: "male" });
      armaSt.age = 24; armaSt.birthYear = 998 - 24; armaSt.year = 997; armaSt.quarter = 3;
      armaSt.careerId = "astra_militarum"; armaSt.tags.push("militarum"); armaSt.stats.WP = 60;
      let directTl = false;
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(armaSt);
        if (armaSt.pendingEvent?.id === "tl_armageddon_3") { directTl = true; break; }
        armaSt.pendingEvent = null;
      }
      if (!directTl) fail("9C", "Stage 1 Armageddon local did not receive tl_armageddon_3 directly");
    }

    runDeployRoundTrip({ label: "tl_armageddon_3", tlId: "tl_armageddon_3", year: 998, eraId: "armageddon", age: 22, startWorld: "macragge", careerId: "astra_militarum", tags: ["militarum"], targetWorld: "armageddon" });
    runDeployRoundTrip({ label: "tl_sabbat_crusade", tlId: "tl_sabbat_crusade", year: 755, eraId: "eisenhorn", age: 22, startWorld: "terra", careerId: "astra_militarum", tags: ["militarum"], targetWorld: "voidborn", targetSeg: "pacificus" });
    runDeployRoundTrip({ label: "tl_plague_wars(chaos)", tlId: "tl_plague_wars", year: 1013, eraId: "indomitus", age: 120, startWorld: "necromunda", originId: "underhive_scum", careerId: "daemon_prince", tags: ["heretic", "chaos_aligned", "daemon_prince", "transhuman"], corruption: 95, faith: 0, targetWorld: "voidborn", targetSeg: "ultima" });
    runDeployRoundTrip({ label: "tl_vraks_siege", tlId: "tl_vraks_siege", year: 813, eraId: "eisenhorn", age: 22, startWorld: "ophelia7", originId: "schola_progenium", gender: "female", careerId: "adepta_sororitas", tags: ["sororitas"], targetWorld: "voidborn", targetSeg: "obscurus" });
    runDeployRoundTrip({ label: "tl_cain_valhalla", tlId: "tl_cain_valhalla", year: 931, eraId: "armageddon", age: 28, startWorld: "cadia", originId: "schola_progenium", careerId: "commissar", tags: ["commissar"], targetWorld: "voidborn", targetSeg: "ultima" });

    // Decline & Stage 3 rear civilian dispatch
    {
      const decSt = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      decSt.age = 22; decSt.birthYear = 998 - 22; decSt.year = 997; decSt.quarter = 3;
      decSt.careerId = "astra_militarum"; decSt.tags.push("militarum");
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(decSt);
        if (decSt.pendingEvent?.id === "dyn_tl_deploy_tl_armageddon_3") break;
        decSt.pendingEvent = null;
      }
      if (decSt.pendingEvent?.id === "dyn_tl_deploy_tl_armageddon_3") {
        Engine.resolvePendingChoice(decSt, 1);
        if (decSt.worldId !== "macragge" || decSt.pendingEvent !== null || !decSt.seenTimeline.includes("tl_armageddon_3")) {
          fail("9C", "deployOffer decline state invariant broken");
        }
      } else {
        fail("9C", "deployOffer decline test: dyn_tl_deploy_tl_armageddon_3 did not fire");
      }
      const rearSt = Engine.createCharacter({ mode: "custom", worldId: "generic_agri", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "female" });
      rearSt.segmentum = "pacificus";
      rearSt.age = 25; rearSt.birthYear = 998 - 25; rearSt.year = 997; rearSt.quarter = 3; rearSt.careerId = "menial_worker";
      rearSt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 998).map((t) => t.id);
      for (let q = 0; q < 4; q++) { Engine.advanceQuarter(rearSt); rearSt.pendingEvent = null; }
      if (!rearSt.heardNews.includes("tl_armageddon_3") || !rearSt.logs.some((l) => (l.badge === "은하 속보" || l.badge === "성역 속보") && l.text.includes("아마겟돈"))) {
        fail("9C", "Stage 3 rear civilian missing dispatchText for tl_armageddon_3");
      }
    }

    // 행성 고정 PDF 및 미인가 사이커 파견 차단 + 고정 요새 네임드 잠금
    for (const pdfW of ["baal", "macragge", "catachan", "krieg"]) {
      const pdfSt = Engine.createCharacter({ mode: "custom", worldId: pdfW, originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      pdfSt.age = 22; pdfSt.birthYear = 998 - 22; pdfSt.year = 997; pdfSt.quarter = 3;
      pdfSt.careerId = "pdf_trooper"; pdfSt.tags.push("militarum");
      pdfSt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 998).map((t) => t.id);
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(pdfSt);
        if (pdfSt.pendingEvent?.id === "dyn_tl_deploy_tl_armageddon_3") {
          fail("9C", `planet-bound pdf_trooper on ${pdfW} received deployOffer`);
          break;
        }
        pdfSt.pendingEvent = null;
      }
    }
    {
      const psySt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "psyker", eraId: "eisenhorn", gender: "male" });
      psySt.age = 24; psySt.birthYear = 345 - 24; psySt.year = 344; psySt.quarter = 3;
      psySt.careerId = "menial_worker"; psySt.tags = psySt.tags.filter((t) => t !== "sanctioned_psyker");
      psySt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 345).map((t) => t.id);
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(psySt);
        if (psySt.pendingEvent?.id === "dyn_tl_deploy_tl_eisenhorn_malleus") {
          fail("9C", "raw unsanctioned psyker received tl_eisenhorn_malleus deployOffer");
          break;
        }
        psySt.pendingEvent = null;
      }
    }

    const checkNamedEv = (id, validPatch, invalidWorlds) => {
      const ev = DATA.EVENTS.find((e) => e.id === id);
      if (!ev) { fail("9C", `missing named event ${id}`); return; }
      const okSt = Engine.createCharacter({ mode: "custom", worldId: validPatch.worldId, originId: "imperial_citizen", traitId: "none", eraId: validPatch.eraId, gender: "male" });
      Object.assign(okSt, validPatch);
      if (!Engine.checkReq(okSt, ev.req)) fail("9C", `named event ${id} rejected valid bastion ${validPatch.worldId}`);
      for (const badW of invalidWorlds) {
        const badSt = Engine.createCharacter({ mode: "custom", worldId: badW, originId: "imperial_citizen", traitId: "none", eraId: validPatch.eraId, gender: "male" });
        Object.assign(badSt, validPatch, { worldId: badW });
        if (Engine.checkReq(badSt, ev.req)) fail("9C", `fixed-bastion named event ${id} leaked onto ${badW}`);
      }
    };
    checkNamedEv("ev_named_valoris", { worldId: "terra", eraId: "indomitus", year: 1005, age: 30, careerId: "adeptus_custodes", tags: ["custodes", "hero_of_imperium"] }, ["catachan", "baal"]);
    checkNamedEv("ev_named_creed", { worldId: "cadia", eraId: "armageddon", year: 985, age: 24, careerId: "astra_militarum", tags: ["militarum"] }, ["terra", "macragge"]);
    checkNamedEv("ev_named_grimnar", { worldId: "fenris", eraId: "armageddon", year: 960, age: 40, careerId: "astartes_veteran", chapterId: "space_wolves", tags: ["astartes"] }, ["terra", "baal"]);

    // -------------------------------------------------------------------------
    // Gate 9D: Tier 4~5 필멸 엘리트 6인 품격 · 하위 배지 · 스콜라 · 오르도 · SUPERSEDE
    // -------------------------------------------------------------------------
    const elitePersonas = [
      { id: "inquisitor_t5", careerId: "inquisitor", worldId: "armageddon", originId: "schola_progenium", tags: ["inquisitor", "rosette", "ordo_hereticus"], age: 45 },
      { id: "governor_t5", careerId: "planetary_governor", worldId: "macragge", originId: "planetary_noble", tags: ["noble", "governor"], age: 48 },
      { id: "rt_t4", careerId: "rogue_trader", worldId: "voidborn", originId: "rogue_trader_scion", tags: ["rogue_trader", "noble", "voidborn"], age: 38 },
      { id: "general_t4", careerId: "militarum_general", worldId: "cadia", originId: "militarum_family", tags: ["militarum", "officer", "general"], age: 46 },
      { id: "archmagos_t5", careerId: "archmagos", worldId: "mars", originId: "mechanicus_menial", tags: ["mechanicus", "archmagos"], age: 95 },
      { id: "lord_commissar_t4", careerId: "lord_commissar", worldId: "armageddon", originId: "schola_progenium", tags: ["commissar"], age: 44 }
    ];
    // 플레이어가 배급 줄에 서거나 하층 잡역을 수행하는 시점 어휘 (폭동 진압/관찰 사건 ev_arbites_riot은 별도 문맥 제외)
    const ELITE_SELF_MENIAL_RE = /배급소에\s*줄|양철\s*식기|구걸|결근|사흘을\s*굶었다|화염방사기\s*잡역|교대\s*사이렌|배급\s*빵\s*두\s*덩이|하층\s*배수로\s*청소|폐기물\s*수거|시체\s*전분\s*배급\s*줄|노획물의\s*냉혹한\s*착복/;
    const SUB_BADGE_RE = /^\[(어콜라이트|신병|수습|견습|스콜라\s*생도|하층민|잡역)\]/;
    let eliteLeaks = 0;

    for (const difficulty of ["standard", "grimdark"]) {
      for (const el of elitePersonas) {
        const st = Engine.createCharacter({
          mode: "custom",
          difficulty,
          worldId: el.worldId,
          originId: el.originId,
          traitId: "none",
          eraId: "armageddon",
          gender: "male"
        });
        st.age = el.age;
        st.year = st.birthYear + st.age;
        st.careerId = el.careerId;
        st.tags = [...new Set([...st.tags, ...el.tags])];
        st.stats = { WS: 72, BS: 72, T: 72, Ag: 70, Int: 78, WP: 80, Fel: 75, Inf: 82 };

        for (const ev of DATA.EVENTS) {
          if (!Engine.checkReq(st, ev.req)) continue;
          const txt = `${ev.title || ""} ${Engine.resolveEventText(ev, st)}`;
          const m = txt.match(ELITE_SELF_MENIAL_RE);
          if (m) {
            eliteLeaks++;
            fail("9D", `Elite ${el.id}(${difficulty}) leaked menial event ${ev.id} [matched "${m[0]}"]`);
          }
        }
        for (const ch of DATA.CHRONICLES) {
          if (!Engine.checkReq(st, ch.req)) continue;
          const m = (ch.text || "").match(ELITE_SELF_MENIAL_RE);
          if (m) {
            eliteLeaks++;
            fail("9D", `Elite ${el.id}(${difficulty}) leaked menial chronicle ${ch.id} [matched "${m[0]}"]`);
          }
          if (ch.badge && SUB_BADGE_RE.test(`[${ch.badge}]`)) {
            eliteLeaks++;
            fail("9D", `Elite ${el.id}(${difficulty}) leaked junior badge [${ch.badge}] in ${ch.id}`);
          }
        }
      }
    }

    // 스콜라 14세 자동 배정 · SUPERSEDE_TAG_RULES 무결성
    {
      const schSt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "schola_progenium", traitId: "none", eraId: "armageddon", gender: "female" });
      schSt.age = 13; schSt.year = schSt.birthYear + 13; schSt.quarter = 3;
      Engine.advanceQuarter(schSt);
      if (schSt.careerId === "menial_worker" || schSt.careerId !== "schola_cadet") {
        fail("9D", `schola_progenium at age 14 expected schola_cadet, got ${schSt.careerId}`);
      }
      if (!SUPERSEDE_TAG_RULES || Object.keys(SUPERSEDE_TAG_RULES).length < 20) {
        fail("9D", `SUPERSEDE_TAG_RULES unexpectedly thin (${Object.keys(SUPERSEDE_TAG_RULES || {}).length})`);
      }
    }

    // -------------------------------------------------------------------------
    // Gate 9F: 진짜 실패 Fail Valence (무피해 양성 보상 0 · 금지 공유 태그 0 · 런타임 억제)
    // -------------------------------------------------------------------------
    let failChecked = 0;
    for (const { ev, src } of allEvs) {
      for (const [ci, ch] of (ev.choices || []).entries()) {
        if (!ch.fail || ch.fail.instantDeath || ch.fail.trialFailFor) continue;
        failChecked++;
        const f = ch.fail;
        const hasHarm = hasSubstantialFailCost(f);
        const hasPosStat = Boolean(f.stats && Object.values(f.stats).some((v) => v > 0));
        const hasTag = Boolean(Array.isArray(f.addTags) && f.addTags.length > 0);
        if ((hasPosStat || hasTag) && !hasHarm) {
          fail("9F", `harmless positive fail outcome in ${src}#${ev.id}.c[${ci}]`);
        }
        const succTags = new Set([
          ...((ch.success && ch.success.addTags) || []),
          ...((ch.critSuccess && ch.critSuccess.addTags) || [])
        ]);
        for (const ft of Array.isArray(f.addTags) ? f.addTags : []) {
          if (!succTags.has(ft)) continue;
          if (!isAllowedSharedFailTag(ft)) {
            fail("9F", `forbidden shared fail.addTags "${ft}" in ${src}#${ev.id}.c[${ci}]`);
          } else if (!hasHarm) {
            fail("9F", `shared fail tag "${ft}" lacks real cost in ${src}#${ev.id}.c[${ci}]`);
          } else if (FAIL_STRUCTURAL_NO_FREEBIE_SET.has(ft) && hasPosStat) {
            fail("9F", `structural shared fail tag "${ft}" has positive stats on fail in ${src}#${ev.id}.c[${ci}]`);
          }
        }
      }
    }

    {
      const gSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      gSt.age = 22;
      const wpBefore = gSt.stats.WP;
      gSt.pendingEvent = {
        id: "ev_g9f_guard_harmless",
        title: "테스트 가드",
        text: "가드 검증 사건.",
        choices: [{ label: "판정", check: { stat: "WP", diff: -20 }, success: { text: "성공", stats: { WP: 5 } }, fail: { text: "실패", stats: { WP: 5 } } }]
      };
      Math.random = () => 0.99;
      Engine.resolvePendingChoice(gSt, 0);
      if (gSt.stats.WP !== wpBefore) fail("9F", `runtime fail guard allowed positive gain without cost (${wpBefore} -> ${gSt.stats.WP})`);

      const wpBeforeHurt = gSt.stats.WP;
      gSt.pendingEvent = {
        id: "ev_g9f_guard_hurt",
        title: "테스트 피해",
        text: "피해 실패 검증.",
        choices: [{ label: "판정", check: { stat: "WP", diff: -20 }, success: { text: "성공", stats: { WP: 5 } }, fail: { text: "부상 실패", wounds: -10, stats: { WP: -2 } } }]
      };
      Engine.resolvePendingChoice(gSt, 0);
      if (gSt.stats.WP >= wpBeforeHurt || gSt.wounds >= gSt.maxWounds) fail("9F", "runtime fail guard corrupted injured penalty fail");
    }

    console.log(
      `[Gate 9B/9C/9D/9F/9I] 9B(23w×11c=${worldCapChecks}, leaks=${urbanLeaks}) | ` +
      `9C(landmarkLeaks=${landmarkLeaks}, 5 round-trips OK) | 9D(6 elites×2, leaks=${eliteLeaks}) | ` +
      `9F(fails=${failChecked}) | 9I(premises=${premiseChecked}, choices=${choiceSummaryChecked})`
    );
  } finally {
    Math.random = origRand;
  }

  runCoherenceSimGates({ DATA, Engine, deepMode, fail });
}
