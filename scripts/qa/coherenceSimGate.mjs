// Gate 9 (9A · 9E · 9G · 9H): 시뮬레이션 기반 서사 정합성 불변량 QA 스위트
import {
  NAMED_COOLDOWN_YEARS,
  getNamedEncounterBudget,
  isChronicleAlignBlocked
} from "../../src/engine/narrativeMemory.js";

import { ACQUIRED_TRAIT_EFFECTS } from "../../src/engine/statCaps.js";

const POS_ACQUIRED_TRAITS = new Set(
  Object.values(ACQUIRED_TRAIT_EFFECTS)
    .filter((t) => t.kind === "positive")
    .map((t) => t.key)
);

const NEG_ACQUIRED_TRAITS = new Set(
  Object.values(ACQUIRED_TRAIT_EFFECTS)
    .filter((t) => t.kind === "negative")
    .map((t) => t.key)
);

function makeSeededRand(seedInit) {
  let seed = seedInit >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

function pickSmartChoice(Engine, st) {
  const choices = (st.pendingEvent && st.pendingEvent.choices) || [];
  let bestIdx = -1;
  let bestScore = -9999;
  for (let idx = 0; idx < choices.length; idx++) {
    const ch = choices[idx];
    if (!Engine.checkReq(st, ch.req)) continue;
    let sc = 50;
    if (ch.check) sc = Engine.computeCheckPreview(st, ch.check).target;
    else if (ch.effect && ch.effect.instantDeath) sc = -500;
    else if (ch.effect && (ch.effect.wounds || 0) < 0) sc = 45 + ch.effect.wounds;
    if (sc > bestScore) {
      bestScore = sc;
      bestIdx = idx;
    }
  }
  const fallback = choices.findIndex((ch) => !ch.req);
  return bestIdx >= 0 ? bestIdx : fallback >= 0 ? fallback : 0;
}

function pickAlignedChoice(Engine, st, targetAxis) {
  const choices = (st.pendingEvent && st.pendingEvent.choices) || [];
  const others = ["humane", "dogmatic", "ruthless"].filter((k) => k !== targetAxis);
  let bestIdx = -1;
  let bestScore = -9999;
  for (let idx = 0; idx < choices.length; idx++) {
    const ch = choices[idx];
    if (!Engine.checkReq(st, ch.req)) continue;
    const outs = [ch.effect, ch.success].filter(Boolean);
    let netAlign = null;
    for (const o of outs) {
      if (o.align) {
        const gain = o.align[targetAxis] || 0;
        const rival = Math.max(0, o.align[others[0]] || 0) + Math.max(0, o.align[others[1]] || 0);
        const cur = gain - rival * 0.5;
        if (netAlign === null || cur > netAlign) netAlign = cur;
      }
    }
    let sc = netAlign !== null ? netAlign * 20 : 0;
    if (ch.effect && ch.effect.instantDeath) sc -= 1000;
    if (netAlign === null) {
      if (ch.check) sc = Engine.computeCheckPreview(st, ch.check).target * 0.15;
      else sc = 4;
    }
    if (sc > bestScore) {
      bestScore = sc;
      bestIdx = idx;
    }
  }
  const fallback = choices.findIndex((ch) => !ch.req);
  return bestIdx >= 0 ? bestIdx : fallback >= 0 ? fallback : 0;
}

function getValidOriginsForWorld(DATA, world) {
  const wTags = new Set(world.tags || []);
  return DATA.ORIGINS.filter((o) => {
    if (o.worldFilter && !o.worldFilter.includes(world.id)) return false;
    if (o.excludeWorlds && o.excludeWorlds.includes(world.id)) return false;
    if (o.excludeWorldTags && o.excludeWorldTags.some((t) => wTags.has(t))) return false;
    return true;
  });
}

export function runCoherenceSimGates({ DATA, Engine, deepMode, fail }) {
  const origRand = Math.random;
  const chronById = new Map(DATA.CHRONICLES.map((c) => [c.id, c]));

  try {
    // -------------------------------------------------------------------------
    // Gate 9A: 전 23행성 × 유효 출신 아동기(0~13세) 연대기 중복 감사
    // -------------------------------------------------------------------------
    const livesPerWorld9A = deepMode ? 6 : 3;
    Math.random = makeSeededRand(90401001);
    const dupRates = [];
    let threePeats = 0;

    for (const world of DATA.WORLDS) {
      const validOrigins = getValidOriginsForWorld(DATA, world);
      for (let i = 0; i < livesPerWorld9A; i++) {
        const origin =
          i === 0
            ? validOrigins.find((o) => o.id === "imperial_citizen") || validOrigins[0]
            : validOrigins[i % validOrigins.length] || DATA.ORIGINS[0];
        const st = Engine.createCharacter({
          mode: "custom",
          difficulty: i % 2 === 1 ? "grimdark" : "standard",
          worldId: world.id,
          originId: origin.id,
          traitId: "none",
          eraId: world.id === "tanith" ? "eisenhorn" : "armageddon",
          gender: i % 2 === 0 ? "male" : "female"
        });
        let guard = 0;
        while (st.alive && st.age < 14 && guard < 80) {
          guard++;
          Engine.advanceQuarter(st);
          while (st.alive && st.pendingEvent) {
            Engine.resolvePendingChoice(st, pickSmartChoice(Engine, st));
          }
        }
        const seenCounts = new Map();
        let totalCh = 0;
        let dupCh = 0;
        for (const l of st.logs) {
          if (l.kind === "chronicle" || l.kind === "chronicle-grim" || (l.kind === "normal" && l.badge === "일상 기록")) {
            totalCh++;
            const c = (seenCounts.get(l.text) || 0) + 1;
            seenCounts.set(l.text, c);
            if (c > 1) dupCh++;
            if (c >= 3) threePeats++;
          }
        }
        dupRates.push({ world: world.id, origin: origin.id, rate: totalCh ? (dupCh / totalCh) * 100 : 0 });
      }
    }
    dupRates.sort((a, b) => a.rate - b.rate);
    const p95Idx = Math.min(dupRates.length - 1, Math.floor(dupRates.length * 0.95));
    const p95Dup = dupRates[p95Idx];
    const maxDup = dupRates[dupRates.length - 1];
    if (p95Dup.rate > 15) {
      fail("9A", `Childhood chronicle dup p95 ${p95Dup.rate.toFixed(1)}% (${p95Dup.world}/${p95Dup.origin}) > 15%`);
    }
    if (threePeats > 0) {
      fail("9A", `Childhood chronicle 3+ repeats detected: ${threePeats}`);
    }

    // -------------------------------------------------------------------------
    // Gate 9E: 도덕 성향 Tier 2+(35점+) 반대 성향 패시브 연대기 0건
    // -------------------------------------------------------------------------
    const livesPerAxis9E = deepMode ? 30 : 20;
    Math.random = makeSeededRand(90402002);
    let alignViolations = 0;
    let alignTier2Quarters = 0;
    let alignChecked = 0;
    const alignAxes = ["humane", "dogmatic", "ruthless"];
    for (const axis of alignAxes) {
      for (let i = 0; i < livesPerAxis9E; i++) {
        const st = Engine.createCharacter({
          mode: "custom",
          difficulty: i % 3 === 0 ? "grimdark" : "standard",
          worldId: i % 2 === 0 ? "necromunda" : "generic_civilised",
          originId: "imperial_citizen",
          traitId: "none",
          eraId: "armageddon",
          gender: i % 2 === 0 ? "male" : "female"
        });
        st.focus = axis === "dogmatic" ? "faith" : axis === "ruthless" ? "politics" : "survival";
        let steps = 0;
        while (st.alive && st.age < 300 && steps < 600) {
          steps++;
          const prevTop = st.logs[0] || null;
          const aiBefore = Engine.getAlignmentInfo(st);
          Engine.advanceQuarter(st);
          if (aiBefore && aiBefore.tier >= 2 && aiBefore.dominant !== "neutral") {
            alignTier2Quarters++;
            for (let k = 0; k < st.logs.length && k < 12; k++) {
              const l = st.logs[k];
              if (l === prevTop) break;
              if ((l.kind === "chronicle" || l.kind === "chronicle-grim") && l.chronicleId) {
                const ch = chronById.get(l.chronicleId);
                if (ch) {
                  alignChecked++;
                  if (isChronicleAlignBlocked(ch, aiBefore)) {
                    alignViolations++;
                    fail("9E", `Opposite alignBias passive chronicle ${ch.id}(${ch.alignBias}) emitted for ${aiBefore.dominant} tier=${aiBefore.tier}`);
                  }
                }
              }
            }
          }
          while (st.alive && st.pendingEvent) {
            Engine.resolvePendingChoice(st, pickAlignedChoice(Engine, st, axis));
          }
        }
      }
    }
    if (alignTier2Quarters > 0 && alignChecked === 0) {
      fail("9E", `Gate 9E executed 0 chronicle alignment checks across ${alignTier2Quarters} Tier 2+ quarters (possible log schema drift)`);
    }

    // -------------------------------------------------------------------------
    // Gate 9G + 9H + 9I (runtime): 네임드 진실성/예산 · 특성 분포 · 캡 포화 · 로그 무절단
    // -------------------------------------------------------------------------
    const lives9GH = deepMode ? 200 : 120;
    const focuses = ["survival", "combat", "lore", "faith", "politics"];
    Math.random = makeSeededRand(90403003);

    let ghostMet = 0;
    const mortalNamedCounts = [];
    let posTraitLives = 0;
    let negTraitLives = 0;
    let mortalReach50 = 0;
    let mortal4CapAt50 = 0;
    let runtimeEllipsisLogs = 0;

    for (let i = 0; i < lives9GH; i++) {
      const st = Engine.createCharacter({
        mode: "random",
        difficulty: i % 2 === 1 ? "grimdark" : "standard"
      });
      st.focus = focuses[i % focuses.length];
      let everPos = false;
      let everNeg = false;
      let checked50 = false;
      let steps = 0;

      while (st.alive && st.age < 350 && steps < 600) {
        steps++;
        Engine.advanceQuarter(st);
        while (st.alive && st.pendingEvent) {
          Engine.resolvePendingChoice(st, pickSmartChoice(Engine, st));
        }
        // 적극 유저 플레이 근사: 25세+ 4년 주기 자율 전직/직군 임무 가볍게 시도
        if (st.alive && st.age >= 20 && steps % 12 === 0 && !st.pendingEvent) {
          const opts = Engine.getContextualOptions(st);
          const prom = (opts.unlockedCareers || []).find((c) => {
            const curTier = Engine.getCareer(st.careerId)?.tier || 0;
            return (c.tier || 0) > curTier && c.tree !== "chaos";
          });
          if (prom && !(opts.manualCareerCooldownLeft > 0)) {
            Engine.attemptCareerChange(st, prom.id);
            while (st.alive && st.pendingEvent) {
              Engine.resolvePendingChoice(st, pickSmartChoice(Engine, st));
            }
          }
        }
        for (const t of st.tags) {
          if (POS_ACQUIRED_TRAITS.has(t)) everPos = true;
          if (NEG_ACQUIRED_TRAITS.has(t)) everNeg = true;
        }
        if (!checked50 && st.age >= 50 && !st.tags.includes("transhuman")) {
          checked50 = true;
          mortalReach50++;
          const capped = ["Int", "WP", "Fel", "Inf"].filter(
            (k) => (st.stats[k] || 0) >= Engine.getStatCap(st, k)
          ).length;
          if (capped >= 4) mortal4CapAt50++;
        }
      }

      const dirSet = new Set(st.directMetCharacters || []);
      for (const cid of st.metCharacters || []) {
        if (!dirSet.has(cid)) {
          ghostMet++;
          fail("9G", `Ghost metCharacter "${cid}" not in directMetCharacters (life=${i})`);
        }
      }
      const isTranshuman = st.tags.includes("transhuman") || st.tags.includes("dreadnought") || st.tags.includes("daemon_prince");
      const endTier = Engine.getCareer(st.careerId)?.tier || 0;
      if (!isTranshuman && endTier < 5) {
        mortalNamedCounts.push((st.metCharacters || []).length);
      }

      // 런타임 로그 말줄임표 검사 (eventPremise / choiceSummary)
      for (const l of st.logs || []) {
        if (l.eventPremise && /(\.\.\.|…)$/.test(String(l.eventPremise).trim())) {
          runtimeEllipsisLogs++;
          fail("9I", `Runtime log eventPremise ends with ellipsis: "${l.eventPremise}"`);
        }
        if (l.choiceSummary && /(\.\.\.|…)$/.test(String(l.choiceSummary).trim())) {
          runtimeEllipsisLogs++;
          fail("9I", `Runtime log choiceSummary ends with ellipsis: "${l.choiceSummary}"`);
        }
      }

      if (everPos) posTraitLives++;
      if (everNeg) negTraitLives++;
    }

    mortalNamedCounts.sort((a, b) => a - b);
    const namedP95 = mortalNamedCounts.length
      ? mortalNamedCounts[Math.floor(mortalNamedCounts.length * 0.95)]
      : 0;
    const namedMax = mortalNamedCounts.length ? mortalNamedCounts[mortalNamedCounts.length - 1] : 0;
    if (namedP95 > 3) {
      fail("9G", `Mortal named encounter count p95=${namedP95} > 3 (max=${namedMax}, n=${mortalNamedCounts.length})`);
    }
    if (NAMED_COOLDOWN_YEARS < 10) {
      fail("9G", `NAMED_COOLDOWN_YEARS expected >= 10, got ${NAMED_COOLDOWN_YEARS}`);
    }
    if (typeof getNamedEncounterBudget !== "function") {
      fail("9G", "getNamedEncounterBudget export missing from narrativeMemory.js");
    }

    const posPct = (posTraitLives / lives9GH) * 100;
    const negPct = (negTraitLives / lives9GH) * 100;
    const cap50Pct = mortalReach50 ? (mortal4CapAt50 / mortalReach50) * 100 : 0;
    if (posPct < 45 || posPct > 85) {
      fail("9H", `Positive acquired trait rate ${posPct.toFixed(1)}% out of target range 45~85% (lives=${lives9GH})`);
    }
    if (negPct <= 0) {
      fail("9H", `Negative acquired trait rate unexpectedly 0%`);
    }
    if (mortalReach50 >= 10 && cap50Pct > 45) {
      fail("9H", `Mortal 4-mental-stat cap saturation at age 50 too high: ${cap50Pct.toFixed(1)}% (${mortal4CapAt50}/${mortalReach50})`);
    }

    // 9H: career_action 영구 거부 + 25종 FACTION_DUTY_PROFILES 만렙 순이득 > 0 보장
    let dutyZeroRoi = 0;
    const sampleCareerByProfile = new Map();
    for (const c of DATA.CAREERS) {
      if (!c.selectable) continue;
      const tmp = Engine.createCharacter({
        mode: "custom",
        worldId: c.tree === "custodes" || c.tree === "officio_assassinorum" ? "terra" : "generic_civilised",
        originId: "imperial_citizen",
        traitId: c.tree === "psyker" ? "psyker" : "none",
        eraId: "indomitus",
        gender: c.req && c.req.gender === "female" ? "female" : "male"
      });
      tmp.age = 30;
      tmp.careerId = c.id;
      if (c.tree === "astartes" || c.tree === "grey_knights") {
        tmp.tags.push("astartes", "transhuman");
        if (c.tree === "grey_knights") tmp.tags.push("grey_knight");
      }
      if (c.tree === "chaos") tmp.tags.push("heretic", "chaos_aligned");
      const prof = Engine.getFactionDutyProfile(tmp, c);
      if (prof && prof.key && !sampleCareerByProfile.has(prof.key)) {
        sampleCareerByProfile.set(prof.key, tmp);
      }
    }
    const caProbe = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    caProbe.age = 24;
    caProbe.careerId = "administratum";
    if (Engine.performAction(caProbe, "career_action").ok) {
      fail("9H", "Legacy career_action must remain permanently rejected");
    }
    for (const [key, baseSt] of sampleCareerByProfile.entries()) {
      const st = Engine.migrateState(JSON.parse(JSON.stringify(baseSt)));
      st.lastFactionDutyYear = -999;
      for (const statKey of Object.keys(st.stats)) {
        st.stats[statKey] = Engine.getStatCap(st, statKey);
      }
      st.faith = 100;
      st.corruption = 0;
      st.wounds = st.maxWounds;
      const dRes = Engine.performAction(st, "faction_duty");
      if (!dRes || !dRes.ok || !st.pendingEvent) {
        dutyZeroRoi++;
        fail("9H", `faction_duty failed to open for capped profile "${key}"`);
        continue;
      }
      const choices = st.pendingEvent.choices || [];
      let foundGain = false;
      for (const ch of choices) {
        const outs = [ch.effect, ch.success].filter(Boolean);
        for (const o of outs) {
          const hasPrep = Boolean(o.grantPreparedCheck && o.grantPreparedCheck.bonus > 0);
          const hasAlt = Boolean(o.startArc || o.recordMemory || o.recordWorldDeed);
          const hasSelfHarmOnly = !hasPrep && !hasAlt && ((o.corruption || 0) > 0 || (o.wounds || 0) < 0);
          if (hasPrep || hasAlt) foundGain = true;
          if (hasSelfHarmOnly && choices.length === 1) dutyZeroRoi++;
        }
      }
      if (!foundGain) {
        dutyZeroRoi++;
        fail("9H", `Capped faction_duty profile "${key}" offers no positive/alternate utility`);
      }
    }

    console.log(
      `[Gate 9A/9E/9G/9H] 9A(p95=${p95Dup.rate.toFixed(1)}%<=15%, 3peat=${threePeats}) | ` +
      `9E(alignViol=${alignViolations}, checked=${alignChecked}, t2q=${alignTier2Quarters}) | ` +
      `9G(ghost=${ghostMet}, mortalNamed p95=${namedP95}/max=${namedMax}) | ` +
      `9H(posTrait=${posPct.toFixed(1)}%, negTrait=${negPct.toFixed(1)}%, cap50=${cap50Pct.toFixed(1)}%[${mortal4CapAt50}/${mortalReach50}], dutyZeroRoi=${dutyZeroRoi}, ellipsis=${runtimeEllipsisLogs})`
    );
  } finally {
    Math.random = origRand;
  }
}
