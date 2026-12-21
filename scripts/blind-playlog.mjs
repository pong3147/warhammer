#!/usr/bin/env node
/**
 * 1 / QUADRILLION : IMPERIALIS VITA — 6종 아키타입 비치트 실전 블라인드 로그 추출 · 5대 불변량 검증 도구
 *
 * 공개 엔진 API만 사용해(직접 careerId 대입·스탯 조작·치트 금지) 6종 아키타입을 완주하고,
 * 모순 · 텔레포트 · 중복 루프 · 자해 행동 · 절단 5대 불변량을 자동 검증한다.
 *
 * 실행:
 *   node scripts/blind-playlog.mjs                  # 6종 완주 + 5대 불변량 자동 감사
 *   node scripts/blind-playlog.mjs --out=<dir>      # 6종 전문 텍스트(<dir>/<id>.txt) 추가 출력
 */
import fs from "node:fs";
import path from "node:path";
import { loadNodeImperiumRuntime } from "./_loadNodeData.mjs";
import { ACQUIRED_TRAIT_EFFECTS } from "../src/engine/statCaps.js";

const outArg = process.argv.find((a) => a.startsWith("--out="));
const OUT_DIR = outArg ? path.resolve(outArg.slice("--out=".length)) : null;

const { DATA, Engine } = await loadNodeImperiumRuntime();
const worldById = new Map(DATA.WORLDS.map((w) => [w.id, w]));
const careerById = new Map(DATA.CAREERS.map((c) => [c.id, c]));

const POS_TRAITS = new Set(
  Object.values(ACQUIRED_TRAIT_EFFECTS)
    .filter((t) => t.kind === "positive")
    .map((t) => t.key)
);
const NEG_TRAITS = new Set(
  Object.values(ACQUIRED_TRAIT_EFFECTS)
    .filter((t) => t.kind === "negative")
    .map((t) => t.key)
);
const KRIEG_FAMILY_RE = /어머니(?!의\s*품\s*대신)|아버지|부모님|자장가|가족\s*식탁|가정식|엄마|아빠/;

