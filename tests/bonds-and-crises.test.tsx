import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import { hasBatchim, josa } from "../src/engine/formatters.js";
import { createDynamicCentenarianEvent } from "../src/engine/centenarianOps.js";
import { createTestRuntime, FULL_DATA, MOCK_EVENTS, realEngine } from "./_helpers";

describe("Imperialis Vita — Stage 25~29 Regressions, Bonds & Youth/Crisis Guards", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("Stage 25 (#32): verifies josa()/hasBatchim(), dreadnought req gate, pre-Rift Eye of Terror ending, Fenris Sanctus / Valhalla Nihilus, and centenarianOps guards", () => {
    // 1) A-P1-6: josa() & hasBatchim()
    expect(hasBatchim("화성")).toBe(true);
    expect(hasBatchim("카디아")).toBe(false);
    expect(hasBatchim("오펠리아 VII")).toBe(true);
    expect(josa("카디아", "이/가")).toBe("가");
    expect(josa("화성", "이/가")).toBe("이");
    expect(josa("바알", "으로/로")).toBe("로");
    expect(josa("화성", "으로/로")).toBe("으로");
    expect(josa("오펠리아 VII", "으로/로")).toBe("로");
    expect(josa("[로드 심문관]", "은/는")).toBe("은");
    expect(josa("챕터 마스터", "은/는")).toBe("는");
    expect(josa("자유", "와/과")).toBe("와");
    expect(josa("영광", "와/과")).toBe("과");

    // 2) A-P0-3: Dreadnought trigger must honor req
    for (const cid of ["renegade_marine", "chaos_lord", "daemon_prince", "astartes_scout"]) {
      const st = realEngine.createCharacter({ mode: "custom", worldId: "macragge", originId: "militarum_family", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
      st.age = 45;
      st.careerId = cid;
      st.tags = cid === "astartes_scout" ? ["astartes"] : ["astartes", "power_armor", "heretic", cid];
      st.wounds = 20;
      realEngine.advanceQuarter(st);
      expect(st.pendingEvent?.id).not.toBe("ev_dreadnought_choice");
    }

    // 3) A-P0-5: 900.M41 chaos heretic honorable ending references Eye of Terror, never Great Rift
    const h900 = realEngine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "badab", gender: "male" });
    h900.year = 900;
    h900.age = 110;
    h900.globalFlags.greatRiftOpened = false;
    h900.careerId = "chaos_champion";
    h900.tags = ["heretic", "chaos_aligned"];
    const hEv = realEngine.createHonorableEndingEvent(h900);
    expect(hEv.text).toContain("공포의 눈");
    expect(hEv.text).not.toContain("대균열");
    expect(hEv.choices[0].label).toContain("공포의 눈");

    // 4) A-P1-7: Fenris=Sanctus, Valhalla=Nihilus post-Great-Rift
    const fen = realEngine.createCharacter({ mode: "custom", worldId: "fenris", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
    fen.year = 1005;
    fen.globalFlags.greatRiftOpened = true;
    realEngine.migrateState(fen);
    expect(fen.tags).not.toContain("imperial_nihilus");

    const val = realEngine.createCharacter({ mode: "custom", worldId: "valhalla", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
    val.year = 1005;
    val.globalFlags.greatRiftOpened = true;
    realEngine.migrateState(val);
    expect(val.tags).toContain("imperial_nihilus");

    // 5) A-P1-17 & Round-1 audit regressions: centenarianOps guards, crisisEndings 으로서/로서, birth dedup, heretic travel phrasing
    const helpers = { getWorld: realEngine.getWorld, getCareer: realEngine.getCareer, isIncorruptibleState: () => true };
    const offTerraCust = realEngine.createCharacter({ mode: "custom", worldId: "macragge", originId: "terra_high_blood", traitId: "none", eraId: "indomitus", gender: "male" });
    offTerraCust.age = 210;
    offTerraCust.year = 1208;
    offTerraCust.careerId = "adeptus_custodes";
    offTerraCust.tags = ["custodes", "transhuman"];
    for (let i = 0; i < 12; i++) {
      offTerraCust.lastCentenarianOpYear = -999;
      offTerraCust.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(offTerraCust, null, helpers);
      expect(op?.id).not.toBe("dyn_cent_blood_games");
      expect(op?.id).not.toBe("dyn_cent_warp_patrol");
    }

    const saintOpSt = realEngine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "ecclesiarchy_novice", traitId: "emperor_blessed", eraId: "indomitus", gender: "female" });
    saintOpSt.age = 150;
    saintOpSt.year = 1148;
    saintOpSt.careerId = "living_saint";
    saintOpSt.tags = ["living_saint", "transhuman"];
    for (let i = 0; i < 12; i++) {
      saintOpSt.lastCentenarianOpYear = -999;
      saintOpSt.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(saintOpSt, null, helpers);
      expect(op?.id).toBe("dyn_cent_living_miracle");
    }

    const dreadOpSt = realEngine.createCharacter({ mode: "custom", worldId: "macragge", originId: "militarum_family", traitId: "geneseed_compatible", eraId: "indomitus", gender: "male" });
    dreadOpSt.age = 310;
    dreadOpSt.year = 1308;
    dreadOpSt.careerId = "astartes_brother";
    dreadOpSt.tags = ["astartes", "power_armor", "dreadnought"];
    for (let i = 0; i < 12; i++) {
      dreadOpSt.lastCentenarianOpYear = -999;
      dreadOpSt.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(dreadOpSt, null, { ...helpers, isIncorruptibleState: () => false });
      expect(op?.id).not.toBe("dyn_cent_ordo_joint");
    }

    const assOpSt = realEngine.createCharacter({ mode: "custom", worldId: "terra", originId: "schola_progenium", traitId: "none", eraId: "indomitus", gender: "female" });
    assOpSt.age = 120;
    assOpSt.year = 1118;
    assOpSt.careerId = "assassin_operative";
    assOpSt.tags = ["assassin", "bionic"];
    for (let i = 0; i < 12; i++) {
      assOpSt.lastCentenarianOpYear = -999;
      assOpSt.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(assOpSt, null, { ...helpers, isIncorruptibleState: () => false });
      expect(op?.id).not.toBe("dyn_cent_forbidden_codex");
    }

    // Round-1 P0/P1 regressions: crisisEndings [titleStr]으로서, birth log proper noun dedup, heretic travel wording
    const warmasterSt = realEngine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "armageddon", gender: "male" });
    expect(warmasterSt.logs[0]?.text || "").not.toContain("테라(왕좌 행성)의 테라");
    warmasterSt.age = 85;
    warmasterSt.careerId = "warmaster";
    const wmEv = realEngine.createHonorableEndingEvent(warmasterSt);
    expect(wmEv.text).toContain("으로서");
    expect(wmEv.text).not.toContain("총사령관)]로서");

    const knightBirth = realEngine.createCharacter({ mode: "custom", worldId: "generic_knight", originId: "knight_house", traitId: "none", eraId: "armageddon", gender: "male" });
    expect(knightBirth.logs[0]?.text || "").not.toContain("임페리얼 나이트 기사 행성의 임페리얼 나이트 기사");

    const renTravel = realEngine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    renTravel.age = 50;
    renTravel.careerId = "renegade_marine";
    renTravel.tags = ["astartes", "heretic", "renegade_marine"];
    renTravel.stats.Inf = 90;
    const origRand2 = Math.random;
    Math.random = () => 0.01;
    try {
      const rRes = realEngine.performAction(renTravel, "travel", "cadia");
      expect(rRes.ok).toBe(true);
      expect(rRes.msg).not.toContain("워프 도약으로 워프 항해를 거쳐");
      expect(rRes.msg).not.toContain("파견");
    } finally {
      Math.random = origRand2;
    }

    expect(josa("《제국법전》", "을/를")).toBe("을");
    expect(josa("Yarrick", "이/가")).toBe("이");
  });

  it("hydrates virtual met_* tags into event & chronicle buckets without polluting state.tags, and triggers death transition + crisis brink + youth/consistency guards", () => {
    const { engine } = createTestRuntime();
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 24;
    st.year = 850;
    st.careerId = "administratum";
    st.pendingEvent = MOCK_EVENTS[0];
    engine.resolvePendingChoice(st, 0);

    // met_guilliman must be stored in directMetCharacters, NOT in state.tags
    expect(st.tags).not.toContain("met_guilliman");
    expect(st.directMetCharacters).toContain("guilliman");
    expect(st.metCharacters).toContain("guilliman");

    // Verify met_guilliman follow-up event actually triggers from bucket pool!
    st.eventCounts = { ev_s26_test_basic: 2 };
    const origRand = Math.random;
    Math.random = () => 0.01;
    let sawGuillimanEvent = false;
    try {
      for (let i = 0; i < 6; i++) {
        st.wounds = 100;
        const res = engine.advanceQuarter(st);
        if (res.status === "event" && st.pendingEvent?.id === "ev_s26_test_guilliman_followup") {
          sawGuillimanEvent = true;
          engine.resolvePendingChoice(st, 0);
          break;
        }
        if (st.pendingEvent) engine.resolvePendingChoice(st, 0);
      }
    } finally {
      Math.random = origRand;
    }
    expect(sawGuillimanEvent).toBe(true);

    // Verify victory prose followed by wounds <= 0 + corruption >= 100 avoids spawn obituary mismatch
    const deathProbe = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    deathProbe.age = 22;
    deathProbe.careerId = "astra_militarum";
    deathProbe.wounds = 5;
    deathProbe.corruption = 96;
    deathProbe.pendingEvent = {
      id: "ev_s26_lethal_win",
      title: "최후의 참호전",
      choices: [
        { label: "돌격한다", effect: { text: "적의 돌격을 겨우 막아 냈다.", wounds: -20, corruption: 8 } }
      ]
    };
    engine.resolvePendingChoice(deathProbe, 0);
    expect(deathProbe.alive).toBe(false);
    expect(deathProbe.deathCause).toContain("최후의 참호전");
    expect(deathProbe.corruption).toBeLessThan(100);
    expect(deathProbe.finalGrade?.rank).not.toBe("CHAOS SPAWN TERMINATED");
    expect(deathProbe.logs.some((l: any) => l.text.includes("누적된 치명상과 탈진은 끝내 육신의 한계를 넘고 말았다."))).toBe(true);

    // Verify young harsh-world mortal (<45) never triggers dyn_twilight_bedside or "노환"
    const youthProbe = engine.createCharacter({
      mode: "custom",
      worldId: "catachan",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    youthProbe.age = 24;
    youthProbe.wounds = 18;
    const origRand2 = Math.random;
    Math.random = () => 0.99;
    try {
      engine.advanceQuarter(youthProbe);
    } finally {
      Math.random = origRand2;
    }
    expect(youthProbe.pendingEvent?.id).not.toBe("dyn_twilight_bedside");

    // Verify first-time corruption >= 100 opens dyn_corruption_brink instead of instant spawn death
    const corrProbe = engine.createCharacter({
      mode: "custom",
      difficulty: "grimdark",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    corrProbe.age = 30;
    corrProbe.corruption = 95;
    corrProbe.pendingEvent = {
      id: "ev_s26_corr_push",
      title: "금단의 서적",
      choices: [{ label: "펼친다", effect: { text: "금단의 문자가 눈을 태운다.", corruption: 10 } }]
    };
    engine.resolvePendingChoice(corrProbe, 0);
    expect(corrProbe.alive).toBe(true);
    expect(corrProbe.pendingEvent?.id).toBe("dyn_corruption_brink");
    expect(corrProbe.pendingEvent?.choices[0].check.diff).toBe(-30);
  });

  it("Stage 27 C-2: supports early Daemon Prince age-aware warp ops, off-Terra Custodes Shield-Host, 100+ Assassinorum ops, and adult soft pity", () => {
    const engine = realEngine;
    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };

    // 1. Early-ascended Daemon Prince (age 40) gets warp-dominion op without "100년/영겁" anachronisms or duplicated title tokens
    const dp40 = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    dp40.age = 40;
    dp40.year = dp40.birthYear + 40;
    dp40.careerId = "daemon_prince";
    dp40.tags.push("daemon_prince", "heretic", "chaos_aligned");
    const dpEv = createDynamicCentenarianEvent(dp40, null, helpers);
    expect(dpEv).toBeTruthy();
    expect(dpEv!.category).toBe("워프 패권 작전");
    expect(dpEv!.text).not.toContain("백 년");
    expect(dpEv!.text).not.toContain("영겁");
    expect(dpEv!.title).not.toMatch(/^장수기/);
    expect(dpEv!.title).not.toMatch(/([가-힣]{2,})\s+\1/);

    // 1b. Early Living Saint (age 60) gets explicit earlyTitle ("성광 현현") instead of "베테랑 현현"
    const ls60 = engine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "ecclesiarchy_novice",
      traitId: "emperor_blessed",
      eraId: "indomitus",
      gender: "female"
    });
    ls60.age = 60;
    ls60.year = ls60.birthYear + 60;
    ls60.careerId = "living_saint";
    ls60.tags.push("living_saint", "transhuman", "sororitas");
    const lsEv = createDynamicCentenarianEvent(ls60, null, { ...helpers, isIncorruptibleState: () => true }, { allowVeteranFallback: true });
    expect(lsEv).toBeTruthy();
    expect(lsEv!.title).toContain("성광 현현");
    expect(lsEv!.title).not.toContain("베테랑 현현");

    // 2. Off-Terra Custodes (age 120 on Cadia) can trigger dyn_cent_custodes_shield_host
    const offTerraCust = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "terra_high_blood",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    offTerraCust.age = 120;
    offTerraCust.year = offTerraCust.birthYear + 120;
    offTerraCust.careerId = "adeptus_custodes";
    offTerraCust.tags.push("custodes", "transhuman");
    const seenCustIds = new Set<string>();
    for (let k = 0; k < 12; k++) {
      offTerraCust.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(offTerraCust, null, {
        ...helpers,
        isIncorruptibleState: () => true
      });
      if (ev) seenCustIds.add(ev.id);
    }
    expect(seenCustIds.has("dyn_cent_custodes_shield_host")).toBe(true);
    expect(seenCustIds.has("dyn_cent_blood_games")).toBe(false);

    // 3. Assassinorum operative triggers dedicated assassin ops (and early fallback uses "신전 암살"/"신전 점검", never "원로 암살")
    const ass110 = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "indomitus",
      gender: "female"
    });
    ass110.age = 110;
    ass110.year = ass110.birthYear + 110;
    ass110.careerId = "assassin_operative";
    ass110.tags.push("assassin", "clade_vindicare");
    const seenAssIds = new Set<string>();
    for (let k = 0; k < 12; k++) {
      ass110.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(ass110, null, helpers);
      if (ev) seenAssIds.add(ev.id);
    }
    expect(seenAssIds.has("dyn_cent_assassin_black_dossier")).toBe(true);
    expect(seenAssIds.has("dyn_cent_assassin_temple_trial")).toBe(true);

    ass110.age = 68;
    ass110.year = ass110.birthYear + 68;
    ass110.lastCentenarianOpYear = -999;
    ass110.recentCentenarianOps = [];
    const assEarlyEv = createDynamicCentenarianEvent(ass110, null, helpers, { allowVeteranFallback: true });
    expect(assEarlyEv).toBeTruthy();
    expect(assEarlyEv!.title).toMatch(/^신전 (암살|점검)/);
    expect(assEarlyEv!.title).not.toContain("원로 암살");

    // 3b. Grand Master of Assassins (High Lord of Terra) must be excluded from field assassin ops
    const gmAss = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    gmAss.age = 120;
    gmAss.year = gmAss.birthYear + 120;
    gmAss.careerId = "grand_master_of_assassins";
    gmAss.tags.push("assassin", "grand_master_assassins", "high_lord_terra");
    const seenGmIds = new Set<string>();
    for (let k = 0; k < 12; k++) {
      gmAss.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(gmAss, null, helpers);
      if (ev) seenGmIds.add(ev.id);
    }
    expect(seenGmIds.size).toBeGreaterThan(0);
    expect(seenGmIds.has("dyn_cent_assassin_black_dossier")).toBe(false);
    expect(seenGmIds.has("dyn_cent_assassin_temple_trial")).toBe(false);

    // 3c. Underworld career (hive_crime_lord) must be excluded from Imperial elder bureaucratic/court ops
    const crimeLord = engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    crimeLord.age = 70;
    crimeLord.year = crimeLord.birthYear + 70;
    crimeLord.careerId = "hive_crime_lord";
    crimeLord.tags.push("crime_lord", "rejuvenat");
    const seenCrimeIds = new Set<string>();
    for (let k = 0; k < 10; k++) {
      crimeLord.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(crimeLord, null, helpers, { allowVeteranFallback: true });
      if (ev) seenCrimeIds.add(ev.id);
    }
    expect(seenCrimeIds.has("dyn_cent_frontier_tithe")).toBe(false);
    expect(seenCrimeIds.has("dyn_cent_forbidden_codex")).toBe(false);
    expect(seenCrimeIds.has("dyn_cent_dynasty_heir")).toBe(false);

    // 4. Adult soft pity increments quietAdultQuarters and resets to 0 on event dispatch
    const pitySt = engine.createCharacter({
      mode: "custom",
      worldId: "generic_civilised",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    pitySt.age = 26;
    pitySt.year = pitySt.birthYear + 26;
    pitySt.careerId = "administratum";
    pitySt.tags.push("administratum");
    pitySt.quietAdultQuarters = 15;
    const origRand = Math.random;
    Math.random = () => 0.99; // Would miss normal 0.28 roll, but soft pity at 15Q forces 1.0
    try {
      const stepRes = engine.advanceQuarter(pitySt);
      expect(stepRes.status).toBe("event");
      expect(pitySt.quietAdultQuarters).toBe(0);
    } finally {
      Math.random = origRand;
    }
  });

  it("Stage 28: Krieg-born senior elders and feral-orbit navigators receive eligible centenarian ops with Vita-Womb safety while Krieg surface enlisted stay excluded", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };

    // 1. Krieg-born Grand Master of Assassins on Terra must receive eligible elder ops (no dynasty_heir, no diary/family wording, no field assassin ops)
    const krGma = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    krGma.worldId = "terra";
    krGma.age = 145;
    krGma.year = krGma.birthYear + 145;
    krGma.careerId = "grand_master_of_assassins";
    krGma.tags.push("assassin", "grand_master_assassins", "high_lord_terra", "rejuvenat");
    const gmaOps = new Set<string>();
    for (let i = 0; i < 16; i++) {
      krGma.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(krGma, null, helpers);
      expect(ev).not.toBeNull();
      gmaOps.add(ev.id);
      expect(ev.id).not.toBe("dyn_cent_dynasty_heir");
      expect(ev.id).not.toBe("dyn_cent_assassin_black_dossier");
      expect(ev.id).not.toBe("dyn_cent_assassin_temple_trial");
      const allText = [ev.title, ev.text, ...(ev.choices || []).flatMap((c: any) => [c.label, c.effect?.text])].join(" ");
      expect(allText).not.toMatch(/옛 일기장|젊은 날의 이름|손주 세대|어머니|아버지/);
    }
    expect(gmaOps.size).toBeGreaterThanOrEqual(2);

    // 2. Krieg enlisted guardsman stationed on Krieg without bionic/rejuvenat remains isolated from civic/court elder ops
    const krTrooper = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    krTrooper.age = 120;
    krTrooper.year = krTrooper.birthYear + 120;
    krTrooper.careerId = "astra_militarum";
    krTrooper.tags.push("militarum");
    krTrooper.lastCentenarianOpYear = -999;
    expect(createDynamicCentenarianEvent(krTrooper, null, helpers)).toBeNull();

    // 3. Void-capable Navigator orbiting a feral world still receives dyn_cent_void_charter
    const feralNav = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "navigator_house",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    feralNav.worldId = "generic_feral";
    feralNav.age = 130;
    feralNav.year = feralNav.birthYear + 130;
    feralNav.careerId = "nav_novator";
    feralNav.tags.push("navigator", "nav_novator");
    feralNav.lastCentenarianOpYear = -999;
    const navEv = createDynamicCentenarianEvent(feralNav, null, helpers);
    expect(navEv).not.toBeNull();
    expect(navEv.id).toBe("dyn_cent_void_charter");
  });

  it("Stage 29-A: state.bonds lore naming, transition inheritance, SAVE_VERSION 5->6 backfill, and {bond_*:josa} resolution", () => {
    const engine = realEngine;
    expect(engine.SAVE_VERSION).toBeGreaterThanOrEqual(6);

    // 1. Krieg comrade designation & Vita-Womb safety
    const kr = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kr.tags.push("bond_guard_comrade");
    engine.migrateState(kr);
    expect(kr.bonds.bond_guard_comrade).toMatch(/^병사 DK-\d{4}-\d{2}$/);
    expect(kr.bonds.bond_guard_comrade).not.toBe(kr.name);

    // 2. Astartes Battle-Brother male-only prefix
    const sm = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "militarum_family",
      traitId: "geneseed_compatible",
      eraId: "indomitus",
      gender: "male"
    });
    sm.careerId = "astartes_brother";
    sm.tags.push("astartes", "bond_battle_brother");
    engine.migrateState(sm);
    expect(sm.bonds.bond_battle_brother).toMatch(/^형제 /);
    expect(FULL_DATA.NAMES.female.some((f: string) => sm.bonds.bond_battle_brother.includes(f))).toBe(false);

    // 3. SAVE_VERSION 5 -> 6 backfill + heir surname inheritance + prototype key stripping
    const v5 = engine.createCharacter({
      mode: "custom",
      worldId: "generic_civilised",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male",
      customName: "빅토르 마르텔"
    });
    v5.saveVersion = 5;
    v5.tags.push("bond_family", "bond_heir", "bond_comrade", "bond_oath_fulfilled");
    v5.bonds = { invalid_slot: "악성값" } as any;
    engine.migrateState(v5);
    expect(v5.saveVersion).toBe(engine.SAVE_VERSION);
    expect(v5.bonds.invalid_slot).toBeUndefined();
    expect(v5.bonds.bond_heir).toMatch(/ 마르텔$/);
    expect(v5.bonds.bond_family).toBeTruthy();
    expect(v5.bonds.bond_oath_fulfilled).toBe(v5.bonds.bond_comrade);

    // 4. Transition inheritance (bond_mentor -> bond_mentor_legacy, bond_comrade -> bond_fallen_comrade) & josa
    const tr = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    tr.age = 28;
    tr.careerId = "astra_militarum";
    tr.tags.push("bond_mentor");
    tr.bonds = { bond_mentor: "솔로몬 베인" };
    tr.pendingEvent = engine.resolveEventBonds(
      {
        id: "test_s29_mentor_legacy",
        title: "스승 {bond_mentor}의 유언",
        text: "{bond_mentor:은/는} 마지막 교범을 건넸다.",
        choices: [
          {
            label: "{bond_mentor:과/와} 나눈 맹세를 잇는다",
            effect: {
              text: "{bond_mentor:을/를} 떠나보내고 {bond_mentor_legacy}의 유훈을 품었다.",
              removeTags: ["bond_mentor"],
              addTags: ["bond_mentor_legacy"]
            }
          }
        ]
      },
      tr
    );
    // "베인" ends with batchim ㄴ -> 은, 과, 을
    expect(tr.pendingEvent.text).toBe("솔로몬 베인은 마지막 교범을 건넸다.");
    expect(tr.pendingEvent.choices[0].label).toBe("솔로몬 베인과 나눈 맹세를 잇는다");
    engine.resolvePendingChoice(tr, 0);
    expect(tr.bonds.bond_mentor_legacy).toBe("솔로몬 베인");
    expect(tr.bonds.bond_mentor).toBeUndefined();
    expect(tr.logs[0].text).toBe("솔로몬 베인을 떠나보내고 솔로몬 베인의 유훈을 품었다.");
    const grade = engine.evaluateLifeGrade(tr);
    expect(grade.verdict).toContain("솔로몬 베인");
    expect(grade.verdict).not.toMatch(/\{bond_/);
  });

  it("Stage 29-B: dyn_youth_fatal_stand triggers 3 variants, rescues quarterly fatal wounds once, keeps non-peaceful death causes, and enforces 10-year twilight cooldown", () => {
    const engine = realEngine;
    const origRand = Math.random;

    // 1. Krieg 21yo quarterly wounds <= 0 rescue once
    const kr = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kr.age = 21;
    kr.careerId = "astra_militarum";
    kr.wounds = 0;
    kr.quarter = 1;
    engine.advanceQuarter(kr);
    expect(kr.alive).toBe(true);
    expect(kr.wounds).toBe(1);
    expect(kr.usedYouthFatalStand).toBe(true);
    expect(kr.youthFatalStandAge).toBe(21);
    expect(kr.pendingEvent?.id).toBe("dyn_youth_fatal_stand");
    expect(kr.pendingEvent?.isCrisisBrink).toBe(true);
    expect(kr.pendingEvent?.isHonorableEnding).toBeUndefined();
    expect(kr.pendingEvent?.text).not.toMatch(/어머니|아버지|부모님|자장가|가정식/);

    // Choosing unconditional sacrifice produces non-peaceful death cause
    engine.resolvePendingChoice(kr, 1);
    expect(kr.alive).toBe(false);
    expect(kr.deathCause).not.toMatch(/퇴임|영면|은퇴|안식|승화|합일/);

    // 2. Frontline soldier (Cadia) with named comrade mentions comrade in field-hospital variant
    const cad = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    cad.age = 24;
    cad.careerId = "astra_militarum";
    cad.tags.push("militarum", "bond_guard_comrade");
    cad.bonds = { bond_guard_comrade: "티투스 보스" };
    cad.wounds = 16;
    cad.quarter = 1;
    engine.advanceQuarter(cad);
    expect(cad.pendingEvent?.id).toBe("dyn_youth_fatal_stand");
    expect(cad.pendingEvent?.title).toContain("야전 의무소");
    expect(cad.pendingEvent?.text).toContain("티투스 보스가");

    // 3. 10-year cooldown prevents back-to-back dyn_twilight_bedside at 45 after youth stand at 39
    const cd = engine.createCharacter({
      mode: "custom",
      worldId: "catachan",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    cd.age = 45;
    cd.careerId = "menial_worker";
    cd.usedYouthFatalStand = true;
    cd.youthFatalStandAge = 39;
    cd.wounds = 18;
    cd.quarter = 1;
    Math.random = () => 0.99;
    try {
      engine.advanceQuarter(cd);
      expect(cd.pendingEvent?.id).not.toBe("dyn_twilight_bedside");
      cd.pendingEvent = null;
      cd.age = 50;
      cd.wounds = 18;
      cd.quarter = 1;
      engine.advanceQuarter(cd);
      expect(cd.pendingEvent?.id).toBe("dyn_twilight_bedside");
    } finally {
      Math.random = origRand;
    }

    // 4. Skitarii@Mars routes to frontline, heretic/civilian never leak Krieg/Imperial regiment wording, and <45 quarterly death is non-peaceful
    const sk = engine.createCharacter({ mode: "custom", worldId: "mars", originId: "mechanicus_menial", traitId: "none", eraId: "armageddon", gender: "male" });
    sk.age = 24;
    sk.careerId = "skitarii";
    sk.tags.push("mechanicus", "skitarii");
    expect(engine.createYouthFatalStandEvent(sk).title).toContain("야전 의무소");

    const hc = engine.createCharacter({ mode: "custom", worldId: "krieg", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    hc.age = 24;
    hc.careerId = "chaos_cultist";
    hc.tags.push("heretic", "chaos_aligned");
    const hcEv = engine.createYouthFatalStandEvent(hc);
    expect(`${hcEv.title} ${hcEv.text}`).not.toMatch(/비타-움|황제의 이름으로|연대의 승리/);

    const yd = engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    yd.age = 25;
    yd.careerId = "menial_worker";
    yd.usedYouthFatalStand = true;
    yd.wounds = 0;
    yd.quarter = 1;
    engine.advanceQuarter(yd);
    expect(yd.alive).toBe(false);
    expect(engine.PEACEFUL_DEATH_RE.test(yd.deathCause || "")).toBe(false);
  });
});
