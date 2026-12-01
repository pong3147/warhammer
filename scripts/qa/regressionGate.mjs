// Stage 17 ~ Stage 26 상설 회귀 검증 모듈 (scripts/qa.mjs 분리 — Stage 27 C-1)
import { isClosedVowCrossBlocked } from "../../src/engine/careerRules.js";
import { CENTENARIAN_OP_POOLS } from "../../src/engine/centenarianOps.js";
import { createTravelModule } from "../../src/engine/travel.js";
import { SURFACE_ONLY_LANDMARK_RE, isVoidNativeReq } from "./personaGate.mjs";

export async function runStageRegressionGate({
  DATA,
  Engine,
  fail,
  eventFiles,
  eventSourceByIndex,
  validateEventChoices,
  producedTags,
  gen,
  wmOffer,
  govOffer
}) {
  // Stage 17: Officio Assassinorum clade choice (normal & blank -> Culexus + real attemptCareerChange auto-open + isolation), Living Saint real acceptCareerOffer & aspect SSOT, Knight High Queen title & generic_knight travel
  {
    const assNorm = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "schola_progenium", traitId: "none", eraId: "armageddon", gender: "female" });
    assNorm.age = 16;
    assNorm.stats = { WS: 50, BS: 52, T: 45, Ag: 99, Int: 45, WP: 52, Fel: 40, Inf: 35 };
    const origRand = Math.random;
    Math.random = () => 0.1; // guarantee trialCheck pass
    let joinRes;
    try {
      joinRes = Engine.attemptCareerChange(assNorm, "assassin_initiate");
    } finally {
      Math.random = origRand;
    }
    if (!joinRes || !joinRes.ok || !assNorm.pendingEvent || !(assNorm.pendingEvent.id || "").startsWith("dyn_assassin_clade_")) {
      fail(4, `attemptCareerChange(assassin_initiate) did not auto-open dyn_assassin_clade event`);
    }
    Engine.resolvePendingChoice(assNorm, 0);
    if (!assNorm.tags.includes("clade_vindicare")) {
      fail(4, `Resolving Vindicare choice did not grant clade_vindicare tag`);
    }
    // Isolation check: assassin must be blocked from manual non-assassin career change
    assNorm.age = 20;
    assNorm.stats = { WS: 70, BS: 70, T: 70, Ag: 70, Int: 70, WP: 70, Fel: 70, Inf: 70 };
    const escRes = Engine.attemptCareerChange(assNorm, "commissar");
    if (escRes.ok) {
      fail(4, `Assassin initiate was allowed to escape into commissar via attemptCareerChange`);
    }

    const assBlank = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "schola_progenium", traitId: "blank", eraId: "armageddon", gender: "male" });
    assBlank.age = 16;
    assBlank.stats = { WS: 50, BS: 50, T: 45, Ag: 56, Int: 45, WP: 52, Fel: 30, Inf: 35 };
    const culexEv = Engine.createAssassinCladeEvent(assBlank);
    if (!culexEv || !culexEv.choices.some((ch) => ch.effect && (ch.effect.addTags || []).includes("clade_culexus"))) {
      fail(4, `Blank assassin initiate was not offered Culexus clade`);
    }

    // Living Saint real acceptCareerOffer + aspect priority SSOT (wrath tag overrides humane alignment consistently)
    const snt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "ecclesiarchy_novice", traitId: "emperor_blessed", eraId: "armageddon", gender: "female" });
    snt.age = 36;
    snt.careerId = "saint_vessel";
    snt.tags.push("saint_vessel", "living_miracle", "align_beacon_mercy");
    snt.faith = 97;
    snt.corruption = 0;
    snt.alignment = { humane: 70, dogmatic: 10, ruthless: 0 };
    snt.stats = { WS: 75, BS: 65, T: 65, Ag: 65, Int: 70, WP: 99, Fel: 82, Inf: 75 };
    const sntOffer = Engine.createDynamicCareerOfferEvent(snt, null, { forceOffer: true, targetCareerId: "living_saint" });
    if (!sntOffer || sntOffer.offeredCareerId !== "living_saint") {
      fail(4, `createDynamicCareerOfferEvent failed to offer living_saint to eligible saint_vessel`);
    }
    snt.pendingEvent = sntOffer;
    Math.random = () => 0.1;
    try {
      Engine.resolvePendingChoice(snt, 0);
    } finally {
      Math.random = origRand;
    }
    if (snt.careerId !== "living_saint" || !snt.tags.includes("living_saint") || !snt.tags.includes("transhuman")) {
      fail(4, `Resolving living_saint offer did not transition cleanly via applyCareerJoinEffects`);
    }
    // Check explicit wrath tag beats humane dominant across title, action, and obituary
    snt.tags.push("saint_wrath_aspect");
    const wrathTitle = Engine.getCareerDisplayTitle(snt);
    const wrathAct = Engine.getCareerAction(snt);
    const wrathGrade = Engine.evaluateLifeGrade(snt);
    if (!wrathTitle.includes("심판의 성광") || !wrathAct.name.includes("심판의 성광") || !wrathGrade.title.includes("심판의 불꽃")) {
      fail(4, `Living Saint aspect priority mismatch: title="${wrathTitle}", act="${wrathAct && wrathAct.name}", obit="${wrathGrade.title}"`);
    }
    snt.tags = snt.tags.filter((t) => t !== "saint_wrath_aspect");
    snt.tags.push("saint_mercy_aspect");
    const sntGrade = Engine.evaluateLifeGrade(snt);
    if (!sntGrade.rank.includes("LIVING SAINT")) {
      fail(4, `Living Saint obituary rank mismatch: ${sntGrade.rank}`);
    }
    const sntTitle = Engine.getCareerDisplayTitle(snt);
    if (!sntTitle.includes("살아 있는 성녀") || !sntTitle.includes("자비의 성광")) {
      fail(4, `Female humane Living Saint display title mismatch: "${sntTitle}"`);
    }
    snt.age = 60;
    if (!Engine.canRetireHonorably(snt).ok) {
      fail(4, `Tier 6 Living Saint at age 60 should qualify for honorable ending`);
    }

    // Knight High Queen gender display title & generic_knight travel candidate
    const kq = Engine.createCharacter({ mode: "custom", worldId: "generic_knight", originId: "knight_house", traitId: "none", eraId: "armageddon", gender: "female" });
    kq.age = 42;
    kq.careerId = "knight_high_king";
    kq.tags.push("knight_high_king", "imperial_knight");
    const kqTitle = Engine.getCareerDisplayTitle(kq);
    if (!kqTitle.includes("하이 퀸")) {
      fail(4, `Female knight_high_king display title mismatch: "${kqTitle}"`);
    }
    const travFromTerra = Engine.getTravelCandidateWorlds(gen);
    if (!travFromTerra.some((w) => w.id === "generic_knight")) {
      fail(4, `generic_knight missing from getTravelCandidateWorlds`);
    }

    // Stage 18: 100% named character encounter, real met_* production & chronicle coverage + live preset->war simulation + obituary priority
    const allEvAndTl = [...DATA.EVENTS, ...DATA.TIMELINE];
    for (const ch of DATA.CHARACTERS) {
      const appeared = allEvAndTl.some((ev) => Array.isArray(ev.characters) && ev.characters.includes(ch.id));
      if (!appeared) fail(4, `Named character "${ch.id}" (${ch.name}) has 0 event/timeline appearances`);
      const metTag = `met_${ch.id}`;
      if (!producedTags.has(metTag)) fail(4, `Named character "${ch.id}" (${ch.name}) has 0 choice outcomes producing ${metTag}`);
      const hasMetChron = DATA.CHRONICLES.some((c) => {
        const r = c.req || {};
        return (Array.isArray(r.allTags) && r.allTags.includes(metTag)) ||
               (Array.isArray(r.anyTags) && r.anyTags.includes(metTag));
      });
      if (!hasMetChron) fail(4, `Named character "${ch.id}" (${ch.name}) has 0 ${metTag} chronicle follow-ups`);
    }
    const eraWarChecks = [
      { eraId: "gothic_war", tlId: "tl_gothic_war", worldId: "cadia" },
      { eraId: "first_armageddon", tlId: "tl_first_armageddon_shame", worldId: "armageddon" }
    ];
    for (const check of eraWarChecks) {
      const preset = (Engine.ERA_PRESETS || []).find((p) => p.id === check.eraId);
      const tl = DATA.TIMELINE.find((t) => t.id === check.tlId);
      if (!preset) fail(4, `Missing Stage 18 era preset "${check.eraId}"`);
      if (!tl) fail(4, `Missing Stage 18 timeline war "${check.tlId}"`);
      if (preset && tl) {
        const minReach = preset.maxYear + 14;
        const maxReach = preset.minYear + 45;
        if (tl.year < minReach || tl.year > maxReach) {
          fail(4, `Era preset "${check.eraId}" (${preset.minYear}~${preset.maxYear}) cannot naturally reach ${check.tlId} (${tl.year}; expected ${minReach}~${maxReach})`);
        }
        // Live runtime simulation confirming the preset actually fires the target war
        let fired = false;
        for (let trial = 0; trial < 10 && !fired; trial++) {
          const st = Engine.createCharacter({ mode: "custom", worldId: check.worldId, originId: "imperial_citizen", traitId: "none", eraId: check.eraId, gender: "male" });
          let q = 0;
          while (st.alive && st.year <= (tl.endYear || tl.year) + 1 && q < 180) {
            Engine.advanceQuarter(st, { fastChildhood: true });
            while (st.alive && st.pendingEvent) {
              if (st.pendingEvent.id === check.tlId) fired = true;
              const opts = st.pendingEvent.choices || [];
              const safeIdx = opts.findIndex((c) => !c.req);
              Engine.resolvePendingChoice(st, safeIdx >= 0 ? safeIdx : 0);
            }
            q++;
          }
          if (st.triggeredTimeline && st.triggeredTimeline.includes(check.tlId)) fired = true;
        }
        if (!fired) fail(4, `Era preset "${check.eraId}" failed to fire ${check.tlId} across 10 live simulation trials`);
      }
    }
    // Direct met_<id> tag must beat global dispatch metCharacters in obituary epilogue
    const epiTest = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
    epiTest.metCharacters = ["abaddon", "guilliman", "trazyn"];
    epiTest.tags.push("met_trazyn");
    const epiText = Engine.evaluateLifeGrade(epiTest).verdict || "";
    if (!epiText.includes("솔렘나스")) {
      fail(4, `Direct met_trazyn epilogue was masked by global metCharacters: "${epiText}"`);
    }

    // Stage 19-S1: Declarative stratification unit tests (socialTier / lifeRealm / bodyClass / excludeTrees / maxCareerTier)
    const s19Desc = Engine.describeReq({
      minSocialTier: "common",
      maxSocialTier: "elite",
      anyRealms: ["civilian"],
      anyBodyClasses: ["mortal"],
      maxCareerTier: 3
    });
    if (!s19Desc || !s19Desc.includes("신분 계층") || !s19Desc.includes("생활권") || !s19Desc.includes("신체 분류") || !s19Desc.includes("Tier 3")) {
      fail(4, `describeReq failed for Stage 19-S1 stratification keys: "${s19Desc}"`);
    }
    const s19ExclDesc = Engine.describeReq({ excludeRealms: ["cloistered"], excludeBodyClasses: ["dreadnought"], excludeTrees: ["astartes"] });
    if (!s19ExclDesc) fail(4, `describeReq returned empty string for exclude-only stratification req`);

    const nobleKid = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "armageddon", gender: "male" });
    nobleKid.age = 7;
    const nobleStrat = Engine.getStratification(nobleKid);
    if (nobleStrat.socialTier !== "elite" || nobleStrat.lifeRealm !== "civilian" || nobleStrat.bodyClass !== "mortal") {
      fail(4, `Terra high-blood kid stratification mismatch: ${JSON.stringify(nobleStrat)}`);
    }
    if (Engine.checkReq(nobleKid, { maxSocialTier: "common" })) {
      fail(4, `Terra high-blood kid should fail maxSocialTier: "common"`);
    }
    if (!Engine.checkReq(nobleKid, { minSocialTier: "elite", anyRealms: ["civilian"], anyBodyClasses: ["mortal"] })) {
      fail(4, `Terra high-blood kid should pass elite/civilian/mortal stratification check`);
    }

    // Stage 19-S2 / Stage 26: SAVE_VERSION 5, 14-17 noble apprenticeship, admission exam & cooldowns, sworn lock & scout offer, canAccessWorld & forced travel lock, diminished growth & computeCheckPreview
    if (Engine.SAVE_VERSION !== 5) {
      fail(4, `Expected SAVE_VERSION === 5 for Stage 26, got ${Engine.SAVE_VERSION}`);
    }
    const legV3 = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    delete legV3.careerRetryAfter;
    delete legV3.lastCareerChangeYear;
    legV3.saveVersion = 3;
    const migV5 = Engine.migrateState(legV3);
    if (!migV5 || migV5.saveVersion !== 5 || typeof migV5.careerRetryAfter !== "object" || migV5.lastCareerChangeYear !== -999) {
      fail(4, `SAVE_VERSION 3 -> 5 migration failed for careerRetryAfter/lastCareerChangeYear`);
    }

    // Rule 1: planetary_noble stays child during ages 14-18 (allows minAge:18 institutions!), auto-assigns administratum at age 19; navigator still assigns at 14
    const nob14 = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "male" });
    nob14.age = 13;
    nob14.quarter = 3;
    nob14.year = nob14.birthYear + 13;
    Engine.advanceQuarter(nob14);
    if (nob14.age !== 14 || nob14.careerId !== "child") {
      fail(4, `Planetary noble should remain child during 14-18 apprenticeship, got careerId=${nob14.careerId}`);
    }
    nob14.pendingEvent = null;
    nob14.age = 17;
    nob14.quarter = 3;
    nob14.year = nob14.birthYear + 17;
    nob14.wounds = 100;
    Engine.advanceQuarter(nob14);
    if (nob14.age !== 18 || nob14.careerId !== "child") {
      fail(4, `Planetary noble at age 18 should still have full age-18 window to choose minAge:18 institutions, got ${nob14.careerId}`);
    }
    nob14.pendingEvent = null;
    nob14.age = 18;
    nob14.quarter = 3;
    nob14.year = nob14.birthYear + 18;
    nob14.wounds = 100;
    Engine.advanceQuarter(nob14);
    if (nob14.age !== 19 || nob14.careerId !== "administratum") {
      fail(4, `Planetary noble still child entering age 19 should auto-assign to administratum, got ${nob14.careerId}`);
    }
    const nav14 = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "navigator_house", traitId: "none", eraId: "armageddon", gender: "female" });
    nav14.age = 13;
    nav14.quarter = 3;
    nav14.year = nav14.birthYear + 13;
    Engine.advanceQuarter(nav14);
    if (nav14.careerId !== "nav_apprentice") {
      fail(4, `Navigator origin should auto-assign to nav_apprentice at 14, got ${nav14.careerId}`);
    }

    // Rule 2: Non-lethal d100 admission exam (40-88%), 2-yr retry cooldown, 2-yr minimum service cooldown, sworn horizontal lock, closed-vow guard, psyker demotion guard & scout offer exemption
    const appSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    appSt.age = 20;
    appSt.year = 960;
    appSt.careerId = "menial_worker";
    appSt.careerHistory = ["child", "menial_worker"];
    appSt.stats = { WS: 42, BS: 42, T: 42, Ag: 42, Int: 46, WP: 44, Fel: 42, Inf: 55 };
    const admPrev = Engine.getAdmissionPreview(appSt, "administratum");
    if (!admPrev || admPrev.target < 40 || admPrev.target > 88) {
      fail(4, `getAdmissionPreview target out of [40,88] range: ${JSON.stringify(admPrev)}`);
    }
    Math.random = () => 0.99; // force admission failure
    let admFailRes;
    try {
      admFailRes = Engine.attemptCareerChange(appSt, "administratum");
    } finally {
      Math.random = origRand;
    }
    if (!admFailRes || admFailRes.ok || !admFailRes.denied || !appSt.alive || appSt.careerRetryAfter.administratum !== 962) {
      fail(4, `Admission failure must be non-lethal and set 2-yr retry cooldown: ${JSON.stringify(admFailRes)}`);
    }
    const retryBlocked = Engine.attemptCareerChange(appSt, "administratum");
    if (retryBlocked.ok || !retryBlocked.cooldown) {
      fail(4, `Immediate retry after admission failure was not blocked by 2-yr retry cooldown`);
    }
    appSt.year = 962;
    Math.random = () => 0.01; // force admission pass
    let admPassRes;
    try {
      admPassRes = Engine.attemptCareerChange(appSt, "administratum");
    } finally {
      Math.random = origRand;
    }
    if (!admPassRes || !admPassRes.ok || appSt.careerId !== "administratum" || appSt.lastCareerChangeYear !== 962) {
      fail(4, `Admission pass failed to join administratum and record lastCareerChangeYear: ${JSON.stringify(admPassRes)}`);
    }
    // Sworn institution horizontal shopping must be blocked manually even after cooldown
    appSt.year = 965;
    appSt.stats.WP = 55;
    appSt.stats.WS = 55;
    appSt.stats.Inf = 58;
    const horizBlocked = Engine.attemptCareerChange(appSt, "arbites");
    if (horizBlocked.ok || Engine.isManualCareerAllowed(appSt, Engine.getCareer("arbites"))) {
      fail(4, `Sworn institution (administratum) was allowed manual horizontal transfer to arbites`);
    }
    // Previously held career repeat must be rejected in attemptCareerChange
    const repeatBlocked = Engine.attemptCareerChange(appSt, "menial_worker");
    if (repeatBlocked.ok) {
      fail(4, `attemptCareerChange allowed re-joining previously held career menial_worker`);
    }
    // Apex Tier 5/6 latent psyker must NOT be allowed to manually demote into Tier-3 sanctioned_psyker
    const apexPsy = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "planetary_noble", traitId: "psyker", eraId: "armageddon", gender: "male" });
    apexPsy.age = 45;
    apexPsy.careerId = "inquisitor";
    apexPsy.stats.WP = 70;
    if (Engine.isManualCareerAllowed(apexPsy, Engine.getCareer("sanctioned_psyker"))) {
      fail(4, `Tier 5 inquisitor was allowed manual demotion into Tier 3 sanctioned_psyker`);
    }
    // Closed-vow order (mechanicus) must NOT be scouted into unrelated mundane careers like arbites
    const mechSt = Engine.createCharacter({ mode: "custom", worldId: "mars", originId: "mechanicus_menial", traitId: "none", eraId: "armageddon", gender: "male" });
    mechSt.age = 24;
    mechSt.year = 960;
    mechSt.careerId = "skitarii";
    mechSt.careerHistory = ["child", "skitarii"];
    mechSt.tags.push("mechanicus", "bionic");
    mechSt.stats = { WS: 50, BS: 50, T: 50, Ag: 50, Int: 55, WP: 55, Fel: 50, Inf: 60 };
    const badScout = Engine.createDynamicCareerOfferEvent(mechSt, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "arbites" });
    if (badScout && badScout.offeredCareerId === "arbites") {
      fail(4, `Closed-vow Skitarii was poached into unrelated arbites via Scout Invitation`);
    }
    // Same-tree 2-yr minimum service cooldown enforcement
    appSt.lastCareerChangeYear = 965;
    appSt.careerId = "astra_militarum";
    appSt.careerHistory = ["child", "astra_militarum"];
    appSt.stats = { WS: 50, BS: 50, T: 50, Ag: 50, Int: 50, WP: 50, Fel: 50, Inf: 55 };
    const servBlocked = Engine.attemptCareerChange(appSt, "militarum_sergeant");
    if (servBlocked.ok || !servBlocked.cooldown) {
      fail(4, `Same-tree manual promotion within 2-yr minimum service period was not blocked`);
    }
    // Dynamic Scout Invitation bypasses manual horizontal lock & 2-yr service cooldown
    const scoutEv = Engine.createDynamicCareerOfferEvent(appSt, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "arbites" });
    if (!scoutEv || !scoutEv.isScoutOffer || scoutEv.offeredCareerId !== "arbites") {
      fail(4, `createDynamicCareerOfferEvent failed to generate cross-institution Scout Invitation for arbites`);
    }
    appSt.pendingEvent = scoutEv;
    Engine.resolvePendingChoice(appSt, 0);
    if (appSt.careerId !== "arbites") {
      fail(4, `Accepting Scout Invitation did not bypass manual lock and transition to arbites`);
    }

    // Rule 3: canAccessWorld matrix (Treaty of Mars, Imperial Fists Terra, Chapter homeworlds), forced-duty travel lock, Chaos transit isolation, noble Inf scope, 4yr/3yr cooldown
    const civTrav = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    civTrav.age = 24;
    civTrav.year = 950;
    civTrav.careerId = "menial_worker";
    civTrav.faith = 40;
    civTrav.stats.Inf = 25;
    for (const restrictedId of ["baal", "fenris", "nocturne", "terra", "mars", "krieg", "catachan"]) {
      if (Engine.canAccessWorld(civTrav, restrictedId).allowed) {
        fail(4, `Ordinary civilian (faith 40, Inf 25) should be denied access to ${restrictedId}`);
      }
    }
    if (!Engine.canAccessWorld(civTrav, "armageddon").allowed) {
      fail(4, `Ordinary civilian should be allowed access to armageddon`);
    }
    // Blood Angels chapter match -> Baal allowed, Fenris denied; Imperial Fists scout -> Terra allowed
    const baSt = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    baSt.age = 60;
    baSt.year = 950;
    baSt.careerId = "astartes_brother";
    baSt.chapterId = "blood_angels";
    baSt.tags.push("astartes", "transhuman");
    if (!Engine.canAccessWorld(baSt, "baal").allowed || Engine.canAccessWorld(baSt, "fenris").allowed) {
      fail(4, `Blood Angels brother access mismatch (baal allowed, fenris denied in peacetime)`);
    }
    const ifScout = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
    ifScout.age = 17;
    ifScout.careerId = "astartes_scout";
    ifScout.chapterId = "imperial_fists";
    if (!Engine.canAccessWorld(ifScout, "terra").allowed) {
      fail(4, `Imperial Fists scout should be allowed access to Terra`);
    }
    // Noble with Inf >= 45 -> Terra & Mars allowed, galaxy scope; Inf < 45 -> near scope & Terra/Mars denied
    const nobTrav = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "female" });
    nobTrav.age = 22;
    nobTrav.year = 950;
    nobTrav.careerId = "menial_worker";
    nobTrav.faith = 40;
    nobTrav.stats.Inf = 38;
    if (Engine.getTravelProfile(nobTrav).scope !== "near" || Engine.canAccessWorld(nobTrav, "terra").allowed || Engine.canAccessWorld(nobTrav, "mars").allowed) {
      fail(4, `Noble with Inf 38 should have near scope and be denied Terra/Mars petition`);
    }
    nobTrav.stats.Inf = 48;
    if (Engine.getTravelProfile(nobTrav).scope !== "galaxy" || !Engine.canAccessWorld(nobTrav, "terra").allowed || !Engine.canAccessWorld(nobTrav, "mars").allowed) {
      fail(4, `Noble with Inf 48 should have galaxy scope and pass Terra/Mars petition`);
    }
    // Devout pilgrimage (faith >= 65) unlocks Terra, but Treaty of Mars blocks Imperial Cult pilgrimage on Mars
    civTrav.faith = 68;
    if (!Engine.canAccessWorld(civTrav, "terra").allowed || Engine.canAccessWorld(civTrav, "mars").allowed) {
      fail(4, `Devout citizen (faith 68) must be allowed on Terra and denied Imperial Cult pilgrimage on Mars (Treaty of Mars)`);
    }
    // Forced-duty soldier travel locked manually
    const grdLock = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "militarum_family", traitId: "none", eraId: "armageddon", gender: "male" });
    grdLock.age = 20;
    grdLock.careerId = "astra_militarum";
    const grdProf = Engine.getTravelProfile(grdLock);
    if (grdProf.canAttempt || !grdProf.forcedLock || Engine.getTravelCandidateWorlds(grdLock).length !== 0) {
      fail(4, `Forced-duty astra_militarum must lock manual travel selection`);
    }
    // Cooldown 4yr for mid, 3yr for autonomous
    const midCd = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    midCd.age = 25;
    midCd.year = 963;
    midCd.lastTravelYear = 960;
    midCd.careerId = "imperial_navy";
    if (Engine.getTravelProfile(midCd).canAttempt) {
      fail(4, `Mid-tier travel cooldown must be 4 years (year 963 after 960 should still be blocked)`);
    }
    midCd.careerId = "rogue_trader";
    if (!Engine.getTravelProfile(midCd).canAttempt) {
      fail(4, `Autonomous travel cooldown must be 3 years (year 963 after 960 should be open)`);
    }

    // Pillar 4: Zero-decay diminished stat gain & computeCheckPreview SSOT (90% cap + modifiers + Chaos corruption exemption)
    const dimSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    dimSt.careerId = "menial_worker";
    dimSt.stats.Inf = 86;
    const passAt86 = Engine.applyDiminishedStatGain(dimSt, "Inf", 2, "passive");
    if (passAt86 !== 0 || dimSt.stats.Inf !== 86) {
      fail(4, `Non-specialty mortal passive gain at 86 must be 0 (zero decay), got delta=${passAt86}`);
    }
    dimSt.careerId = "master_of_administratum";
    dimSt.stats.Inf = 92;
    const evAt92 = Engine.applyDiminishedStatGain(dimSt, "Inf", 1, "event");
    if (evAt92 < 1 || dimSt.stats.Inf !== 93) {
      fail(4, `Branching event gain at 92 must still grant at least +1 (Tier 6 reachability), got delta=${evAt92}`);
    }
    const chkSt = Engine.createCharacter({ mode: "custom", worldId: "baal", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
    chkSt.age = 45;
    chkSt.careerId = "inquisitor"; // Tier 5 -> 고위 난제 -9
    chkSt.wounds = 40; // 부상 -8
    chkSt.corruption = 50; // 워프 오염 -8
    chkSt.tags.push("inquisitor", "imperial_nihilus"); // 임페리움 니힐루스 -5
    chkSt.stats.Int = 95;
    const prevCheck = Engine.computeCheckPreview(chkSt, { stat: "Int", diff: 0 });
    if (prevCheck.modifiers.length !== 4 || prevCheck.target !== 65) {
      fail(4, `computeCheckPreview situational modifiers mismatch (Tier 5): ${JSON.stringify(prevCheck)}`);
    }
    chkSt.careerId = "inquisition_interrogator"; // Tier 4 -> 고위 난제 -5
    const prevCheckT4 = Engine.computeCheckPreview(chkSt, { stat: "Int", diff: 0 });
    if (prevCheckT4.modifiers.length !== 4 || prevCheckT4.target !== 69) {
      fail(4, `computeCheckPreview situational modifiers mismatch (Tier 4): ${JSON.stringify(prevCheckT4)}`);
    }
    // Chaos Lord at high corruption must NOT receive corruption penalty
    chkSt.careerId = "chaos_lord";
    chkSt.wounds = 100;
    chkSt.corruption = 85;
    chkSt.tags = ["heretic", "chaos_aligned", "chaos_lord"];
    const chaosPrev = Engine.computeCheckPreview(chkSt, { stat: "WP", diff: 0 });
    if (chaosPrev.modifiers.some((m) => m.label.includes("오염"))) {
      fail(4, `Chaos Lord should be exempt from corruption check penalty: ${JSON.stringify(chaosPrev)}`);
    }
    chkSt.wounds = 100;
    chkSt.corruption = 0;
    chkSt.tags = [];
    chkSt.careerId = "menial_worker";
    chkSt.stats.Int = 100;
    const capPrev = Engine.computeCheckPreview(chkSt, { stat: "Int", diff: 20 });
    const capRoll = Engine.rollD100(chkSt, { stat: "Int", diff: 20 });
    if (capPrev.target !== 90 || !capPrev.capped || capRoll.target !== capPrev.target) {
      fail(4, `computeCheckPreview cap/SSOT sync failed: preview=${capPrev.target}, roll=${capRoll.target}`);
    }

    // Red-Team P1-1: getContextualOptions must pass real alignInfo (with .dominant) to isCareerTransitionBlocked
    const humGang = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
    humGang.age = 22;
    humGang.year = 962;
    humGang.careerId = "underhive_ganger";
    humGang.careerHistory = ["child", "underhive_ganger"];
    humGang.stats = { WS: 55, BS: 45, T: 45, Ag: 50, Int: 40, WP: 45, Fel: 50, Inf: 55 };
    humGang.alignment = { humane: 35, dogmatic: 0, ruthless: 0 };
    const humOpts = Engine.getContextualOptions(humGang);
    if (humOpts.unlockedCareers.some((c) => c.id === "underhive_boss")) {
      fail(4, `Humane underhive_ganger must NOT see underhive_boss in getContextualOptions.unlockedCareers`);
    }
    humGang.careerId = "underhive_boss";
    humGang.age = 30;
    const humBossOpts = Engine.getContextualOptions(humGang);
    if (humBossOpts.readyEventCareers.some((c) => c.id === "hive_crime_lord")) {
      fail(4, `Humane underhive_boss must NOT see hive_crime_lord in getContextualOptions.readyEventCareers`);
    }

    // Red-Team P1-2: Closed-vow orders blocked from event-mode cross-offers (crime lord/governor/general) and manual rt_seneschal escape
    const sorTest = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "female" });
    sorTest.age = 30;
    sorTest.year = 970;
    sorTest.careerId = "adepta_sororitas";
    sorTest.careerHistory = ["child", "sororitas_novitiate", "adepta_sororitas"];
    sorTest.tags.push("sororitas", "rogue_trader_blood");
    sorTest.stats = { WS: 62, BS: 55, T: 55, Ag: 52, Int: 55, WP: 65, Fel: 62, Inf: 65 };
    sorTest.alignment = { humane: 0, dogmatic: 0, ruthless: 45 };
    if (Engine.isManualCareerAllowed(sorTest, Engine.getCareer("rt_seneschal"))) {
      fail(4, `Closed-vow adepta_sororitas must NOT be allowed manual rt_seneschal transition`);
    }
    const sorCrimeOffer = Engine.createDynamicCareerOfferEvent(sorTest, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "hive_crime_lord" });
    if (sorCrimeOffer && sorCrimeOffer.offeredCareerId === "hive_crime_lord") {
      fail(4, `Closed-vow adepta_sororitas must NOT receive hive_crime_lord offer`);
    }
    const kngTest = Engine.createCharacter({ mode: "custom", worldId: "generic_knight", originId: "knight_house", traitId: "none", eraId: "armageddon", gender: "male" });
    kngTest.age = 45;
    kngTest.year = 975;
    kngTest.careerId = "knight_scion";
    kngTest.careerHistory = ["child", "knight_squire", "knight_scion"];
    kngTest.tags.push("imperial_knight", "imperial_military", "noble");
    kngTest.stats = { WS: 75, BS: 65, T: 65, Ag: 60, Int: 78, WP: 75, Fel: 80, Inf: 90 };
    const kngGovOffer = Engine.createDynamicCareerOfferEvent(kngTest, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "planetary_governor" });
    if (kngGovOffer && kngGovOffer.offeredCareerId === "planetary_governor") {
      fail(4, `Closed-vow knight_scion must NOT receive planetary_governor offer`);
    }
    const kngGenOffer = Engine.createDynamicCareerOfferEvent(kngTest, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "militarum_general" });
    if (kngGenOffer && kngGenOffer.offeredCareerId === "militarum_general") {
      fail(4, `Closed-vow knight_scion must NOT receive militarum_general offer`);
    }

    // Red-Team P1-3: Survived dynamic trialFailFor must set 2-yr careerRetryAfter blocking same-quarter manual retry
    const triSt = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    triSt.age = 16;
    triSt.year = 956;
    triSt.careerId = "pdf_trooper";
    triSt.wounds = 100;
    triSt.stats = { WS: 60, BS: 55, T: 60, Ag: 55, Int: 45, WP: 55, Fel: 40, Inf: 35 };
    triSt.pendingEvent = Engine.createDynamicCareerOfferEvent(triSt, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "astartes_scout" });
    if (triSt.pendingEvent && triSt.pendingEvent.offeredCareerId === "astartes_scout") {
      const savedRnd = Math.random;
      Math.random = () => 0.99; // fail d100 trialCheck AND survive failDeathChance (< 0.25)
      try {
        Engine.resolvePendingChoice(triSt, 0);
      } finally {
        Math.random = savedRnd;
      }
      if (!triSt.alive || triSt.careerRetryAfter.astartes_scout !== 958) {
        fail(4, `Survived dynamic trialFailFor must set careerRetryAfter to year+2 (958), got alive=${triSt.alive}, retry=${triSt.careerRetryAfter.astartes_scout}`);
      }
      const sameQRetry = Engine.attemptCareerChange(triSt, "astartes_scout");
      if (sameQRetry.ok || !sameQRetry.cooldown) {
        fail(4, `Same-quarter manual retry after failed dynamic trialCheck must be blocked by cooldown: ${JSON.stringify(sameQRetry)}`);
      }
    }

    // Red-Team P2-4: Feral world commoner travel blocked + Tanith pre-destruction warp time-dilation blocked
    const feralSt = Engine.createCharacter({ mode: "custom", worldId: "generic_feral", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    feralSt.age = 22;
    feralSt.careerId = "menial_worker";
    feralSt.stats.Inf = 35;
    if (Engine.getTravelProfile(feralSt).canAttempt) {
      fail(4, `Commoner on generic_feral must not be allowed manual pilgrim ship travel`);
    }
    const tanithWorld = Engine.getWorld("tanith");
    const tanSt = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "militarum_family", traitId: "none", eraId: "sabbat", gender: "male" });
    tanSt.year = 764;
    tanSt.age = 24;
    for (let k = 0; k < 20; k++) {
      const warpEv = Engine.createWarpAnomalyTransitEvent(tanSt, tanithWorld);
      if (warpEv && warpEv.id && warpEv.id.includes("dilation")) {
        fail(4, `Tanith warp anomaly at year 764 must NOT trigger time dilation past destroyedYear 765`);
      }
    }

    // Stage 19-A: Named spotlight cardinality discipline (AGENTS.md 2.2(6): <=1 per TIMELINE/normal event, <=2 only in named_crossover.js)
    for (const tl of DATA.TIMELINE) {
      const cnt = Array.isArray(tl.characters) ? tl.characters.length : 0;
      if (cnt > 1) {
        fail(4, `TIMELINE "${tl.id}" violates AGENTS.md 2.2(6) single-spotlight rule (${cnt} characters: ${tl.characters.join(", ")})`);
      }
    }
    DATA.EVENTS.forEach((ev, idx) => {
      const cnt = Array.isArray(ev.characters) ? ev.characters.length : 0;
      const srcFile = eventSourceByIndex[idx] || "";
      const isCrossover = srcFile === "src/data/events/themes/named_crossover.js";
      if (!isCrossover && cnt > 1) {
        fail(4, `Non-crossover event "${ev.id}" (${srcFile}) has ${cnt} characters (max 1 allowed outside named_crossover.js)`);
      }
      if (isCrossover && cnt > 2) {
        fail(4, `Crossover event "${ev.id}" has ${cnt} characters (max 2 allowed)`);
      }
    });
    const requiredS19aXovers = [
      "ev_s19a_xover_yarrick_ghazghkull",
      "ev_s19a_xover_creed_celestine",
      "ev_s19a_xover_dante_guilliman",
      "ev_s19a_xover_guilliman_cawl",
      "ev_s19a_xover_calgar_abaddon",
      "ev_s19a_xover_guilliman_mortarion"
    ];
    for (const xid of requiredS19aXovers) {
      const ev = DATA.EVENTS.find((e) => e.id === xid);
      if (!ev || !Array.isArray(ev.characters) || ev.characters.length !== 2) {
        fail(4, `Missing or malformed Stage 19-A 2-person crossover "${xid}"`);
      }
    }

    // Stage 19-B: Chronological integrity of split TIMELINE modules & shared resolveFactionEndingKey SSOT
    for (let i = 1; i < DATA.TIMELINE.length; i++) {
      if (DATA.TIMELINE[i].year < DATA.TIMELINE[i - 1].year) {
        fail(4, `Split TIMELINE order regressed: ${DATA.TIMELINE[i - 1].id}(${DATA.TIMELINE[i - 1].year}) -> ${DATA.TIMELINE[i].id}(${DATA.TIMELINE[i].year})`);
      }
    }
    const factionMatrix = [
      { careerId: "daemon_prince", tags: ["heretic", "daemon_prince"], expected: "daemon_prince" },
      { careerId: "chaos_lord", tags: ["heretic", "chaos_lord"], expected: "chaos_heretic" },
      { careerId: "living_saint", tags: ["living_saint"], expected: "living_saint" },
      { careerId: "saint_vessel", tags: ["saint_vessel", "saint_spark"], expected: "imperial_standard" },
      { careerId: "custodes_captain_general", tags: ["custodes", "captain_general", "high_lord_terra"], expected: "custodes" },
      { careerId: "astartes_brother", tags: ["astartes", "dreadnought"], expected: "dreadnought" },
      { careerId: "gk_supreme_grand_master", tags: ["grey_knight", "gk_supreme_master"], expected: "grey_knight" },
      { careerId: "astartes_captain", tags: ["astartes", "astartes_captain"], expected: "astartes" },
      { careerId: "knight_high_king", tags: ["imperial_knight", "knight_high_king"], expected: "imperial_knight" },
      { careerId: "grand_master_of_assassins", tags: ["assassin", "grand_master_assassins", "high_lord_terra"], expected: "officio_assassinorum" },
      { careerId: "nav_novator", tags: ["navigator", "nav_novator"], expected: "navis_navigator" },
      { careerId: "inquisitor", tags: ["inquisitor", "navigator", "navis_officer"], expected: "inquisition" },
      { careerId: "rogue_trader", tags: ["rogue_trader", "navigator", "navis_officer", "planetary_governor"], expected: "rogue_trader" },
      { careerId: "planetary_governor", tags: ["planetary_governor"], expected: "governor" },
      { careerId: "fabricator_general", tags: ["mechanicus", "magos", "fabricator_general", "high_lord_terra"], expected: "mechanicus" },
      { careerId: "master_of_administratum", tags: ["administratum", "high_lord_terra"], expected: "imperial_standard" }
    ];
    for (const row of factionMatrix) {
      if (Engine.getCareer(row.careerId).id !== row.careerId) {
        fail(4, `Stage 19-B factionMatrix references unknown careerId "${row.careerId}"`);
      }
      const fSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "female" });
      fSt.age = 70;
      fSt.faith = 85;
      fSt.careerId = row.careerId;
      fSt.tags = [...new Set([...fSt.tags, ...row.tags])];
      const resolved = Engine.resolveFactionEndingKey(fSt);
      if (resolved !== row.expected) {
        fail(4, `resolveFactionEndingKey(${row.careerId}) expected "${row.expected}", got "${resolved}"`);
      }
      const honEv = Engine.createHonorableEndingEvent(fSt);
      const grade = Engine.evaluateLifeGrade(fSt);
      if (!honEv || !honEv.title || !grade || !grade.rank || !grade.title) {
        fail(4, `Honorable ending or obituary failed for faction "${row.expected}" (${row.careerId})`);
      }
      // P1-1 regression: unascended mortal saint_vessel must NOT receive Golden Apotheosis
      if (row.careerId === "saint_vessel" && grade.rank.includes("GOLDEN APOTHEOSIS")) {
        fail(4, `Unascended mortal saint_vessel erroneously received GOLDEN APOTHEOSIS rank`);
      }
      // P1-2 regression: nav_senior -> inquisitor/rogue_trader must NOT downgrade to Navigator obituary
      if (row.careerId === "inquisitor" && !grade.rank.includes("ROSETTE")) {
        fail(4, `Cross-career nav_senior -> inquisitor did not get Inquisitor obituary: "${grade.rank}"`);
      }
      if (row.careerId === "rogue_trader" && !grade.rank.includes("WARRANT OF TRADE")) {
        fail(4, `Cross-career nav_senior/governor -> rogue_trader did not get Rogue Trader obituary: "${grade.rank}"`);
      }
    }

    // Stage 19-C: 100% echo coverage for all 28 named characters & standardized met_<id> solo duplicate guards across ALL non-crossover single-character events
    const echoIds = [
      "ev_s4_met_primarchs_echo",
      "ev_s4_met_commanders_echo",
      "ev_s4_met_shadows_echo",
      "ev_s4_met_nemesis_echo"
    ];
    const echoCoveredTags = new Set();
    for (const eid of echoIds) {
      const ev = DATA.EVENTS.find((e) => e.id === eid);
      if (!ev) {
        fail(4, `Missing named echo event "${eid}"`);
      } else {
        for (const t of (ev.req && ev.req.anyTags) || []) echoCoveredTags.add(t);
      }
    }
    for (const ch of DATA.CHARACTERS) {
      const metTag = `met_${ch.id}`;
      if (!echoCoveredTags.has(metTag)) {
        fail(4, `Named character "${ch.id}" (${ch.name}) is missing from ev_s4_met_*_echo anyTags (${metTag})`);
      }
    }
    // Intentional institutional re-encounter whitelist (e.g., High Lord council with Regent Guilliman)
    const INTENTIONAL_REENCOUNTER_WHITELIST = new Set(["ev_s14_hl_regent_guilliman"]);
    DATA.EVENTS.forEach((ev, idx) => {
      const srcFile = eventSourceByIndex[idx] || "";
      if (srcFile === "src/data/events/themes/named_crossover.js") return;
      if (INTENTIONAL_REENCOUNTER_WHITELIST.has(ev.id)) return;
      if (Array.isArray(ev.characters) && ev.characters.length === 1) {
        const expectedGuard = `met_${ev.characters[0]}`;
        const excl = (ev.req && ev.req.excludeTags) || [];
        if (!excl.includes(expectedGuard)) {
          fail(4, `Single-character event "${ev.id}" (${srcFile}) is missing duplicate guard "${expectedGuard}" in req.excludeTags`);
        }
      }
    });

    // Stage 19-D: previouslyMetCharacters capture contract, arcs_focus -> focus/origins_tags split, careers 4-way barrel & careerRules SSOT
    const d1First = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
    d1First.age = 20;
    d1First.year = 999;
    d1First.quarter = 1;
    d1First.careerId = "astra_militarum";
    const d1FirstRes = Engine.advanceQuarter(d1First);
    if (
      d1FirstRes.status !== "event" ||
      !d1First.pendingEvent ||
      d1First.pendingEvent.id !== "tl_fall_of_cadia" ||
      !Array.isArray(d1First.pendingEvent.previouslyMetCharacters) ||
      d1First.pendingEvent.previouslyMetCharacters.length !== 0 ||
      !d1First.metCharacters.includes("creed")
    ) {
      fail(4, "Stage 19-D1 first-encounter previouslyMetCharacters capture contract failed on tl_fall_of_cadia");
    }
    const d1Repeat = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
    d1Repeat.age = 20;
    d1Repeat.year = 999;
    d1Repeat.quarter = 1;
    d1Repeat.careerId = "astra_militarum";
    d1Repeat.metCharacters = ["creed"];
    const d1RepeatRes = Engine.advanceQuarter(d1Repeat);
    if (
      d1RepeatRes.status !== "event" ||
      !d1Repeat.pendingEvent ||
      d1Repeat.pendingEvent.id !== "tl_fall_of_cadia" ||
      !Array.isArray(d1Repeat.pendingEvent.previouslyMetCharacters) ||
      d1Repeat.pendingEvent.previouslyMetCharacters.join(",") !== "creed"
    ) {
      fail(4, "Stage 19-D1 repeat-encounter previouslyMetCharacters capture contract failed on tl_fall_of_cadia");
    }
    if (eventFiles.includes("src/data/events/themes/arcs_focus.js")) {
      fail(4, "Stage 19-D2 legacy src/data/events/themes/arcs_focus.js should have been split into focus.js + origins_tags.js");
    }
    if (!eventFiles.includes("src/data/events/themes/focus.js") || !eventFiles.includes("src/data/events/themes/origins_tags.js")) {
      fail(4, "Stage 19-D2 split event files focus.js / origins_tags.js missing");
    }
    if (
      !isClosedVowCrossBlocked(Engine.getCareer("adepta_sororitas"), Engine.getCareer("hive_crime_lord")) ||
      isClosedVowCrossBlocked(Engine.getCareer("adepta_sororitas"), Engine.getCareer("inquisition_acolyte"))
    ) {
      fail(4, "Stage 19-D3 careerRules.js isClosedVowCrossBlocked SSOT invariant failed");
    }

    // Stage 20-A: M41 timeline endYear reachability (sabbat/vraks/badab) & optional critSuccess/critFail branching contract
    const tlSabbat = DATA.TIMELINE.find((t) => t.id === "tl_sabbat_crusade");
    const tlVraks = DATA.TIMELINE.find((t) => t.id === "tl_vraks_siege");
    const tlBadab = DATA.TIMELINE.find((t) => t.id === "tl_badab_war");
    if (!tlSabbat || (tlSabbat.endYear || 0) < 770) {
      fail(4, `Stage 20-A tl_sabbat_crusade must cover >= 770.M41 so sabbat preset (birth 745-749) reaches it at age 14+`);
    }
    if (!tlVraks || (tlVraks.endYear || 0) < 830) {
      fail(4, `Stage 20-A tl_vraks_siege must cover canon 813-830.M41 (got endYear=${tlVraks && tlVraks.endYear})`);
    }
    if (!tlBadab || (tlBadab.endYear || 0) < 912) {
      fail(4, `Stage 20-A tl_badab_war must cover canon 901-912.M41 (got endYear=${tlBadab && tlBadab.endYear})`);
    }
    const sabTest = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "militarum_family", traitId: "none", eraId: "sabbat", gender: "male" });
    sabTest.segmentum = "pacificus";
    sabTest.age = 15;
    sabTest.year = sabTest.birthYear + 15;
    sabTest.quarter = 1;
    sabTest.careerId = "astra_militarum";
    sabTest.tags.push("militarum");
    const sabRes = Engine.advanceQuarter(sabTest);
    if (sabRes.status !== "event" || !sabTest.pendingEvent || sabTest.pendingEvent.id !== "tl_sabbat_crusade") {
      fail(4, `Stage 20-A sabbat preset failed to trigger tl_sabbat_crusade at age 15 (year=${sabTest.year}, got=${sabTest.pendingEvent && sabTest.pendingEvent.id})`);
    }

    // Optional critSuccess / critFail branching & fallback contract
    const origRandom = Math.random;
    try {
      const mkCritState = () => {
        const cs = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
        cs.age = 25;
        cs.stats.Int = 50;
        return cs;
      };
      const critEv = {
        id: "qa_s20_crit_test",
        title: "QA Crit Branch Test",
        choices: [{
          label: "[지성 판정] 테스트",
          check: { stat: "Int", diff: 0 },
          critSuccess: { text: "CRIT_OK", stats: { Int: 4 } },
          success: { text: "NORM_OK", stats: { Int: 1 } },
          fail: { text: "NORM_FAIL", wounds: -5 },
          critFail: { text: "CRIT_FAIL", wounds: -12 }
        }]
      };
      const fallbackEv = {
        id: "qa_s20_crit_fallback_test",
        title: "QA Crit Fallback Test",
        choices: [{
          label: "[지성 판정] 폴백",
          check: { stat: "Int", diff: 0 },
          success: { text: "FALLBACK_OK", stats: { Int: 1 } },
          fail: { text: "FALLBACK_FAIL", wounds: -5 }
        }]
      };
      Math.random = () => 0.01; // roll = 2 (critSuccess)
      const sCritOk = mkCritState();
      sCritOk.pendingEvent = critEv;
      const rCritOk = Engine.resolvePendingChoice(sCritOk, 0);
      if (!rCritOk || !rCritOk.rollResult.critSuccess || rCritOk.outcome.text !== "CRIT_OK") {
        fail(4, "Stage 20-A optional choice.critSuccess did not trigger on roll <= 5");
      }
      const sFallbackOk = mkCritState();
      sFallbackOk.pendingEvent = fallbackEv;
      const rFallbackOk = Engine.resolvePendingChoice(sFallbackOk, 0);
      if (!rFallbackOk || !rFallbackOk.rollResult.critSuccess || rFallbackOk.outcome.text !== "FALLBACK_OK") {
        fail(4, "Stage 20-A choice without critSuccess did not fall back to choice.success");
      }
      Math.random = () => 0.98; // roll = 99 (critFail)
      const sCritFail = mkCritState();
      sCritFail.pendingEvent = critEv;
      const rCritFail = Engine.resolvePendingChoice(sCritFail, 0);
      if (!rCritFail || !rCritFail.rollResult.critFail || rCritFail.outcome.text !== "CRIT_FAIL") {
        fail(4, "Stage 20-A optional choice.critFail did not trigger on roll >= 96");
      }
      const sFallbackFail = mkCritState();
      sFallbackFail.pendingEvent = fallbackEv;
      const rFallbackFail = Engine.resolvePendingChoice(sFallbackFail, 0);
      if (!rFallbackFail || !rFallbackFail.rollResult.critFail || rFallbackFail.outcome.text !== "FALLBACK_FAIL") {
        fail(4, "Stage 20-A choice without critFail did not fall back to choice.fail");
      }

      // Red-Team P1-3 regression: incorruptible transhuman must NOT print false "오염 +N" in deltaText
      const incSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "indomitus", gender: "male" });
      incSt.careerId = "adeptus_custodes";
      incSt.tags.push("custodes", "transhuman");
      incSt.corruption = 0;
      incSt.pendingEvent = {
        id: "qa_s20_incorr_delta",
        title: "QA Incorruptible Delta Test",
        choices: [{ label: "test", effect: { text: "워프 돌풍을 견뎠다.", corruption: 7, stats: { WP: 2 } } }]
      };
      Engine.resolvePendingChoice(incSt, 0);
      if (incSt.corruption !== 0 || (incSt.logs[0]?.deltaText || "").includes("오염")) {
        fail(4, `Stage 20 Red-Team P1-3: incorruptible Custodes logged false corruption deltaText="${incSt.logs[0]?.deltaText}" (corr=${incSt.corruption})`);
      }

      // Stage 23.5: Shared choice validation across ALL 4 dynamic event generators
      // 1) centenarianOps (all 14 templates across transhuman/mortal/chaos + TTS [XX 판정] prefix)
      const STAT_PREFIX_RE = /^\[(백병|사격|강인|민첩|지성|의지|교섭|권위) 판정\]/;
      const centDemoState = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      centDemoState.age = 140;
      centDemoState.year = 1138;
      const centDemoCtx = {
        worldName: "마크라그",
        isChaos: false,
        isDreadnought: false,
        isGreyKnight: false,
        isCustodes: false,
        isLivingSaint: false,
        isTranshuman: true,
        isTerraOrMars: false,
        careerTier: 4,
        isOgryn: false,
        isAssassin: false,
        isInNihilus: false,
        isVoidCapable: true,
        isMechanicus: true,
        hasRejuvenat: true,
        hasBionic: true,
        isKrieg: false,
        isFeral: false,
        incorruptible: false
      };
      let centTemplateCount = 0;
      for (const [poolName, pool] of Object.entries(CENTENARIAN_OP_POOLS)) {
        for (const op of pool) {
          centTemplateCount++;
          const built = op.build(centDemoState, centDemoCtx);
          const evObj = { id: op.id, title: op.title, text: built.text, choices: built.choices, source: built.source };
          validateEventChoices(evObj, `dyn:centenarian:${poolName}:${op.id}`);
          const firstChoice = evObj.choices && evObj.choices[0];
          if (!firstChoice || !firstChoice.check || !STAT_PREFIX_RE.test(firstChoice.label || "")) {
            fail(4, `Centenarian op "${op.id}" Choice 0 must carry check and [XX 판정] TTS prefix (got "${firstChoice && firstChoice.label}")`);
          }
        }
      }
      if (centTemplateCount !== 16) {
        fail(4, `Expected 16 centenarianOps templates across 3 pools, found ${centTemplateCount}`);
      }

      // 2) careerRules dynamic offers, chapter selection & assassin clade selection
      validateEventChoices(wmOffer, "dyn:careerRules:warmaster_offer");
      validateEventChoices(govOffer, "dyn:careerRules:governor_offer");
      validateEventChoices(culexEv, "dyn:careerRules:assassin_clade_blank");
      const astartesScoutProbe = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
      astartesScoutProbe.age = 16;
      astartesScoutProbe.year = 956;
      astartesScoutProbe.careerId = "pdf_trooper";
      astartesScoutProbe.stats = { WS: 60, BS: 55, T: 60, Ag: 55, Int: 45, WP: 55, Fel: 40, Inf: 35 };
      const scoutOfferEv = Engine.createDynamicCareerOfferEvent(astartesScoutProbe, null, { forceOffer: true, ignoreCooldown: true, targetCareerId: "astartes_scout" });
      validateEventChoices(scoutOfferEv, "dyn:careerRules:astartes_scout_offer");
      if (!scoutOfferEv?.choices?.[0]?.check?.geneseedTrial) {
        fail(4, `Stage 23.5 astartes_scout dynamic offer missing check.geneseedTrial=true`);
      }
      const gsPreview = Engine.computeCheckPreview(astartesScoutProbe, scoutOfferEv.choices[0].check);
      if (!gsPreview.modifiers.some((m) => m.label === "진시드 적합" && m.value === 8)) {
        fail(4, `Stage 23.5 geneseed_compatible +8 trialCheck bonus missing in computeCheckPreview: ${JSON.stringify(gsPreview.modifiers)}`);
      }
      Math.random = () => 0.05;
      const scoutJoinRes = Engine.attemptCareerChange(astartesScoutProbe, "astartes_scout");
      Math.random = origRandom;
      if (!scoutJoinRes?.ok || !astartesScoutProbe.pendingEvent) {
        fail(4, `Stage 23.5 astartes_scout attemptCareerChange did not open chapter selection event`);
      } else {
        validateEventChoices(astartesScoutProbe.pendingEvent, "dyn:careerRules:chapter_select");
      }

      // 3) travel dynamic events (warp anomaly + transit profiles)
      const travelMod = createTravelModule({
        DATA,
        getWorld: Engine.getWorld,
        getCareer: Engine.getCareer,
        randInt: (min) => min
      });
      const warpProbe = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "militarum_family", traitId: "none", eraId: "armageddon", gender: "male" });
      warpProbe.age = 24;
      warpProbe.year = 950;
      warpProbe.careerId = "imperial_navy";
      const warpDynEv = Engine.createWarpAnomalyTransitEvent(warpProbe, Engine.getWorld("armageddon"));
      if (warpDynEv) validateEventChoices(warpDynEv, "dyn:travel:warp_anomaly");
      const transitProbes = [
        { label: "forced", careerId: "astra_militarum", worldId: "cadia", tags: ["militarum"], inf: 30 },
        { label: "mid_admin", careerId: "administratum", worldId: "terra", tags: ["administratum"], inf: 40 },
        { label: "mid_faith", careerId: "ecclesiarchy_priest", worldId: "ophelia7", tags: ["ecclesiarchy"], inf: 40 },
        { label: "autonomous", careerId: "rogue_trader", worldId: "macragge", tags: ["rogue_trader"], inf: 70 },
        { label: "heretic", careerId: "chaos_cultist", worldId: "necromunda", tags: ["heretic", "chaos_aligned"], inf: 35 },
        { label: "civilian", careerId: "menial_worker", worldId: "necromunda", tags: [], inf: 35 }
      ];
      for (const tp of transitProbes) {
        const ts = Engine.createCharacter({ mode: "custom", worldId: tp.worldId, originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
        ts.age = 28;
        ts.year = 955;
        ts.careerId = tp.careerId;
        ts.tags = [...new Set([...ts.tags, ...tp.tags])];
        ts.stats.Inf = tp.inf;
        const tev = travelMod.createDynamicTransitEvent(ts);
        if (!tev) fail(4, `Stage 23.5 createDynamicTransitEvent returned null for probe "${tp.label}"`);
        else validateEventChoices(tev, `dyn:travel:transit:${tp.label}`);
      }

      // 4) endings dynamic events across all 16 factionMatrix archetypes + Stage 26 crisis generators
      for (const row of factionMatrix) {
        const eSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
        eSt.age = 75;
        eSt.careerId = row.careerId;
        eSt.tags = [...new Set([...eSt.tags, ...row.tags])];
        validateEventChoices(Engine.createHonorableEndingEvent(eSt), `dyn:endings:${row.careerId}`);
      }
      for (const diffMode of ["standard", "grimdark"]) {
        const cProbe = Engine.createCharacter({ mode: "custom", difficulty: diffMode, worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
        cProbe.age = 55;
        cProbe.careerId = "administratum";
        validateEventChoices(Engine.createCorruptionBrinkEvent(cProbe), `dyn:endings:corruption_brink:${diffMode}`);
        validateEventChoices(Engine.createTwilightBedsideEvent(cProbe), `dyn:endings:twilight_bedside:${diffMode}`);
      }

      // Stage 23.5: ev_s21_anom_02 ~ ev_s21_anom_14 minAge >= 14 enforcement
      for (let idx = 2; idx <= 14; idx++) {
        const aid = `ev_s21_anom_${String(idx).padStart(2, "0")}`;
        const aev = DATA.EVENTS.find((e) => e.id === aid);
        if (!aev) {
          fail(4, `Stage 23.5 missing expected anomaly event "${aid}"`);
        } else if (!aev.req || typeof aev.req.minAge !== "number" || aev.req.minAge < 14) {
          fail(4, `Stage 23.5 anomaly event "${aid}" missing adult/youth guard req.minAge >= 14 (got ${aev.req && aev.req.minAge})`);
        }
      }

      // Stage 23.5: canUsePenance at corruption === 0 with shell_shocked / warp_scarred (and blocked without trauma)
      const penZero = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      penZero.age = 25;
      penZero.year = 960;
      penZero.careerId = "administratum";
      penZero.corruption = 0;
      if (Engine.performAction(penZero, "penance").ok) {
        fail(4, `Stage 23.5 penance must fail when corruption === 0 and no mental trauma tag is held`);
      }
      penZero.tags.push("shell_shocked");
      const penZeroRes = Engine.performAction(penZero, "penance");
      if (!penZeroRes.ok || penZero.tags.includes("shell_shocked")) {
        fail(4, `Stage 23.5 penance at corruption === 0 failed to heal shell_shocked`);
      }

      // Stage 23.5: Superhuman/Krieg shell_shocked immunity, Incorruptible/Blank/Omega warp_scarred immunity & corruption scaling, Ogryn wound scaling
      for (const [label, cfg] of [
        ["astartes", { worldId: "macragge", careerId: "astartes_brother", tags: ["astartes", "transhuman"] }],
        ["custodes", { worldId: "terra", careerId: "adeptus_custodes", tags: ["custodes", "transhuman"] }],
        ["grey_knight", { worldId: "terra", careerId: "grey_knight", tags: ["grey_knight", "transhuman"] }],
        ["dreadnought", { worldId: "macragge", careerId: "astartes_brother", tags: ["astartes", "dreadnought"] }],
        ["living_saint", { worldId: "ophelia7", careerId: "living_saint", tags: ["living_saint", "transhuman"] }],
        ["daemon_prince", { worldId: "necromunda", careerId: "daemon_prince", tags: ["daemon_prince", "heretic"] }],
        ["krieg", { worldId: "krieg", careerId: "astra_militarum", tags: ["militarum"] }]
      ]) {
        const imSt = Engine.createCharacter({ mode: "custom", worldId: cfg.worldId, originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
        imSt.careerId = cfg.careerId;
        imSt.tags = [...new Set([...imSt.tags, ...cfg.tags])];
        imSt.pendingEvent = {
          id: `qa_s235_imm_${label}`,
          title: "면역 검증",
          choices: [{ label: "테스트", effect: { text: "포격.", addTags: ["shell_shocked"] } }]
        };
        Engine.resolvePendingChoice(imSt, 0);
        if (imSt.tags.includes("shell_shocked")) {
          fail(4, `Stage 23.5 ${label} should be immune to shell_shocked in applyOutcome`);
        }
      }

      for (const [label, worldId, traitId, expectedCorr] of [
        ["blank", "terra", "blank", 10],
        ["omega_pariah", "terra", "omega_pariah", 3],
        ["ophelia7", "ophelia7", "none", 17]
      ]) {
        const cs = Engine.createCharacter({ mode: "custom", worldId, originId: "imperial_citizen", traitId, eraId: "armageddon", gender: "female" });
        cs.corruption = 0;
        cs.pendingEvent = {
          id: `qa_s235_corr_${label}`,
          title: "오염 감쇠 검증",
          choices: [{ label: "테스트", effect: { text: "워프 노출.", corruption: 20, addTags: ["warp_scarred"] } }]
        };
        Engine.resolvePendingChoice(cs, 0);
        if (cs.corruption !== expectedCorr) {
          fail(4, `Stage 23.5 ${label} corruption scaling expected ${expectedCorr} from +20, got ${cs.corruption}`);
        }
        if ((traitId === "blank" || traitId === "omega_pariah") && cs.tags.includes("warp_scarred")) {
          fail(4, `Stage 23.5 ${label} should be immune to warp_scarred`);
        }
        if (!(cs.logs[0]?.deltaText || "").includes(`오염 +${expectedCorr}`)) {
          fail(4, `Stage 23.5 ${label} deltaText out of sync with scaled corruption (expected 오염 +${expectedCorr}, got "${cs.logs[0]?.deltaText}")`);
        }
      }

      // Ogryn 20% physical wound reduction
      const ogSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "imperial_citizen", traitId: "abhuman_ogryn", eraId: "armageddon", gender: "male" });
      ogSt.wounds = 100;
      ogSt.maxWounds = 100;
      ogSt.pendingEvent = {
        id: "qa_s235_ogryn_dmg",
        title: "오그린 내구 검증",
        choices: [{ label: "테스트", effect: { text: "충격.", wounds: -20 } }]
      };
      Engine.resolvePendingChoice(ogSt, 0);
      if (ogSt.wounds !== 84) {
        fail(4, `Stage 23.5 abhuman_ogryn expected 20% wound reduction (-20 -> -16, wounds=84), got wounds=${ogSt.wounds}`);
      }

      // Stage 23.5: applyChronicle must NOT emit fake "특성 치유" when removeTags targets unowned tag
      const { createImperiumEngine } = await import("../../src/engine/createEngine.js");
      const miniEng = createImperiumEngine({
        ...DATA,
        EVENTS: [],
        TIMELINE: [],
        CHRONICLES: [{
          id: "qa_s235_fake_heal_chron",
          badge: "테스트",
          priority: 3,
          req: { minAge: 20 },
          text: "고행으로 마음을 다스렸다.",
          effect: { removeTags: ["shell_shocked"], faith: 1 }
        }]
      });
      const fakeHealSt = miniEng.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      fakeHealSt.age = 24;
      fakeHealSt.year = 960;
      fakeHealSt.careerId = "administratum";
      fakeHealSt.tags = fakeHealSt.tags.filter((t) => t !== "shell_shocked");
      Math.random = () => 0.99; // skip dynamic events so chronicle runs
      miniEng.advanceQuarter(fakeHealSt);
      Math.random = origRandom;
      const chronLog = fakeHealSt.logs.find((l) => l.chronicleId === "qa_s235_fake_heal_chron");
      if (!chronLog) {
        fail(4, `Stage 23.5 miniEng failed to trigger qa_s235_fake_heal_chron`);
      } else if ((chronLog.deltaText || "").includes("특성 치유")) {
        fail(4, `Stage 23.5 applyChronicle emitted fake heal deltaText for unowned shell_shocked: "${chronLog.deltaText}"`);
      }

      // Stage 23.5 re-audit regressions: ev_s21_anom_13 Choice 0 tier guard, Navigator psyker exemption, migrateState null-coercion guard
      const anom13 = DATA.EVENTS.find((e) => e.id === "ev_s21_anom_13");
      if (!anom13?.choices?.[0]?.req || typeof anom13.choices[0].req.maxCareerTier !== "number" || anom13.choices[0].req.maxCareerTier > 3) {
        fail(4, `Stage 23.5 ev_s21_anom_13 Choice 0 must cap req.maxCareerTier <= 3 to prevent Tier 4 assassin_initiate downgrade deadlock`);
      }
      const navPsy = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "navigator_house", traitId: "psyker", eraId: "armageddon", gender: "female" });
      navPsy.age = 20;
      navPsy.careerId = "nav_apprentice";
      navPsy.stats.WP = 75;
      if (Engine.checkReq(navPsy, Engine.getCareer("sanctioned_psyker").req) || Engine.isManualCareerAllowed(navPsy, Engine.getCareer("sanctioned_psyker"))) {
        fail(4, `Stage 23.5 Navis Nobilite navigator must be exempt from sanctioned_psyker / Black Ship conscription`);
      }
      const nullSave = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      nullSave.wounds = null;
      nullSave.birthYear = null;
      const migNull = Engine.migrateState(nullSave);
      if (!migNull || migNull.wounds !== migNull.maxWounds || migNull.birthYear !== 980) {
        fail(4, `Stage 23.5 migrateState must not coerce null wounds/birthYear to 0 (got wounds=${migNull?.wounds}, birthYear=${migNull?.birthYear})`);
      }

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
    } finally {
      Math.random = origRandom;
    }
  }
}