const ARCHETYPES = [
  {
    id: "01_catachan_psyker_inquisitor",
    label: "카타찬 사이커 → 공인 사이커/심문소 → 이단심문관 (50세+)",
    seed: 1,
    config: {
      mode: "custom",
      difficulty: "standard",
      worldId: "catachan",
      originId: "imperial_citizen",
      traitId: "psyker",
      eraId: "armageddon",
      gender: "female",
      customName: "네리사 울프슨"
    },
    focusPlan: (st) => (st.age < 22 ? "lore" : "politics"),
    preferCareers: ["lord_inquisitor", "inquisitor", "inquisition_interrogator", "inquisition_acolyte", "sanctioned_psyker", "militarum_officer", "astra_militarum"],
    preferActions: ["black_ship_surrender", "rejuvenat", "penance", "faction_duty"],
    goalCheck: (st) =>
      st.age >= 50 &&
      (st.careerHistory.includes("inquisitor") || st.careerHistory.includes("lord_inquisitor"))
  },
  {
    id: "02_krieg_guardsman",
    label: "크리그 가드맨 (단명 전선 · 비타-움 정합성)",
    seed: 108,
    config: {
      mode: "custom",
      difficulty: "grimdark",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    },
    focusPlan: () => "combat",
    preferCareers: ["militarum_general", "militarum_officer", "astra_militarum"],
    preferActions: ["faction_duty"],
    goalCheck: (st) => st.homeWorldId === "krieg" && (st.careerId.startsWith("militarum") || st.careerId === "astra_militarum")
  },
  {
    id: "03_ophelia_sororitas_clergy",
    label: "오펠리아 VII 수녀/성직자",
    seed: 1,
    config: {
      mode: "custom",
      difficulty: "standard",
      worldId: "ophelia7",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "female"
    },
    focusPlan: () => "faith",
    preferCareers: ["abbess_sanctorum", "canoness", "sororitas_celestian", "adepta_sororitas", "ecclesiarchy_cardinal", "ministorum_confessor", "ecclesiarchy_priest", "schola_cadet"],
    preferActions: ["penance", "faction_duty", "rejuvenat"],
    goalCheck: (st) =>
      st.age >= 45 &&
      ["adepta_sororitas", "sororitas_celestian", "canoness", "abbess_sanctorum", "ecclesiarchy_priest", "ministorum_confessor", "ecclesiarchy_cardinal"].includes(st.careerId)
  },
  {
    id: "04_necromunda_underhive_chaos",
    label: "네크로문다 하층민 → 갱단/카오스",
    seed: 18187,
    config: {
      mode: "custom",
      difficulty: "grimdark",
      worldId: "necromunda",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    },
    focusPlan: () => "forbidden",
    preferCareers: ["daemon_prince", "chaos_lord", "chaos_champion", "chaos_cultist", "hive_crime_lord", "underhive_ganger"],
    preferActions: ["faction_duty"],
    goalCheck: (st) =>
      st.age >= 30 &&
      (st.careerHistory.includes("chaos_cultist") || st.careerHistory.includes("chaos_champion"))
  },
  {
    id: "05_macragge_noble_rejuvenat",
    label: "마크라그 귀족 → 리주버냇 고위직 (180~220세+)",
    seed: 16,
    config: {
      mode: "custom",
      difficulty: "standard",
      worldId: "macragge",
      originId: "planetary_noble",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    },
    focusPlan: (st) => (st.age < 35 ? "politics" : "survival"),
    preferCareers: ["sector_lord", "planetary_governor", "rogue_trader", "lord_inquisitor", "inquisitor", "inquisition_interrogator", "admin_departmento_head", "administratum"],
    preferActions: ["rejuvenat", "augmetics", "faction_duty", "penance"],
    goalCheck: (st) => (st.rejuvenatCount || 0) >= 2 && st.age >= 180 && (careerById.get(st.careerId)?.tier || 0) >= 3
  },
  {
    id: "06_astartes_centenarian_m42",
    label: "아스타르테스 초장수 (M42+ 포스트-캐논 은하 위기)",
    seed: 59,
    config: {
      mode: "custom",
      difficulty: "standard",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    },
    focusPlan: () => "combat",
    preferCareers: ["chapter_master", "astartes_captain", "astartes_veteran", "astartes_brother", "astartes_scout"],
    preferActions: ["faction_duty", "retire_honorable"],
    goalCheck: (st) =>
      st.careerHistory.some((cid) => cid.startsWith("astartes_")) &&
      st.age >= 350 &&
      (Boolean(st.activeEpoch) || (st.logs || []).some((l) => l.badge === "은하 위기 속보"))
  }
];

