import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import { ACTIVE_SAVE_KEY } from "../src/lib/storage";
import { FULL_DATA, realEngine } from "./_helpers";

describe("Imperialis Vita — Phase 4 Coherence (GameApp focusTimerRef · P2 Lore Fixes · Storylet Menial Branch)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("cleans up GameApp focus timers safely on rapid view transitions and unmount, and locks focus on #active-event-heading during fast-forward events", () => {
    vi.useFakeTimers();

    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "armageddon",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 24;
    st.birthYear = 998 - 24;
    st.year = 997;
    st.quarter = 3;
    st.careerId = "astra_militarum";
    st.tags.push("militarum");
    st.stats.WP = 65;
    st.seenTimeline = FULL_DATA.TIMELINE.filter((t: any) => t.year < 998).map((t: any) => t.id);
    localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(st));

    const { container, unmount } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    fireEvent.click(container.querySelector("#btn-resume-saved")!);

    // 빠른 전체 기록 <-> 복귀 전환 직후 언마운트해도 잔여 타이머 오류가 없어야 한다
    fireEvent.click(container.querySelector("#btn-open-full-chronicle")!);
    fireEvent.click(container.querySelector("#btn-back-to-game")!);
    fireEvent.click(container.querySelector("#btn-fast-forward")!);

    const evHeading = container.querySelector("#active-event-heading") as HTMLElement;
    expect(evHeading).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(document.activeElement?.id).toBe("active-event-heading");

    // 사건 진행 중 언마운트 시 잔여 타이머 실행 예외 0건
    unmount();
    expect(() => {
      act(() => {
        vi.advanceTimersByTime(500);
      });
    }).not.toThrow();
  });

  it("verifies Phase 3 P2 timeline prose and deployOffer / exclusion updates", () => {
    const gothic = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_gothic_war");
    expect(gothic?.choices?.[0]?.success?.addTags).toContain("met_abaddon");
    expect(gothic?.choices?.[0]?.success?.text).toContain("아바돈");
    expect(gothic?.choices?.[0]?.success?.text).toContain("복수심의 영혼");

    const sabbat = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_sabbat_crusade");
    expect(sabbat?.deployOffer?.eligibleReq?.anyTags).toContain("astartes");

    const vigilus = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_vigilus_war");
    expect(vigilus?.deployOffer?.eligibleReq?.anyTags).toContain("navy");
    expect(vigilus?.deployOffer?.eligibleReq?.anyTags).toContain("sororitas");

    const psychic = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_psychic_awakening");
    expect(psychic?.choices?.[1]?.req?.excludeTags).toContain("ogryn");
    expect(psychic?.choices?.[1]?.req?.excludeTags).toContain("mechanicus");
  });

  it("aligns Fenris wartime relief to 449.M41 and clarifies Mars treaty refusal message", () => {
    const nonWolfMarine = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    });
    nonWolfMarine.age = 50;
    nonWolfMarine.year = 449;
    nonWolfMarine.careerId = "astartes_brother";
    nonWolfMarine.chapterId = "ultramarines";
    nonWolfMarine.tags.push("astartes", "transhuman");
    expect(realEngine.canAccessWorld(nonWolfMarine, "fenris").allowed).toBe(true);
    nonWolfMarine.year = 450;
    expect(realEngine.canAccessWorld(nonWolfMarine, "fenris").allowed).toBe(false);

    const lowPriest = realEngine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "ecclesiarchy_novice",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    lowPriest.age = 24;
    lowPriest.careerId = "ecclesiarchy_priest";
    lowPriest.tags.push("ecclesiarchy");
    const marsLow = realEngine.canAccessWorld(lowPriest, "mars");
    expect(marsLow.allowed).toBe(false);
    expect(marsLow.reason).toContain("화성 조약");
    expect(marsLow.reason).toContain("외교 사절");

    const cardinal = realEngine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "ecclesiarchy_novice",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    cardinal.age = 55;
    cardinal.careerId = "ecclesiarchy_cardinal";
    cardinal.tags.push("ecclesiarchy");
    expect(realEngine.canAccessWorld(cardinal, "mars").allowed).toBe(true);
  });

  it("renders menial-specific perspective in stl_epoch_high_lords_schism without truncation", () => {
    const menial = realEngine.createCharacter({
      mode: "custom",
      worldId: "generic_civilised",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    menial.age = 24;
    menial.year = 1038;
    menial.careerId = "menial_worker";
    menial.activeEpoch = {
      id: "epoch_high_lords_schism",
      name: "테라 궁정 분열",
      shortName: "궁정 분열",
      startYear: 1035,
      endYear: 1055,
      beatsSeen: 0
    };
    const ev = realEngine.pickDynamicStorylet(menial, null, { skipEpoch: false, allowGeneral: false });
    expect(ev).not.toBeNull();
    expect(ev.id).toContain("stl_epoch_high_lords_schism");
    expect(ev.title).toContain("징발령 혼선");
    expect(ev.text).toContain("작업장");
    expect(ev.text).not.toContain("모순되는 제국 십일조");
    const prem = realEngine.extractEventPremise(ev.text, ev.logPremise);
    expect(prem.length).toBeLessThanOrEqual(95);
    expect(prem).not.toMatch(/\.\.\.|…/);
    for (const ch of ev.choices) {
      const sum = realEngine.summarizeChoiceLabel(ch.label, ch.logSummary);
      expect(sum.length).toBeLessThanOrEqual(80);
      expect(sum).not.toMatch(/\.\.\.|…/);
    }
  });

  it("deduplicates synthesized prose across variants and marks exhausted when all variants repeat twice", () => {
    const sm = realEngine.createCharacter({
      mode: "custom",
      worldId: "mars",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    sm.age = 55;
    sm.careerId = "astartes_veteran";
    sm.chapterId = "ultramarines";
    sm.chapterName = "울트라마린";
    sm.tags.push("astartes", "transhuman");

    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      const syn = realEngine.synthesizeContextualChronicle(sm);
      expect(syn.exhausted).toBe(false);
      expect(syn.skeletonId).toBe("skel_astartes_surface");
      expect(seen.has(syn.text)).toBe(false);
      seen.add(syn.text);
      sm.logs.unshift({
        year: realEngine.formatImperialDate(sm.year, 1),
        age: sm.age,
        text: syn.text,
        kind: "chronicle",
        badge: syn.badge
      });
    }
    // 2회씩 채운 뒤에는 exhausted === true 반환
    for (let i = 0; i < 3; i++) {
      const syn = realEngine.synthesizeContextualChronicle(sm);
      sm.logs.unshift({
        year: realEngine.formatImperialDate(sm.year, 1),
        age: sm.age,
        text: syn.text,
        kind: "chronicle",
        badge: syn.badge
      });
    }
    const afterAll = realEngine.synthesizeContextualChronicle(sm);
    expect(afterAll.exhausted).toBe(true);
    expect(afterAll.text.length).toBeGreaterThan(0);
  });

  it("enforces 10-year offworld timeline deploy cooldown and preserves Stage 3 dispatch", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 22;
    st.birthYear = 998 - 22;
    st.year = 997;
    st.quarter = 3;
    st.careerId = "astra_militarum";
    st.tags.push("militarum");
    st.seenTimeline = FULL_DATA.TIMELINE.filter((t: any) => t.year < 998).map((t: any) => t.id);
    // 4년 전 다른 타 행성 원정 수락 이력 -> 998.M41 제3차 아마겟돈 오프월드 파견 제안 차단 & 속보 수신
    st.lastTimelineDeployYear = 994;

    for (let q = 0; q < 4; q++) {
      realEngine.advanceQuarter(st);
      expect(st.pendingEvent?.id).not.toBe("dyn_tl_deploy_tl_armageddon_3");
      st.pendingEvent = null;
    }
    expect(st.heardNews).toContain("tl_armageddon_3");

    // 10년 쿨다운 이후(null) 마이그레이션 호환 확인
    const cleaned = realEngine.migrateState(JSON.parse(JSON.stringify({ ...st, lastTimelineDeployYear: "bad" })))!;
    expect(cleaned.lastTimelineDeployYear).toBeNull();
  });

  it("blocks Catachan childhood market leak, interrogator acolyte badge leak, Cadia revisit arrival log, loyalist chaos_champion offer, and back-to-back storylet repeat", () => {
    // 1) Catachan 9세 아동: 장터 골목 배급빵 사건 차단
    const catChild = realEngine.createCharacter({
      mode: "custom",
      worldId: "catachan",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    catChild.age = 9;
    const marketEv = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s165_align_dilemma_01");
    expect(marketEv).toBeDefined();
    expect(realEngine.checkReq(catChild, marketEv.req)).toBe(false);

    // 2) inquisition_interrogator(T3): [어콜라이트] 하위 배지 연대기 차단
    const interr = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    interr.age = 35;
    interr.careerId = "inquisition_interrogator";
    const acoChron = FULL_DATA.CHRONICLES.find((c: any) => c.id === "ch_rank_deep_acolyte_1");
    expect(acoChron).toBeDefined();
    expect(realEngine.checkReq(interr, acoChron.req)).toBe(false);
    const acoTension = FULL_DATA.CHRONICLES.find((c: any) => c.id === "ch_rank_acolyte_1");
    expect(acoTension).toBeDefined();
    expect(realEngine.checkReq(interr, acoTension.req)).toBe(false);

    // 3) Cadia 재방문 / 장기 체류: '카디아에 처음 주둔한 밤' 차단
    const cadiaCh = FULL_DATA.CHRONICLES.find((c: any) => c.id === "ch_s15_wd_cadia_1");
    expect(cadiaCh).toBeDefined();
    const cadiaRevisit = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    cadiaRevisit.homeWorldId = "krieg";
    cadiaRevisit.age = 48;
    cadiaRevisit.year = 962;
    cadiaRevisit.careerId = "astra_militarum";
    cadiaRevisit.worldVisits = {
      krieg: { firstArrivedYear: 914, arrivedYear: 914, arrivedQuarter: 1, visits: 1 },
      cadia: { firstArrivedYear: 950, arrivedYear: 962, arrivedQuarter: 1, visits: 2 }
    };
    expect(realEngine.checkReq(cadiaRevisit, cadiaCh.req)).toBe(false);
    cadiaRevisit.worldVisits = {
      krieg: { firstArrivedYear: 914, arrivedYear: 914, arrivedQuarter: 1, visits: 1 },
      cadia: { firstArrivedYear: 958, arrivedYear: 958, arrivedQuarter: 1, visits: 1 }
    };
    expect(realEngine.checkReq(cadiaRevisit, cadiaCh.req)).toBe(false);

    // 4) faith=100 충성 로드 이단심문관(비이단 태그): chaos_champion 자격 차단
    const loyalInq = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "female"
    });
    loyalInq.age = 171;
    loyalInq.careerId = "lord_inquisitor";
    loyalInq.faith = 100;
    loyalInq.corruption = 75;
    loyalInq.stats = { WS: 60, BS: 65, T: 65, Ag: 50, Int: 90, WP: 95, Fel: 85, Inf: 85 };
    loyalInq.tags = loyalInq.tags.filter((t: string) => t !== "heretic" && t !== "chaos_aligned");
    const champCareer = FULL_DATA.CAREERS.find((c: any) => c.id === "chaos_champion");
    expect(champCareer).toBeDefined();
    expect(realEngine.checkReq(loyalInq, champCareer.req)).toBe(false);

    // 5) storyletEngine: quietAdultQ < 8이면 쿨다운 중인 일반 Storylet 연속 재발동 거부
    const stInq = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    stInq.age = 40;
    stInq.careerId = "inquisition_acolyte";
    stInq.recentStorylets = realEngine.GENERAL_STORYLETS.map((s: any) => s.id);
    expect(realEngine.pickDynamicStorylet(stInq, null, { skipEpoch: true, allowGeneral: true, quietAdultQ: 2 })).toBeNull();

    // 6) 페럴 행성 원시 부족 사건: 고위 엘리트(로드 이단심문관·추기경) 차단
    const fenrisInq = { ...loyalInq, worldId: "fenris", worldTags: ["death", "feral"], age: 226 };
    const fenrisCard = { ...loyalInq, worldId: "fenris", worldTags: ["death", "feral"], careerId: "ecclesiarchy_cardinal", age: 172 };
    const skyShipEv = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_feral_sky_ship");
    const skyIronEv = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s4_world_feral_skyiron");
    expect(skyShipEv).toBeDefined();
    expect(skyIronEv).toBeDefined();
    expect(realEngine.checkReq(fenrisInq, skyShipEv.req)).toBe(false);
    expect(realEngine.checkReq(fenrisCard, skyIronEv.req)).toBe(false);

    // 7) 리주버냇 기시술자: 입문형 회춘 제안(ev_rejuvenat_offer) 차단
    const rejEv = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_rejuvenat_offer");
    expect(rejEv).toBeDefined();
    const alreadyRej = { ...loyalInq, worldId: "terra", age: 85, tags: [...loyalInq.tags, "rejuvenat"] };
    expect(realEngine.checkReq(alreadyRej, rejEv.req)).toBe(false);

    // 8) iv_lore_auditor Round 1 P0/P1 8건 회귀 잠금
    const tlShame = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_first_armageddon_shame");
    expect(tlShame.dispatchText).toContain("제3형제단");
    expect(tlShame.dispatchText).not.toContain("제1형제단");

    const cainCh = FULL_DATA.CHRONICLES.find((c: any) => c.id === "ch_s4_met_cain");
    expect(cainCh.text).not.toContain("회고록 초고 각주");

    const cardinalCareer = FULL_DATA.CAREERS.find((c: any) => c.id === "ecclesiarchy_cardinal");
    expect(cardinalCareer.req.or[0].anyCareers).not.toContain("canoness");

    const oldPriest = { ...loyalInq, gender: "female", careerId: "ecclesiarchy_priest", age: 137, faith: 95, corruption: 0, stats: { WS: 50, BS: 50, T: 50, Ag: 45, Int: 60, WP: 75, Fel: 75, Inf: 60 }, tags: ["ecclesiarchy", "pious"] };
    const sorCareer = FULL_DATA.CAREERS.find((c: any) => c.id === "adepta_sororitas");
    expect(realEngine.checkReq(oldPriest, sorCareer.req)).toBe(false);

    const nihCh = FULL_DATA.CHRONICLES.find((c: any) => c.id === "ch_era_deep_nihilus_1");
    const smNih = { ...loyalInq, careerId: "astartes_brother", year: 1044, age: 47, tags: ["astartes", "transhuman", "imperial_nihilus"] };
    expect(realEngine.checkReq(smNih, nihCh.req)).toBe(false);

    const tombEv = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_xenos_necron_tomb");
    expect(tombEv.text).not.toContain("사막 유적");

    const baalTl = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_devastation_baal");
    expect(baalTl.choices[0].success.text).toContain("시간 왜곡");

    const spouseSt = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    });
    spouseSt.age = 110;
    spouseSt.year = 333;
    spouseSt.tags.push("bond_family");
    spouseSt.bonds = { bond_family: "타티아나 콜드웰" };
    spouseSt.actors = {
      bond_family: {
        name: "타티아나 콜드웰",
        role: "배우자",
        worldId: "valhalla",
        careerTag: "administratum",
        metAge: 34,
        status: "active",
        affinity: 4,
        nextBeatDueAge: 105,
        lastBeatYear: 300
      }
    };
    const farewellEv = realEngine.checkOverdueActorEvent(spouseSt);
    expect(farewellEv).not.toBeNull();
    expect(farewellEv.id).toContain("farewell");
    expect(spouseSt.actors.bond_family.status).toBe("deceased");
    spouseSt.pendingEvent = farewellEv;
    realEngine.resolvePendingChoice(spouseSt, 0);
    expect(spouseSt.tags).not.toContain("bond_family");
    expect(realEngine.checkOverdueActorEvent(spouseSt)).toBeNull();
  });

  it("locks iv_prose_a11y_critic Round 1 P0/P1 fixes (role guards, travel destination summary, daily flavor rotation, bond_heir farewell, prose cooldown, epoch order & Armageddon dates)", () => {
    const baseStats = { WS: 45, BS: 45, T: 45, Ag: 45, Int: 45, WP: 45, Fel: 45, Inf: 45 };
    const mk = (overrides: Record<string, any>) => ({
      ...realEngine.createCharacter({
        mode: "custom",
        worldId: overrides.worldId || "krieg",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      }),
      stats: baseStats,
      ...overrides
    });

    // P0 #1 & P1 #8: 고위직 차단 + 일선/장교 허용
    const guardKrieg = mk({ worldId: "krieg", homeWorldId: "krieg", careerId: "astra_militarum", age: 25, tags: ["militarum", "imperial_military"] });
    const inqKrieg = mk({ worldId: "krieg", homeWorldId: "catachan", careerId: "lord_inquisitor", age: 119, tags: ["inquisition", "lord_inquisitor", "inquisitor"] });
    const cardKrieg = mk({ worldId: "krieg", homeWorldId: "ophelia7", careerId: "ecclesiarchy_cardinal", age: 220, tags: ["ecclesiarchy", "cardinal"] });
    const evKrieg3 = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s15_core_krieg_3");
    expect(realEngine.checkReq(guardKrieg, evKrieg3.req)).toBe(true);
    expect(realEngine.checkReq(inqKrieg, evKrieg3.req)).toBe(false);
    expect(realEngine.checkReq(cardKrieg, evKrieg3.req)).toBe(false);

    const evMac1 = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s15_su_macragge_1");
    const guardMac = mk({ worldId: "macragge", homeWorldId: "catachan", careerId: "astra_militarum", age: 25, tags: ["militarum"] });
    const inqMac = mk({ worldId: "macragge", homeWorldId: "catachan", careerId: "lord_inquisitor", age: 101, tags: ["inquisition", "lord_inquisitor", "inquisitor"] });
    expect(realEngine.checkReq(guardMac, evMac1.req)).toBe(true);
    expect(realEngine.checkReq(inqMac, evMac1.req)).toBe(false);

    const evBaalOasis = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_baal_red_thirst_pilgrim");
    const evBaalPurifier = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s15_su_baal_2");
    const pdfBaal = mk({ worldId: "baal", homeWorldId: "baal", careerId: "pdf_trooper", age: 22, year: 950, tags: [] });
    const inqBaal = mk({ worldId: "baal", homeWorldId: "catachan", careerId: "lord_inquisitor", age: 244, year: 950, tags: ["inquisition", "lord_inquisitor", "inquisitor"] });
    const cardBaal = mk({ worldId: "baal", homeWorldId: "ophelia7", careerId: "ecclesiarchy_cardinal", age: 215, year: 950, tags: ["ecclesiarchy", "cardinal"] });
    expect(realEngine.checkReq(pdfBaal, evBaalOasis.req)).toBe(true);
    expect(realEngine.checkReq(inqBaal, evBaalOasis.req)).toBe(false);
    expect(realEngine.checkReq(cardBaal, evBaalOasis.req)).toBe(false);
    expect(realEngine.checkReq(pdfBaal, evBaalPurifier.req)).toBe(true);
    expect(realEngine.checkReq(cardBaal, evBaalPurifier.req)).toBe(false);

    // P1 #8: 수치의 달들 현장 제한 및 5년+ 경과 가드
    const evShame = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s18_macro_first_armageddon_aftermath");
    expect(realEngine.checkReq(mk({ worldId: "krieg", year: 445, age: 25, tags: [] }), evShame.req)).toBe(false);
    expect(realEngine.checkReq(mk({ worldId: "armageddon", year: 445, age: 25, tags: [] }), evShame.req)).toBe(true);

    const evReckon = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s18_macro_arc_shame_reckoning");
    expect(realEngine.checkReq(mk({ worldId: "terra", year: 445, age: 25, tags: ["shame_protector"], tagAcquiredAge: { shame_protector: 24 } }), evReckon.req)).toBe(false);
    expect(realEngine.checkReq(mk({ worldId: "terra", year: 453, age: 30, tags: ["shame_protector"], tagAcquiredAge: { shame_protector: 27 } }), evReckon.req)).toBe(false);
    expect(realEngine.checkReq(mk({ worldId: "terra", year: 453, age: 30, tags: ["shame_protector"], tagAcquiredAge: { shame_protector: 24 } }), evReckon.req)).toBe(true);
    expect(realEngine.checkReq(mk({ worldId: "terra", year: 453, age: 30, tags: ["shame_purger"], tagAcquiredAge: { shame_purger: 24 } }), evReckon.req)).toBe(true);

    // P0 #2: summarizeChoiceLabel 행성명 보존 + 판정 브래킷 제거
    expect(realEngine.summarizeChoiceLabel("바알 방면으로 함대를 출항시킨다 (블러드 엔젤 모성)")).toBe(
      "바알 방면으로 함대를 출항시킨다 (블러드 엔젤 모성)"
    );
    expect(realEngine.summarizeChoiceLabel("[테라] 방면 상선단에 탑승한다 (왕좌)")).toBe(
      "테라 방면 상선단에 탑승한다 (왕좌)"
    );
    expect(realEngine.summarizeChoiceLabel("[의지 판정] 전선으로 돌파한다")).toBe("전선으로 돌파한다");
    const travelEv = realEngine.createDynamicTransitEvent(
      mk({ worldId: "terra", age: 30, careerId: "rogue_trader", tags: ["rogue_trader"] })
    );
    if (travelEv && travelEv.choices) {
      for (const ch of travelEv.choices) {
        const s = realEngine.summarizeChoiceLabel(ch.label, ch.logSummary);
        expect(s.startsWith("방면")).toBe(false);
        expect(s.startsWith("성계로")).toBe(false);
      }
    }

    const pickValidChoice = (st: any) => {
      const idx = (st.pendingEvent?.choices || []).findIndex((c: any) => realEngine.checkReq(st, c.req));
      return idx >= 0 ? idx : 0;
    };

    // P1 #3: generateDailyFlavor 5연속 폴백 시 3-peat 0건 & 크리그 비타-움 정합성
    for (const wid of ["krieg", "catachan", "voidborn"]) {
      const chSt = mk({ worldId: wid, homeWorldId: wid, originId: wid === "voidborn" ? "voidborn_crew" : "imperial_citizen", age: 9, year: 940, careerId: "child" });
      chSt.chronicleCounts = Object.fromEntries(FULL_DATA.CHRONICLES.map((c: any) => [c.id, 99]));
      chSt.seenEvents = FULL_DATA.EVENTS.map((e: any) => e.id);
      chSt.seenTimeline = FULL_DATA.TIMELINE.map((t: any) => t.id);
      const emitted: string[] = [];
      for (let step = 0; step < 5; step++) {
        const before = chSt.logs.length;
        realEngine.advanceQuarter(chSt);
        let guard = 0;
        while (chSt.pendingEvent && guard++ < 10) realEngine.resolvePendingChoice(chSt, pickValidChoice(chSt));
        const addedCount = Math.max(0, chSt.logs.length - before);
        for (const l of chSt.logs.slice(0, addedCount)) {
          if (l.kind === "normal" && l.badge === "일상 기록") emitted.push(l.text);
        }
      }
      expect(emitted.length).toBeGreaterThanOrEqual(3);
      const freq = new Map<string, number>();
      for (const txt of emitted) {
        freq.set(txt, (freq.get(txt) || 0) + 1);
        if (wid === "krieg") {
          expect(txt).not.toMatch(/어머니|자장가|가정식|엄마/);
        }
      }
      expect(Math.max(...freq.values())).toBeLessThan(3);
    }

    // P1 #4: bond_heir 85년+ 작별 전이 & 대면 재회 문구 분리
    const heirSt = mk({ worldId: "terra", age: 150, year: 380, careerId: "ecclesiarchy_cardinal", tags: ["ecclesiarchy", "cardinal", "bond_heir"] });
    heirSt.bonds = { bond_heir: "셀레스티아 로만" };
    heirSt.actors = {
      bond_heir: {
        name: "셀레스티아 로만",
        role: "후계자",
        worldId: "terra",
        careerTag: "administratum",
        metAge: 100,
        status: "active",
        affinity: 4,
        nextBeatDueAge: 145,
        lastBeatYear: 350
      }
    };
    const reunionEv = realEngine.checkOverdueActorEvent(heirSt);
    expect(reunionEv).not.toBeNull();
    expect(reunionEv.choices[0].label).not.toContain("답신");
    expect(reunionEv.choices[1].label).not.toContain("송금");

    heirSt.age = 190;
    heirSt.year = 420;
    heirSt.actors.bond_heir.nextBeatDueAge = 185;
    heirSt.actors.bond_heir.lastBeatYear = 380;
    const heirFarewell = realEngine.checkOverdueActorEvent(heirSt);
    expect(heirFarewell).not.toBeNull();
    expect(heirFarewell.id).toContain("bond_heir_farewell");
    expect(heirSt.actors.bond_heir.status).toBe("deceased");
    heirSt.pendingEvent = heirFarewell;
    realEngine.resolvePendingChoice(heirSt, 0);
    expect(heirSt.tags).not.toContain("bond_heir");

    // P1 #5 & #6: proseSynthesizer 이중 '에서 ... 에서' 0건 + 여운 문장 연속 반복 억제
    const govSkel = realEngine.PROSE_SKELETONS.find((s: any) => s.id === "skel_governor_apex");
    const arbSkel = realEngine.PROSE_SKELETONS.find((s: any) => s.id === "skel_arbites");
    for (let v = 0; v < 3; v++) {
      const gt = govSkel.build({ place: "마크라그의 성역 구역에서", title: "행성 총독", focus: { name: "정무" }, focusObj: "'정무'를" }, v);
      const at = arbSkel.build({ place: "테라의 끝없는 첨탑과 성소 회랑 아래서", title: "아르비테스", focus: { name: "치안" }, focusObj: "'치안'을" }, v);
      expect(gt).not.toMatch(/에서\s+\S+\s+\S+에서/);
      expect(at).not.toMatch(/에서\s+\S+\s+\S+에서/);
    }
    const resSt = mk({ worldId: "baal", careerId: "lord_inquisitor", age: 180, year: 1050, tags: ["inquisition", "lord_inquisitor", "bond_heir"] });
    resSt.activeEpoch = { id: "ep_test", name: "변방 대와아아!", shortName: "변방 대와아아!", startYear: 1045, endYear: 1060, beatsSeen: 0 };
    const r1 = realEngine.synthesizeContextualChronicle(resSt);
    resSt.logs.unshift({ year: 1050, text: r1.text, kind: "chronicle" });
    resSt.year = 1051;
    const r2 = realEngine.synthesizeContextualChronicle(resSt);
    const s2First = r1.text.split(". ").slice(1).join(". ").trim();
    if (s2First) {
      expect(r2.text).not.toContain(s2First);
    }

    // P1 #7: 150세+ 에포크 점프 중 은하 위기 속보 발동 시 시간순 역전 0건 (state.logs는 최신순 unshift 배열)
    const epSt = mk({ worldId: "macragge", homeWorldId: "macragge", careerId: "chapter_master", age: 165, year: 1028, birthYear: 863, tags: ["astartes", "transhuman", "chapter_master"] });
    epSt.seenTimeline = FULL_DATA.TIMELINE.map((t: any) => t.id);
    epSt.seenEvents = FULL_DATA.EVENTS.map((e: any) => e.id);
    epSt.chronicleCounts = Object.fromEntries(FULL_DATA.CHRONICLES.map((c: any) => [c.id, 99]));
    epSt.logs = [];
    for (let t = 0; t < 10; t++) {
      realEngine.advanceQuarter(epSt);
      let guard = 0;
      while (epSt.pendingEvent && guard++ < 10) realEngine.resolvePendingChoice(epSt, pickValidChoice(epSt));
    }
    const parseStartYear = (yrRaw: string) => {
      const m = String(yrRaw || "").match(/(\d{3})\.(M\d+)/);
      if (!m) return null;
      return (parseInt(m[2].slice(1), 10) - 41) * 1000 + parseInt(m[1], 10);
    };
    let prevStart = -Infinity;
    for (const l of [...epSt.logs].reverse()) {
      const yNum = parseStartYear(l.year);
      if (yNum !== null) {
        expect(yNum).toBeGreaterThanOrEqual(prevStart);
        prevStart = yNum;
      }
    }
  });
});
