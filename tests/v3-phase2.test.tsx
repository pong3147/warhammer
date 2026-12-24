import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import DossierPanel from "../src/components/game/DossierPanel";
import AutonomousPanel from "../src/components/game/AutonomousPanel";
import ObituaryModal from "../src/components/game/ObituaryModal";
import { buildPlainTextChronicle } from "../src/lib/chronicleText";
import { FULL_DATA, realEngine } from "./_helpers";

describe("v3.0 Reboot — Phase 2 (Reckoning Ladders, Permanent Scars, Campaigns & Unnamed Comrades)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
  });

  it("migrates v10 saves to SAVE_VERSION 11 with sanitized reckoning and campaign state", () => {
    expect(realEngine.SAVE_VERSION).toBe(11);
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.saveVersion = 10;
    st.tags.push("campaign_active");
    delete st.reckoning;
    delete st.activeCampaign;
    delete st.completedCampaigns;
    const migrated = realEngine.migrateState(st)!;
    expect(migrated.saveVersion).toBe(11);
    expect(migrated.reckoning?.scrutiny).toBe(0);
    expect(migrated.activeCampaign).toBeNull();
    expect(migrated.completedCampaigns).toEqual([]);
    expect(migrated.tags.includes("campaign_active")).toBe(false);
  });

  it("keeps permanent scars separate from 12 acquired traits, immutable to removeTags, and blank-safe", () => {
    expect(Object.keys(realEngine.ACQUIRED_TRAIT_EFFECTS || {})).toHaveLength(12);
    expect(Object.keys(realEngine.PERMANENT_SCAR_EFFECTS || {})).toHaveLength(5);

    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 26;
    st.careerId = "astra_militarum";
    st.tags.push("scar_burn_brand", "scar_trench_lung");
    st.pendingEvent = {
      id: "test_scar_lock",
      title: "치유 시도",
      text: "상흔 치유 시도",
      choices: [{ label: "시도", effect: { text: "시도했다.", removeTags: ["scar_burn_brand", "scar_trench_lung"] } }]
    };
    realEngine.resolvePendingChoice(st, 0);
    expect(st.tags).toContain("scar_burn_brand");
    expect(st.tags).toContain("scar_trench_lung");

    const blank = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "blank",
      eraId: "armageddon",
      gender: "female"
    });
    expect(realEngine.isTraitImmune?.(blank, "scar_warp_tinnitus")).toBe(true);
    realEngine.applyReckoningDelta(blank, { temptation: 50 });
    expect(blank.reckoning!.temptation).toBe(0);
    blank.age = 26;
    blank.year = 946;
    blank.reckoning!.temptation = 98;
    expect(realEngine.checkReckoningThresholdEvent(blank)).toBeNull();
    blank.reckoning!.temptation = 0;
    blank.reckoning!.scrutiny = 98;
    const cat = realEngine.checkReckoningThresholdEvent(blank);
    expect(cat).toBeTruthy();
    expect(cat.choices.some((c: { req?: unknown; check?: unknown; effect?: { nonLethal?: boolean } }) => !c.req && !c.check && c.effect?.nonLethal)).toBe(true);
    expect(cat.choices.some((c: { label: string }) => c.label.includes("금기 거래"))).toBe(false);
    const escEffect = cat.choices[0].effect as { addTags?: string[] };
    expect(escEffect.addTags).toContain("scar_burn_brand");
    expect(escEffect.addTags).not.toContain("scar_warp_tinnitus");
  });

  it("enforces compounding reckoning ladders and non-lethal 95+ cataclysm escape hatches", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "generic_hive",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 25;
    st.year = 945;
    st.careerId = "administratum";
    st.stats.Inf = 40;
    st.stats.Int = 42;
    const leapEv = realEngine.createLeapLadderEntryEvent(st, "ladder_guild");
    expect(leapEv).toBeTruthy();
    st.pendingEvent = leapEv;
    realEngine.resolvePendingChoice(st, 0);
    expect(st.tags).toContain("ladder_guild");
    expect(st.reckoning!.debt).toBeGreaterThanOrEqual(18);
    const beforeTick = st.reckoning!.debt;
    realEngine.tickAnnualReckoning(st);
    expect(st.reckoning!.debt).toBeGreaterThan(beforeTick);

    st.reckoning!.debt = 96;
    st.wounds = 60;
    const cat = realEngine.checkReckoningThresholdEvent(st);
    expect(cat).toBeTruthy();
    st.pendingEvent = cat;
    realEngine.resolvePendingChoice(st, 0);
    expect(st.alive).toBe(true);
    expect(st.tags).toContain("reckoning_ruined");
    expect(st.tags).toContain("scar_blood_feud");
    expect(st.tags).not.toContain("ladder_guild");
    expect(st.reckoning!.debt).toBeLessThanOrEqual(30);
  });

  it("runs campaign lifecycle with travel/career lock, comrade blood oath, fallen comrade, and clean UI rendering", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 24;
    st.year = 941;
    st.careerId = "astra_militarum";

    // Before high reckoning, DossierPanel hides reckoning row
    const { container: cBefore } = render(<DossierPanel state={st} engine={realEngine} />);
    expect(cBefore.textContent).not.toContain("누적 압박");
    const headingsBefore = cBefore.querySelectorAll("h3").length;

    st.reckoning!.debt = 32;
    st.tags.push("scar_phantom_pain");
    realEngine.startCampaign(st, "armageddon");
    expect(st.activeCampaign).toBeTruthy();
    expect(realEngine.getTravelProfile(st).forcedLock).toBe(true);
    expect(realEngine.isManualCareerAllowed(st, realEngine.getCareer("administratum"))).toBe(false);

    const { container: cActive } = render(<DossierPanel state={st} engine={realEngine} />);
    expect(cActive.querySelectorAll("h3").length).toBe(headingsBefore);
    expect(cActive.textContent).toContain("누적 압박");
    expect(cActive.textContent).toContain("채무 32");
    expect(cActive.textContent).toContain("파병 전역");
    expect(cActive.textContent).toContain("영구 상흔");

    const { container: cAuto } = render(
      <AutonomousPanel
        state={st}
        engine={realEngine}
        options={realEngine.getContextualOptions(st)}
        hasPendingEvent={false}
        onApplyCareer={() => {}}
        onPerformAction={() => {}}
        onAttemptTravel={() => {}}
        onAnnounce={() => {}}
      />
    );
    expect(cAuto.textContent).toContain("전역 파병 복무 중");

    st.activeCampaign!.comradeTrust = 2;
    realEngine.endCampaign(st, "완수 귀환");
    expect(st.tags).toContain("comrade_blood_oath");
    expect(st.tags).toContain("bond_oath_fulfilled");
    expect(st.completedCampaigns).toHaveLength(1);

    st.alive = false;
    st.deathCause = "아마겟돈 전역 후유증으로 순직";
    const { container: cObit } = render(
      <ObituaryModal
        open={true}
        state={st}
        engine={realEngine}
        data={{ TIMELINE: FULL_DATA.TIMELINE }}
        onOpenChronicle={() => {}}
        onCopyObituary={() => {}}
        onRestartRandom={() => {}}
        onRestartCustom={() => {}}
        onClose={() => {}}
      />
    );
    expect(cObit.textContent).toContain("영구 상흔 (1)");
    expect(cObit.textContent).toContain("참전 전역 (1)");

    const txt = buildPlainTextChronicle(st, realEngine, { TIMELINE: FULL_DATA.TIMELINE });
    expect(txt).toContain("영구 상흔: 환상통");
    expect(txt).toContain("참전 전역:");
  });

  it("records fallen comrade in deceasedBonds and marks actor deceased when comrade dies in campaign", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 20;
    st.year = 815;
    st.careerId = "astra_militarum";
    realEngine.startCampaign(st, "vraks");
    const slot = st.activeCampaign!.bondSlot;
    const name = st.activeCampaign!.comradeName;
    st.pendingEvent = {
      id: "test_comrade_death",
      title: "전우 희생",
      text: "참호 붕괴",
      choices: [{ label: "전진", effect: { text: "전우가 스러졌다.", comradeDied: true, endCampaign: "철수 귀환" } }]
    };
    realEngine.resolvePendingChoice(st, 0);
    expect(st.deceasedBonds![slot]).toBe(name);
    expect(st.actors!.bond_fallen_comrade?.status).toBe("deceased");
    expect(st.tags).toContain("bond_fallen_comrade");
    expect(st.bonds?.[slot]).toBeUndefined();
    const reloaded = realEngine.migrateState(JSON.parse(JSON.stringify(st)))!;
    expect(reloaded.deceasedBonds?.[slot]).toBe(name);
  });

  it("applies mortal softcap above 60/70 while keeping Tier 5+ specialty event +1 floor and non-lethal 95+ escape hatch", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 45;
    st.careerId = "planetary_governor"; // Tier 5 mortal with Int specialty
    st.stats.Int = 78;
    const gained = realEngine.applyDiminishedStatGain(st, "Int", 1, "event");
    expect(gained).toBeGreaterThanOrEqual(1);

    st.wounds = 8;
    st.reckoning!.scrutiny = 96;
    const cat = realEngine.checkReckoningThresholdEvent(st);
    expect(cat).toBeTruthy();
    st.pendingEvent = cat;
    realEngine.resolvePendingChoice(st, 0);
    expect(st.alive).toBe(true);
    expect(st.wounds).toBeGreaterThanOrEqual(5);
    expect(st.reckoning!.ruinedCount).toBeGreaterThanOrEqual(1);
    expect(st.reckoning!.scrutiny).toBeLessThanOrEqual(25);
  });

  it("enforces Round 1 audit fixes: Act 3 reload persistence, ladder sync, decline cooldown, conversion exit, cataclysm counters, and Silence immunity", () => {
    // 1) Act 3 comradeDied without endCampaign persists across save/reload
    const act3 = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    act3.age = 24;
    act3.year = 941;
    act3.careerId = "astra_militarum";
    realEngine.startCampaign(act3, "armageddon");
    const slot = act3.activeCampaign!.bondSlot;
    const cName = act3.activeCampaign!.comradeName;
    act3.pendingEvent = {
      id: "test_act3_death_only",
      title: "3막 전우 사망",
      text: "시험",
      choices: [{ label: "전진", effect: { text: "전우가 전사했다.", comradeDied: true } }]
    };
    realEngine.resolvePendingChoice(act3, 0);
    expect(act3.activeCampaign).toBeTruthy();
    expect(act3.deceasedBonds?.[slot]).toBe(cName);
    expect(act3.bonds?.[slot]).toBeUndefined();
    expect(act3.tags).not.toContain(slot);
    expect(act3.tags).toContain("bond_fallen_comrade");
    const reloaded = realEngine.migrateState(JSON.parse(JSON.stringify(act3)))!;
    expect(reloaded.deceasedBonds?.[slot]).toBe(cName);
    expect(reloaded.bonds?.[slot]).toBeUndefined();

    // 2) Active campaign ends cleanly on chaos/custodes forceCareer
    act3.pendingEvent = {
      id: "test_camp_convert_chaos",
      title: "이단 전향",
      text: "시험",
      choices: [{ label: "전향", effect: { text: "이단으로 돌아섰다.", forceCareer: "chaos_cultist" } }]
    };
    realEngine.resolvePendingChoice(act3, 0);
    expect(act3.activeCampaign).toBeNull();
    expect(act3.tags).not.toContain("campaign_active");

    // 3) Bidirectional sync between ladder_* tags and reckoning.ladders
    const ls = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    ls.age = 28;
    ls.year = 945;
    ls.tags.push("ladder_guild");
    ls.reckoning!.ladders = {};
    const migFromTag = realEngine.migrateState(JSON.parse(JSON.stringify(ls)))!;
    expect(migFromTag.reckoning!.ladders.ladder_guild).toBeTruthy();
    migFromTag.tags = migFromTag.tags.filter((t) => t !== "ladder_guild");
    const migFromMap = realEngine.migrateState(JSON.parse(JSON.stringify(migFromTag)))!;
    expect(migFromMap.tags).toContain("ladder_guild");

    // 4) Declining leap ladder entry does NOT consume lastLeapActionYear
    const dec = realEngine.createCharacter({
      mode: "custom",
      worldId: "generic_hive",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    dec.age = 26;
    dec.year = 945;
    dec.careerId = "administratum";
    const initialLeapYear = dec.reckoning!.lastLeapActionYear;
    dec.pendingEvent = realEngine.createLeapLadderEntryEvent(dec, "ladder_guild");
    realEngine.resolvePendingChoice(dec, 1);
    expect(dec.reckoning!.lastLeapActionYear).toBe(initialLeapYear);

    // 5) survivedCataclysm increments only on survival resolution, repeat ruin increments ruinedCount to 2
    dec.wounds = 60;
    dec.reckoning!.debt = 96;
    const cat1 = realEngine.checkReckoningThresholdEvent(dec);
    expect(cat1).toBeTruthy();
    expect(dec.reckoning!.survivedCataclysm).toBe(0);
    dec.pendingEvent = cat1;
    realEngine.resolvePendingChoice(dec, 0);
    expect(dec.reckoning!.survivedCataclysm).toBe(1);
    expect(dec.reckoning!.ruinedCount).toBe(1);
    dec.year += 10;
    dec.wounds = 60;
    dec.reckoning!.scrutiny = 96;
    const cat2 = realEngine.checkReckoningThresholdEvent(dec);
    expect(cat2).toBeTruthy();
    dec.pendingEvent = cat2;
    realEngine.resolvePendingChoice(dec, 0);
    expect(dec.reckoning!.survivedCataclysm).toBe(2);
    expect(dec.reckoning!.ruinedCount).toBe(2);

    // 6) sister_of_silence immune to temptation and scar_warp_tinnitus
    const sos = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    sos.tags.push("sister_of_silence");
    realEngine.applyReckoningDelta(sos, { temptation: 45 });
    expect(sos.reckoning!.temptation).toBe(0);
    expect(realEngine.isTraitImmune?.(sos, "scar_warp_tinnitus")).toBe(true);
    sos.age = 24;
    sos.year = 946;
    sos.reckoning!.temptation = 98;
    expect(realEngine.checkReckoningThresholdEvent(sos)).toBeNull();
  });
});