function makeSeededRand(seedInit) {
  let seed = seedInit >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

function chooseOptionHeuristic(st, arch) {
  const choices = (st.pendingEvent && st.pendingEvent.choices) || [];
  let bestIdx = -1;
  let bestScore = -99999;

  for (let i = 0; i < choices.length; i++) {
    const ch = choices[i];
    if (!Engine.checkReq(st, ch.req)) continue;

    let sc = 0;
    const label = String(ch.label || "");
    const eff = ch.effect || {};
    const succ = ch.success || {};

    // 치명적 자살 선택 회피
    if (eff.instantDeath) sc -= 10000;

    // 아키타입 지향 선택지 우대
    if (arch.id.includes("chaos")) {
      if ((eff.corruption || 0) > 0 || (succ.corruption || 0) > 0) sc += 45;
      if ((eff.addTags || []).some((t) => t === "heretic" || t === "chaos_aligned")) sc += 60;
    } else if (arch.id.includes("psyker_inquisitor")) {
      if (label.includes("검은 함선") || label.includes("영혼 결속") || label.includes("이단심문") || label.includes("오르도")) sc += 90;
      if (eff.forceCareer && arch.preferCareers.includes(eff.forceCareer)) sc += 120;
    } else if (arch.id.includes("astartes")) {
      if (label.includes("아스타르테스") || label.includes("울트라마린") || label.includes("진시드") || label.includes("네오파이트")) sc += 120;
      if (eff.forceCareer && String(eff.forceCareer).startsWith("astartes_")) sc += 140;
    } else if (arch.id.includes("sororitas")) {
      if (label.includes("소로리타스") || label.includes("수녀") || label.includes("국교") || label.includes("신앙")) sc += 80;
      if ((eff.faith || 0) > 0 || (succ.faith || 0) > 0 || (eff.align?.dogmatic || 0) > 0 || (succ.align?.dogmatic || 0) > 0) sc += 20;
      if ((eff.align?.ruthless || 0) > 0 && !(eff.align?.dogmatic || 0) && !(eff.faith || 0)) sc -= 25;
    } else if (arch.id.includes("krieg")) {
      if ((eff.faith || 0) > 0 || (succ.faith || 0) > 0 || (eff.align?.dogmatic || 0) > 0 || (succ.align?.dogmatic || 0) > 0) sc += 20;
      if ((eff.align?.ruthless || 0) > 0 && !(eff.align?.dogmatic || 0) && !(eff.faith || 0)) sc -= 25;
    } else if (arch.id.includes("macragge_noble")) {
      if (label.includes("리주버냇") || label.includes("총독") || label.includes("귀족") || label.includes("행정")) sc += 60;
    }

    // 파견 수락 우대 (현장 경험 풍부화)
    if (st.pendingEvent.isTimelineDeployOffer && i === 0) sc += 30;
    // 동적 승급 제안: 아키타입 선호 직군만 수락 (정체성 유지)
    const isOffer =
      Boolean(st.pendingEvent.isCareerOffer) ||
      String(st.pendingEvent.id || "").startsWith("dyn_career_offer_");
    if (isOffer) {
      const offerCareerId =
        st.pendingEvent.offeredCareerId ||
        (eff && (eff.acceptCareerOffer || eff.forceCareer)) ||
        (succ && (succ.acceptCareerOffer || succ.forceCareer)) ||
        null;
      const matchesPref =
        offerCareerId && arch.preferCareers.includes(offerCareerId);
      if (i === 0 && matchesPref) sc += 160;
      else if (i === 0 && !matchesPref) sc -= 120;
      else if (i === 1 && !matchesPref) sc += 40;
    }

    if (ch.check) {
      const prev = Engine.computeCheckPreview(st, ch.check);
      sc += prev.target * 0.6;
    } else {
      sc += 35 + ((eff.wounds || 0) < 0 ? eff.wounds * 1.5 : 0);
    }

    if (sc > bestScore) {
      bestScore = sc;
      bestIdx = i;
    }
  }
  const fallback = choices.findIndex((c) => !c.req);
  return bestIdx >= 0 ? bestIdx : fallback >= 0 ? fallback : 0;
}

function runSingleLife(arch, seed) {
  const origRand = Math.random;
  Math.random = makeSeededRand(seed);
  const anomalies = {
    contradictions: [],
    teleports: [],
    duplicateLoops: [],
    selfHarmActions: [],
    truncations: []
  };
  let lastWorld = null;
  let dutyCalls = 0;

  try {
    const st = Engine.createCharacter(arch.config);
    lastWorld = st.worldId;
    let steps = 0;
    let lastDutyAge = -10;
    let lastRejuvAge = -10;
    let lastAugmeticsAge = -10;
    let lastPenanceAge = -10;
    let lastBlackShipAge = -10;
    let retiredTriggered = false;

    while (st.alive && steps < 1800) {
      steps++;
      st.focus = arch.focusPlan(st);

      // 비치트 자율 행동: 연례/주기적으로 공개 API만 호출
      if (!st.pendingEvent && st.age >= 14) {
        const opts = Engine.getContextualOptions(st);
        const curTier = careerById.get(st.careerId)?.tier || 0;

        // 1) 선호 직군 전직/승급 시도
        if (!(opts.manualCareerCooldownLeft > 0)) {
          const unlocked = opts.unlockedCareers || [];
          let targetCareer = null;
          for (const prefId of arch.preferCareers) {
            const match = unlocked.find((c) => {
              if (c.id !== prefId || c.id === st.careerId) return false;
              const retryAt = (opts.careerRetryAfter || {})[c.id] || 0;
              return retryAt <= st.year && ((c.tier || 0) >= curTier || arch.id.includes("chaos"));
            });
            if (match) {
              targetCareer = match;
              break;
            }
          }
          if (targetCareer) {
            Engine.attemptCareerChange(st, targetCareer.id);
            while (st.alive && st.pendingEvent) {
              Engine.resolvePendingChoice(st, chooseOptionHeuristic(st, arch));
            }
          }
        }

        // 2) 선호 특수 행동 호출 (리주버냇 · 블랙 쉽 · 정화 · 의체 · 직군 임무)
        if (st.alive && !st.pendingEvent) {
          const avail = (opts.actions || []).filter((a) => !a.disabled);
          if (
            arch.preferActions.includes("black_ship_surrender") &&
            st.age - lastBlackShipAge >= 8 &&
            avail.some((a) => a.id === "black_ship_surrender")
          ) {
            lastBlackShipAge = st.age;
            Engine.performAction(st, "black_ship_surrender");
          } else if (
            arch.preferActions.includes("rejuvenat") &&
            st.age >= 50 &&
            st.age - lastRejuvAge >= 12 &&
            avail.some((a) => a.id === "rejuvenat")
          ) {
            lastRejuvAge = st.age;
            Engine.performAction(st, "rejuvenat");
          } else if (
            arch.preferActions.includes("augmetics") &&
            st.age >= 35 &&
            st.age - lastAugmeticsAge >= 18 &&
            avail.some((a) => a.id === "augmetics")
          ) {
            lastAugmeticsAge = st.age;
            Engine.performAction(st, "augmetics");
          } else if (
            arch.preferActions.includes("penance") &&
            (st.corruption >= 18 || st.tags.includes("warp_scarred") || st.tags.includes("shell_shocked")) &&
            st.age - lastPenanceAge >= 6 &&
            avail.some((a) => a.id === "penance")
          ) {
            lastPenanceAge = st.age;
            Engine.performAction(st, "penance");
          } else if (
            arch.preferActions.includes("faction_duty") &&
            st.age - lastDutyAge >= 12 &&
            avail.some((a) => a.id === "faction_duty")
          ) {
            lastDutyAge = st.age;
            const beforeW = st.wounds;
            const beforeC = st.corruption;
            const beforeF = st.faith || 0;
            const beforePrep = Boolean(st.preparedCheck);
            const beforeStatsSum = Object.values(st.stats || {}).reduce((s, v) => s + (Number(v) || 0), 0);
            const res = Engine.performAction(st, "faction_duty");
            if (res && res.ok) {
              dutyCalls++;
              const afterStatsSum = Object.values(st.stats || {}).reduce((s, v) => s + (Number(v) || 0), 0);
              const hasPositiveGain =
                afterStatsSum > beforeStatsSum ||
                (st.faith || 0) > beforeF ||
                (!beforePrep && Boolean(st.preparedCheck));
              if (!st.pendingEvent && (st.wounds < beforeW || st.corruption > beforeC) && !hasPositiveGain) {
                anomalies.selfHarmActions.push(`age ${st.age}: faction_duty pure self-harm`);
              }
            }
          } else if (
            arch.id === "06_astartes_centenarian_m42" &&
            st.age >= 420 &&
            !retiredTriggered &&
            avail.some((a) => a.id === "retire_honorable")
          ) {
            retiredTriggered = true;
            Engine.performAction(st, "retire_honorable");
            if (st.pendingEvent) {
              Engine.resolvePendingChoice(st, 0);
            }
          }
          while (st.alive && st.pendingEvent) {
            Engine.resolvePendingChoice(st, chooseOptionHeuristic(st, arch));
          }
        }
      }

      if (!st.alive) break;
      const worldBefore = st.worldId;
      Engine.advanceQuarter(st);
      while (st.alive && st.pendingEvent) {
        const pe = st.pendingEvent;
        if (pe.isTimeline && pe.year && !st.worldId) {
          anomalies.teleports.push(`age ${st.age}: missing worldId during ${pe.id}`);
        }
        Engine.resolvePendingChoice(st, chooseOptionHeuristic(st, arch));
      }
      if (st.worldId !== worldBefore && !worldById.has(st.worldId)) {
        anomalies.teleports.push(`age ${st.age}: invalid world transition ${worldBefore} -> ${st.worldId}`);
      }
      lastWorld = st.worldId;
      if (arch.id === "05_macragge_noble_rejuvenat" && st.age >= 235) break;
      if (arch.id === "06_astartes_centenarian_m42" && st.age >= 425) break;
    }

    // 5대 불변량 자동 감사
    const orderedLogs = [...(st.logs || [])].reverse();
    const seenChronText = new Map();
    const eventTitleAges = new Map();
    let prevEvTitle = null;
    let consecEvCount = 0;
    const flaggedLoopTitles = new Set();
    for (const l of orderedLogs) {
      const txt = String(l.text || "");
      if (l.eventPremise && /(\.\.\.|…)$/.test(String(l.eventPremise).trim())) {
        anomalies.truncations.push(`age ${l.age}: premise ellipsis "${l.eventPremise}"`);
      }
      if (l.choiceSummary && /(\.\.\.|…)$/.test(String(l.choiceSummary).trim())) {
        anomalies.truncations.push(`age ${l.age}: choice ellipsis "${l.choiceSummary}"`);
      }
      if (/\{bond_[^}]*\}/i.test(txt)) {
        anomalies.contradictions.push(`age ${l.age}: raw bond token in "${txt.slice(0, 60)}"`);
      }
      if (arch.id === "02_krieg_guardsman" && KRIEG_FAMILY_RE.test(txt)) {
        anomalies.contradictions.push(`age ${l.age}: krieg family leak in "${txt.slice(0, 60)}"`);
      }
      if (
        l.kind === "chronicle" ||
        l.kind === "chronicle-grim" ||
        (l.kind === "normal" && l.badge === "일상 기록")
      ) {
        const cnt = (seenChronText.get(txt) || 0) + 1;
        seenChronText.set(txt, cnt);
        if (cnt >= 3) {
          anomalies.duplicateLoops.push(`age ${l.age}: chronicle repeated ${cnt}x "${txt.slice(0, 48)}"`);
        }
      }
      if (l.eventTitle && !String(l.eventTitle).includes("[직군 임무]")) {
        const et = String(l.eventTitle);
        if (et === prevEvTitle) {
          consecEvCount++;
        } else {
          prevEvTitle = et;
          consecEvCount = 1;
        }
        if (consecEvCount >= 3 && !flaggedLoopTitles.has(`consec:${et}`)) {
          flaggedLoopTitles.add(`consec:${et}`);
          anomalies.duplicateLoops.push(`age ${l.age}: event "${et}" repeated ${consecEvCount} consecutive events`);
        }
        const ages = (eventTitleAges.get(et) || []).filter((a) => (l.age || 0) - a <= 10);
        ages.push(l.age || 0);
        eventTitleAges.set(et, ages);
        if (ages.length >= 4 && !flaggedLoopTitles.has(`span:${et}`)) {
          flaggedLoopTitles.add(`span:${et}`);
          anomalies.duplicateLoops.push(`age ${l.age}: event "${et}" repeated ${ages.length}x within 10 years`);
        }
      }
    }
    const ghostMet = (st.metCharacters || []).filter(
      (cid) => !(st.directMetCharacters || []).includes(cid)
    );
    if (ghostMet.length > 0) {
      anomalies.contradictions.push(`ghost metCharacters: ${ghostMet.join(",")}`);
    }
    if ((st.worldId || "") === "" || !worldById.has(lastWorld)) {
      anomalies.teleports.push(`invalid final worldId ${st.worldId}`);
    }

    const grade = Engine.evaluateLifeGrade(st);
    const posTraits = (st.tags || []).filter((t) => POS_TRAITS.has(t));
    const negTraits = (st.tags || []).filter((t) => NEG_TRAITS.has(t));

    return {
      arch,
      seed,
      st,
      orderedLogs,
      grade,
      posTraits,
      negTraits,
      dutyCalls,
      anomalies,
      goalMet: arch.goalCheck(st),
      totalAnomalies:
        anomalies.contradictions.length +
        anomalies.teleports.length +
        anomalies.duplicateLoops.length +
        anomalies.selfHarmActions.length +
        anomalies.truncations.length
    };
  } finally {
    Math.random = origRand;
  }
}

