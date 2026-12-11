// Phase 1B (v2.0 엔진 물리 법칙 교체 · SAVE_VERSION 7) 결정론적 회귀 게이트
import { extractHallHighlights, HALL_MAX_HIGHLIGHTS } from "../../src/lib/storage.ts";

export async function runV2Phase1BRegressionGate({ DATA, Engine, fail }) {
  const origRand = Math.random;

  try {
    // -------------------------------------------------------------------------
    // Branch 7A: SAVE_VERSION === 7 & v6 -> v7 무손실 마이그레이션 (유령 metCharacters 역승격 차단 포함)
    // -------------------------------------------------------------------------
    if (Engine.SAVE_VERSION < 7) {
      fail(4, `Phase 1B expected SAVE_VERSION >= 7, got ${Engine.SAVE_VERSION}`);
    }

    const legacyV6 = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    legacyV6.saveVersion = 6;
    legacyV6.metCharacters = ["creed", "guilliman"];
    legacyV6.directMetCharacters = ["creed"];
    delete legacyV6.seenCharacterSpotlights;
    delete legacyV6.worldVisits;
    delete legacyV6.lastNamedEncounterYear;
    delete legacyV6.lastEnvHazardYear;
    delete legacyV6.milestoneCounters;
    delete legacyV6.milestoneAwakenings;
    const migV7 = Engine.migrateState(legacyV6);
    if (
      !migV7 ||
      migV7.saveVersion !== Engine.SAVE_VERSION ||
      !Array.isArray(migV7.seenCharacterSpotlights) ||
      !migV7.seenCharacterSpotlights.includes("creed") ||
      !migV7.seenCharacterSpotlights.includes("guilliman") ||
      migV7.metCharacters.join(",") !== "creed" ||
      !migV7.worldVisits ||
      !migV7.worldVisits.cadia ||
      migV7.worldVisits.cadia.visits < 1 ||
      !migV7.milestoneCounters ||
      typeof migV7.milestoneCounters.wsWins !== "number" ||
      typeof migV7.milestoneAwakenings !== "number"
    ) {
      fail(4, `Phase 1B SAVE_VERSION 6 -> ${Engine.SAVE_VERSION} migration failed: ${JSON.stringify({
        ver: migV7 && migV7.saveVersion,
        met: migV7 && migV7.metCharacters,
        spot: migV7 && migV7.seenCharacterSpotlights,
        visits: migV7 && migV7.worldVisits
      })}`);
    }

    // v6 세이브에서 directMetCharacters가 명시적으로 []이고 metCharacters에 유령 스포트라이트만 있던 경우 역승격 금지
    const v6GhostOnly = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    v6GhostOnly.saveVersion = 6;
    v6GhostOnly.directMetCharacters = [];
    v6GhostOnly.metCharacters = ["creed", "abaddon"];
    delete v6GhostOnly.seenCharacterSpotlights;
    const migGhost = Engine.migrateState(v6GhostOnly);
    if (
      !migGhost ||
      migGhost.directMetCharacters.length !== 0 ||
      migGhost.metCharacters.length !== 0 ||
      !migGhost.seenCharacterSpotlights.includes("creed") ||
      !migGhost.seenCharacterSpotlights.includes("abaddon")
    ) {
      fail(4, `Phase 1B v6->v7 promoted ghost metCharacters into directMetCharacters: ${JSON.stringify({
        direct: migGhost && migGhost.directMetCharacters,
        met: migGhost && migGhost.metCharacters,
        spot: migGhost && migGhost.seenCharacterSpotlights
      })}`);
    }

    // -------------------------------------------------------------------------
    // Branch 1: trialTransit 2단 모델 + Black Ship 자진 출두 + 탈락·생존 시 원행성 호송 복귀 + 챕터 모성 동기화
    // -------------------------------------------------------------------------
    const psyCareer = Engine.getCareer("sanctioned_psyker");
    if (!psyCareer || psyCareer.entryMode !== "event" || !psyCareer.trialTransit || psyCareer.trialTransit.worldId !== "terra") {
      fail(4, `Phase 1B sanctioned_psyker must be entryMode:"event" with Terra trialTransit`);
    }

    const psySt = Engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "psyker",
      eraId: "armageddon",
      gender: "female"
    });
    psySt.age = 18;
    psySt.year = 960;
    psySt.careerId = "menial_worker";
    psySt.careerHistory = ["child", "menial_worker"];
    psySt.stats = { WS: 35, BS: 35, T: 38, Ag: 35, Int: 48, WP: 68, Fel: 35, Inf: 30 };
    psySt.corruption = 10;

    // 수동 클릭 직접 전직은 차단되어야 함
    const manualPsy = Engine.attemptCareerChange(psySt, "sanctioned_psyker");
    if (manualPsy.ok) {
      fail(4, `Phase 1B sanctioned_psyker should reject direct manual attemptCareerChange`);
    }

    // 우측 패널 블랙 쉽 자진 출두 액션 노출 및 발동 -> 탈락·생존 시 원행성(necromunda) 호송 복귀(좌초 방지) 검증
    const psyOpts = Engine.getContextualOptions(psySt);
    if (!psyOpts.actions.some((a) => a.id === "black_ship_surrender")) {
      fail(4, `Phase 1B eligible unsanctioned psyker missing black_ship_surrender contextual action`);
    }
    const bsFailRes = Engine.performAction(psySt, "black_ship_surrender");
    if (!bsFailRes.ok || !psySt.pendingEvent || psySt.pendingEvent.offeredCareerId !== "sanctioned_psyker") {
      fail(4, `Phase 1B black_ship_surrender failed to open sanctioned_psyker offer: ${JSON.stringify(bsFailRes)}`);
    }
    if (psySt.pendingEvent.title.includes("이송 완료")) {
      fail(4, `Phase 1B sanctioned_psyker offerTitle should not claim arrival before transit`);
    }
    // 주사위 실패(95) + 생존 롤(0.95 > failDeathChance 0.3) -> necromunda 유지
    let rollCall = 0;
    Math.random = () => {
      rollCall++;
      return rollCall === 1 ? 0.94 : 0.95;
    };
    try {
      Engine.resolvePendingChoice(psySt, 0);
    } finally {
      Math.random = origRand;
    }
    if (!psySt.alive || psySt.careerId !== "menial_worker" || psySt.worldId !== "necromunda") {
      fail(4, `Phase 1B failed Black Ship trial survivor stranded off origin world (career=${psySt.careerId}, world=${psySt.worldId})`);
    }

    // 2년 뒤 재도전 성공 -> 테라 실제 이송 + worldVisits.terra 갱신
    psySt.year = 963;
    psySt.wounds = 100;
    const bsPassRes = Engine.performAction(psySt, "black_ship_surrender");
    if (!bsPassRes.ok || !psySt.pendingEvent) {
      fail(4, `Phase 1B black_ship_surrender retry failed after cooldown`);
    }
    Math.random = () => 0.05;
    try {
      Engine.resolvePendingChoice(psySt, 0);
    } finally {
      Math.random = origRand;
    }
    if (
      psySt.careerId !== "sanctioned_psyker" ||
      psySt.worldId !== "terra" ||
      !psySt.visitedWorlds.includes("terra") ||
      !psySt.worldVisits ||
      !psySt.worldVisits.terra ||
      psySt.worldVisits.terra.visits < 1
    ) {
      fail(4, `Phase 1B Black Ship Soul Binding failed to transit psyker to Terra (career=${psySt.careerId}, world=${psySt.worldId})`);
    }

    // Grey Knight 시련 이송: destLabel(타이탄) 안내 + 솔 성계(terra) 이송
    const gkSt = Engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "psyker",
      eraId: "armageddon",
      gender: "male"
    });
    gkSt.age = 15;
    gkSt.year = 960;
    gkSt.careerId = "child";
    gkSt.tags = Array.from(new Set([...gkSt.tags, "psyker", "geneseed_compatible"]));
    gkSt.stats = { WS: 70, BS: 65, T: 70, Ag: 65, Int: 65, WP: 85, Fel: 45, Inf: 40 };
    gkSt.faith = 75;
    gkSt.corruption = 0;
    const gkOffer = Engine.createDynamicCareerOfferEvent(gkSt, null, { forceOffer: true, targetCareerId: "grey_knight" });
    if (!gkOffer || gkOffer.offeredCareerId !== "grey_knight" || !gkOffer.text.includes("토성 위성 타이탄")) {
      fail(4, `Phase 1B grey_knight offer missing Titan destLabel: ${gkOffer && gkOffer.text}`);
    }
    gkSt.pendingEvent = gkOffer;
    Math.random = () => 0.05;
    try {
      Engine.resolvePendingChoice(gkSt, 0);
    } finally {
      Math.random = origRand;
    }
    if (gkSt.worldId !== "terra" || !gkSt.visitedWorlds.includes("terra") || gkSt.careerId !== "grey_knight") {
      fail(4, `Phase 1B grey_knight trialTransit failed to move aspirant to Sol/Terra (career=${gkSt.careerId}, world=${gkSt.worldId})`);
    }

    // Astartes 일반 행성 출신(카디아) -> 시련 시 voidborn(타격 순양함) 이송 -> 스페이스 울프 서약 시 fenris로 배치
    const smRecruit = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "geneseed_compatible",
      eraId: "armageddon",
      gender: "male"
    });
    smRecruit.age = 15;
    smRecruit.year = 960;
    smRecruit.careerId = "pdf_trooper";
    smRecruit.stats = { WS: 55, BS: 50, T: 65, Ag: 50, Int: 45, WP: 55, Fel: 40, Inf: 35 };
    smRecruit.corruption = 0;
    const smTransitTarget = Engine.resolveTrialTransitWorldId(smRecruit, Engine.getCareer("astartes_scout"));
    if (smTransitTarget !== "voidborn") {
      fail(4, `Phase 1B non-chapter-homeworld astartes_scout should transit to voidborn before chapter vow, got ${smTransitTarget}`);
    }
    Math.random = () => 0.05;
    try {
      const smJoin = Engine.attemptCareerChange(smRecruit, "astartes_scout");
      if (!smJoin.ok || smRecruit.worldId !== "voidborn" || !smRecruit.pendingEvent) {
        fail(4, `Phase 1B astartes_scout join did not transit to voidborn and open chapter vow`);
      }
      const swIdx = smRecruit.pendingEvent.choices.findIndex((ch) => ch.effect && ch.effect.chooseChapter === "space_wolves");
      if (swIdx < 0) {
        fail(4, `Phase 1B chapter vow missing space_wolves choice`);
      } else {
        Engine.resolvePendingChoice(smRecruit, swIdx);
        if (smRecruit.chapterId !== "space_wolves" || smRecruit.worldId !== "fenris") {
          fail(4, `Phase 1B choosing space_wolves did not relocate recruit to fenris (world=${smRecruit.worldId})`);
        }
      }
    } finally {
      Math.random = origRand;
    }

    // 수동 attemptCareerChange 시련 탈락·생존 시 원행성 호송 복귀 검증
    const smFail = Engine.createCharacter({
      mode: "custom",
      worldId: "catachan",
      originId: "imperial_citizen",
      traitId: "geneseed_compatible",
      eraId: "armageddon",
      gender: "male"
    });
    smFail.age = 15;
    smFail.year = 960;
    smFail.careerId = "pdf_trooper";
    smFail.stats = { WS: 50, BS: 45, T: 55, Ag: 50, Int: 40, WP: 50, Fel: 35, Inf: 30 };
    smFail.corruption = 0;
    let mfCalls = 0;
    Math.random = () => {
      mfCalls++;
      return mfCalls === 1 ? 0.99 : 0.99; // fail roll & survive failDeathChance
    };
    try {
      Engine.attemptCareerChange(smFail, "astartes_scout");
    } finally {
      Math.random = origRand;
    }
    if (!smFail.alive || smFail.worldId !== "catachan") {
      fail(4, `Phase 1B manual astartes_scout trial failure stranded survivor away from catachan (world=${smFail.worldId})`);
    }

    // -------------------------------------------------------------------------
    // Branch 2: schola_cadet 정식 신설 · 데스 월드 pdf_trooper · 강제 파병 제외 · 승급 연한 · 오르도 즉시 체이닝
    // -------------------------------------------------------------------------
    const scholaCareer = Engine.getCareer("schola_cadet");
    if (!scholaCareer || !scholaCareer.selectable || scholaCareer.entryMode !== "event") {
      fail(4, `Phase 1B schola_cadet career missing or malformed`);
    }

    const evScholaScout = DATA.EVENTS.find((e) => e.id === "ev_schola_scout");
    if (
      !evScholaScout ||
      !evScholaScout.req ||
      evScholaScout.req.minAge !== 8 ||
      evScholaScout.req.maxAge !== 13 ||
      !Array.isArray(evScholaScout.req.anyCareers) ||
      !evScholaScout.req.anyCareers.includes("child") ||
      !evScholaScout.req.excludeWorlds.includes("baal") ||
      !evScholaScout.req.excludeWorlds.includes("catachan")
    ) {
      fail(4, `Phase 1B ev_schola_scout req guards incomplete`);
    }

    // 스콜라 출신 14세 자동 편입 -> schola_cadet (강제 파병 차단 + 전용 통제 문구), 19세 자동 졸업
    const schKid = Engine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    schKid.age = 13;
    schKid.quarter = 3;
    schKid.year = schKid.birthYear + 13;
    Engine.advanceQuarter(schKid);
    if (schKid.age !== 14 || schKid.careerId !== "schola_cadet") {
      fail(4, `Phase 1B schola_progenium origin should enter schola_cadet at age 14, got ${schKid.careerId}`);
    }
    schKid.age = 16;
    const schTrav = Engine.getTravelProfile(schKid);
    if (!schTrav.authority.includes("스콜라") || Engine.createDynamicTransitEvent(schKid) !== null) {
      fail(4, `Phase 1B schola_cadet must block dynamic forced deployment and display Schola authority`);
    }
    schKid.pendingEvent = null;
    schKid.age = 18;
    schKid.quarter = 3;
    schKid.year = schKid.birthYear + 18;
    schKid.wounds = 100;
    Engine.advanceQuarter(schKid);
    if (schKid.age !== 19 || schKid.careerId === "schola_cadet" || schKid.careerId === "child") {
      fail(4, `Phase 1B schola_cadet failed to graduate at age 19, still ${schKid.careerId}`);
    }

    // 카타찬·바알(매뉴팩토룸 없는 데스 월드) 일반 시민 14세 자동 편입 -> pdf_trooper + 강제 파병 차단
    for (const fw of ["catachan", "baal", "fenris", "generic_feral"]) {
      const fKid = Engine.createCharacter({
        mode: "custom",
        worldId: fw,
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      });
      fKid.age = 13;
      fKid.quarter = 3;
      fKid.year = fKid.birthYear + 13;
      Engine.advanceQuarter(fKid);
      if (fKid.age !== 14 || fKid.careerId !== "pdf_trooper") {
        fail(4, `Phase 1B ${fw} age-14 citizen should auto-assign to pdf_trooper, got ${fKid.careerId}`);
      }
      fKid.age = 16;
      if (Engine.createDynamicTransitEvent(fKid) !== null) {
        fail(4, `Phase 1B planet-bound pdf_trooper on ${fw} should not receive off-world forced deployment`);
      }
    }

    // 계급별 최소 복무 연한(minCareerYears): T2=3, T3=4, T4=5, unbound=0
    const minY2 = Engine.getMinCareerYears(Engine.getCareer("astra_militarum"), Engine.getCareer("militarum_sergeant"), false);
    const minY3 = Engine.getMinCareerYears(Engine.getCareer("militarum_officer"), Engine.getCareer("militarum_general"), false);
    const minY4 = Engine.getMinCareerYears(Engine.getCareer("inquisition_interrogator"), Engine.getCareer("inquisitor"), false);
    const minYUnbound = Engine.getMinCareerYears(Engine.getCareer("schola_cadet"), Engine.getCareer("commissar_cadet"), false);
    if (minY2 !== 3 || minY3 !== 4 || minY4 !== 5 || minYUnbound !== 0) {
      fail(4, `Phase 1B getMinCareerYears unexpected values: T2=${minY2}, T3=${minY3}, T4=${minY4}, unbound=${minYUnbound}`);
    }

    // 어콜라이트 -> 심문자(inquisition_interrogator) -> 이단심문관(inquisitor) 승급 시 post-join 치환 + ev_inquisitor_ordo 즉시 체이닝
    const inqSt = Engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    inqSt.age = 28;
    inqSt.year = 960;
    inqSt.careerId = "inquisition_acolyte";
    inqSt.careerHistory = ["child", "schola_cadet", "inquisition_acolyte"];
    inqSt.tags = Array.from(new Set([...inqSt.tags, "inquisition_agent"]));
    inqSt.stats = { WS: 55, BS: 55, T: 52, Ag: 55, Int: 75, WP: 75, Fel: 65, Inf: 72 };
    inqSt.faith = 60;
    const interOffer = Engine.createDynamicCareerOfferEvent(inqSt, null, { forceOffer: true, targetCareerId: "inquisition_interrogator" });
    if (!interOffer) {
      fail(4, `Phase 1B failed to offer inquisition_interrogator`);
    } else {
      inqSt.pendingEvent = interOffer;
      Engine.resolvePendingChoice(inqSt, 0);
      if (inqSt.careerId !== "inquisition_interrogator" || inqSt.tags.includes("inquisition_agent")) {
        fail(4, `Phase 1B inquisition_interrogator post-join failed to supersede inquisition_agent (tags=${inqSt.tags.join(",")})`);
      }
    }
    inqSt.age = 38;
    inqSt.year = 970;
    const inqOffer = Engine.createDynamicCareerOfferEvent(inqSt, null, { forceOffer: true, targetCareerId: "inquisitor" });
    if (!inqOffer || inqOffer.offeredCareerId !== "inquisitor") {
      fail(4, `Phase 1B failed to generate inquisitor promotion offer for eligible interrogator`);
    }
    inqSt.pendingEvent = inqOffer;
    Engine.resolvePendingChoice(inqSt, 0);
    if (
      inqSt.careerId !== "inquisitor" ||
      !inqSt.pendingEvent ||
      inqSt.pendingEvent.id !== "ev_inquisitor_ordo" ||
      inqSt.tags.includes("interrogator_rank")
    ) {
      fail(4, `Phase 1B inquisitor promotion did not chain ev_inquisitor_ordo or supersede interrogator_rank tag (pending=${inqSt.pendingEvent && inqSt.pendingEvent.id}, tags=${inqSt.tags.join(",")})`);
    }

    // -------------------------------------------------------------------------
    // Branch 3: 네임드 진실성 & 희소성 예산 (크로스오버 우회 차단 포함)
    // -------------------------------------------------------------------------
    const cadiaSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    cadiaSt.age = 22;
    cadiaSt.year = 999;
    cadiaSt.quarter = 1;
    cadiaSt.careerId = "astra_militarum";
    Engine.advanceQuarter(cadiaSt);
    if (!cadiaSt.pendingEvent || cadiaSt.pendingEvent.id !== "tl_fall_of_cadia") {
      fail(4, `Phase 1B expected tl_fall_of_cadia on Cadia 999.M41`);
    }
    const nonMeetIdx = cadiaSt.pendingEvent.choices.findIndex(
      (ch) =>
        Engine.checkReq(cadiaSt, ch.req) &&
        !(ch.effect && Array.isArray(ch.effect.addTags) && ch.effect.addTags.includes("met_creed")) &&
        !(ch.success && Array.isArray(ch.success.addTags) && ch.success.addTags.includes("met_creed"))
    );
    if (nonMeetIdx >= 0) {
      Engine.resolvePendingChoice(cadiaSt, nonMeetIdx);
      if (cadiaSt.metCharacters.includes("creed") || cadiaSt.directMetCharacters.includes("creed")) {
        fail(4, `Phase 1B non-meeting choice on tl_fall_of_cadia granted ghost metCharacters credit for creed`);
      }
      if (!cadiaSt.seenCharacterSpotlights.includes("creed")) {
        fail(4, `Phase 1B seenCharacterSpotlights should still record creed for future spotlight collapse`);
      }
    }

    // 네임드 예산 소진 상태에서 미조우 인물이 포함된 2인 크로스오버 랜덤 사건은 차단되어야 함
    const xoverBudgetSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    xoverBudgetSt.age = 30;
    xoverBudgetSt.year = 999;
    xoverBudgetSt.careerId = "astra_militarum";
    xoverBudgetSt.directMetCharacters = ["creed", "yarrick", "gaunt"];
    xoverBudgetSt.metCharacters = ["creed", "yarrick", "gaunt"];
    xoverBudgetSt.lastNamedEncounterYear = 998;
    // 다른 일반 사건은 소진시켜 크로스오버(creed + celestine)가 유일한 네임드 후보가 되게 압박
    for (const ev of DATA.EVENTS) {
      if (ev.id !== "ev_s19a_xover_creed_celestine") {
        xoverBudgetSt.seenEvents.push(ev.id);
        xoverBudgetSt.eventCounts[ev.id] = 2;
      }
    }
    Math.random = () => 0.01;
    try {
      Engine.advanceQuarter(xoverBudgetSt);
    } finally {
      Math.random = origRand;
    }
    if (xoverBudgetSt.pendingEvent && xoverBudgetSt.pendingEvent.id === "ev_s19a_xover_creed_celestine") {
      fail(4, `Phase 1B 2-person crossover containing unmet character bypassed namedBudget/cooldown`);
    }

    // -------------------------------------------------------------------------
    // Branch 4: 23행성 capabilities + sceneNeeds + roleBand + maxYearsOnWorld + firstVisitOnly + Tier2+ 성향 0% + maxRepeats:1
    // -------------------------------------------------------------------------
    for (const w of DATA.WORLDS) {
      const cap = w.capabilities;
      if (
        !cap ||
        typeof cap.urbanLevel !== "string" ||
        typeof cap.hasManufactorum !== "boolean" ||
        typeof cap.hasCivicMarkets !== "boolean" ||
        typeof cap.hasSpaceportTraffic !== "boolean" ||
        typeof cap.isWarzone !== "boolean" ||
        typeof cap.climate !== "string"
      ) {
        fail(4, `Phase 1B world "${w.id}" missing complete capabilities schema`);
      }
    }
    const feralProbe = Engine.createCharacter({
      mode: "custom",
      worldId: "fenris",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    feralProbe.age = 22;
    feralProbe.careerId = "pdf_trooper";
    if (Engine.checkReq(feralProbe, { sceneNeeds: { hasManufactorum: true } })) {
      fail(4, `Phase 1B Fenris should fail sceneNeeds.hasManufactorum: true`);
    }
    if (!Engine.checkReq(feralProbe, { sceneNeeds: { anyClimates: ["ice"] }, maxRoleBand: "rank_and_file", firstVisitOnly: true, maxYearsOnWorld: 50 })) {
      fail(4, `Phase 1B Fenris probe failed valid sceneNeeds/roleBand/firstVisitOnly/maxYearsOnWorld check`);
    }
    if (Engine.checkReq(feralProbe, { minRoleBand: "command_elite" })) {
      fail(4, `Phase 1B pdf_trooper should not pass minRoleBand: "command_elite"`);
    }
    const descScene = Engine.describeReq({
      minRoleBand: "specialist_officer",
      sceneNeeds: { hasManufactorum: true, frontline: false, excludeClimates: ["jungle"] },
      maxYearsOnWorld: 3,
      firstVisitOnly: true
    });
    if (
      !descScene.includes("장교·전문직") ||
      !descScene.includes("공장 지대") ||
      !descScene.includes("비전선") ||
      !descScene.includes("밀림 기후 제외") ||
      !descScene.includes("첫 방문")
    ) {
      fail(4, `Phase 1B describeReq missing new declarative filter labels: "${descScene}"`);
    }

    // Tier 2+ 반대 성향 연대기 0% 하드 차단 & 기본 maxRepeats: 1 검증
    const humSt = Engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    humSt.age = 25;
    humSt.careerId = "menial_worker";
    humSt.alignment = { humane: 45, dogmatic: 0, ruthless: 0 };
    const ruthChron = DATA.CHRONICLES.find((c) => c.alignBias === "ruthless");
    if (ruthChron) {
      const dummyCounts = {};
      for (const ch of DATA.CHRONICLES) {
        if (ch.id !== ruthChron.id) dummyCounts[ch.id] = 2;
      }
      humSt.chronicleCounts = dummyCounts;
      const beforeLen = humSt.logs.length;
      const cRes = Engine.applyChronicle(humSt);
      if (cRes && cRes.emitted && humSt.logs.length > beforeLen && humSt.logs[0].chronicleId === ruthChron.id) {
        fail(4, `Phase 1B humane Tier 2+ character received opposite-alignBias ruthless chronicle "${ruthChron.id}"`);
      }
    }
    const exhaustSt = Engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    exhaustSt.age = 25;
    exhaustSt.careerId = "menial_worker";
    exhaustSt.chronicleCounts = {};
    for (const ch of DATA.CHRONICLES) {
      exhaustSt.chronicleCounts[ch.id] = ch.once ? 1 : (Number.isFinite(ch.maxRepeats) ? ch.maxRepeats : (ch.allowRepeat ? 2 : 1));
    }
    const exhaustRes = Engine.applyChronicle(exhaustSt);
    if (!exhaustRes || exhaustRes.emitted || !exhaustRes.exhausted) {
      fail(4, `Phase 1B exhausted chronicle pool should return { emitted: false, exhausted: true }, got ${JSON.stringify(exhaustRes)}`);
    }

    // -------------------------------------------------------------------------
    // Branch 5: career_action 폐지 · 21세력 직군 고유 교리 · 판정 투명성
    // -------------------------------------------------------------------------
    const gdSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    gdSt.age = 22;
    gdSt.careerId = "astra_militarum";
    gdSt.tags.push("guardsman");
    if (Engine.getCareerAction(gdSt) !== null) {
      fail(4, `Phase 1B getCareerAction() must return null after 4-year stat button removal`);
    }
    if (Engine.performAction(gdSt, "career_action").ok) {
      fail(4, `Phase 1B performAction("career_action") must be rejected`);
    }
    if (Engine.getContextualOptions(gdSt).actions.some((a) => a.id === "career_action")) {
      fail(4, `Phase 1B contextual options must not expose career_action`);
    }
    const gdDoc = Engine.getCareerDoctrine(gdSt);
    if (!gdDoc || !gdDoc.name || !gdDoc.focusId || gdDoc.name.endsWith("교리")) {
      fail(4, `Phase 1B getCareerDoctrine failed or double-reads 교리 for astra_militarum: ${JSON.stringify(gdDoc)}`);
    }
    const vesselDoc = Engine.getCareerDoctrine({ careerId: "saint_vessel", tags: ["saint_vessel"], alignment: { humane: 0, dogmatic: 0, ruthless: 0 } });
    if (!vesselDoc || vesselDoc.summary.includes("완전 면역")) {
      fail(4, `Phase 1B saint_vessel doctrine must not claim total corruption immunity`);
    }
    const seneschalDoc = Engine.getCareerDoctrine({ careerId: "rt_seneschal", tags: ["rt_seneschal"], alignment: { humane: 0, dogmatic: 0, ruthless: 0 } });
    if (!seneschalDoc || seneschalDoc.summary.includes("즉시 출항")) {
      fail(4, `Phase 1B rt_seneschal doctrine must not claim autonomous instant galaxy launch`);
    }
    const chkPrev = Engine.computeCheckPreview(gdSt, { stat: "BS", diff: 0 });
    if (!chkPrev || !chkPrev.modText || !chkPrev.modText.includes("교리")) {
      fail(4, `Phase 1B computeCheckPreview missing transparent doctrine bonus label: ${JSON.stringify(chkPrev)}`);
    }
    for (const c of DATA.CAREERS) {
      if (!c.selectable || c.id === "child") continue;
      const probe = { careerId: c.id, tags: [], alignment: { humane: 0, dogmatic: 0, ruthless: 0 } };
      const doc = Engine.getCareerDoctrine(probe);
      if (!doc || !doc.name || !doc.summary || !doc.focusId) {
        fail(4, `Phase 1B career "${c.id}" missing CAREER_DOCTRINES mapping`);
      }
    }

    // -------------------------------------------------------------------------
    // Branch 6: 후천 특성 생애 마일스톤 각성 (< 2 상한 & shell_shocked -> iron_nerves 승화)
    // -------------------------------------------------------------------------
    const msSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    msSt.age = 24;
    msSt.careerId = "astra_militarum";
    msSt.tags.push("guardsman", "shell_shocked");
    msSt.stats.WP = 75;
    msSt.milestoneCounters = { wsWins: 0, bsWins: 0, intWins: 0, wpWins: 3, felInfWins: 0, severeSurvivals: 0 };
    msSt.pendingEvent = {
      id: "qa_probe_milestone_wp",
      title: "전선 공포 저항 시험",
      text: "어둠 속에서 들려오는 광기의 속삭임에 맞서 의지를 다잡았다.",
      choices: [
        {
          label: "의지로 버틴다",
          check: { stat: "WP", diff: 20 },
          success: { text: "흔들리지 않고 공포를 억눌렀다." },
          fail: { text: "잠시 흔들렸다." }
        }
      ]
    };
    Math.random = () => 0.1;
    try {
      Engine.resolvePendingChoice(msSt, 0);
    } finally {
      Math.random = origRand;
    }
    const awakenLog = msSt.logs.find((l) => l.badge === "특성 각성");
    if (
      !msSt.tags.includes("iron_nerves") ||
      msSt.tags.includes("shell_shocked") ||
      msSt.milestoneAwakenings !== 1 ||
      !awakenLog ||
      !awakenLog.text.includes("버텨 낸 끝에 포탄 충격의 악몽마저 떨쳐 내고")
    ) {
      fail(4, `Phase 1B milestone trait awakening failed to transcend shell_shocked -> iron_nerves cleanly (tags=${msSt.tags.join(",")}, awakenings=${msSt.milestoneAwakenings})`);
    }

    // -------------------------------------------------------------------------
    // Branch 7B: 영혼의 전당 24건 컴팩트 & child+heretic 가드 (정확한 2인자 시그니처 검증)
    // -------------------------------------------------------------------------
    if (HALL_MAX_HIGHLIGHTS !== 24) {
      fail(4, `Phase 1B HALL_MAX_HIGHLIGHTS expected 24, got ${HALL_MAX_HIGHLIGHTS}`);
    }
    const syntheticLogs = [];
    syntheticLogs.push({ year: "999.M41", age: 60, text: "장렬히 순직했다.", kind: "death", isHighlight: true });
    for (let i = 0; i < 40; i++) {
      syntheticLogs.push({
        year: `${990 - Math.floor(i / 2)}.M41`,
        age: 50 - Math.floor(i / 2),
        text: "A".repeat(400),
        eventPremise: "P".repeat(250),
        kind: i % 5 === 0 ? "career" : "event",
        badge: i === 10 ? "역사 대사건" : "분기 사건",
        isHighlight: true
      });
    }
    syntheticLogs.push({ year: "939.M41", age: 0, text: "탄생했다.", kind: "birth", isHighlight: true });
    const extracted = extractHallHighlights(syntheticLogs);
    if (
      extracted.length !== 24 ||
      extracted[0].kind !== "birth" ||
      extracted[extracted.length - 1].kind !== "death" ||
      !extracted.some((h) => h.badge === "역사 대사건") ||
      extracted.some((h) => h.text.length > 280 || (h.eventPremise && h.eventPremise.length > 120))
    ) {
      fail(4, `Phase 1B extractHallHighlights 24-cap / priority / compaction check failed (len=${extracted.length})`);
    }

    // child + heretic 조용한 몽타주 칭호 가드: [제국의 유년기] 오출력 차단 + [숨은 이단자] 확인
    const kidHeretic = Engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kidHeretic.age = 8;
    kidHeretic.careerId = "child";
    kidHeretic.tags.push("heretic");
    const montageText = Engine.buildQuietMontageText(kidHeretic, 2);
    if (!montageText || montageText.includes("[제국의 유년기]") || !montageText.includes("[숨은 이단자]")) {
      fail(4, `Phase 1B child+heretic quiet montage title guard failed: "${montageText}"`);
    }
  } finally {
    Math.random = origRand;
  }
}
