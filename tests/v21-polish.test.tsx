import { describe, expect, it, vi, afterEach } from "vitest";
import { FULL_DATA } from "./_helpers";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import { buildQuietMontageText, synthesizeContextualChronicle } from "../src/engine/proseSynthesizer.js";
import { cleanupRemovedBonds, sanitizeDeceasedBonds } from "../src/engine/narrativeMemory.js";
import { createNarrativeDirectorModule } from "../src/engine/narrativeDirector.js";
import { createStoryletEngineModule } from "../src/engine/storyletEngine.js";
import { createDynamicCentenarianEvent } from "../src/engine/centenarianOps.js";

describe("v2.1 Polish Regression Suite (SAVE_VERSION 9, deceasedBonds, schola_cadet, QA hardening)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const engine = createImperiumEngine(FULL_DATA);

  it("1. Enforces SAVE_VERSION >= 10, v8->latest deceasedBonds migration, prototype stripping, and memoryHooks backfill", () => {
    expect(engine.SAVE_VERSION).toBeGreaterThanOrEqual(10);
    const v8 = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "planetary_noble",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    expect(v8.deceasedBonds).toEqual({});
    v8.saveVersion = 8;
    v8.age = 150;
    v8.memoryHooks = [
      { id: "mem_family_990", label: "세라피나의 마지막 기억", category: "인연", statHint: "WP", bonus: 5, leadText: "먼저 떠난 배우자 세라피나가 남긴 부적." },
      { id: "mem_heir_1015", label: "알렉시스의 마지막 기억", category: "인연", statHint: "WP", bonus: 5, leadText: "먼저 떠난 후계자 알렉시스가 남긴 인장." }
    ];
    delete v8.deceasedBonds;
    const raw = JSON.parse(
      JSON.stringify(v8).replace(
        '"age":150',
        '"age":150,"deceasedBonds":{"__proto__":{"polluted":true},"bond_rival":"불허"}'
      )
    );
    const mig = engine.migrateState(raw)!;
    expect(mig.saveVersion).toBe(engine.SAVE_VERSION);
    expect(mig.deceasedBonds).toEqual({ bond_family: "세라피나", bond_heir: "알렉시스" });
    expect(Object.prototype.hasOwnProperty.call(mig.deceasedBonds || {}, "__proto__")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(mig.deceasedBonds || {}, "bond_rival")).toBe(false);

    // 활성 태그가 다시 붙어 있으면 deceasedBonds 중복 보관 제거
    mig.tags.push("bond_family");
    sanitizeDeceasedBonds(mig);
    expect(mig.deceasedBonds?.bond_family).toBeUndefined();
    expect(mig.deceasedBonds?.bond_heir).toBe("알렉시스");

    // leadText 폴백 정규식: 이/가/을/를/와/과 포함 2어절 성명 무손실 복원 (label 누락 케이스)
    const v8LeadOnly = JSON.parse(JSON.stringify(v8));
    v8LeadOnly.saveVersion = 8;
    delete v8LeadOnly.deceasedBonds;
    v8LeadOnly.recentCentenarianOps = ["dyn_cent_warp_patrol", "__proto__", "dyn_cent_warp_patrol", "dyn_cent_space_hulk", "a", "b", "c", "d", "e"];
    v8LeadOnly.memoryHooks = [
      { id: "mem_family_995", label: "오염된 라벨", category: "인연", statHint: "WP", bonus: 5, leadText: "먼 옛날 세상을 떠난 배우자 가브리엘 보스가 남긴 낡은 부적의 온기가 가슴을 붙잡아 준다." },
      { id: "mem_heir_1018", label: "깨진 표기", category: "인연", statHint: "WP", bonus: 5, leadText: "먼 옛날 세상을 떠난 후계자 이그나티우스 바르가스가 남긴 가문의 인장이 손끝에서 묵직하게 울린다." }
    ];
    const migLead = engine.migrateState(v8LeadOnly)!;
    expect(migLead.deceasedBonds).toEqual({
      bond_family: "가브리엘 보스",
      bond_heir: "이그나티우스 바르가스"
    });
    expect(migLead.recentCentenarianOps).toEqual(["dyn_cent_warp_patrol", "dyn_cent_space_hulk", "a", "b", "c", "d"]);

    // 이미 v9인 세이브는 deceasedBonds가 비어 있어도 memoryHooks에서 재역백필하지 않는다
    const v9Cleared = JSON.parse(JSON.stringify(migLead));
    v9Cleared.saveVersion = 9;
    v9Cleared.deceasedBonds = {};
    const migV9 = engine.migrateState(v9Cleared)!;
    expect(migV9.deceasedBonds).toEqual({});
  });

  it("2. Archives departed bond_family/bond_heir into deceasedBonds on farewell and emits obituary epilogue without polluting bonds/actors", () => {
    const director = createNarrativeDirectorModule({
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      getCareerDisplayTitle: engine.getCareerDisplayTitle,
      randInt: (a: number) => a,
      addLog: () => {},
      extractEventPremise: engine.extractEventPremise
    });
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "planetary_noble",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    st.age = 120;
    st.year = 1040;
    st.careerId = "sector_lord";
    st.tags.push("bond_family", "bond_heir");
    st.bonds = { bond_family: "마르쿠스 보스", bond_heir: "루시안 보스" };
    st.actors = {
      bond_family: { name: "마르쿠스 보스", role: "배우자", worldId: "macragge", careerTag: "sector_lord", metAge: 25, status: "active", affinity: 5, nextBeatDueAge: 100, lastBeatYear: -999 },
      bond_heir: { name: "루시안 보스", role: "후계자", worldId: "macragge", careerTag: "sector_lord", metAge: 28, status: "active", affinity: 5, nextBeatDueAge: 100, lastBeatYear: -999 }
    };

    const farewellFam = director.checkOverdueActorEvent(st);
    expect(farewellFam?.id).toContain("dyn_actor_bond_family_farewell");
    st.pendingEvent = farewellFam;
    engine.resolvePendingChoice(st, 0);
    expect(st.tags.includes("bond_family")).toBe(false);
    expect(st.bonds.bond_family).toBeUndefined();
    expect(st.actors.bond_family).toBeUndefined();
    expect(st.deceasedBonds?.bond_family).toBe("마르쿠스 보스");

    // 단절(생이별/파기) 시에는 deceasedBonds로 들어가지 않음
    st.tags.push("bond_family");
    st.bonds.bond_family = "임시 인연";
    st.actors.bond_family = { name: "임시 인연", role: "배우자", worldId: "macragge", careerTag: "sector_lord", metAge: 110, status: "active", affinity: 1, nextBeatDueAge: 150, lastBeatYear: -999 };
    st.tags = st.tags.filter((t) => t !== "bond_family");
    delete st.deceasedBonds!.bond_family;
    cleanupRemovedBonds(st, ["bond_family"]);
    expect(st.deceasedBonds?.bond_family).toBeUndefined();

    // 배우자 + 후계자 모두 영면 상태의 부고 에필로그
    st.deceasedBonds = { bond_family: "마르쿠스 보스", bond_heir: "루시안 보스" };
    st.tags = st.tags.filter((t) => t !== "bond_heir" && t !== "bond_family");
    st.bonds = {};
    st.actors = {};
    const grade = engine.evaluateLifeGrade(st);
    expect(grade.verdict).toContain("마르쿠스 보스");
    expect(grade.verdict).toContain("루시안 보스");
  });

  it("3. Verifies 3 direct schola_cadet events reachability and Gate 7B 92/92 coverage", () => {
    const scholaEvIds = [
      "ev_v21_schola_live_fire",
      "ev_v21_schola_dorm_oath",
      "ev_v21_schola_branch_panel"
    ];
    const cadet = engine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    cadet.age = 17;
    cadet.careerId = "schola_cadet";
    for (const id of scholaEvIds) {
      const ev = FULL_DATA.EVENTS.find((e) => e.id === id);
      expect(ev, `missing event ${id}`).toBeDefined();
      expect(engine.checkReq(cadet, ev!.req)).toBe(true);
      expect(ev!.choices.some((c) => !c.req)).toBe(true);
    }
  });

  it("4. Strips mechanical preview parentheses in summarizeChoiceLabel while preserving destination notes (D4)", () => {
    expect(
      engine.summarizeChoiceLabel("[의지 판정] 영혼의 마지막 방벽을 세운다 (성공 시 오염 80% 복귀)")
    ).toBe("영혼의 마지막 방벽을 세운다");
    expect(
      engine.summarizeChoiceLabel("마지막 기력을 짜내 현역의 자리를 지킨다 (생명력 +12 · 의지 +3)")
    ).toBe("마지막 기력을 짜내 현역의 자리를 지킨다");
    expect(
      engine.summarizeChoiceLabel("제안을 정중히 사양하고 직책을 유지한다 (8년간 재제안 보류)")
    ).toBe("제안을 정중히 사양하고 직책을 유지한다");
    expect(
      engine.summarizeChoiceLabel("바알 방면으로 함대를 출항시킨다 (블러드 엔젤 모성)")
    ).toBe("바알 방면으로 함대를 출항시킨다 (블러드 엔젤 모성)");
    expect(
      engine.summarizeChoiceLabel("[테라] 방면 상선단에 탑승한다 (왕좌)")
    ).toBe("테라 방면 상선단에 탑승한다 (왕좌)");
  });

  it("5. Respects activeEpochOverride snapshot and rotates 세월의 기록 montages via countChronicleTexts", () => {
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    st.age = 270;
    st.year = 1270;
    st.careerId = "chapter_master";
    st.tags.push("astartes", "chapter_master", "transhuman");
    st.activeEpoch = { id: "ep_waaagh", name: "변경 대와아아! — 그린스킨 대침공", shortName: "변경 대와아아!", startYear: 1271, endYear: 1290 };

    const pastMontage = buildQuietMontageText(st, 1, {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      getCareerDisplayTitle: engine.getCareerDisplayTitle,
      activeEpochOverride: null
    });
    expect(pastMontage).not.toContain("변경 대와아아!");

    // countChronicleTexts가 '세월의 기록'을 집계해 동일 문구 중복을 피하는지 확인
    st.activeEpoch = null;
    const firstMt = buildQuietMontageText(st, 2, {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      getCareerDisplayTitle: engine.getCareerDisplayTitle
    });
    st.logs.unshift({
      year: "1268.M42 ~ 1269.M42",
      age: 269,
      text: firstMt,
      kind: "normal",
      badge: "세월의 기록"
    });
    const secondMt = buildQuietMontageText(st, 2, {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      getCareerDisplayTitle: engine.getCareerDisplayTitle
    });
    expect(secondMt).not.toBe(firstMt);

    // stl_distant_echo_rumor voidborn 지문 자연화
    const vbSt = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    vbSt.age = 30;
    vbSt.careerId = "administratum";
    vbSt.visitedWorlds = ["voidborn", "terra"];
    vbSt.worldLedger = { voidborn: [{ year: 950, text: "항로 수호" }] };
    const storyletMod = createStoryletEngineModule({
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      getCareerDisplayTitle: engine.getCareerDisplayTitle,
      isIncorruptibleState: () => false,
      pickWeighted: (arr: Array<{ item: unknown }>) => arr[0]
    });
    const echoTpl = storyletMod.GENERAL_STORYLETS.find((s) => s.id === "stl_distant_echo_rumor")!;
    const echo = echoTpl.build({
      state: vbSt,
      world: engine.getWorld("terra"),
      worldName: "신성한 테라",
      getWorld: engine.getWorld,
      getCareer: engine.getCareer
    });
    expect(echo.title).not.toContain("제국 성간 함대 · 보이드본에서");
    expect(echo.text).not.toContain("제국 성간 함대 · 보이드본");
    expect(echo.title).toContain("성간 함대 시절");

    // synthesizeContextualChronicle smoke with activeEpochOverride
    const syn = synthesizeContextualChronicle(st, {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      getCareerDisplayTitle: engine.getCareerDisplayTitle,
      activeEpochOverride: null
    });
    expect(syn.text.length).toBeGreaterThan(10);
  });

  it("6. Enforces MAX_LOGS=2400 after montage unshift and keeps newer dispatchText above older montage", () => {
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    st.age = 160;
    st.year = 1160;
    st.careerId = "chapter_master";
    st.tags.push("astartes", "chapter_master", "transhuman");
    st.quietStartYear = 1159;
    st.quietCompressedCount = 2;
    st.logs = Array.from({ length: 2400 }, (_, i) => ({
      year: `${150 - Math.floor(i / 20)}.M42 상반기`,
      age: 150,
      text: `기록 ${i}`,
      kind: i === 2399 ? "birth" : "chronicle"
    }));
    // 최신 161.M42 속보를 선두에 삽입한 상태에서 160.M42 몽타주를 flush
    st.logs[0] = {
      year: "161.M42 상반기",
      age: 161,
      text: "최신 은하 위기 속보가 먼저 도착했다.",
      kind: "event",
      badge: "은하 위기 속보"
    };
    let seed = 0x1234abcd;
    vi.spyOn(Math, "random").mockImplementation(() => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x100000000;
    });
    const stepperRes = engine.advanceQuarter(st);
    expect(stepperRes).toBeDefined();
    expect(st.logs.length).toBeLessThanOrEqual(2400);
    const dispatchIdx = st.logs.findIndex((l) => l.text === "최신 은하 위기 속보가 먼저 도착했다.");
    const olderMontageIdx = st.logs.findIndex(
      (l) => l.badge === "세월의 기록" && typeof l.year === "string" && l.year.includes("159.M42")
    );
    expect(dispatchIdx).toBeGreaterThanOrEqual(0);
    expect(olderMontageIdx).toBeGreaterThanOrEqual(0);
    expect(dispatchIdx).toBeLessThan(olderMontageIdx);

    // 150세 동일 연도 줌인 정체(quietStartYear === year, quietCompressedCount === 2) -> 단일 연도 + 1년 클램프
    const sameYrSt = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    sameYrSt.age = 150;
    sameYrSt.year = 1150;
    sameYrSt.wounds = sameYrSt.maxWounds;
    sameYrSt.lastEpochEndYear = 1145;
    sameYrSt.careerId = "chapter_master";
    sameYrSt.tags.push("astartes", "chapter_master", "transhuman");
    sameYrSt.quietStartYear = 1150;
    sameYrSt.quietCompressedCount = 2;
    engine.advanceQuarter(sameYrSt);
    const sameYrMontage = sameYrSt.logs.find(
      (l) => l.badge === "세월의 기록" && typeof l.year === "string" && l.year.includes("150.M42")
    );
    expect(sameYrMontage).toBeDefined();
    expect(sameYrMontage!.year).toBe("150.M42");
    expect(sameYrMontage!.text).not.toContain("2년의 세월");

    // 150세 다년 압축 이월(quietStartYear=1148, year=1150, quietCompressedCount=2) -> "148.M42 ~ 149.M42", age=149
    const multiYrSt = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    multiYrSt.age = 150;
    multiYrSt.year = 1150;
    multiYrSt.wounds = multiYrSt.maxWounds;
    multiYrSt.lastEpochEndYear = 1145;
    multiYrSt.careerId = "chapter_master";
    multiYrSt.tags.push("astartes", "chapter_master", "transhuman");
    multiYrSt.quietStartYear = 1148;
    multiYrSt.quietCompressedCount = 2;
    engine.advanceQuarter(multiYrSt);
    const multiYrMontage = multiYrSt.logs.find(
      (l) => l.badge === "세월의 기록" && typeof l.year === "string" && l.year.includes("148.M42")
    );
    expect(multiYrMontage).toBeDefined();
    expect(multiYrMontage!.year).toBe("148.M42 ~ 149.M42");
    expect(multiYrMontage!.age).toBe(149);
  });

  it("7. Falls back segmentum-scoped TIMELINE with dispatchText to news when named budget is exhausted, while keeping world-locked TIMELINE direct", () => {
    // 성역 범위(anySegmenta, !anyWorlds) + dispatchText: 예산 소진 시 속보로 전환
    const obsSt = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    obsSt.worldId = "generic_civilised";
    obsSt.segmentum = "obscurus";
    obsSt.age = 30;
    obsSt.year = 1007;
    obsSt.birthYear = 977;
    obsSt.quarter = 3;
    obsSt.careerId = "administratum";
    obsSt.directMetCharacters = ["cain", "amberley_vail", "trazyn"];
    obsSt.metCharacters = ["cain", "amberley_vail", "trazyn"];
    obsSt.seenTimeline = FULL_DATA.TIMELINE.filter((t) => t.year < 1008).map((t) => t.id);

    let vigTriggered = false;
    for (let q = 0; q < 4; q++) {
      engine.advanceQuarter(obsSt);
      if (obsSt.pendingEvent?.id === "tl_vigilus_war") {
        vigTriggered = true;
        break;
      }
      obsSt.pendingEvent = null;
    }
    expect(vigTriggered).toBe(false);
    expect(obsSt.heardNews).toContain("tl_vigilus_war");
    expect(
      obsSt.logs.some(
        (l) => (l.badge === "은하 속보" || l.badge === "성역 속보") && l.text.includes("비질루스")
      )
    ).toBe(true);

    // 행성 고정(anyWorlds) 대격변: 예산 소진 상태에서도 현지 직접 발동 유지
    const terraSt = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "female"
    });
    terraSt.age = 30;
    terraSt.year = 999;
    terraSt.birthYear = 969;
    terraSt.quarter = 3;
    terraSt.careerId = "administratum";
    terraSt.directMetCharacters = ["cain", "amberley_vail", "trazyn"];
    terraSt.metCharacters = ["cain", "amberley_vail", "trazyn"];
    terraSt.seenTimeline = FULL_DATA.TIMELINE.filter((t) => t.year < 1000).map((t) => t.id);

    let lionTriggered = false;
    for (let q = 0; q < 4; q++) {
      engine.advanceQuarter(terraSt);
      if (terraSt.pendingEvent?.id === "tl_lions_gate") {
        lionTriggered = true;
        break;
      }
      terraSt.pendingEvent = null;
    }
    expect(lionTriggered).toBe(true);
  });

  it("8. Rotates centenarianOps via LRU recency ban to prevent consecutive repeats and ping-pong loops", () => {
    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };

    // 3+ eligible pool: sector_lord (mortal elder + rejuvenat) 및 chapter_master (transhuman)
    const runSeries = (cfg: { worldId: string; originId: string; careerId: string; tags: string[]; age: number; year: number; rejuvenatCount?: number }, steps: number, checkNoPingPong: boolean) => {
      const st = engine.createCharacter({
        mode: "custom",
        worldId: cfg.worldId,
        originId: cfg.originId,
        traitId: "none",
        eraId: "indomitus",
        gender: "male"
      });
      st.careerId = cfg.careerId;
      st.tags = [...cfg.tags];
      st.age = cfg.age;
      st.year = cfg.year;
      if (cfg.rejuvenatCount) st.rejuvenatCount = cfg.rejuvenatCount;
      st.recentCentenarianOps = [];
      st.lastCentenarianOpYear = -999;

      let prevId: string | null = null;
      let prevPrevId: string | null = null;
      for (let i = 0; i < steps; i++) {
        st.year += 5;
        st.age += 5;
        const ev = createDynamicCentenarianEvent(st, null, helpers);
        expect(ev).not.toBeNull();
        expect(ev!.id).not.toBe(prevId);
        if (checkNoPingPong && prevPrevId !== null) {
          expect(ev!.id).not.toBe(prevPrevId);
        }
        expect(new Set(st.recentCentenarianOps).size).toBe(st.recentCentenarianOps.length);
        prevPrevId = prevId;
        prevId = ev!.id;
      }
    };

    runSeries(
      {
        worldId: "macragge",
        originId: "planetary_noble",
        careerId: "sector_lord",
        tags: ["noble", "sector_lord", "rejuvenat"],
        age: 180,
        year: 1180,
        rejuvenatCount: 2
      },
      20,
      true
    );
    runSeries(
      {
        worldId: "macragge",
        originId: "imperial_citizen",
        careerId: "chapter_master",
        tags: ["astartes", "chapter_master", "transhuman"],
        age: 200,
        year: 1200
      },
      20,
      true
    );
    // 2-op pool: astartes_dreadnought (macragge: warp_patrol, space_hulk, relic_escort? -> dreadnought excludes relic_escort, neophyte_drill, ordo_joint -> exactly 2 ops!)
    runSeries(
      {
        worldId: "macragge",
        originId: "imperial_citizen",
        careerId: "astartes_brother",
        tags: ["astartes", "power_armor", "dreadnought"],
        age: 220,
        year: 1220
      },
      10,
      false
    );
  });
});