function formatPlaylog(res) {
  const { arch, seed, st, orderedLogs, grade, posTraits, negTraits, dutyCalls, anomalies } = res;
  const lines = [
    `=== BLIND PLAYLOG: ${arch.id} ===`,
    `아키타입: ${arch.label}`,
    `시드: ${seed} | 난이도: ${st.difficulty} | 이름: ${st.name}`,
    `모성: ${worldById.get(st.homeWorldId)?.name || st.homeWorldId} (${st.homeWorldId}) -> 최종: ${worldById.get(st.worldId)?.name || st.worldId} (${st.worldId})`,
    `생애: ${Engine.formatImperialYear(st.birthYear)} ~ ${Engine.formatImperialYear(st.year)} (향년 ${st.age}세 | 생존=${st.alive})`,
    `최종 직군: ${careerById.get(st.careerId)?.name || st.careerId} (${st.careerId}) | 궤적: ${(st.careerHistory || []).join(" -> ")}`,
    `생애 등급: ${grade.title || grade.grade || "완료"} | 사인: ${st.deathCause || "(시뮬레이션 상한 도달)"}`,
    `스탯: ${Object.entries(st.stats || {}).map(([k, v]) => `${k}:${v}`).join(" ")} | 신앙:${st.faith} 오염:${st.corruption}`,
    `리주버냇: ${st.rejuvenatCount || 0}회 | 직군임무: ${dutyCalls}회 | 활성아크: ${(st.activeArcs || []).length} | 완결아크: ${(st.completedArcs || []).length}`,
    `후천 긍정: ${posTraits.join(", ") || "없음"} | 후천 부정: ${negTraits.join(", ") || "없음"}`,
    `네임드 조우: ${(st.metCharacters || []).join(", ") || "없음"} | 방문 행성: ${Object.keys(st.worldVisits || {}).join(", ")}`,
    `5대 불변량: 모순=${anomalies.contradictions.length}, 텔레포트=${anomalies.teleports.length}, 중복루프=${anomalies.duplicateLoops.length}, 자해=${anomalies.selfHarmActions.length}, 절단=${anomalies.truncations.length}`,
    "",
    `--- 연대기 전문 (${orderedLogs.length}건) ---`
  ];
  for (const l of orderedLogs) {
    const badge = l.badge ? `[${l.badge}] ` : "";
    const evTag = l.eventTitle ? `(${l.eventTitle}) ` : "";
    lines.push(`${l.year} (${l.age}세) ${badge}${evTag}${l.text}`);
    if (l.eventPremise) lines.push(`  상황: ${l.eventPremise}`);
    if (l.choiceSummary) lines.push(`  선택: "${l.choiceSummary}"`);
    if (l.deltaText) lines.push(`  변화: ${l.deltaText}`);
  }
  return lines.join("\n") + "\n";
}

