// Phase 2 (v2.0 절차적 서사 합성 엔진 · 상태 기반 서사 디렉터 · 25직군 임무 드라마 · SAVE_VERSION 8 + Phase 1B 후속) 결정론적 회귀 게이트
export async function runV2Phase2RegressionGate({ DATA, Engine, fail }) {
  const origRand = Math.random;
  const forbiddenTerms = [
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
  const forbiddenSymbols = /[★↗←✓↑↓]/g;
  const kriegFamilyRe = /어머니|아버지|부모님|자장가|가족 식탁|가정식|엄마|아빠/;

  const scanClean = (owner, text) => {
    if (typeof text !== "string" || !text.trim()) {
      fail(4, `Phase 2 empty/non-string prose in ${owner}`);
      return;
    }
    for (const re of forbiddenTerms) {
      const m = text.match(re);
      if (m) fail(3, `Phase 2 forbidden term "${m[0]}" in ${owner}`);
    }
    const sym = text.match(forbiddenSymbols);
    if (sym) fail(3, `Phase 2 decorative symbol "${sym[0]}" in ${owner}`);
  };

  try {
    // -------------------------------------------------------------------------
    // Branch 8A: SAVE_VERSION >= 8 (현행 9) & v1~v8 -> v9 무손실 마이그레이션 · 프로토타입 오염 차단
    // -------------------------------------------------------------------------
    if (Engine.SAVE_VERSION < 8) {
      fail(4, `Phase 2 expected SAVE_VERSION >= 8, got ${Engine.SAVE_VERSION}`);
    }

    const legacyV7 = Engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    legacyV7.saveVersion = 7;
    legacyV7.age = 24;
    legacyV7.careerId = "administratum";
    legacyV7.tags.push("bond_childhood_friend");
    legacyV7.bonds = { bond_childhood_friend: "카엘" };
    delete legacyV7.activeArcs;
    delete legacyV7.completedArcs;
    delete legacyV7.scheduledEvents;
    delete legacyV7.actors;
    delete legacyV7.memoryHooks;
    delete legacyV7.worldLedger;
    delete legacyV7.activeEpoch;
    delete legacyV7.lastEpochEndYear;
    delete legacyV7.lastFactionDutyYear;
    delete legacyV7.preparedCheck;
    delete legacyV7.quietStartYear;
    delete legacyV7.recentStorylets;
    delete legacyV7.deceasedBonds;
    // JSON.parse를 통해 실제 저장본 역직렬화 중 유입될 수 있는 __proto__ 키 시뮬레이션
    const parsedWithProto = JSON.parse(
      JSON.stringify(legacyV7).replace(
        '"bonds":{"bond_childhood_friend":"카엘"}',
        '"bonds":{"bond_childhood_friend":"카엘","__proto__":{"polluted":1}}'
      )
    );
    const migV8 = Engine.migrateState(parsedWithProto);
    if (
      !migV8 ||
      migV8.saveVersion !== Engine.SAVE_VERSION ||
      !Array.isArray(migV8.activeArcs) ||
      !Array.isArray(migV8.completedArcs) ||
      !Array.isArray(migV8.scheduledEvents) ||
      !Array.isArray(migV8.memoryHooks) ||
      !Array.isArray(migV8.recentStorylets) ||
      !migV8.worldLedger ||
      typeof migV8.worldLedger !== "object" ||
      !migV8.deceasedBonds ||
      typeof migV8.deceasedBonds !== "object" ||
      !migV8.actors ||
      !migV8.actors.bond_childhood_friend ||
      migV8.actors.bond_childhood_friend.name !== "카엘" ||
      Object.prototype.hasOwnProperty.call(migV8.bonds || {}, "__proto__")
    ) {
      fail(4, `Phase 2 v7->v${Engine.SAVE_VERSION} migration or actor backfill failed: ${JSON.stringify(migV8 && migV8.actors)}`);
    }

    // v8 -> v9 deceasedBonds 무손실 memoryHooks 백필 & 프로토타입 오염 차단
    const legacyV8 = Engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "planetary_noble",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    legacyV8.saveVersion = 8;
    legacyV8.age = 140;
    legacyV8.memoryHooks = [
      { id: "mem_family_990", label: "세라피나의 마지막 기억", category: "인연", statHint: "WP", bonus: 5, leadText: "먼저 떠난 배우자 세라피나가 남긴 부적." }
    ];
    delete legacyV8.deceasedBonds;
    const rawV8 = JSON.parse(
      JSON.stringify(legacyV8).replace(
        '"age":140',
        '"age":140,"deceasedBonds":{"__proto__":{"bad":1},"bond_heir":"  알렉시스  ","bond_rival":"불허"}'
      )
    );
    const migV9 = Engine.migrateState(rawV8);
    if (
      !migV9 ||
      migV9.saveVersion !== Engine.SAVE_VERSION ||
      migV9.deceasedBonds.bond_family !== "세라피나" ||
      migV9.deceasedBonds.bond_heir !== "알렉시스" ||
      Object.prototype.hasOwnProperty.call(migV9.deceasedBonds, "bond_rival") ||
      Object.prototype.hasOwnProperty.call(migV9.deceasedBonds, "__proto__")
    ) {
      fail(4, `v2.1 v8->v9 deceasedBonds migration failed: ${JSON.stringify(migV9 && migV9.deceasedBonds)}`);
    }

    // -------------------------------------------------------------------------
    // Branch 8B: quietStartYear 단일 원장 (79->80세 리셋 · 80~149 줌인/아웃 경계 연도 정밀도)
    // -------------------------------------------------------------------------
    const qSt = Engine.createCharacter({
      mode: "custom",
      worldId: "voidborn",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "female"
    });
    qSt.age = 79;
    qSt.year = 320;
    qSt.quarter = 3;
    qSt.careerId = "administratum";
    qSt.tags.push("administratum", "rejuvenat");
    qSt.extraLifeBonus = 120;
    qSt.quietCompressedCount = 2;
    qSt.quietStartYear = 319;
    qSt.chronicleCounts = Object.fromEntries(DATA.CHRONICLES.map((c) => [c.id, 3]));
    qSt.eventCounts = Object.fromEntries(DATA.EVENTS.map((e) => [e.id, 3]));
    qSt.seenTimeline = DATA.TIMELINE.map((t) => t.id);

    // 79 Q3 -> 80 Q1 전환 시 runAnnualSettlement에서 80세 리셋 확인
    qSt.wounds = 25; // zoom-in 활성화(80세 1분기)
    Math.random = () => 0.99;
    Engine.advanceQuarter(qSt); // age 80 Q1, quietStartYear는 80세 진입 리셋 후 압축되어 321로 설정
    if (qSt.age !== 80 || qSt.year !== 321 || qSt.quietStartYear !== 321) {
      fail(4, `Phase 2 quietStartYear age 80 reset/mark failed (age=${qSt.age}, year=${qSt.year}, qStart=${qSt.quietStartYear})`);
    }
    // 부상 회복으로 zoom-out 복귀 -> 81세(year 322) 연 단위 스텝에서 321~322 정확히 플러시
    qSt.wounds = 100;
    Engine.advanceQuarter(qSt);
    const expectedSpan = Engine.formatYearSpanLabel(321, 322);
    const spanLog = qSt.logs.find((l) => l.badge === "세월의 기록" && l.year === expectedSpan);
    if (!spanLog || qSt.quietStartYear !== null) {
      fail(4, `Phase 2 quietStartYear zoom-in/out span mismatch: logs=${JSON.stringify(qSt.logs.slice(0, 4))}, qStart=${qSt.quietStartYear}`);
    }

    // -------------------------------------------------------------------------
    // Branch 8C: proseSynthesizer 32골격 · 2문장 분리 · 크리그/카오스 정합성
    // -------------------------------------------------------------------------
    if (!Array.isArray(Engine.PROSE_SKELETONS) || Engine.PROSE_SKELETONS.length < 32) {
      fail(4, `Phase 2 expected >= 32 PROSE_SKELETONS, got ${Engine.PROSE_SKELETONS && Engine.PROSE_SKELETONS.length}`);
    }
    const kriegSt = Engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kriegSt.age = 22;
    kriegSt.careerId = "astra_militarum";
    kriegSt.tags.push("guardsman", "krieg");
    for (let i = 0; i < 8; i++) {
      const syn = Engine.synthesizeContextualChronicle(kriegSt);
      scanClean(`synthesizeContextualChronicle(krieg,#${i})`, syn.text);
      if (kriegFamilyRe.test(syn.text)) {
        fail(3, `Phase 2 Krieg Vita-Womb family leak in proseSynthesizer: ${syn.text}`);
      }
      const mt = Engine.buildQuietMontageText(kriegSt, 2);
      scanClean(`buildQuietMontageText(krieg,#${i})`, mt);
      if (kriegFamilyRe.test(mt)) {
        fail(3, `Phase 2 Krieg Vita-Womb family leak in buildQuietMontageText: ${mt}`);
      }
    }

    const chaosSt = Engine.createCharacter({
      mode: "custom",
      worldId: "voidborn",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    });
    chaosSt.careerId = "chaos_lord";
    chaosSt.tags.push("astartes", "chaos_lord", "heretic", "chaos_aligned");
    chaosSt.age = 190;
    const chaosMt = Engine.buildQuietMontageText(chaosSt, 3);
    scanClean("buildQuietMontageText(chaos_lord)", chaosMt);
    if (/전투 교리|황제 신앙과 기도|제국 성간 함대/.test(chaosMt)) {
      fail(3, `Phase 2 Chaos Lord montage leaked loyalist phrase: ${chaosMt}`);
    }

    // -------------------------------------------------------------------------
    // Branch 8D: 25종 직군 임무 (faction_duty) 전수 검증 · 4년 쿨다운 · 만렙 준비 태세 · career_action 영구 폐지
    // -------------------------------------------------------------------------
    const profileKeys = Object.keys(Engine.FACTION_DUTY_PROFILES || {});
    if (profileKeys.length !== 25) {
      fail(4, `Phase 2 expected 25 FACTION_DUTY_PROFILES, got ${profileKeys.length}`);
    }
    const subTrackCareerMap = {
      schola_cadet: "schola_cadet",
      rt_seneschal: "rt_seneschal",
      saint_vessel: "saint_vessel",
      underworld: "underhive_ganger"
    };
    for (const pKey of profileKeys) {
      const cId =
        subTrackCareerMap[pKey] ||
        (DATA.CAREERS.find(
          (c) =>
            c.id !== "child" &&
            !Object.values(subTrackCareerMap).includes(c.id) &&
            c.tree === pKey
        ) || {}).id;
      if (!cId) {
        fail(4, `Phase 2 failed to map FACTION_DUTY_PROFILES["${pKey}"] to a career`);
        continue;
      }
      const dSt = Engine.createCharacter({
        mode: "custom",
        worldId: "terra",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "indomitus",
        gender: "female"
      });
      dSt.age = 26;
      dSt.careerId = cId;
      dSt.lastFactionDutyYear = -999;

      if (Engine.getCareerAction(dSt) !== null) {
        fail(4, `Phase 2 getCareerAction(${cId}) must remain null`);
      }
      if (Engine.performAction(dSt, "career_action").ok) {
        fail(4, `Phase 2 legacy career_action must remain rejected`);
      }

      const opts = Engine.getContextualOptions(dSt);
      if (!opts.actions.length || opts.actions[0].id !== "faction_duty") {
        fail(4, `Phase 2 faction_duty must appear first in actions for profile ${pKey} (${cId})`);
        continue;
      }
      const actRes = Engine.performAction(dSt, "faction_duty");
      if (!actRes.ok || !dSt.pendingEvent || !dSt.pendingEvent.isFactionDuty) {
        fail(4, `Phase 2 performAction("faction_duty") failed for ${pKey}: ${JSON.stringify(actRes)}`);
        continue;
      }
      const ev = dSt.pendingEvent;
      scanClean(`factionDuty[${pKey}].title`, ev.title);
      scanClean(`factionDuty[${pKey}].text`, ev.text);
      if (!Array.isArray(ev.choices) || ev.choices.length < 3) {
        fail(4, `Phase 2 factionDuty[${pKey}] expected >=3 choices`);
      }
      const uncondCount = ev.choices.filter((ch) => !ch.req).length;
      if (uncondCount < 1) {
        fail(4, `Phase 2 factionDuty[${pKey}] softlock: no unconditional choice`);
      }
      for (const [ci, ch] of ev.choices.entries()) {
        scanClean(`factionDuty[${pKey}].choice[${ci}]`, ch.label);
      }

      // 4년 쿨다운 숨김 검증
      dSt.pendingEvent = null;
      if (Engine.getFactionDutyActionOption(dSt) !== null) {
        fail(4, `Phase 2 faction_duty should hide during 4-year cooldown for ${pKey}`);
      }
      dSt.year += 3;
      if (Engine.performAction(dSt, "faction_duty").ok) {
        fail(4, `Phase 2 faction_duty unlocked too early (+3 years) for ${pKey}`);
      }
      dSt.year += 1;
      if (Engine.getFactionDutyActionOption(dSt) === null) {
        fail(4, `Phase 2 faction_duty did not recover after 4-year cooldown for ${pKey}`);
      }
    }

    // 만렙 주 스탯 대체 효용 (+8% preparedCheck) 검증
    const capSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    capSt.age = 28;
    capSt.careerId = "astra_militarum";
    const capProfile = Engine.getFactionDutyProfile(capSt, Engine.getCareer(capSt.careerId));
    const capStatKey = (capProfile && capProfile.primaryStat) || "WS";
    const pCap = Engine.getStatCap(capSt, capStatKey);
    capSt.stats[capStatKey] = pCap;
    Engine.performAction(capSt, "faction_duty");
    Math.random = () => 0.2; // 성공 확정 (0.2 -> roll ~21)
    Engine.resolvePendingChoice(capSt, 0);
    if (!capSt.preparedCheck || capSt.preparedCheck.bonus !== 8) {
      fail(4, `Phase 2 capped primary stat duty did not grant preparedCheck bonus 8: ${JSON.stringify(capSt.preparedCheck)}`);
    }

    // -------------------------------------------------------------------------
    // Branch 8E: 5대 3막 아크 완주 · Actors 원거리 전환/지연 비트 · MemoryHook & Ledger · 030.M42+ 에포크/Storylet
    // -------------------------------------------------------------------------
    if (!Array.isArray(Engine.FLAGSHIP_ARCS) || Engine.FLAGSHIP_ARCS.length !== 5) {
      fail(4, `Phase 2 expected 5 FLAGSHIP_ARCS`);
    }
    for (const arcDef of Engine.FLAGSHIP_ARCS) {
      const aSt = Engine.createCharacter({
        mode: "custom",
        worldId: "terra",
        originId: "planetary_noble",
        traitId: "none",
        eraId: "armageddon",
        gender: "female"
      });
      aSt.age = 28;
      aSt.careerId = "inquisitor";
      aSt.stats = { WS: 72, BS: 72, T: 65, Ag: 65, Int: 75, WP: 75, Fel: 70, Inf: 75 };
      if (!Engine.startArc(aSt, arcDef.id, { delayQuarters: 1 })) {
        fail(4, `Phase 2 failed to start Flagship Arc ${arcDef.id}`);
        continue;
      }
      if (!Engine.buildStatusSummary(aSt).includes("진행 중인 서사")) {
        fail(4, `Phase 2 buildStatusSummary missing active arc for ${arcDef.id}`);
      }
      // 2막 도래
      aSt.year += 1;
      aSt.quarter = 2;
      const act2 = Engine.popDueScheduledEvent(aSt);
      if (!act2 || !act2.choices || act2.choices.every((c) => Boolean(c.req))) {
        fail(4, `Phase 2 Flagship Arc ${arcDef.id} Act 2 missing or softlocked`);
        continue;
      }
      scanClean(`arc[${arcDef.id}].act2.title`, act2.title);
      scanClean(`arc[${arcDef.id}].act2.text`, act2.text);
      aSt.pendingEvent = act2;
      Math.random = () => 0.1;
      const c2Idx = act2.choices.findIndex((c) => !c.req);
      Engine.resolvePendingChoice(aSt, c2Idx);

      // 3막 도래 및 완수
      aSt.year += 2;
      const act3 = Engine.popDueScheduledEvent(aSt);
      if (!act3 || !act3.choices || act3.choices.every((c) => Boolean(c.req))) {
        fail(4, `Phase 2 Flagship Arc ${arcDef.id} Act 3 missing or softlocked`);
        continue;
      }
      scanClean(`arc[${arcDef.id}].act3.title`, act3.title);
      scanClean(`arc[${arcDef.id}].act3.text`, act3.text);
      aSt.pendingEvent = act3;
      const c3Idx = act3.choices.findIndex((c) => !c.req);
      Engine.resolvePendingChoice(aSt, c3Idx);

      if (!aSt.completedArcs.includes(arcDef.id) || aSt.activeArcs.length !== 0) {
        fail(4, `Phase 2 Flagship Arc ${arcDef.id} did not complete cleanly: active=${JSON.stringify(aSt.activeArcs)}, comp=${JSON.stringify(aSt.completedArcs)}`);
      }
      const grade = Engine.evaluateLifeGrade(aSt);
      if (!grade.verdict || (!grade.verdict.includes(arcDef.title) && !Object.keys(aSt.worldLedger || {}).length)) {
        fail(4, `Phase 2 completed arc/worldLedger did not enrich obituary epilogue for ${arcDef.id}`);
      }
    }

    // Actors 동기화 · 이주 원거리 전환 · 동료 슬롯 유지 · 지연 재회 이벤트
    const actSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    actSt.age = 24;
    actSt.careerId = "rogue_trader";
    actSt.stats.Inf = 70;
    actSt.tags.push("bond_childhood_friend", "bond_void_companion");
    actSt.bonds = { bond_childhood_friend: "바르가스", bond_void_companion: "칼릭스" };
    Engine.syncActorsWithBonds(actSt);
    if (actSt.actors.bond_childhood_friend.status !== "active" || actSt.actors.bond_void_companion.status !== "active") {
      fail(4, `Phase 2 syncActorsWithBonds initial active check failed`);
    }
    Engine.performAction(actSt, "travel", "armageddon");
    if (
      actSt.worldId !== "armageddon" ||
      actSt.actors.bond_childhood_friend.status !== "distant" ||
      actSt.actors.bond_childhood_friend.worldId !== "cadia" ||
      actSt.actors.bond_void_companion.status !== "active" ||
      actSt.actors.bond_void_companion.worldId !== "armageddon"
    ) {
      fail(4, `Phase 2 onWorldMovedActors transition mismatch: ${JSON.stringify(actSt.actors)}`);
    }
    const bondTagColon = Engine.formatBondTagLabel(
      "bond_childhood_friend",
      actSt.bonds,
      Engine.TAG_LABELS,
      "colon",
      Engine.getWorld(actSt.actors.bond_childhood_friend.worldId).name
    );
    if (!bondTagColon.includes("원거리") || !bondTagColon.includes("카디아")) {
      fail(4, `Phase 2 distantWorldName formatting failed: ${bondTagColon}`);
    }
    actSt.actors.bond_childhood_friend.nextBeatDueAge = actSt.age;
    const actorBeat = Engine.checkOverdueActorEvent(actSt);
    if (!actorBeat || !actorBeat.choices || actorBeat.choices.every((c) => Boolean(c.req))) {
      fail(4, `Phase 2 checkOverdueActorEvent returned invalid/softlocked event`);
    }

    // MemoryHooks 보너스, 소모, 4년 쿨다운 및 attachMemoryLead logPremise 보존
    const memSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    memSt.age = 24;
    memSt.year = 960;
    Engine.recordMemoryHook(memSt, {
      id: "mem_probe_ws",
      label: "참호 결투 기억",
      category: "전투",
      statHint: "WS",
      bonus: 5,
      usesLeft: 2,
      leadText: "과거 카디아 참호에서 칼을 맞댔던 기억이 본능을 깨운다."
    });
    memSt.preparedCheck = { label: "예비 탄창 점검", bonus: 6, expiresYear: 966 };
    const sampleEv = {
      id: "ev_mem_probe",
      category: "전투",
      text: "전방 참호로 적 돌격대가 들이닥쳤다. 지휘 결단을 내려야 한다.",
      choices: [
        {
          label: "맞받아친다",
          check: { stat: "WS", diff: 0 },
          success: { text: "격퇴했다.", stats: { WS: 1 } },
          fail: { text: "밀렸다.", wounds: -5 }
        }
      ]
    };
    const attachedEv = Engine.attachMemoryLead(sampleEv, memSt);
    if (!attachedEv.logPremise || attachedEv.logPremise !== "전방 참호로 적 돌격대가 들이닥쳤다." || !attachedEv.text.includes("카디아 참호")) {
      fail(4, `Phase 2 attachMemoryLead failed or clobbered logPremise: ${JSON.stringify(attachedEv)}`);
    }
    const prevCheck = Engine.computeCheckPreview(memSt, sampleEv.choices[0].check, attachedEv);
    if (!prevCheck.usedPreparedCheck || prevCheck.usedMemoryHookId !== "mem_probe_ws" || !prevCheck.modText.includes("기억(참호 결투 기억) +5")) {
      fail(4, `Phase 2 computeCheckPreview missing prepared/memory modifiers: ${JSON.stringify(prevCheck)}`);
    }
    memSt.pendingEvent = attachedEv;
    Math.random = () => 0.1;
    Engine.resolvePendingChoice(memSt, 0);
    if (memSt.preparedCheck !== null || !memSt.memoryHooks.length || memSt.memoryHooks[0].usesLeft !== 1) {
      fail(4, `Phase 2 preparedCheck or memoryHook consumption failed: prep=${JSON.stringify(memSt.preparedCheck)}, hooks=${JSON.stringify(memSt.memoryHooks)}`);
    }
    // 4년 쿨다운 내 동일 기억 고리 재적용 차단
    if (Engine.findMatchingMemoryHook(memSt, "WS", attachedEv) !== null) {
      fail(4, `Phase 2 memoryHook reused within 4-year cooldown`);
    }
    memSt.year += 4;
    if (Engine.findMatchingMemoryHook(memSt, "WS", attachedEv) === null) {
      fail(4, `Phase 2 memoryHook failed to reactivate after 4-year cooldown`);
    }

    // 030.M42+ 은하 위기 6종 · 6+18 동적 Storylet 전수 도달성/금지어 검증
    if (!Array.isArray(Engine.EPOCH_CRISES) || Engine.EPOCH_CRISES.length !== 6) {
      fail(4, `Phase 2 expected 6 EPOCH_CRISES`);
    }
    if (!Array.isArray(Engine.EPOCH_STORYLETS) || Engine.EPOCH_STORYLETS.length !== 6 || !Array.isArray(Engine.GENERAL_STORYLETS) || Engine.GENERAL_STORYLETS.length !== 18) {
      fail(4, `Phase 2 expected 6 EPOCH_STORYLETS & 18 GENERAL_STORYLETS`);
    }
    for (let ei = 0; ei < Engine.EPOCH_CRISES.length; ei++) {
      const ep = Engine.EPOCH_CRISES[ei];
      scanClean(`EPOCH_CRISES[${ep.id}].news`, ep.news);
      const epSt = Engine.createCharacter({
        mode: "custom",
        worldId: "armageddon",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "indomitus",
        gender: "male"
      });
      epSt.age = 32;
      epSt.year = 1035;
      epSt.birthYear = (1000 + ei - (epSt.year % 6));
      epSt.careerId = "astra_militarum";
      epSt.activeEpoch = { id: ep.id, name: ep.name, shortName: ep.shortName, startYear: 1035, endYear: 1049, beatsSeen: 0 };
      const stEv = Engine.pickDynamicStorylet(epSt, null, { skipEpoch: false, allowGeneral: false });
      if (!stEv || !stEv.choices || stEv.choices.every((c) => Boolean(c.req))) {
        fail(4, `Phase 2 EPOCH_STORYLET failed or softlocked for ${ep.id}`);
      } else {
        scanClean(`EPOCH_STORYLET[${ep.id}].title`, stEv.title);
        scanClean(`EPOCH_STORYLET[${ep.id}].text`, stEv.text);
      }
    }
    // 030.M42+ tickProceduralEpoch 자동 순환 확인
    const postCanon = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "female"
    });
    postCanon.age = 30;
    postCanon.year = 1040;
    postCanon.careerId = "sororitas_sister";
    Engine.tickProceduralEpoch(postCanon);
    if (!postCanon.activeEpoch || !postCanon.logs.some((l) => l.badge === "은하 위기 속보")) {
      fail(4, `Phase 2 tickProceduralEpoch failed to trigger post-Canon epoch at year 1040`);
    }

    // -------------------------------------------------------------------------
    // Branch 8F: 250년 아스타르테스 · 450년 쿠스토데스/데몬 · 60년 필멸자 사막 구간 무사고 검증
    // -------------------------------------------------------------------------
    const scenarios = [
      { label: "mortal_60", careerId: "astra_militarum", tags: ["guardsman"], worldId: "cadia", eraId: "armageddon", targetAge: 60 },
      { label: "astartes_250", careerId: "astartes_tactical", tags: ["astartes", "imperial_military"], worldId: "macragge", eraId: "indomitus", targetAge: 250, chapterId: "ultramarines" },
      { label: "custodes_450", careerId: "custodian_guard", tags: ["custodes"], worldId: "terra", eraId: "indomitus", targetAge: 450 }
    ];
    for (const sc of scenarios) {
      const sim = Engine.createCharacter({
        mode: "custom",
        worldId: sc.worldId,
        originId: "imperial_citizen",
        traitId: "none",
        eraId: sc.eraId,
        gender: "male"
      });
      sim.age = 20;
      sim.careerId = sc.careerId;
      if (sc.chapterId) sim.chapterId = sc.chapterId;
      for (const t of sc.tags) if (!sim.tags.includes(t)) sim.tags.push(t);
      sim.stats = { WS: 75, BS: 75, T: 78, Ag: 72, Int: 75, WP: 80, Fel: 68, Inf: 72 };
      sim.extraLifeBonus = sc.targetAge + 120;

      Math.random = origRand;
      let guardTicks = 0;
      while (sim.age < sc.targetAge && guardTicks < 2200) {
        guardTicks++;
        if (!sim.alive) break;
        if (sim.wounds < 55) sim.wounds = sim.maxWounds;
        if (sim.corruption >= 25) sim.corruption = 0;
        const step = Engine.advanceQuarter(sim);
        let chainedGuard = 0;
        while (sim.alive && sim.pendingEvent && chainedGuard < 10) {
          chainedGuard++;
          const evObj = sim.pendingEvent;
          if (!evObj.choices || evObj.choices.every((c) => Boolean(c.req))) {
            fail(5, `Phase 2 simulation ${sc.label} encountered softlocked event ${evObj.id}`);
            break;
          }
          const isChaosOffer =
            String(evObj.id || "").includes("dyn_career_offer_") &&
            /renegade_marine|chaos_lord|daemon_prince|chaos_cultist|chaos_champion/.test(evObj.id);
          let bestIdx = 0;
          let bestSc = -9999;
          if (isChaosOffer) {
            const declineIdx = evObj.choices.findIndex((c, idx) => idx > 0 && !c.req);
            bestIdx = declineIdx >= 0 ? declineIdx : evObj.choices.length - 1;
          } else {
            for (let ci = 0; ci < evObj.choices.length; ci++) {
              const c = evObj.choices[ci];
              if (c.req && !Engine.checkReq(sim, c.req)) continue;
              let s = 50;
              if (c.effect && c.effect.instantDeath) s = -500;
              else if ((c.fail && c.fail.instantDeath) || (c.critFail && c.critFail.instantDeath)) s = c.check ? Engine.computeCheckPreview(sim, c.check, evObj).target - 150 : -500;
              else if (c.check) s = Engine.computeCheckPreview(sim, c.check, evObj).target;
              else if (c.effect && (c.effect.wounds || 0) < 0) s = 45 + c.effect.wounds;
              if (s > bestSc) {
                bestSc = s;
                bestIdx = ci;
              }
            }
          }
          Engine.resolvePendingChoice(sim, bestIdx);
        }
        if (step.status === "blocked") {
          fail(5, `Phase 2 simulation ${sc.label} stalled with blocked status at age ${sim.age}`);
          break;
        }
      }
      if (sim.age < sc.targetAge) {
        fail(5, `Phase 2 desert check ${sc.label} died/stalled early at age ${sim.age} (deathCause=${sim.deathCause})`);
      }
      for (const logItem of sim.logs) {
        if (typeof logItem.year === "string") {
          const dupSpan = logItem.year.match(/^(\d+)~(\d+)\.M\d+$/);
          if (dupSpan && dupSpan[1] === dupSpan[2]) {
            fail(4, `Phase 2 duplicate single-year span "${logItem.year}" in ${sc.label}`);
          }
        }
        if (logItem.text && logItem.text.length > 260) {
          fail(4, `Phase 2 log entry exceeded 260 chars in ${sc.label}: len=${logItem.text.length}`);
        }
      }
    }

    // -------------------------------------------------------------------------
    // Branch 8G: 라운드 1 감사 회귀 차단 (시련 보너스 소모 · leadVariant 중복 차단 · 페르소나/서식지/크리그/유년기)
    // -------------------------------------------------------------------------
    // 1) attemptCareerChange 시련 판정 시 preparedCheck + matching memoryHook 동시 소모 검증
    const trSt = Engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    trSt.age = 15;
    trSt.year = 1005;
    trSt.careerId = "child";
    trSt.tags.push("geneseed_compatible");
    trSt.stats = { WS: 75, BS: 70, T: 78, Ag: 70, Int: 70, WP: 75, Fel: 65, Inf: 60 };
    trSt.preparedCheck = { label: "챕터 시련 대비", bonus: 8 };
    Engine.recordMemoryHook(trSt, {
      id: "mem_trial_probe",
      label: "야전 지구력 기억",
      category: "전투",
      statHint: "T",
      bonus: 5,
      usesLeft: 2,
      leadText: "혹독한 생존 훈련의 기억이 근육을 깨운다."
    });
    Math.random = () => 0.1;
    const trialRes = Engine.attemptCareerChange(trSt, "astartes_scout");
    if (!trialRes || !trialRes.ok) {
      fail(4, `Phase 2 trial bonus test failed to run attemptCareerChange: ${JSON.stringify(trialRes)}`);
    }
    if (trSt.preparedCheck !== null || !trSt.memoryHooks.length || trSt.memoryHooks[0].usesLeft !== 1) {
      fail(
        4,
        `Phase 2 attemptCareerChange did not consume trial bonuses: prep=${JSON.stringify(trSt.preparedCheck)}, hooks=${JSON.stringify(trSt.memoryHooks)}`
      );
    }

    // 2) attachMemoryLead hasLeadVariant 중복 리드 방지 검증
    const dupLeadIn = {
      id: "ev_dup_lead_probe",
      category: "전투",
      hasLeadVariant: true,
      text: "이미 고유 도입부가 결합된 사건 본문이다.",
      choices: [{ label: "진행", effect: { text: "확인" } }]
    };
    const dupLeadOut = Engine.attachMemoryLead(dupLeadIn, memSt);
    if (dupLeadOut.text !== dupLeadIn.text) {
      fail(4, `Phase 2 attachMemoryLead prepended lead onto ev.hasLeadVariant=true event`);
    }

    // 3) Krieg 비타-움 원거리 인연 · 형제/병사 직함 중복 차단 · 스론 메카니쿰 확인
    const kActorSt = Engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kActorSt.homeWorldId = "krieg";
    kActorSt.age = 26;
    kActorSt.careerId = "astra_militarum";
    kActorSt.tags.push("guardsman", "krieg", "bond_family", "bond_heir");
    kActorSt.bonds = { bond_family: "병사 K-419", bond_heir: "병사 K-882" };
    kActorSt.activeArcs = [];
    kActorSt.activeEpoch = null;
    Engine.syncActorsWithBonds(kActorSt);
    kActorSt.actors.bond_family.status = "distant";
    kActorSt.actors.bond_family.worldId = "armageddon";
    const kSyn = Engine.synthesizeContextualChronicle(kActorSt);
    scanClean("Krieg distant family resonance", kSyn.text);
    if (/소꿉친구|배우자|자녀|분대 전우 병사|전우 병사/.test(kSyn.text)) {
      fail(3, `Phase 2 Krieg bond role or duplicate rank leak: ${kSyn.text}`);
    }

    // 4) Voidborn 서식지/유적/수문 오염 차단 및 네크론/야수/타이라니드 체크
    const voidSt = Engine.createCharacter({
      mode: "custom",
      worldId: "voidborn",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "female"
    });
    voidSt.age = 28;
    voidSt.year = 1035;
    voidSt.careerId = "tech_priest";
    voidSt.stats = { WS: 65, BS: 65, T: 65, Ag: 65, Int: 78, WP: 75, Fel: 65, Inf: 70 };
    for (const arcId of ["arc_inquisition_cell", "arc_frontline_campaign", "arc_archeotech_dig"]) {
      const arcSim = JSON.parse(JSON.stringify(voidSt));
      Engine.startArc(arcSim, arcId, { delayQuarters: 1 });
      for (const step of [2, 3]) {
        arcSim.year += 1;
        arcSim.scheduledEvents[0].dueYear = arcSim.year;
        arcSim.scheduledEvents[0].dueQuarter = arcSim.quarter || 1;
        const beat = Engine.popDueScheduledEvent(arcSim);
        if (!beat) {
          fail(4, `Phase 2 voidborn.${arcId}.s${step} unexpectedly returned null`);
          break;
        }
        scanClean(`voidborn.${arcId}.s${step}`, `${beat.title} ${beat.text}`);
        if (/지하 깊은 유적|보급 트럭|석실|방어선 수문|행성 총독부|반역 총독/.test(beat.text + beat.title)) {
          fail(3, `Phase 2 voidborn arc leaked planetary surface/governor prose (${arcId} s${step}): ${beat.text}`);
        }
        arcSim.pendingEvent = beat;
        const ui = beat.choices.findIndex((c) => !c.req);
        Engine.resolvePendingChoice(arcSim, ui >= 0 ? ui : 0);
      }
    }
    voidSt.activeEpoch = { id: "epoch_necron_awakening", name: "파리아 넥서스 각성", shortName: "네크론 각성", startYear: 1035, endYear: 1048, beatsSeen: 0 };
    if (Engine.pickDynamicStorylet(voidSt, null, { skipEpoch: false, allowGeneral: false }) !== null) {
      fail(4, `Phase 2 epoch_necron_awakening must not fire on voidborn`);
    }
    voidSt.activeEpoch = null;
    voidSt.recentStorylets = Engine.GENERAL_STORYLETS.filter((s) => s.id !== "stl_feral_beast_stalk").map((s) => s.id);
    const vGenEv = Engine.pickDynamicStorylet(voidSt, null, { skipEpoch: true, allowGeneral: true });
    if (vGenEv && String(vGenEv.id || "").startsWith("stl_feral_beast_stalk")) {
      fail(4, `Phase 2 stl_feral_beast_stalk must not fire on voidborn (got ${vGenEv.id})`);
    }

    // 5) Terra/Mars 총독부·은하 위기 차단 검증
    for (const coreWid of ["terra", "mars"]) {
      const cw = Engine.createCharacter({
        mode: "custom",
        worldId: coreWid,
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "indomitus",
        gender: "male"
      });
      cw.age = 30;
      cw.year = 1036;
      cw.careerId = "inquisitor";
      Engine.startArc(cw, "arc_inquisition_cell", { delayQuarters: 1 });
      cw.year += 1;
      cw.scheduledEvents[0].dueYear = cw.year;
      cw.scheduledEvents[0].dueQuarter = cw.quarter || 1;
      const b2 = Engine.popDueScheduledEvent(cw);
      if (!b2 || /행성 총독부|반역 총독/.test(b2.text + b2.title)) {
        fail(3, `Phase 2 ${coreWid} arc_inquisition_cell leaked governor phrasing: ${b2 && b2.text}`);
      }
      for (const blockedEp of ["epoch_frontier_waaagh", "epoch_necron_awakening", "epoch_tyranid_tendril"]) {
        cw.activeEpoch = { id: blockedEp, name: blockedEp, shortName: blockedEp, startYear: 1035, endYear: 1048, beatsSeen: 0 };
        cw.recentStorylets = [];
        if (Engine.pickDynamicStorylet(cw, null, { skipEpoch: false, allowGeneral: false }) !== null) {
          fail(4, `Phase 2 ${blockedEp} must be blocked on ${coreWid}`);
        }
      }
    }

    // 6) 비-카오스 암흑가(underhive_ganger) arc_chaos_uprising 세속 분기 및 corruption=0 검증
    const secSt = Engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    secSt.age = 24;
    secSt.careerId = "underhive_ganger";
    secSt.corruption = 0;
    secSt.stats = { WS: 75, BS: 70, T: 70, Ag: 75, Int: 70, WP: 75, Fel: 70, Inf: 75 };
    Engine.startArc(secSt, "arc_chaos_uprising", { delayQuarters: 1 });
    Math.random = () => 0.1;
    for (const step of [2, 3]) {
      secSt.year += 1;
      secSt.scheduledEvents[0].dueYear = secSt.year;
      secSt.scheduledEvents[0].dueQuarter = secSt.quarter || 1;
      const sb = Engine.popDueScheduledEvent(secSt);
      if (!sb) {
        fail(4, `Phase 2 secular underworld arc_chaos_uprising step ${step} returned null`);
        break;
      }
      const textAll = `${sb.title} ${sb.text} ${sb.choices.map((c) => c.label).join(" ")}`;
      if (/밀교단|신도|워프의 응답/.test(textAll)) {
        fail(3, `Phase 2 secular underworld arc_chaos_uprising leaked Chaos phrasing: ${textAll}`);
      }
      secSt.pendingEvent = sb;
      Engine.resolvePendingChoice(secSt, 0);
    }
    if (secSt.corruption !== 0) {
      fail(4, `Phase 2 secular underworld arc_chaos_uprising mutated corruption to ${secSt.corruption}`);
    }

    // 7) 아동(child) Storylet 차단 & [제국의 유년기] fallback 금지 + chaos_champion 전용 골격 검증
    const childSt = Engine.createCharacter({
      mode: "custom",
      worldId: "armageddon",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    childSt.age = 10;
    childSt.careerId = "child";
    childSt.recentStorylets = [];
    if (Engine.pickDynamicStorylet(childSt, null, { quietAdultQ: 12 }) !== null) {
      fail(4, `Phase 2 child character must never receive dynamic Storylet`);
    }
    for (let i = 0; i < 6; i++) {
      childSt.year += 1;
      const cs = Engine.synthesizeContextualChronicle(childSt);
      scanClean(`child.synth#${i}`, cs.text);
      if (cs.text.includes("[제국의 유년기]")) {
        fail(3, `Phase 2 child hit civil fallback label [제국의 유년기]: ${cs.text}`);
      }
    }
    const champSt = JSON.parse(JSON.stringify(chaosSt));
    champSt.careerId = "chaos_champion";
    champSt.tags = ["chaos_champion", "heretic", "chaos_aligned"];
    champSt.age = 34;
    const champSyn = Engine.synthesizeContextualChronicle(champSt);
    scanClean("chaos_champion.synth", champSyn.text);
    if (/제국의 거대한 톱니바퀴|맡은 바 일과/.test(champSyn.text)) {
      fail(3, `Phase 2 chaos_champion fell back to loyalist prose: ${champSyn.text}`);
    }

    // 8) FACTION_DUTY_PROFILES 전수 왕좌 메카니쿰 잔존 및 중첩 조사 점검
    for (const pKey of profileKeys) {
      const p = Engine.FACTION_DUTY_PROFILES[pKey];
      const joined = JSON.stringify(p);
      if (/왕좌 메카니쿰|불안한 흉흉한/.test(joined)) {
        fail(3, `Phase 2 forbidden/duplicate wording in FACTION_DUTY_PROFILES[${pKey}]`);
      }
    }
  } finally {
    Math.random = origRand;
  }

  console.log(`[Gate 4 - Phase 2] SAVE_VERSION ${Engine.SAVE_VERSION}, quietStartYear, proseSynthesizer, 25 faction duties, 5 arcs, actors, memoryHooks, worldLedger, 030.M42+ epochs & 60/250/450yr desert checks verified.`);
}
