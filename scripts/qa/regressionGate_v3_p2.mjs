// v3.0 Phase 2 (복리 청산 사다리 · 영구 상흔 · 장기 전역 정박 · 무명 전우 · SAVE_VERSION 11) 결정론적 회귀 게이트
export async function runV3Phase2RegressionGate({ DATA, Engine, fail }) {
  // 1. SAVE_VERSION >= 11 및 v10 -> v11 무손실 마이그레이션 · 프로토타입 키 차단 · campaign_active 동기화
  if (Engine.SAVE_VERSION < 11) {
    fail(4, `v3 Phase 2 expected SAVE_VERSION >= 11, got ${Engine.SAVE_VERSION}`);
  }
  const legacyV10 = Engine.createCharacter({
    mode: "custom",
    worldId: "macragge",
    originId: "imperial_citizen",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  legacyV10.saveVersion = 10;
  legacyV10.age = 28;
  legacyV10.year = 941;
  legacyV10.careerId = "astra_militarum";
  legacyV10.tags.push("campaign_active");
  delete legacyV10.reckoning;
  delete legacyV10.activeCampaign;
  delete legacyV10.completedCampaigns;
  delete legacyV10.lastCampaignEndYear;
  const parsedV10 = JSON.parse(
    JSON.stringify(legacyV10).replace(
      "\"tags\":[",
      "\"reckoning\":{\"scrutiny\":130,\"debt\":-5,\"__proto__\":{\"bad\":1},\"ladders\":{\"__proto__\":{\"stage\":1},\"ladder_guild\":{\"startedYear\":935,\"stage\":2}}},\"tags\":["
    )
  );
  const migrated = Engine.migrateState(parsedV10);
  if (!migrated) {
    fail(4, "v3 Phase 2 migrateState returned null on valid v10 save");
    return;
  }
  if (migrated.saveVersion !== Engine.SAVE_VERSION) {
    fail(4, `v3 Phase 2 migrated saveVersion mismatch: ${migrated.saveVersion}`);
  }
  if (migrated.reckoning.scrutiny !== 100 || migrated.reckoning.debt !== 0) {
    fail(4, `v3 Phase 2 reckoning clamping failed: ${JSON.stringify(migrated.reckoning)}`);
  }
  if (Object.prototype.hasOwnProperty.call(migrated.reckoning.ladders, "__proto__") || !migrated.reckoning.ladders.ladder_guild) {
    fail(4, "v3 Phase 2 reckoning.ladders sanitization failed");
  }
  if (migrated.tags.includes("campaign_active")) {
    fail(4, "v3 Phase 2 orphan campaign_active tag was not cleared when activeCampaign is null");
  }

  // 2. 영구 상흔 5종 분리(12대 후천 특성 미오염) · removeTags 불변 · 블랭크 워프 이명 면역
  const acquiredKeys = Object.keys(Engine.ACQUIRED_TRAIT_EFFECTS || {});
  const scarKeys = Object.keys(Engine.PERMANENT_SCAR_EFFECTS || {});
  if (acquiredKeys.length !== 12) {
    fail(4, `v3 Phase 2 ACQUIRED_TRAIT_EFFECTS must stay 12 items, got ${acquiredKeys.length}`);
  }
  if (scarKeys.length !== 5) {
    fail(4, `v3 Phase 2 PERMANENT_SCAR_EFFECTS expected 5 items, got ${scarKeys.length}`);
  }
  for (const sk of scarKeys) {
    if (acquiredKeys.includes(sk)) {
      fail(4, `v3 Phase 2 scar "${sk}" polluted ACQUIRED_TRAIT_EFFECTS`);
    }
    if (!Engine.TAG_LABELS[sk]) {
      fail(4, `v3 Phase 2 scar "${sk}" missing from TAG_LABELS`);
    }
  }

  const scarSt = Engine.createCharacter({
    mode: "custom",
    worldId: "cadia",
    originId: "militarum_family",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  scarSt.age = 24;
  scarSt.careerId = "astra_militarum";
  scarSt.tags.push("scar_phantom_pain", "scar_trench_lung");
  const prevPreview = Engine.computeCheckPreview(scarSt, { stat: "WS", diff: 0 });
  if (!prevPreview.modifiers.some((m) => m.label.includes("환상통") && m.value === -2)) {
    fail(4, "v3 Phase 2 scar_phantom_pain checkMod (-2 WS) missing from computeCheckPreview");
  }
  scarSt.pendingEvent = {
    id: "qa_test_remove_scar",
    title: "상흔 제거 시험",
    text: "시험",
    choices: [{ label: "시험", effect: { text: "시험", removeTags: ["scar_phantom_pain", "scar_trench_lung"] } }]
  };
  Engine.resolvePendingChoice(scarSt, 0);
  if (!scarSt.tags.includes("scar_phantom_pain") || !scarSt.tags.includes("scar_trench_lung")) {
    fail(4, "v3 Phase 2 permanent scar was removed by outcome.removeTags");
  }

  const blankSt = Engine.createCharacter({
    mode: "custom",
    worldId: "terra",
    originId: "imperial_citizen",
    traitId: "blank",
    eraId: "armageddon",
    gender: "female"
  });
  if (!Engine.isTraitImmune(blankSt, "scar_warp_tinnitus")) {
    fail(4, "v3 Phase 2 blank must be immune to scar_warp_tinnitus");
  }
  Engine.applyReckoningDelta(blankSt, { temptation: 50 });
  if (blankSt.reckoning.temptation !== 0) {
    fail(4, `v3 Phase 2 blank accumulated temptation=${blankSt.reckoning.temptation}`);
  }
  blankSt.age = 25;
  blankSt.year = 945;
  blankSt.reckoning.temptation = 97;
  if (Engine.checkReckoningThresholdEvent(blankSt) !== null) {
    fail(4, "v3 Phase 2 blank temptation 97+ must be ignored");
  }
  blankSt.reckoning.temptation = 0;
  blankSt.reckoning.scrutiny = 97;
  const blankCat = Engine.checkReckoningThresholdEvent(blankSt);
  if (!blankCat) {
    fail(4, "v3 Phase 2 blank scrutiny 97+ failed to emit cataclysm event");
  } else {
    const hasUncond = blankCat.choices.some((c) => !c.req && !c.check && !c.effect?.instantDeath && c.effect?.nonLethal);
    const hasChaosBargain = blankCat.choices.some((c) => c.label.includes("금기 거래"));
    const escapeText = JSON.stringify(blankCat.choices[0].effect || {});
    if (!hasUncond) fail(4, "v3 Phase 2 95+ cataclysm missing unconditional non-lethal escape hatch");
    if (hasChaosBargain) fail(4, "v3 Phase 2 blank must not receive Chaos bargain at 95+ cataclysm");
    if (escapeText.includes("scar_warp_tinnitus") || !escapeText.includes("scar_burn_brand")) {
      fail(4, "v3 Phase 2 blank 95+ cataclysm did not emit scar_burn_brand");
    }
  }

  // 3. 95+ 파국 비치명성 + 불가침 직군(custodes) 유혹 봉쇄 + 도약 사다리 4종
  const custSt = Engine.createCharacter({
    mode: "custom",
    worldId: "terra",
    originId: "terra_high_blood",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  custSt.age = 40;
  custSt.careerId = "adeptus_custodes";
  custSt.tags.push("custodes", "transhuman");
  Engine.applyReckoningDelta(custSt, { temptation: 50 });
  if (custSt.reckoning.temptation !== 0) {
    fail(4, `v3 Phase 2 incorruptible custodes accumulated temptation=${custSt.reckoning.temptation}`);
  }

  const mortSt = Engine.createCharacter({
    mode: "custom",
    worldId: "generic_hive",
    originId: "imperial_citizen",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  mortSt.age = 26;
  mortSt.year = 945;
  mortSt.careerId = "administratum";
  mortSt.stats.Inf = 38;
  mortSt.stats.Int = 40;
  const leapEv = Engine.createLeapLadderEntryEvent(mortSt, "ladder_guild");
  if (!leapEv || !leapEv.choices.some((c) => !c.req)) {
    fail(4, "v3 Phase 2 createLeapLadderEntryEvent(ladder_guild) invalid");
  } else {
    mortSt.pendingEvent = leapEv;
    Engine.resolvePendingChoice(mortSt, 0);
    if (!mortSt.tags.includes("ladder_guild") || !mortSt.reckoning.ladders.ladder_guild || mortSt.reckoning.debt <= 0) {
      fail(4, "v3 Phase 2 ladder_guild acceptance failed to grant ladder tag or debt pressure");
    }
    Engine.tickAnnualReckoning(mortSt);
    if (mortSt.reckoning.debt <= 18) {
      fail(4, "v3 Phase 2 tickAnnualReckoning did not compound ladder_guild debt");
    }
  }

  // 4. 장기 전역 파병 4막 · 민간 이동/사적 전직 잠금 · 전우 생사 인연 연동
  const campSt = Engine.createCharacter({
    mode: "custom",
    worldId: "cadia",
    originId: "militarum_family",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  campSt.age = 22;
  campSt.year = 941;
  campSt.careerId = "astra_militarum";
  const started = Engine.startCampaign(campSt, "armageddon");
  if (!started || !campSt.activeCampaign || !campSt.tags.includes("campaign_active")) {
    fail(4, "v3 Phase 2 startCampaign(armageddon) failed");
  } else {
    const tr = Engine.getTravelProfile(campSt);
    if (tr.canAttempt || !tr.forcedLock) {
      fail(4, "v3 Phase 2 activeCampaign failed to forcedLock private travel");
    }
    if (Engine.isManualCareerAllowed(campSt, Engine.getCareer("administratum"))) {
      fail(4, "v3 Phase 2 activeCampaign failed to block manual private career switch");
    }
    const cName = campSt.activeCampaign.comradeName;
    if (!cName || !campSt.bonds[campSt.activeCampaign.bondSlot]) {
      fail(4, "v3 Phase 2 activeCampaign did not bind unnamed comrade into state.bonds");
    }
    campSt.activeCampaign.comradeTrust = 2;
    Engine.endCampaign(campSt, "완수 귀환");
    if (campSt.activeCampaign || campSt.tags.includes("campaign_active")) {
      fail(4, "v3 Phase 2 endCampaign failed to clear activeCampaign/campaign_active");
    }
    if (!campSt.tags.includes("comrade_blood_oath") || !campSt.tags.includes("bond_oath_fulfilled")) {
      fail(4, "v3 Phase 2 endCampaign with trust>=2 failed to grant blood oath / fulfilled bond");
    }
    if (!campSt.completedCampaigns.length || campSt.completedCampaigns[0].theaterId !== "armageddon") {
      fail(4, "v3 Phase 2 endCampaign failed to record completedCampaigns");
    }
  }

  // 5. 데이터 수록량 및 scar removeTags 금지 검사
  const leapEvents = DATA.EVENTS.filter((e) => e.id.startsWith("ev_v3_leap_"));
  const campEvents = DATA.EVENTS.filter((e) => e.id.startsWith("ev_v3_camp_"));
  const stdChron = DATA.CHRONICLES.filter((c) => c.id.startsWith("ch_v3_p2_"));
  const gdChron = DATA.CHRONICLES.filter((c) => c.id.startsWith("ch_v3_gd_"));
  if (leapEvents.length < 20) fail(4, `v3 Phase 2 expected >=20 ev_v3_leap_* events, got ${leapEvents.length}`);
  if (campEvents.length < 16) fail(4, `v3 Phase 2 expected >=16 ev_v3_camp_* events, got ${campEvents.length}`);
  if (stdChron.length < 20) fail(4, `v3 Phase 2 expected >=20 ch_v3_p2_* chronicles, got ${stdChron.length}`);
  if (gdChron.length < 12) fail(4, `v3 Phase 2 expected >=12 ch_v3_gd_* grimdark chronicles, got ${gdChron.length}`);
  for (const ch of gdChron) {
    if (!ch.req || ch.req.difficulty !== "grimdark") {
      fail(4, `v3 Phase 2 grimdark chronicle ${ch.id} missing req.difficulty="grimdark"`);
    }
  }
  for (const ev of DATA.EVENTS) {
    for (const ch of ev.choices || []) {
      for (const out of [ch.effect, ch.success, ch.fail, ch.critSuccess, ch.critFail]) {
        if (out && Array.isArray(out.removeTags) && out.removeTags.some((t) => Engine.isPermanentScarTag(t))) {
          fail(4, `v3 Phase 2 event ${ev.id} attempts to remove permanent scar tag`);
        }
      }
    }
  }
  for (const ch of DATA.CHRONICLES) {
    if (ch.effect && Array.isArray(ch.effect.removeTags) && ch.effect.removeTags.some((t) => Engine.isPermanentScarTag(t))) {
      fail(4, `v3 Phase 2 chronicle ${ch.id} attempts to remove permanent scar tag`);
    }
  }
  // 6. Round 1 회귀 검사: 사다리 태그 양방향 동기화 · 거절 시 쿨다운 미소비 · 침묵의 자매 유혹 면역 · 3막 전우 사망 즉시 이관
  const ladderSyncSave = JSON.parse(JSON.stringify(mortSt));
  ladderSyncSave.saveVersion = 10;
  ladderSyncSave.reckoning.ladders = {};
  if (!ladderSyncSave.tags.includes("ladder_guild")) ladderSyncSave.tags.push("ladder_guild");
  const syncedSave = Engine.migrateState(ladderSyncSave);
  if (!syncedSave || !syncedSave.reckoning.ladders.ladder_guild) {
    fail(4, "v3 Phase 2 migrateState failed to backfill reckoning.ladders from ladder_guild tag");
  }
  const declSt = Engine.createCharacter({
    mode: "custom",
    worldId: "generic_hive",
    originId: "imperial_citizen",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  declSt.age = 26;
  declSt.year = 945;
  declSt.careerId = "administratum";
  const beforeLeapYr = declSt.reckoning.lastLeapActionYear;
  declSt.pendingEvent = Engine.createLeapLadderEntryEvent(declSt, "ladder_guild");
  Engine.resolvePendingChoice(declSt, 1);
  if (declSt.reckoning.lastLeapActionYear !== beforeLeapYr) {
    fail(4, "v3 Phase 2 declining leap ladder entry must not consume lastLeapActionYear cooldown");
  }
  const sosSt = Engine.createCharacter({
    mode: "custom",
    worldId: "terra",
    originId: "imperial_citizen",
    traitId: "none",
    eraId: "armageddon",
    gender: "female"
  });
  sosSt.tags.push("sister_of_silence");
  Engine.applyReckoningDelta(sosSt, { temptation: 40 });
  if (sosSt.reckoning.temptation !== 0 || !Engine.isTraitImmune(sosSt, "scar_warp_tinnitus")) {
    fail(4, "v3 Phase 2 sister_of_silence must be immune to temptation and scar_warp_tinnitus");
  }

  console.log(
    `  [v3 Phase 2 Gate] SAVE_VERSION=${Engine.SAVE_VERSION}, scars=${scarKeys.length}, leapEv=${leapEvents.length}, ` +
    `campEv=${campEvents.length}, stdChron=${stdChron.length}, gdChron=${gdChron.length}`
  );
}