if (OUT_DIR) fs.mkdirSync(OUT_DIR, { recursive: true });

let totalErrors = 0;
console.log("=== 1 / QUADRILLION : IMPERIALIS VITA — 6-Archetype Blind Playlog Audit ===");
for (const arch of ARCHETYPES) {
  const res = runSingleLife(arch, arch.seed);
  if (OUT_DIR) {
    fs.writeFileSync(path.join(OUT_DIR, `${arch.id}.txt`), formatPlaylog(res), "utf8");
  }
  const st = res.st;
  const flag = res.totalAnomalies === 0 ? "OK" : "FAIL";
  console.log(
    `[${flag}] ${arch.id.padEnd(30)} age=${String(st.age).padStart(3)} career=${st.careerId.padEnd(20)} ` +
    `goal=${res.goalMet ? "YES" : "NO "} logs=${String(res.orderedLogs.length).padStart(3)} ` +
    `rejuv=${st.rejuvenatCount || 0} duties=${res.dutyCalls} named=${(st.metCharacters || []).length} ` +
    `pos=${res.posTraits.length} neg=${res.negTraits.length} ` +
    `anomalies(c=${res.anomalies.contradictions.length},t=${res.anomalies.teleports.length},d=${res.anomalies.duplicateLoops.length},h=${res.anomalies.selfHarmActions.length},x=${res.anomalies.truncations.length})`
  );
  for (const [k, list] of Object.entries(res.anomalies)) {
    for (const msg of list) console.error(`  ERROR [${arch.id}/${k}] ${msg}`);
  }
  if (!res.goalMet) {
    console.warn(`  WARN [${arch.id}/goal] archetype goal not met (career=${st.careerId}, age=${st.age}, alive=${st.alive})`);
  }
  totalErrors += res.totalAnomalies;
}

if (OUT_DIR) console.log(`Exported 6 blind playlogs to ${OUT_DIR}`);
if (totalErrors > 0) {
  console.error(`BLIND PLAYLOG AUDIT FAILED: ${totalErrors} anomaly(s) detected.`);
  process.exit(1);
}
console.log("ALL 6 BLIND PLAYLOGS PASSED 5 INVARIANTS (0 CONTRADICTIONS, 0 TELEPORTS, 0 DUPLICATE LOOPS, 0 SELF-HARM, 0 TRUNCATIONS).");
