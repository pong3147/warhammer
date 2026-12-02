// Stage 24 ~ Stage 27 상설 회귀 검증 모듈 (scripts/qa/regressionGate.mjs 2분할 — Stage 27 C-1/R2)
import { SURFACE_ONLY_LANDMARK_RE, isVoidNativeReq } from "./personaGate.mjs";
import { createDynamicCentenarianEvent, CENTENARIAN_OP_POOLS } from "../../src/engine/centenarianOps.js";

export async function runStageRegressionGateS24To27({
  DATA,
  Engine,
  fail,
  validateEventChoices,
  forbiddenTerms = [],
  forbiddenSymbols = /[★↗←✓↑↓]/g
}) {
  const origRandom = Math.random;
  try {
    // Stage 24: 4 orthogonal axes, voidborn birth unification, resolveEventText, age 0~5 infant blocking + witness/auto-evac, class destiny orbits, createComingOfAgeEvent, static surface<->void habitat linter
    const s24Desc = Engine.describeReq({ anyOriginClasses: ["noble", "high_noble"], anyHabitats: ["void"] });
    if (!s24Desc || !s24Desc.includes("출신 계급") || !s24Desc.includes("거주 공간")) {
      fail(4, `Stage 24 describeReq failed for originClass/habitat: "${s24Desc}"`);
    }
    const s24ExclDesc = Engine.describeReq({ excludeOriginClasses: ["underclass"], excludeHabitats: ["void"] });
    if (!s24ExclDesc) {
      fail(4, `Stage 24 describeReq returned empty for excludeOriginClasses/excludeHabitats`);
    }

    // Voidborn birth unification: rogue_trader_scion on hive vs voidborn
    const rtHive = Engine.createCharacter({ mode: "custom", worldId: "generic_hive", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "male" });
    if (rtHive.tags.includes("voidborn") || Engine.getStratification(rtHive).habitat !== "surface" || Engine.getStratification(rtHive).originClass !== "noble") {
      fail(4, `Stage 24 surface-born rogue_trader_scion should not carry voidborn tag or void habitat (tags=${rtHive.tags.join(",")}, strat=${JSON.stringify(Engine.getStratification(rtHive))})`);
    }
    const rtVoid = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "female" });
    if (!rtVoid.tags.includes("voidborn") || Engine.getStratification(rtVoid).habitat !== "void" || Engine.getStratification(rtVoid).originClass !== "noble") {
      fail(4, `Stage 24 voidborn rogue_trader_scion should carry voidborn tag and void habitat (tags=${rtVoid.tags.join(",")}, strat=${JSON.stringify(Engine.getStratification(rtVoid))})`);
    }

    // resolveEventText (leadVariants + textVariants)
    const varEvLead = {
      id: "qa_s24_var_lead",
      text: "기본 본문 문장이다.",
      leadVariants: [
        { req: { anyOriginClasses: ["noble", "high_noble"] }, lead: "귀족 도입부다." },
        { req: { anyHabitats: ["void"] }, lead: "공허 도입부다." }
      ]
    };
    if (Engine.resolveEventText(varEvLead, rtHive) !== "귀족 도입부다. 기본 본문 문장이다.") {
      fail(4, `Stage 24 resolveEventText leadVariants mismatch: "${Engine.resolveEventText(varEvLead, rtHive)}"`);
    }
    const varEvText = {
      id: "qa_s24_var_text",
      text: "기본 전체 본문이다.",
      textVariants: [{ req: { anyHabitats: ["void"] }, text: "공허 전용 대체 본문이다." }]
    };
    if (Engine.resolveEventText(varEvText, rtVoid) !== "공허 전용 대체 본문이다." || Engine.resolveEventText(varEvText, rtHive) !== "기본 전체 본문이다.") {
      fail(4, `Stage 24 resolveEventText textVariants mismatch`);
    }

    // Static 0~5yo invariant: 0 EVENTS and 0 TIMELINE pass checkReq across valid infant (world x origin x age 0..5)
    let infantEventMatches = 0;
    let infantTimelineMatches = 0;
    for (const w of DATA.WORLDS) {
      const wTags = new Set(w.tags || []);
      const validOrigins = DATA.ORIGINS.filter((o) => (!o.worldFilter || o.worldFilter.includes(w.id)) && (!o.excludeWorlds || !o.excludeWorlds.includes(w.id)) && (!o.excludeWorldTags || !o.excludeWorldTags.some((t) => wTags.has(t))));
      for (const o of validOrigins) {
        for (const age of [0, 3, 5]) {
          const infSt = Engine.createCharacter({ mode: "custom", worldId: w.id, originId: o.id, traitId: "none", eraId: "cadia_rift", gender: "male" });
          infSt.age = age;
          infSt.year = 999;
          for (const ev of DATA.EVENTS) {
            if (Engine.checkReq(infSt, ev.req)) {
              infantEventMatches++;
              fail(4, `Stage 24 age-${age} infant (${w.id}/${o.id}) matched choice event "${ev.id}" (minAge >= 6 required)`);
            }
          }
          for (const tl of DATA.TIMELINE) {
            if (Engine.checkReq(infSt, tl.filter)) {
              infantTimelineMatches++;
              fail(4, `Stage 24 age-${age} infant (${w.id}/${o.id}) matched direct timeline "${tl.id}" (filter.minAge >= 6 required)`);
            }
          }
        }
      }
    }

    // Runtime 0~5yo infant blocking + Cadia/Tanith/Baal auto-evacuation + Krieg family safety
    const cadiaInf = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
    cadiaInf.age = 1;
    cadiaInf.quarter = 3;
    cadiaInf.year = 998;
    Math.random = () => 0.01;
    const cadInfRes = Engine.advanceQuarter(cadiaInf);
    Math.random = origRandom;
    if (cadInfRes.status === "event" || cadiaInf.pendingEvent || cadiaInf.worldId !== "voidborn" || !cadiaInf.seenTimeline.includes("tl_fall_of_cadia") || !cadiaInf.globalFlags.greatRiftOpened || cadiaInf.logs[0]?.badge !== "유아기 역사 목격") {
      fail(4, `Stage 24 Cadia age-2 infant fall failed witness/auto-evac (status=${cadInfRes.status}, world=${cadiaInf.worldId}, topBadge=${cadiaInf.logs[0]?.badge}, seen=${cadiaInf.seenTimeline.join(",")})`);
    }
    const tanithInf = Engine.createCharacter({ mode: "custom", worldId: "tanith", originId: "imperial_citizen", traitId: "none", eraId: "sabbat", gender: "female" });
    tanithInf.age = 2;
    tanithInf.quarter = 3;
    tanithInf.year = 764;
    Math.random = () => 0.01;
    Engine.advanceQuarter(tanithInf);
    Math.random = origRandom;
    if (tanithInf.pendingEvent || tanithInf.worldId !== "generic_civilised" || !tanithInf.seenTimeline.includes("tl_tanith_fall") || tanithInf.logs[0]?.badge !== "유아기 역사 목격") {
      fail(4, `Stage 24 Tanith age-3 infant fall failed witness/auto-evac (world=${tanithInf.worldId}, topBadge=${tanithInf.logs[0]?.badge})`);
    }
    const baalInf = Engine.createCharacter({ mode: "custom", worldId: "baal", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
    baalInf.age = 1;
    baalInf.quarter = 3;
    baalInf.year = 998;
    Math.random = () => 0.01;
    Engine.advanceQuarter(baalInf);
    Math.random = origRandom;
    if (baalInf.pendingEvent || baalInf.worldId !== "baal" || !baalInf.seenTimeline.includes("tl_devastation_baal") || baalInf.logs[0]?.badge !== "유아기 역사 목격") {
      fail(4, `Stage 24 Baal age-2 infant canon bunker survival failed (world=${baalInf.worldId}, topBadge=${baalInf.logs[0]?.badge})`);
    }
    const kriegInf = Engine.createCharacter({ mode: "custom", worldId: "krieg", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
    kriegInf.age = 1;
    kriegInf.quarter = 3;
    kriegInf.year = 998;
    Engine.advanceQuarter(kriegInf);
    const kriegWitnessLogs = kriegInf.logs.filter((l) => l.badge === "유아기 역사 목격");
    if (kriegWitnessLogs.length === 0) {
      fail(4, `Stage 24 Krieg age-2 infant failed to record 유아기 역사 목격 log for Great Rift`);
    }
    const kriegInfLogText = kriegInf.logs.map((l) => l.text).join(" ").replace(/어머니의 품 대신/g, "");
    if (/어머니|아버지|부모님|자장가|가족 식탁|가정식|엄마|아빠/.test(kriegInfLogText)) {
      fail(4, `Stage 24 Krieg age-2 infantLog leaked family terminology: "${kriegInfLogText}"`);
    }

    // Krieg age 14 Death Korps default career
    const krieg14 = Engine.createCharacter({ mode: "custom", worldId: "krieg", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    krieg14.age = 13;
    krieg14.quarter = 3;
    krieg14.year = krieg14.birthYear + 13;
    Engine.advanceQuarter(krieg14);
    if (krieg14.careerId !== "astra_militarum" || !krieg14.tags.includes("militarum")) {
      fail(4, `Stage 24 Krieg age-14 should default to Death Korps (astra_militarum), got "${krieg14.careerId}"`);
    }

    // Arbites aptitude gate (requires schola or dogmatic>=20 or WP>=44)
    const arbRaw = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    arbRaw.age = 20;
    arbRaw.careerId = "menial_worker";
    arbRaw.stats = { WS: 42, BS: 42, T: 42, Ag: 42, Int: 42, WP: 40, Fel: 40, Inf: 40 };
    arbRaw.alignment = { humane: 5, dogmatic: 5, ruthless: 0 };
    if (Engine.checkReq(arbRaw, Engine.getCareer("arbites").req)) {
      fail(4, `Stage 24 arbites should block non-schola character with dogmatic<20 and WP<44`);
    }
    arbRaw.alignment.dogmatic = 20;
    if (!Engine.checkReq(arbRaw, Engine.getCareer("arbites").req)) {
      fail(4, `Stage 24 arbites should allow character meeting dogmatic>=20 aptitude`);
    }

    // Upper-noble lower-career hiding, age-18 rt_seneschal bloodline, age-18 parachute officer + noble_commission, createComingOfAgeEvent & disowned_noble unlock
    const nob18 = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "male" });
    nob18.age = 18;
    nob18.quarter = 1;
    nob18.year = nob18.birthYear + 18;
    nob18.stats = { WS: 45, BS: 45, T: 45, Ag: 45, Int: 45, WP: 45, Fel: 48, Inf: 50 };
    const nobOpts = Engine.getContextualOptions(nob18);
    if (nobOpts.unlockedCareers.some((c) => Engine.NOBLE_HIDDEN_LOW_CAREERS.has(c.id))) {
      fail(4, `Stage 24 upper-noble unlockedCareers leaked hidden lower career: ${nobOpts.unlockedCareers.map((c) => c.id).join(",")}`);
    }
    if (!nobOpts.unlockedCareers.some((c) => c.id === "rt_seneschal") || !nobOpts.unlockedCareers.some((c) => c.id === "militarum_officer")) {
      fail(4, `Stage 24 age-18 RT noble should unlock both rt_seneschal and parachute militarum_officer`);
    }
    // Validate createComingOfAgeEvent across 3 archetypes
    for (const [label, wid, oid] of [
      ["planetary_noble", "necromunda", "planetary_noble"],
      ["rt_voidborn", "voidborn", "rogue_trader_scion"],
      ["terra_high", "terra", "terra_high_blood"]
    ]) {
      const cSt = Engine.createCharacter({ mode: "custom", worldId: wid, originId: oid, traitId: "none", eraId: "armageddon", gender: "female" });
      cSt.age = 18;
      cSt.quarter = 2;
      const cEv = Engine.createComingOfAgeEvent(cSt);
      validateEventChoices(cEv, `dyn:careerRules:coming_of_age:${label}`);
    }
    // Trigger coming-of-age at age 18 Q2 and choose parachute officer vs disowned_noble
    nob18.wounds = 100;
    Engine.advanceQuarter(nob18);
    if (!nob18.pendingEvent || !nob18.pendingEvent.isComingOfAge) {
      fail(4, `Stage 24 age-18 Q2 noble child failed to trigger createComingOfAgeEvent`);
    } else {
      const paraIdx = nob18.pendingEvent.choices.findIndex((c) => c.effect && c.effect.acceptCareerOffer === "militarum_officer");
      Engine.resolvePendingChoice(nob18, paraIdx);
      if (nob18.careerId !== "militarum_officer" || !nob18.tags.includes("noble_commission")) {
        fail(4, `Stage 24 coming-of-age parachute choice failed to grant militarum_officer + noble_commission`);
      }
    }
    const disSt = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "male" });
    disSt.age = 18;
    disSt.quarter = 2;
    disSt.stats = { WS: 45, BS: 45, T: 45, Ag: 45, Int: 45, WP: 45, Fel: 45, Inf: 45 };
    disSt.pendingEvent = Engine.createComingOfAgeEvent(disSt);
    const disIdx = disSt.pendingEvent.choices.findIndex((c) => c.effect && (c.effect.addTags || []).includes("disowned_noble"));
    Engine.resolvePendingChoice(disSt, disIdx);
    if (
      disSt.careerId !== "menial_worker" ||
      !disSt.tags.includes("disowned_noble") ||
      disSt.tags.includes("rogue_trader_blood") ||
      Engine.getStratification(disSt).originClass !== "disowned" ||
      Engine.getStratification(disSt).socialTier !== "common"
    ) {
      fail(4, `Stage 24 disowned_noble choice failed to strip RT/noble privilege and drop originClass/socialTier`);
    }
    if (!Engine.isManualCareerAllowed(disSt, Engine.getCareer("astra_militarum"))) {
      fail(4, `Stage 24 disowned_noble should unlock lower careers like astra_militarum`);
    }
    if (Engine.getTravelProfile(disSt).authority.includes("가문 사설") || Engine.checkReq(disSt, Engine.getCareer("rt_seneschal").req)) {
      fail(4, `Stage 24 disowned RT scion retained family yacht travel or bloodline rt_seneschal entry`);
    }

    // Static surface <-> void habitat linter across ALL non-void-native EVENTS & CHRONICLES
    const voidProbeStates = [
      (() => { const s = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" }); s.age = 10; return s; })(),
      (() => { const s = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" }); s.age = 24; s.careerId = "menial_worker"; return s; })(),
      (() => { const s = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "female" }); s.age = 24; s.careerId = "rt_seneschal"; s.tags.push("rt_seneschal"); return s; })(),
      (() => { const s = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" }); s.age = 26; s.careerId = "imperial_navy"; s.tags.push("imperial_military"); return s; })()
    ];
    let voidEvLeaks = 0;
    let voidChLeaks = 0;
    for (const ev of DATA.EVENTS) {
      if (isVoidNativeReq(ev.req)) continue;
      for (const vp of voidProbeStates) {
        if (!Engine.checkReq(vp, ev.req)) continue;
        const resolved = Engine.resolveEventText(ev, vp);
        const m = `${ev.title || ""} ${resolved}`.match(SURFACE_ONLY_LANDMARK_RE);
        if (m) {
          voidEvLeaks++;
          fail(4, `Stage 24 surface->void habitat leak in event "${ev.id}" (${vp.careerId}/age${vp.age}) [matched "${m[0]}"]`);
          break;
        }
      }
    }
    for (const ch of DATA.CHRONICLES) {
      if (isVoidNativeReq(ch.req)) continue;
      for (const vp of voidProbeStates) {
        if (!Engine.checkReq(vp, ch.req)) continue;
        const m = (ch.text || "").match(SURFACE_ONLY_LANDMARK_RE);
        if (m) {
          voidChLeaks++;
          fail(4, `Stage 24 surface->void habitat leak in chronicle "${ch.id}" (${vp.careerId}/age${vp.age}) [matched "${m[0]}"]`);
          break;
        }
      }
    }

    // Stage 25 (Track A): P0/P1 integrity, lore, josa, dreadnought req, nihilus override, and guard regressions
    // 1) A-P0-3: ev_dreadnought_choice must evaluate dreadEv.req (block renegade_marine/chaos_lord/daemon_prince/astartes_scout; allow loyalist power_armor astartes)
    for (const blockedCase of [
      { careerId: "renegade_marine", tags: ["astartes", "power_armor", "heretic", "renegade_marine"] },
      { careerId: "chaos_lord", tags: ["astartes", "power_armor", "heretic", "chaos_lord"] },
      { careerId: "daemon_prince", tags: ["astartes", "heretic", "daemon_prince"] },
      { careerId: "astartes_scout", tags: ["astartes"] }
    ]) {
      const dSt = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "militarum_family", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
      dSt.age = 45;
      dSt.careerId = blockedCase.careerId;
      dSt.tags = [...blockedCase.tags];
      dSt.wounds = 20;
      dSt.pendingEvent = null;
      Engine.advanceQuarter(dSt);
      if (dSt.pendingEvent && dSt.pendingEvent.id === "ev_dreadnought_choice") {
        fail(4, `Stage 25 [A-P0-3] ev_dreadnought_choice bypassed req for ${blockedCase.careerId}`);
      }
    }
    {
      const loyalAst = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "militarum_family", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
      loyalAst.age = 80;
      loyalAst.careerId = "astartes_brother";
      loyalAst.tags = ["astartes", "power_armor"];
      loyalAst.wounds = 20;
      loyalAst.pendingEvent = null;
      Engine.advanceQuarter(loyalAst);
      if (!loyalAst.pendingEvent || loyalAst.pendingEvent.id !== "ev_dreadnought_choice") {
        fail(4, `Stage 25 [A-P0-3] loyalist power_armor astartes at wounds=20 failed to trigger ev_dreadnought_choice`);
      }
    }

    // 2) A-P0-4: Natural death cause must branch by faction (no "황제의 품으로 영면" for chaos/daemon_prince; Omnissiah for mechanicus)
    for (const fCase of [
      { careerId: "chaos_lord", tags: ["heretic", "chaos_lord"], expectSub: "워프의 어둠", forbidSub: "황제의 품" },
      { careerId: "daemon_prince", tags: ["heretic", "daemon_prince"], expectSub: "워프 심연으로 추방", forbidSub: "황제의 품" },
      { careerId: "tech_priest", tags: ["mechanicus"], expectSub: "옴니시아의 품", forbidSub: "황제의 품" }
    ]) {
      const nd = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      nd.careerId = fCase.careerId;
      nd.tags = [...fCase.tags];
      nd.age = Math.ceil(Engine.computeLifeExpectancy(nd) * 0.95);
      nd.wounds = 0;
      Engine.advanceQuarter(nd);
      if (!nd.deathCause || !nd.deathCause.includes(fCase.expectSub) || nd.deathCause.includes(fCase.forbidSub)) {
        fail(4, `Stage 25 [A-P0-4] natural death mismatch for ${fCase.careerId}: "${nd.deathCause}"`);
      }
    }

    // 3) A-P0-5: Pre-Great-Rift (900.M41) chaos heretic honorable ending must reference Eye of Terror, not Great Rift
    {
      const preRiftHeretic = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "badab", gender: "male" });
      preRiftHeretic.year = 900;
      preRiftHeretic.age = 110;
      preRiftHeretic.globalFlags.greatRiftOpened = false;
      preRiftHeretic.careerId = "chaos_champion";
      preRiftHeretic.tags = ["heretic", "chaos_aligned"];
      const chkPre = Engine.canRetireHonorably(preRiftHeretic);
      const evPre = Engine.createHonorableEndingEvent(preRiftHeretic);
      const preJoined = `${chkPre.name} ${chkPre.desc} ${evPre.title} ${evPre.text} ${evPre.choices[0].label} ${evPre.choices[0].effect.instantDeath}`;
      if (!chkPre.ok || !preJoined.includes("공포의 눈") || preJoined.includes("대균열")) {
        fail(4, `Stage 25 [A-P0-5] pre-Rift 900.M41 chaos ending leaked Great Rift or missed Eye of Terror: "${preJoined}"`);
      }
      preRiftHeretic.year = 1005;
      preRiftHeretic.globalFlags.greatRiftOpened = true;
      const evPost = Engine.createHonorableEndingEvent(preRiftHeretic);
      if (!evPost.text.includes("대균열")) {
        fail(4, `Stage 25 [A-P0-5] post-Rift 1005.M42 chaos ending should reference Great Rift`);
      }
    }

    // 4) A-P0-6: Geller field anomaly honors transhuman/apex dignity & corruption immunity
    {
      const custWarp = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "indomitus", gender: "male" });
      custWarp.age = 60;
      custWarp.careerId = "adeptus_custodes";
      custWarp.tags = ["custodes", "transhuman"];
      const gellerEv = Engine.createWarpAnomalyTransitEvent(custWarp, Engine.getWorld("macragge"), "geller");
      if (
        !gellerEv ||
        gellerEv.choices[2].label.includes("눈을 감고 기도") ||
        gellerEv.choices[1].success.text.includes("함장이 그대를 함선의 은인으로") ||
        gellerEv.choices[0].fail.text.includes("오염의 흔적") ||
        gellerEv.choices[0].fail.corruption !== 0 ||
        gellerEv.choices[2].effect.corruption !== 0
      ) {
        fail(4, `Stage 25 [A-P0-6] Geller field anomaly failed Custodes dignity/immunity guard`);
      }
    }

    // 5) A-P1-6: josa() particle rules + no 이(가) / 승인 승인 / (으)로 in birth & travel logs
    {
      const josaCases = [
        ["카디아", "이/가", "가"],
        ["화성", "이/가", "이"],
        ["바알", "으로/로", "로"],
        ["화성", "으로/로", "으로"],
        ["카디아", "으로/로", "로"],
        ["오펠리아 VII", "이/가", "이"],
        ["오펠리아 VII", "으로/로", "로"],
        ["[로드 심문관]", "은/는", "은"],
        ["챕터 마스터", "은/는", "는"],
        ["자유", "와/과", "와"],
        ["영광", "와/과", "과"]
      ];
      for (const [w, pair, exp] of josaCases) {
        if (Engine.josa(w, pair) !== exp) {
          fail(4, `Stage 25 [A-P1-6] josa("${w}", "${pair}") expected "${exp}", got "${Engine.josa(w, pair)}"`);
        }
      }
      const bTerra = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "schola_progenium", traitId: "none", eraId: "armageddon", gender: "female", customName: "셀레스틴" });
      const bText = bTerra.logs[0]?.text || "";
      if (bText.includes("이(가)") || bText.includes("((") || !bText.includes("셀레스틴이")) {
        fail(4, `Stage 25 [A-P1-6] birth log formatting error: "${bText}"`);
      }
      const tSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "male" });
      tSt.age = 28;
      tSt.careerId = "imperial_navy";
      tSt.stats.Inf = 70;
      Math.random = () => 0.01;
      const tRes = Engine.performAction(tSt, "travel", "mars");
      if (!tRes.ok || !tRes.msg || tRes.msg.includes("승인 승인") || tRes.msg.includes("(으)로")) {
        fail(4, `Stage 25 [A-P1-6/P1-1] travel log/msg formatting error: "${tRes && tRes.msg}"`);
      }
    }

    // 6) A-P1-7: Fenris is Imperium Sanctus and Valhalla is Imperium Nihilus post-Great-Rift
    {
      const fenPost = Engine.createCharacter({ mode: "custom", worldId: "fenris", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      fenPost.year = 1005;
      fenPost.globalFlags.greatRiftOpened = true;
      Engine.migrateState(fenPost);
      if (fenPost.tags.includes("imperial_nihilus")) {
        fail(4, `Stage 25 [A-P1-7] Fenris must remain Imperium Sanctus post-Rift (sanctusOverride)`);
      }
      const valPost = Engine.createCharacter({ mode: "custom", worldId: "valhalla", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      valPost.year = 1005;
      valPost.globalFlags.greatRiftOpened = true;
      Engine.migrateState(valPost);
      if (!valPost.tags.includes("imperial_nihilus")) {
        fail(4, `Stage 25 [A-P1-7] Valhalla must be Imperium Nihilus post-Rift (nihilusOverride)`);
      }
    }

    // 7) A-P1-11: Krieg / terra_high_blood / knight_house never roll abhuman traits randomly
    {
      Math.random = origRandom;
      for (const cfg of [
        { mode: "custom", worldId: "krieg", originId: "militarum_family", traitId: "random", eraId: "armageddon", gender: "male" },
        { mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "random", eraId: "armageddon", gender: "male" },
        { mode: "custom", worldId: "generic_knight", originId: "knight_house", traitId: "random", eraId: "armageddon", gender: "male" }
      ]) {
        for (let k = 0; k < 80; k++) {
          const c = Engine.createCharacter(cfg);
          if (c.traitId === "abhuman_ogryn" || c.traitId === "abhuman_ratling") {
            fail(4, `Stage 25 [A-P1-11] ${cfg.worldId}/${cfg.originId} randomly rolled forbidden abhuman trait "${c.traitId}"`);
            break;
          }
        }
      }
      Math.random = () => 0.5;
    }

    // 8) A-P1-12, A-P1-14, A-P1-15: tl_tanith_fall closed-vow guard, Tier 4+ chaos_cultist manual demotion block, disowned_noble privilege block
    {
      const tlTanith = DATA.TIMELINE.find((t) => t.id === "tl_tanith_fall");
      for (const blockedCareerId of ["skitarii", "nav_apprentice", "sororitas_novitiate", "knight_squire", "astartes_brother", "planetary_governor"]) {
        const ts = Engine.createCharacter({ mode: "custom", worldId: "tanith", originId: "imperial_citizen", traitId: "none", eraId: "sabbat", gender: "female" });
        ts.age = 20;
        ts.careerId = blockedCareerId;
        if (Engine.checkReq(ts, tlTanith.choices[0].req)) {
          fail(4, `Stage 25 [A-P1-12] tl_tanith_fall choice 0 allowed forceCareer astra_militarum for ${blockedCareerId}`);
        }
      }
      const govSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "male" });
      govSt.age = 45;
      govSt.careerId = "planetary_governor";
      if (Engine.isManualCareerAllowed(govSt, Engine.getCareer("chaos_cultist"))) {
        fail(4, `Stage 25 [A-P1-14] Tier 5 planetary_governor should not manually demote to chaos_cultist`);
      }
      const disPriv = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "male" });
      disPriv.age = 55;
      disPriv.careerId = "menial_worker";
      disPriv.stats.Inf = 55;
      disPriv.tags = ["noble", "disowned_noble"];
      if (Engine.canAccessWorld(disPriv, "terra").allowed) {
        fail(4, `Stage 25 [A-P1-15] disowned_noble leaked Terra noble access`);
      }
      if (Engine.performAction(disPriv, "rejuvenat").ok || Engine.performAction(disPriv, "augmetics").ok) {
        fail(4, `Stage 25 [A-P1-15] disowned_noble leaked noble rejuvenat/augmetics privilege`);
      }
    }

    // Stage 26 (Track B): context preservation, virtual met_* buckets, alignment opposition & tiebreaker, minTagAge, supersedeTags, crisis brink/twilight, 8-tree obituaries, Stage 25 P2 lore handoffs
    {
      // 1) B-1: resolvePendingChoice preserves eventTitle + choiceSummary + isHighlight; attemptCareerChange logs kind=career & badge="직군 취임"
      const ctxSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      ctxSt.age = 20;
      ctxSt.careerId = "menial_worker";
      ctxSt.pendingEvent = {
        id: "qa_s26_ctx",
        title: "시험 사건 제목",
        category: "인연의 시련",
        choices: [{ label: "[의지 판정] 굳건히 버티고 동료를 지킨다", effect: { text: "버텨 냈다.", stats: { WP: 1 } } }]
      };
      Engine.resolvePendingChoice(ctxSt, 0);
      const topCtxLog = ctxSt.logs[0];
      if (!topCtxLog || topCtxLog.eventTitle !== "시험 사건 제목" || !topCtxLog.choiceSummary || topCtxLog.choiceSummary.includes("[의지 판정]") || !topCtxLog.isHighlight) {
        fail(4, `Stage 26 [B-1] resolvePendingChoice failed to preserve eventTitle/choiceSummary/isHighlight: ${JSON.stringify(topCtxLog)}`);
      }
      ctxSt.stats = { WS: 45, BS: 45, T: 45, Ag: 45, Int: 45, WP: 45, Fel: 45, Inf: 45 };
      Math.random = () => 0.01;
      const joinRes = Engine.attemptCareerChange(ctxSt, "astra_militarum");
      if (!joinRes.ok || ctxSt.logs[0]?.kind !== "career" || ctxSt.logs[0]?.badge !== "직군 취임" || !ctxSt.logs[0]?.isHighlight) {
        fail(4, `Stage 26 [B-1] attemptCareerChange did not record kind="career" / badge="직군 취임" / isHighlight: ${JSON.stringify(ctxSt.logs[0])}`);
      }

      // 2) B-3: SAVE_VERSION 4 -> 5 met_* migration + virtual tag checkReq + bucket retrieval
      const v4Met = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      v4Met.age = 35;
      v4Met.careerId = "administratum";
      v4Met.tags.push("met_guilliman");
      v4Met.saveVersion = 4;
      delete v4Met.directMetCharacters;
      const migMet = Engine.migrateState(v4Met);
      if (!migMet || migMet.tags.includes("met_guilliman") || !migMet.directMetCharacters.includes("guilliman") || !migMet.metCharacters.includes("guilliman")) {
        fail(4, `Stage 26 [B-3] SAVE_VERSION 4->5 failed to migrate met_guilliman out of state.tags into directMetCharacters`);
      }
      if (!Engine.checkReq(migMet, { allTags: ["met_guilliman"] })) {
        fail(4, `Stage 26 [B-3] virtual met_guilliman failed checkReq(allTags)`);
      }
      // Verify applyOutcome does not push met_* into state.tags while still hydrating checkReq
      migMet.pendingEvent = {
        id: "qa_s26_met_add",
        title: "네임드 교류",
        choices: [{ label: "경례한다", effect: { text: "경례했다.", addTags: ["met_cain"] } }]
      };
      Engine.resolvePendingChoice(migMet, 0);
      if (migMet.tags.includes("met_cain") || !migMet.directMetCharacters.includes("cain") || !Engine.checkReq(migMet, { allTags: ["met_cain"] })) {
        fail(4, `Stage 26 [B-3] applyOutcome leaked met_cain into state.tags or failed directMetCharacters hydration`);
      }

      // 3) B-3: Alignment humane <-> ruthless opposition, chaos 50% decay, lastAlignKey tiebreaker
      const alSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      alSt.alignment = { humane: 50, dogmatic: 50, ruthless: 50 };
      Engine.applyAlignDelta(alSt, { ruthless: 8 });
      if (alSt.alignment.humane !== 47 || alSt.alignment.dogmatic !== 50 || alSt.lastAlignKey !== "ruthless") {
        fail(4, `Stage 26 [B-3] humane <-> ruthless opposition / dogmatic coexistence mismatch: ${JSON.stringify(alSt.alignment)}, last=${alSt.lastAlignKey}`);
      }
      alSt.alignment = { humane: 80, dogmatic: 80, ruthless: 10 };
      alSt.lastAlignKey = "dogmatic";
      if (Engine.getAlignmentInfo(alSt).dominant !== "dogmatic") {
        fail(4, `Stage 26 [B-3] lastAlignKey tiebreaker failed on tied humane/dogmatic`);
      }

      // 4) B-3: minTagAge time-reversal guard (43세 bond_heir 획득 -> 44세 차단, 60세 통과)
      const heirSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      heirSt.age = 43;
      heirSt.careerId = "administratum";
      heirSt.pendingEvent = {
        id: "qa_s26_heir_acq",
        title: "후계자 출생",
        choices: [{ label: "축복한다", effect: { text: "아기가 태어났다.", addTags: ["bond_heir"] } }]
      };
      Engine.resolvePendingChoice(heirSt, 0);
      heirSt.age = 44;
      if (Engine.checkReq(heirSt, { allTags: ["bond_heir"], minTagAge: { bond_heir: 16 } })) {
        fail(4, `Stage 26 [B-3] minTagAge failed to block age-44 heir legacy 1 year after age-43 birth`);
      }
      heirSt.age = 60;
      if (!Engine.checkReq(heirSt, { allTags: ["bond_heir"], minTagAge: { bond_heir: 16 } })) {
        fail(4, `Stage 26 [B-3] minTagAge blocked valid age-60 heir legacy 17 years after birth`);
      }

      // 5) B-3: supersedeTags on inquisitor promotion and chaos conversion
      const inqSup = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "schola_progenium", traitId: "none", eraId: "armageddon", gender: "female" });
      inqSup.age = 30;
      inqSup.careerId = "inquisition_interrogator";
      inqSup.tags.push("inquisition_agent", "interrogator_rank");
      inqSup.pendingEvent = {
        id: "qa_s26_sup",
        title: "로제트 계승",
        choices: [{ label: "로제트를 받는다", effect: { text: "심문관이 되었다.", acceptCareerOffer: "inquisitor" } }]
      };
      Engine.resolvePendingChoice(inqSup, 0);
      if (inqSup.tags.includes("inquisition_agent") || inqSup.tags.includes("interrogator_rank")) {
        fail(4, `Stage 26 [B-3] supersedeTags failed to remove junior inquisition tags on inquisitor promotion`);
      }

      // 6) B-4: dyn_corruption_brink & dyn_twilight_bedside grimdark vs standard differentiation
      const stdBrink = Engine.createCorruptionBrinkEvent({ worldId: "terra", difficulty: "standard" });
      const gdBrink = Engine.createCorruptionBrinkEvent({ worldId: "terra", difficulty: "grimdark" });
      if (stdBrink.choices[0].check.diff !== -20 || gdBrink.choices[0].check.diff !== -30 || stdBrink.choices[0].success.corruption !== -12 || gdBrink.choices[0].success.corruption !== -8) {
        fail(4, `Stage 26 [B-4] dyn_corruption_brink standard vs grimdark balance mismatch`);
      }
      const twProbe = Engine.createCharacter({ mode: "custom", difficulty: "grimdark", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      twProbe.age = 68;
      twProbe.careerId = "administratum";
      const gdTw = Engine.createTwilightBedsideEvent(twProbe);
      twProbe.difficulty = "standard";
      const stdTw = Engine.createTwilightBedsideEvent(twProbe);
      if (stdTw.choices[1].effect.wounds !== 12 || gdTw.choices[1].effect.wounds !== 8) {
        fail(4, `Stage 26 [B-4] dyn_twilight_bedside standard vs grimdark rally heal mismatch`);
      }

      // 7) B-5 + Stage 25 P2 handoffs: 8-tree obituaries, living_miracle peaceful end phrasing, non-Codex Chapter Master, Navigator Nihilus, schola/noble abhuman exclusion
      const milCmd = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "militarum_family", traitId: "none", eraId: "armageddon", gender: "male" });
      milCmd.age = 55;
      milCmd.careerId = "militarum_officer";
      milCmd.tags.push("militarum", "imperial_military");
      const milGrade = Engine.evaluateLifeGrade(milCmd);
      if (milGrade.rank !== "ASTRA MILITARUM — HONOURED OFFICER") {
        fail(4, `Stage 26 [B-5] militarum Tier 3+ officer did not receive dedicated obituary, got "${milGrade.rank}"`);
      }
      const mirRet = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "ecclesiarchy_novice", traitId: "none", eraId: "armageddon", gender: "female" });
      mirRet.age = 72;
      mirRet.careerId = "menial_worker";
      mirRet.tags.push("living_miracle");
      mirRet.deathCause = "향년 72세, 오펠리아 VII에서 명예로운 퇴임 끝에 황제의 품으로 영면";
      const mirGrade = Engine.evaluateLifeGrade(mirRet);
      if (mirGrade.verdict.includes("순교와 행적") || !mirGrade.verdict.includes("헌신과 행적")) {
        fail(4, `Stage 26 [B-5] living_miracle peaceful retirement still printed martyrdom phrasing`);
      }
      const btCm = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      btCm.age = 220;
      btCm.careerId = "chapter_master";
      btCm.chapterId = "black_templars";
      btCm.chapterName = "블랙 템플러";
      btCm.tags.push("astartes", "transhuman", "chapter_master");
      if (Engine.evaluateLifeGrade(btCm).verdict.includes("천 명의 죽음의 천사")) {
        fail(4, `Stage 26 [P2 Lore] Chapter Master verdict still hardcoded Codex 1,000 Marines phrasing`);
      }
      const navNih = Engine.createCharacter({ mode: "custom", worldId: "baal", originId: "navigator_house", traitId: "none", eraId: "indomitus", gender: "male" });
      navNih.age = 110;
      navNih.careerId = "nav_senior";
      navNih.tags.push("navigator", "navis_officer", "imperial_nihilus");
      const navEv = Engine.createHonorableEndingEvent(navNih);
      if (!navEv.text.includes("임페리움 니힐루스")) {
        fail(4, `Stage 26 [P2 Lore] Navigator honorable ending in Imperial Nihilus missed Nihilus Astronomican blackout phrasing`);
      }
      Math.random = origRandom;
      for (const oid of ["schola_progenium", "planetary_noble", "rogue_trader_scion"]) {
        for (let k = 0; k < 60; k++) {
          const c = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: oid, traitId: "random", eraId: "armageddon", gender: "male" });
          if (c.traitId === "abhuman_ogryn" || c.traitId === "abhuman_ratling") {
            fail(4, `Stage 26 [P2 Lore] origin "${oid}" randomly rolled abhuman trait "${c.traitId}"`);
            break;
          }
        }
      }
      Math.random = () => 0.5;
    }

    // Stage 27: Dynamic centenarianOps static + live archetype linter (21 templates x ages 35/65/120)
    {
      const DUP_WORD_RE = /([가-힣]{2,})\s+\1/;
      const BAD_TITLE_RE = /원로\s*암살|베테랑\s*현현|패권\s*패권/;
      const checkDynamicText = (str, owner) => {
        if (!str) return;
        for (const rx of forbiddenTerms) {
          rx.lastIndex = 0;
          if (rx.test(str)) fail(4, `Stage 27 dynamic op forbidden term ${rx} in ${owner}: "${str}"`);
        }
        forbiddenSymbols.lastIndex = 0;
        if (forbiddenSymbols.test(str)) {
          fail(4, `Stage 27 dynamic op forbidden symbol in ${owner}: "${str}"`);
        }
        if (DUP_WORD_RE.test(str)) {
          fail(4, `Stage 27 dynamic op duplicated word in ${owner}: "${str}"`);
        }
        if (BAD_TITLE_RE.test(str)) {
          fail(4, `Stage 27 dynamic op malformed title phrase in ${owner}: "${str}"`);
        }
      };

      const allOps = [
        ...CENTENARIAN_OP_POOLS.transhuman,
        ...CENTENARIAN_OP_POOLS.mortal,
        ...CENTENARIAN_OP_POOLS.chaos
      ];
      if (allOps.length < 21) {
        fail(4, `Stage 27 CENTENARIAN_OP_POOLS expected >= 21 ops, got ${allOps.length}`);
      }
      const opIds = new Set();
      for (const op of allOps) {
        if (opIds.has(op.id)) fail(4, `Stage 27 duplicate dynamic op id "${op.id}"`);
        opIds.add(op.id);
        if (!op.earlyTitle || !op.earlyCategory) {
          fail(4, `Stage 27 dynamic op "${op.id}" missing explicit earlyTitle or earlyCategory`);
        }
        checkDynamicText(op.title, `${op.id}.title`);
        checkDynamicText(op.earlyTitle, `${op.id}.earlyTitle`);
        checkDynamicText(op.earlyCategory, `${op.id}.earlyCategory`);
        if (op.earlyTitle.includes("장수기") || op.earlyCategory.includes("장수기")) {
          fail(4, `Stage 27 dynamic op "${op.id}" leaks "장수기" in earlyTitle/earlyCategory`);
        }

        // Probe build() across real conditional branches at ages 35, 65, 120
        const probeVariants = [
          { tag: "std", isFeral: false, isGreyKnight: false, isDaemonPrince: false, hasBionic: true, isMechanicus: false, incorruptible: false, isKrieg: false },
          { tag: "alt", isFeral: true, isGreyKnight: true, isDaemonPrince: true, hasBionic: false, isMechanicus: false, incorruptible: true, isKrieg: op.id === "dyn_cent_augmetic_tune" }
        ];
        for (const age of [35, 65, 120]) {
          for (const v of probeVariants) {
            const probeCtx = {
              worldName: v.isFeral ? "펜리스" : "카디아",
              isChaos: CENTENARIAN_OP_POOLS.chaos.includes(op),
              isDaemonPrince: v.isDaemonPrince && CENTENARIAN_OP_POOLS.chaos.includes(op) && !op.id.startsWith("dyn_cent_heretic_"),
              isMortalSecretHeretic: op.id.startsWith("dyn_cent_heretic_"),
              isDreadnought: false,
              isGreyKnight: v.isGreyKnight && op.id === "dyn_cent_warp_patrol",
              isCustodes: op.id === "dyn_cent_blood_games" || op.id === "dyn_cent_custodes_shield_host",
              isLivingSaint: op.id === "dyn_cent_living_miracle",
              isTranshuman: CENTENARIAN_OP_POOLS.transhuman.includes(op),
              isTerra: op.id === "dyn_cent_blood_games",
              isTerraOrMars: op.id === "dyn_cent_blood_games",
              careerTier: 4,
              isOgryn: false,
              isAssassin: op.id.startsWith("dyn_cent_assassin_"),
              isGrandMasterAssassins: false,
              isVoidHabitat: false,
              isCloistered: false,
              isUnderworld: false,
              isInNihilus: false,
              isVoidCapable: true,
              isMechanicus: v.isMechanicus,
              hasRejuvenat: true,
              hasBionic: v.hasBionic,
              isKrieg: v.isKrieg,
              isOnKrieg: false,
              isFeral: v.isFeral,
              incorruptible: v.incorruptible
            };
            const built = op.build({ age, year: 900 + age }, probeCtx);
            const evObj = {
              id: `${op.id}_a${age}_${v.tag}`,
              title: age < 100 ? op.earlyTitle : op.title,
              category: age < 100 ? op.earlyCategory : "장수기 동적 작전",
              text: built.text,
              choices: built.choices,
              source: built.source
            };
            validateEventChoices(evObj, evObj.id);
            checkDynamicText(evObj.title, `${evObj.id}.title`);
            checkDynamicText(evObj.text, `${evObj.id}.text`);
            for (const ch of evObj.choices || []) {
              checkDynamicText(ch.label, `${evObj.id}.choice.label`);
              for (const o of [ch.effect, ch.success, ch.fail, ch.critSuccess, ch.critFail]) {
                if (o && o.text) checkDynamicText(o.text, `${evObj.id}.outcome.text`);
              }
            }
          }
        }
      }

      // Live createDynamicCentenarianEvent verification across key archetypes
      const dynHelpers = {
        getWorld: Engine.getWorld,
        getCareer: Engine.getCareer,
        isIncorruptibleState: () => false
      };
      const liveArchetypes = [
        { label: "daemon_prince@35", worldId: "cadia", originId: "underhive_scum", careerId: "daemon_prince", tags: ["daemon_prince", "heretic", "chaos_aligned"], age: 35, opts: {} },
        { label: "chaos_champion@65", worldId: "cadia", originId: "underhive_scum", careerId: "chaos_champion", tags: ["chaos_champion", "heretic", "chaos_aligned"], age: 65, opts: { allowEarlyChaosFallback: true } },
        { label: "feral_heretic@65", worldId: "generic_feral", originId: "imperial_citizen", careerId: "chaos_cultist", tags: ["heretic", "chaos_aligned"], age: 65, opts: { allowEarlyChaosFallback: true } },
        { label: "secret_heretic@65", worldId: "necromunda", originId: "underhive_scum", careerId: "chaos_cultist", tags: ["heretic", "chaos_aligned"], age: 65, opts: { allowEarlyChaosFallback: true } },
        { label: "living_saint@65", worldId: "ophelia7", originId: "ecclesiarchy_novice", careerId: "living_saint", tags: ["living_saint", "transhuman", "sororitas"], age: 65, opts: { allowVeteranFallback: true } },
        { label: "custodes@120", worldId: "cadia", originId: "terra_high_blood", careerId: "adeptus_custodes", tags: ["custodes", "transhuman"], age: 120, opts: {} },
        { label: "assassin_op@65", worldId: "terra", originId: "schola_progenium", careerId: "assassin_operative", tags: ["assassin", "clade_vindicare"], age: 65, opts: { allowVeteranFallback: true } },
        { label: "gm_assassins@120", worldId: "terra", originId: "schola_progenium", careerId: "grand_master_of_assassins", tags: ["assassin", "grand_master_assassins", "high_lord_terra"], age: 120, opts: {} },
        { label: "krieg_born_gma@120", homeWorldId: "krieg", worldId: "terra", originId: "imperial_citizen", careerId: "grand_master_of_assassins", tags: ["assassin", "grand_master_assassins", "high_lord_terra", "rejuvenat"], age: 120, opts: {} },
        { label: "krieg_born_archmagos@120", homeWorldId: "krieg", worldId: "mars", originId: "imperial_citizen", careerId: "archmagos", tags: ["mechanicus", "magos", "bionic"], age: 120, opts: {} },
        { label: "navigator_feral_orbit@120", homeWorldId: "terra", worldId: "generic_feral", originId: "navigator_house", careerId: "nav_novator", tags: ["navigator", "nav_novator"], age: 120, opts: {} },
        { label: "inquisitor@65", worldId: "terra", originId: "schola_progenium", careerId: "inquisitor", tags: ["inquisitor", "rosette"], age: 65, opts: { allowVeteranFallback: true } }
      ];
      const KRIEG_DYNASTY_RE = /옛 일기장|젊은 날의 이름|손주 세대|어머니|아버지/;
      for (const spec of liveArchetypes) {
        const st = Engine.createCharacter({ mode: "custom", worldId: spec.homeWorldId || spec.worldId, originId: spec.originId, traitId: "none", eraId: "indomitus", gender: "male" });
        if (spec.homeWorldId && spec.worldId !== spec.homeWorldId) {
          st.worldId = spec.worldId;
        }
        st.age = spec.age;
        st.year = st.birthYear + spec.age;
        st.careerId = spec.careerId;
        st.tags = [...new Set([...st.tags, ...spec.tags])];
        let hits = 0;
        for (let k = 0; k < 8; k++) {
          st.lastCentenarianOpYear = -999;
          const ev = createDynamicCentenarianEvent(st, null, dynHelpers, spec.opts);
          if (!ev) continue;
          hits++;
          if (spec.age < 100 && (ev.title.includes("장수기") || ev.category.includes("장수기"))) {
            fail(4, `Stage 27 live dynamic op leaked "장수기" at age ${spec.age} for ${spec.label}: "${ev.title}"`);
          }
          if (spec.careerId === "grand_master_of_assassins" && (ev.id === "dyn_cent_assassin_black_dossier" || ev.id === "dyn_cent_assassin_temple_trial")) {
            fail(4, `Stage 27 grand_master_of_assassins triggered field assassin op "${ev.id}"`);
          }
          if (spec.careerId === "chaos_champion" && ev.text.includes("필멸의 굴레")) {
            fail(4, `Stage 27 chaos_champion op "${ev.id}" used mismatched transhuman/daemon phrasing ("필멸의 굴레")`);
          }
          if (spec.homeWorldId === "krieg") {
            if (ev.id === "dyn_cent_dynasty_heir") {
              fail(4, `Stage 28 Krieg-born senior "${spec.label}" leaked into dyn_cent_dynasty_heir`);
            }
            const blob = [ev.title, ev.text, ...(ev.choices || []).flatMap((c) => [c.label, c.effect && c.effect.text, c.success && c.success.text, c.fail && c.fail.text])].filter(Boolean).join(" ");
            if (KRIEG_DYNASTY_RE.test(blob)) {
              fail(4, `Stage 28 Krieg-born senior "${spec.label}" op "${ev.id}" leaked non-Krieg personal/diary wording`);
            }
          }
          checkDynamicText(ev.title, `${spec.label}:${ev.id}.title`);
          checkDynamicText(ev.category, `${spec.label}:${ev.id}.category`);
          checkDynamicText(ev.text, `${spec.label}:${ev.id}.text`);
        }
        if (hits === 0) {
          fail(4, `Stage 27/28 live archetype ${spec.label} produced 0 dynamic ops`);
        }
      }

      // Stage 28 Krieg surface enlisted exclusion guard: Krieg guardsman on Krieg without bionic/rejuvenat stays out of civic/court ops
      {
        const krEnlisted = Engine.createCharacter({ mode: "custom", worldId: "krieg", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
        krEnlisted.age = 120;
        krEnlisted.year = krEnlisted.birthYear + 120;
        krEnlisted.careerId = "astra_militarum";
        krEnlisted.tags = [...new Set([...krEnlisted.tags, "militarum"])];
        for (let k = 0; k < 6; k++) {
          krEnlisted.lastCentenarianOpYear = -999;
          const ev = createDynamicCentenarianEvent(krEnlisted, null, dynHelpers, {});
          if (ev) {
            fail(4, `Stage 28 Krieg enlisted trooper on Krieg leaked into elder op "${ev.id}"`);
          }
        }
      }

      // Underworld career exclusion guard: hive_crime_lord & underhive_boss must never receive Imperial bureaucratic/court ops
      const FORBIDDEN_UNDERWORLD_OPS = new Set(["dyn_cent_frontier_tithe", "dyn_cent_forbidden_codex", "dyn_cent_dynasty_heir"]);
      for (const uwSpec of [
        { careerId: "hive_crime_lord", tags: ["crime_lord", "rejuvenat"], age: 65, opts: { allowVeteranFallback: true } },
        { careerId: "underhive_boss", tags: ["gang_leader", "rejuvenat"], age: 110, opts: {} }
      ]) {
        const uw = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "indomitus", gender: "male" });
        uw.age = uwSpec.age;
        uw.year = uw.birthYear + uwSpec.age;
        uw.careerId = uwSpec.careerId;
        uw.tags = [...new Set([...uw.tags, ...uwSpec.tags])];
        for (let k = 0; k < 8; k++) {
          uw.lastCentenarianOpYear = -999;
          const ev = createDynamicCentenarianEvent(uw, null, dynHelpers, uwSpec.opts);
          if (ev && FORBIDDEN_UNDERWORLD_OPS.has(ev.id)) {
            fail(4, `Stage 27 underworld career "${uwSpec.careerId}" leaked into Imperial elder op "${ev.id}"`);
          }
        }
      }
    }
  } finally {
    Math.random = origRandom;
  }
}
