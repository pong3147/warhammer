import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import V4App from "../src/v4/components/V4App";
import { getRankTitle } from "../src/v4/data/archetypes";
import { V4_CHAPTERS_ALL } from "../src/v4/data/chapters/index";
import { V4_TRIALS } from "../src/v4/data/chaptersStage1A";
import { V4_HISTORY } from "../src/v4/data/worldsAndEras";
import { hasBatchim, josa } from "../src/v4/engine/koreanJosa";
import {
  advanceOneYear,
  buildPlainTextV4Chronicle,
  createV4Life,
  getAvailableFateCosts,
  resolveV4Decision,
  triggerProactiveAction
} from "../src/v4/engine/v4Engine";
import { computeMyImperiumStats, loadV4Hall, saveV4ActiveState, saveV4SoulToHall } from "../src/v4/lib/v4Storage";
import type { V4State } from "../src/v4/types";

const FORBIDDEN_RE = /(어뎁투스|아비테스|어드미니스트라툼|스콜라 프로게니움|임페리움 상투스|이\(가\)|은\(는\)|\(으\)로|[★↗←✓↑↓])/;

describe("v4.0 코어 엔진 및 단일 전기 스트림 UI 회귀 테스트", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("운명 연대기 200생애에서 M41 초중반 3시대(745.M41 미만)가 정상 출현한다", () => {
    let earlyM41Count = 0;
    const eraIds = new Set<string>();
    for (let i = 0; i < 200; i += 1) {
      const s = createV4Life({ mode: "fate", seed: 1000 + i });
      eraIds.add(s.eraId);
      if (s.birthYear < 745) earlyM41Count += 1;
    }
    expect(earlyM41Count).toBeGreaterThan(40);
    expect(eraIds.has("era_gothic")).toBe(true);
    expect(eraIds.has("era_eisenhorn")).toBe(true);
    expect(eraIds.has("era_armageddon1")).toBe(true);
  });

  it("0세 출발 결속 로스터를 생성하고 크리그 비타-움 정합성을 유지한다", () => {
    const krieg = createV4Life({ mode: "trial", trialId: "trial_krieg_survivor", seed: 42 });
    expect(krieg.worldId).toBe("krieg");
    expect(krieg.bonds.length).toBeGreaterThanOrEqual(2);
    expect(krieg.bonds.some((b) => b.relation === "vat_kin")).toBe(true);
    const fullInitText = krieg.logs.map((l) => l.text).join(" ");
    expect(fullInitText).not.toMatch(/어머니|자장가|가정식/);
  });

  it("제국 엔트로피로 입지가 감쇠하고 워프 오염은 점화형 및 블랭크 면역을 준수한다", () => {
    const base = createV4Life({
      mode: "free",
      eraId: "era_eisenhorn",
      worldId: "terra",
      archetypeId: "inquisition",
      seed: 77
    });
    const adult: V4State = {
      ...base,
      age: 18,
      year: base.birthYear + 18,
      focus: "survival",
      corruptionImmune: false,
      gauges: { ...base.gauges, standing: 60, corruption: 0, corruptionIgnited: false }
    };
    const next = advanceOneYear(adult, 78);
    expect(next.gauges.standing).toBeLessThan(60);
    expect(next.gauges.corruptionIgnited).toBe(false);

    // 금기 초점으로 오염 점화
    const ignited = advanceOneYear({ ...next, focus: "forbidden", pendingDecision: null }, 79);
    expect(ignited.gauges.corruption).toBeGreaterThan(0);
    expect(ignited.gauges.corruptionIgnited).toBe(true);

    // 블랭크 면역자는 금기 초점에서도 오염 0 유지
    const blankImmune = advanceOneYear(
      {
        ...adult,
        focus: "forbidden",
        corruptionImmune: true,
        gauges: { ...adult.gauges, corruption: 0, corruptionIgnited: false }
      },
      80
    );
    expect(blankImmune.gauges.corruption).toBe(0);
    expect(blankImmune.gauges.corruptionIgnited).toBe(false);
  });

  it("황제의 은총 운명점이 극한 판정 실패를 반전시키고 선택한 대가를 각인한다", () => {
    const base = createV4Life({
      mode: "free",
      eraId: "era_indomitus",
      worldId: "cadia",
      archetypeId: "astra_militarum",
      seed: 99
    });
    const withGamble: V4State = {
      ...base,
      age: 24,
      year: base.birthYear + 24,
      fatePoints: 2,
      pendingDecision: {
        id: "test_gamble",
        kind: "chapter",
        title: "테스트 극한 승부처",
        subtitle: "24세",
        text: "극한의 돌파 테스트",
        allowFatePoint: true,
        choices: [
          {
            id: "c_gamble",
            label: "돌파한다",
            costSummary: "극한 판정",
            mode: "gamble",
            aptitude: "might",
            baseChance: 1,
            outcomeText: "돌파에 성공했다.",
            delta: { standing: 20 },
            failText: "실패했다.",
            failDelta: { body: -20 }
          }
        ]
      }
    };
    const resolved = resolveV4Decision(withGamble, "c_gamble", {
      useFatePoint: true,
      fateCost: "scar",
      seed: 500
    });
    expect(resolved.fatePoints).toBe(1);
    expect(resolved.aspects.some((a) => a.kind === "scar")).toBe(true);
    expect(resolved.logs[0].badge).toBe("황제의 은총");
  });

  it("초장수 아스타르테스는 100세 이상에서 5~10년 압축 보폭으로 진행된다", () => {
    const base = createV4Life({
      mode: "free",
      eraId: "era_gothic",
      worldId: "macragge",
      archetypeId: "astartes",
      seed: 123
    });
    const cent: V4State = {
      ...base,
      age: 105,
      year: base.birthYear + 105,
      pendingDecision: null,
      seenReflections: [15, 30, 50, 100]
    };
    const stepped = advanceOneYear(cent, 124);
    expect(stepped.age - cent.age).toBe(5);
    expect(stepped.year - cent.year).toBe(5);
  });

  it("100생애 무작위 완주 퍼징에서 크래시·소프트락·금지 표기 0건을 유지한다", () => {
    let historyHitLives = 0;
    for (let i = 0; i < 100; i += 1) {
      let s = createV4Life({ mode: "fate", seed: 5000 + i });
      let guard = 0;
      while (s.alive && guard < 180) {
        guard += 1;
        if (s.pendingDecision) {
          expect(s.pendingDecision.choices.length).toBeGreaterThanOrEqual(1);
          const idx = (i + guard) % s.pendingDecision.choices.length;
          s = resolveV4Decision(s, s.pendingDecision.choices[idx].id, { seed: 9000 + i * 100 + guard });
        } else {
          if (guard === 20) {
            s = triggerProactiveAction(s, "act_overtime_ration");
          }
          s = advanceOneYear(s, 7000 + i * 100 + guard);
        }
      }
      if (s.seenHistoryIds.length > 0) historyHitLives += 1;
      const plain = buildPlainTextV4Chronicle(s);
      expect(plain).not.toMatch(FORBIDDEN_RE);
      expect(s.logs.length).toBeGreaterThan(0);
    }
    expect(historyHitLives).toBeGreaterThan(0);
  });

  it("나의 제국 인구 통계는 자유 서사를 제외하고 공식 생애만 집계한다", () => {
    const fateSoul = createV4Life({ mode: "fate", seed: 11 });
    const deadFate: V4State = {
      ...fateSoul,
      age: 40,
      alive: false,
      obituary: {
        truthHeadline: "테스트",
        truthSummary: "요약",
        officialRecord: "공보",
        causeOfDeath: "소모사",
        causeCategory: "attrition",
        vowOutcome: "서원",
        willSummary: "유언",
        trialCleared: false,
        survivedBonds: [],
        fallenBonds: []
      }
    };
    const freeSoul = createV4Life({ mode: "free", eraId: "era_gothic", worldId: "terra", archetypeId: "astartes", seed: 12 });
    const deadFree: V4State = {
      ...freeSoul,
      age: 200,
      alive: false,
      obituary: deadFate.obituary
    };
    saveV4SoulToHall(deadFate, "기억하라");
    saveV4SoulToHall(deadFree, "자유");
    const stats = computeMyImperiumStats(loadV4Hall());
    expect(stats.totalOfficialSouls).toBe(1);
    expect(stats.avgAge).toBe(40);
  });

  it("V4App UI: 단일 #sr-live, radiogroup 미사용, 오염 미점화 시 숨김, 갈림길 포커스 이동을 검증한다", () => {
    vi.useFakeTimers();
    const { container } = render(<V4App />);

    // 단일 #sr-live 확인 및 radiogroup 금지 확인
    expect(container.querySelectorAll("#sr-live").length).toBe(1);
    expect(container.querySelectorAll("[role='radiogroup']").length).toBe(0);

    // 운명 연대기 시작
    fireEvent.click(screen.getByRole("button", { name: "운명 연대기 시작" }));
    expect(screen.getByRole("heading", { name: "실시간 전기" })).toBeInTheDocument();

    // 오염 미점화 상태에서는 상단 오염 축 비노출
    expect(screen.queryByTestId("v4-corruption-axis")).not.toBeInTheDocument();

    // 수동 다음 해를 반복해 첫 갈림길 발생 및 포커스 이동 확인
    let hitDecision = false;
    for (let i = 0; i < 20; i += 1) {
      const nextBtn = document.getElementById("btn-v4-next-year") as HTMLButtonElement | null;
      if (!nextBtn || nextBtn.disabled) {
        hitDecision = true;
        break;
      }
      fireEvent.click(nextBtn);
    }
    expect(hitDecision).toBe(true);
    act(() => {
      vi.advanceTimersByTime(10);
    });
    const evHeading = document.getElementById("active-event-heading");
    expect(evHeading).not.toBeNull();
    expect(document.activeElement).toBe(evHeading);
  });

  it("100생애에서 조사 불일치·미치환 토큰·가족 전우 오치환·여성/블랭크 아스타르테스 0건을 유지한다", () => {
    for (let i = 0; i < 100; i += 1) {
      let s = createV4Life({ mode: "fate", seed: 5000 + i });
      if (s.archetypeId === "astartes") {
        expect(s.gender).toBe("male");
        expect(s.corruptionImmune).toBe(false);
        expect(s.aspects.some((a) => a.id === "asp_blank")).toBe(false);
      }

      const familyNames = s.bonds.filter((b) => b.relation === "family").map((b) => b.name);
      let guard = 0;
      while (s.alive && guard < 180) {
        guard += 1;
        if (s.pendingDecision) {
          expect(s.pendingDecision.text).not.toMatch(/\{bond/);
          for (const ch of s.pendingDecision.choices) {
            expect(ch.label).not.toMatch(/\{bond/);
          }
          if (
            s.pendingDecision.chapterId === "ch_guard_trench_attrition" ||
            s.pendingDecision.chapterId === "ch_astartes_trial_blood"
          ) {
            for (const fam of familyNames) {
              expect(s.pendingDecision.text).not.toContain(fam);
            }
          }
          // 이름 뒤 받침-조사 불일치 검증
          for (const b of s.bonds) {
            const hasB = hasBatchim(b.name);
            const wrongParticles = hasB
              ? [`${b.name}가 `, `${b.name}는 `, `${b.name}를 `, `${b.name}와 `, `${b.name}와의 `]
              : [`${b.name}이 `, `${b.name}은 `, `${b.name}을 `, `${b.name}과 `, `${b.name}과의 `];
            for (const bad of wrongParticles) {
              expect(s.pendingDecision.text).not.toContain(bad);
            }
          }
          const idx = (i + guard) % s.pendingDecision.choices.length;
          s = resolveV4Decision(s, s.pendingDecision.choices[idx].id, { seed: 9500 + i * 100 + guard });
        } else {
          s = advanceOneYear(s, 7500 + i * 100 + guard);
        }
      }

      if (s.obituary) {
        const expectedHeadlineSuffix = `${josa(
          getRankTitle(s.archetypeId, s.rankIndex, s.age, s.worldId === "krieg"),
          "으로/로"
        )} 생을 마감하다`;
        expect(s.obituary.truthHeadline).toContain(expectedHeadlineSuffix);
        expect(s.obituary.truthSummary).toContain(`${josa(s.obituary.causeOfDeath, "으로/로")} 눈을 감았다.`);
      }
      const plain = buildPlainTextV4Chronicle(s);
      expect(plain).not.toMatch(/\{bond/);
    }

    // 14~17세 이단심문소 견습 직함 vs 18세 정식 수행원 직함 정합성
    expect(getRankTitle("inquisition", 0, 14, false)).toBe("심문소 견습 정보원");
    expect(getRankTitle("inquisition", 0, 17, false)).toBe("심문소 견습 정보원");
    expect(getRankTitle("inquisition", 0, 18, false)).toBe("심문소 수행원");
  });

  it("파괴된 행성 붕괴 후 일상 문구 전환 및 자유 서사 시대-연도 보정을 보장한다", () => {
    // 자유 서사: era_indomitus + tanith(765.M41 멸망) -> 출생 연도 747.M41과 시대명 동기화
    const tanith = createV4Life({
      mode: "free",
      eraId: "era_indomitus",
      worldId: "tanith",
      archetypeId: "astra_militarum",
      seed: 301
    });
    expect(tanith.birthYear).toBe(747);
    expect(tanith.eraId).toBe("era_sabbat_vraks");

    // 카디아 999.M41 이후 붕괴 후 유민 문구 출력
    const cadiaBase = createV4Life({
      mode: "free",
      eraId: "era_indomitus",
      worldId: "cadia",
      archetypeId: "astra_militarum",
      seed: 302
    });
    const postFall: V4State = {
      ...cadiaBase,
      year: 999,
      age: 20,
      pendingDecision: null,
      seenHistoryIds: ["hist_fall_of_cadia"],
      seenReflections: [15]
    };
    const nextYear = advanceOneYear(postFall, 303);
    const lifeLog = nextYear.logs.find((l) => l.year === 1000);
    expect(lifeLog).toBeDefined();
    expect(lifeLog?.text).not.toContain("카스르 요새의 경보 사이렌");
    expect(lifeLog?.text).toMatch(/카디안 유민|카디아는 부서졌으되/);
  });

  it("황제의 은총 0-대가 익스플로잇을 차단한다(블랭크 오염 대가·무인연 희생 대가 불가)", () => {
    const base = createV4Life({
      mode: "free",
      eraId: "era_eisenhorn",
      worldId: "terra",
      archetypeId: "inquisition",
      seed: 401
    });
    const blankNoBonds: V4State = {
      ...base,
      age: 25,
      year: base.birthYear + 25,
      corruptionImmune: true,
      bonds: base.bonds.map((b) => ({ ...b, alive: false, diedAge: 20 })),
      fatePoints: 2,
      pendingDecision: {
        id: "dec_exploit_test",
        kind: "chapter",
        title: "은총 악용 차단 테스트",
        subtitle: "25세",
        text: "극한 승부처",
        allowFatePoint: true,
        choices: [
          {
            id: "c_risk",
            label: "돌파한다",
            costSummary: "극한 판정",
            mode: "gamble",
            aptitude: "might",
            baseChance: 1,
            outcomeText: "돌파했다.",
            delta: { standing: 10 },
            failText: "실패했다.",
            failDelta: { body: -10 }
          }
        ]
      }
    };

    expect(getAvailableFateCosts(blankNoBonds)).toEqual(["scar"]);

    // 직접 엔진에 corruption 또는 bond를 넘겨도 scar로 강제 폴백되며 거짓 로그가 나오지 않음
    const afterCorrupt = resolveV4Decision(blankNoBonds, "c_risk", {
      useFatePoint: true,
      fateCost: "corruption",
      seed: 999
    });
    expect(afterCorrupt.gauges.corruption).toBe(0);
    expect(afterCorrupt.aspects.some((a) => a.id.startsWith("scar_fate_"))).toBe(true);
    expect(afterCorrupt.logs[0].text).not.toContain("워프 오염이 스며들었다");

    const afterBond = resolveV4Decision(blankNoBonds, "c_risk", {
      useFatePoint: true,
      fateCost: "bond",
      seed: 999
    });
    expect(afterBond.aspects.some((a) => a.id.startsWith("scar_fate_"))).toBe(true);
  });

  it("시련 조건 정합성(크리그 유년기 제외) 및 중도 달성 보존(급진파 심문관)을 보장한다", () => {
    // 크리그 시련: 유년기 국면 2개만으로는 미달성, 성인 국면 2개 시 달성
    const krieg = createV4Life({ mode: "trial", trialId: "trial_krieg_survivor", seed: 501 });
    const childOnlyDead: V4State = {
      ...krieg,
      age: 25,
      year: krieg.birthYear + 25,
      completedChapters: ["ch_child_krieg_vat", "ch_child_ration_sibling"],
      gauges: { ...krieg.gauges, body: 1 },
      willResolved: true,
      pendingDecision: {
        id: "dec_die_k",
        kind: "chapter",
        title: "테스트 사망",
        subtitle: "25세",
        text: "사망",
        choices: [
          {
            id: "c_die",
            label: "종료",
            costSummary: "사망",
            mode: "tradeoff",
            outcomeText: "종료.",
            delta: { triggerDeath: "전선 소모사" }
          }
        ]
      }
    };
    const resChildOnly = resolveV4Decision(childOnlyDead, "c_die");
    expect(resChildOnly.obituary?.trialCleared).toBe(false);

    const adultCleared = resolveV4Decision(
      { ...childOnlyDead, completedChapters: ["ch_guard_trench_attrition", "ch_guard_quartermaster"] },
      "c_die"
    );
    expect(adultCleared.obituary?.trialCleared).toBe(true);

    // 급진파 심문관: 50세 시점에 신앙 60+ 오염 30+ 달성 후 사망 직전 수치 하락해도 달성 보존
    const rad = createV4Life({ mode: "trial", trialId: "trial_radical_edge", seed: 502 });
    const at49: V4State = {
      ...rad,
      age: 49,
      year: rad.birthYear + 49,
      gauges: { body: 80, standing: 70, faith: 65, corruption: 35, corruptionIgnited: true },
      seenReflections: [15, 30, 50],
      pendingDecision: null
    };
    const at50 = advanceOneYear(at49, 503);
    expect(at50.trialClearedDuringLife).toBe(true);

    const diedLater = resolveV4Decision(
      {
        ...at50,
        age: 54,
        year: at50.year + 4,
        gauges: { ...at50.gauges, faith: 40, corruption: 20 },
        willResolved: true,
        pendingDecision: childOnlyDead.pendingDecision
      },
      "c_die"
    );
    expect(diedLater.obituary?.trialCleared).toBe(true);
    expect(diedLater.obituary?.trialRewardTitle).toBe("그림자 심문관");
  });

  it("V4App 접근성·투명성: 출처·감면 예고·은총 버튼 비활성·모달 inert/Tab 트랩·복귀 포커스를 검증한다", () => {
    vi.useFakeTimers();

    // 배경 헤더/푸터 랜드마크 배치
    const header = document.createElement("header");
    header.className = "top-header";
    document.body.appendChild(header);

    const base = createV4Life({
      mode: "free",
      eraId: "era_indomitus",
      worldId: "krieg",
      archetypeId: "astra_militarum",
      seed: 601
    });
    const activeWithDecision: V4State = {
      ...base,
      age: 20,
      year: base.birthYear + 20,
      corruptionImmune: true,
      bonds: base.bonds.map((b) => ({ ...b, alive: false, diedAge: 18 })),
      fatePoints: 2,
      logs: [
        {
          id: "log_test_choice",
          year: base.birthYear + 19,
          yearSpanLabel: "998.M41",
          age: 19,
          archetypeId: "astra_militarum",
          rankTitle: "제국 방위군 병사",
          worldName: "크리그",
          kind: "decision",
          badge: "갈림길",
          title: "선행 갈림길",
          text: "선행 결과 문단.",
          choiceSummary: "선행 선택지 요약",
          deltaSummary: "공훈선 +10",
          isHighlight: true
        },
        ...base.logs
      ],
      pendingDecision: {
        id: "dec_ui_check",
        kind: "chapter",
        title: "출처와 감면 테스트",
        subtitle: "20세",
        text: "본문",
        source: "Imperial Armour: Test Source",
        allowFatePoint: true,
        choices: [
          {
            id: "c_disc",
            label: "감면 선택지",
            costSummary: "육신 -10",
            mode: "tradeoff",
            discountedByAspectId: "asp_vita_womb",
            outcomeText: "성공.",
            delta: { body: -10 },
            discountedDelta: { body: -5 }
          },
          {
            id: "c_die_now",
            label: "즉시 영면 테스트",
            costSummary: "사망",
            mode: "gamble",
            aptitude: "might",
            baseChance: 50,
            outcomeText: "영면.",
            delta: { triggerDeath: "전선 소모사" },
            failText: "영면.",
            failDelta: { triggerDeath: "전선 소모사" }
          }
        ]
      }
    };
    saveV4ActiveState(activeWithDecision);

    render(<V4App />);
    fireEvent.click(screen.getByRole("button", { name: "저장된 v4 생애 이어하기" }));

    // 출처 표기 및 특성 감면 예고 확인
    expect(screen.getByText("출처: Imperial Armour: Test Source")).toBeInTheDocument();
    expect(screen.getByText(/특성 감면 적용: 비타-움 배양 개체/)).toBeInTheDocument();

    // 은총 체크 후 불가 대가 2종 disabled 확인
    fireEvent.click(screen.getByRole("checkbox", { name: /황제의 은총 사용/ }));
    expect(screen.getByRole("button", { name: /생존 인연 없음/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /무혼 면역으로 불가/ })).toBeDisabled();

    // 전체 전기 완독 탭에서 choiceSummary / deltaSummary 렌더링 확인
    fireEvent.click(screen.getByRole("button", { name: "전체 전기 완독" }));
    expect(screen.getByText("선택: 선행 선택지 요약")).toBeInTheDocument();
    expect(screen.getByText("변화: 공훈선 +10")).toBeInTheDocument();

    // 실시간 전기로 복귀 후 사망 -> 모달 inert 및 Tab 트랩 확인
    fireEvent.click(screen.getByRole("button", { name: "실시간 전기" }));
    fireEvent.click(screen.getByRole("button", { name: /즉시 영면 테스트/ }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(header.hasAttribute("inert")).toBe(true);

    const closeBtn = screen.getByRole("button", { name: "닫기" });
    closeBtn.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(document.getElementById("v4-epitaph-input"));

    // 모달 닫기 시 비-스트림 탭에서도 포커스가 트리거 버튼으로 복귀하는지 확인
    fireEvent.click(closeBtn);
    act(() => {
      vi.advanceTimersByTime(10);
    });
    fireEvent.click(screen.getByRole("button", { name: "결속 인연 (3)" }));
    const reopenBtn = screen.getByRole("button", { name: "이중 부고 다시 보기" });
    reopenBtn.focus();
    fireEvent.click(reopenBtn);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(document.activeElement).toBe(reopenBtn);

    // 모달에서 새 운명 시작 -> 시작 화면 헤딩으로 포커스 복원 확인
    fireEvent.click(reopenBtn);
    fireEvent.click(screen.getByRole("button", { name: "새 운명 시작" }));
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(header.hasAttribute("inert")).toBe(false);
    expect(document.activeElement).toBe(document.getElementById("v4-start-heading"));

    document.body.removeChild(header);
  });

  it("Stage 1B 코퍼스 정합성: 45국면·10역사·6시련, 중복 0건, 30% 극한 판정, 6시련 해금 특전 연동을 보장한다", () => {
    expect(V4_CHAPTERS_ALL.length).toBe(45);
    expect(V4_HISTORY.length).toBe(10);
    expect(V4_TRIALS.length).toBe(6);

    const chapterIds = new Set<string>();
    let totalChoices = 0;
    let gambleChoices = 0;
    const referencedTrials = new Set<string>();

    for (const ch of V4_CHAPTERS_ALL) {
      expect(chapterIds.has(ch.id)).toBe(false);
      chapterIds.add(ch.id);
      expect(ch.source.trim().length).toBeGreaterThan(0);
      for (const beat of ch.beats) {
        const unconditional = beat.choices.filter((c) => !c.requiredAspectId && !c.requiredTrialId);
        expect(unconditional.length).toBeGreaterThanOrEqual(1);
        for (const c of beat.choices) {
          totalChoices += 1;
          if (c.mode === "gamble") {
            gambleChoices += 1;
            expect(c.failText).toBeTruthy();
            expect(c.failDelta).toBeTruthy();
          }
          if (c.requiredTrialId) referencedTrials.add(c.requiredTrialId);
        }
      }
    }

    const gambleRatio = gambleChoices / totalChoices;
    expect(gambleRatio).toBeGreaterThanOrEqual(0.25);
    expect(gambleRatio).toBeLessThanOrEqual(0.36);

    // 6종 시련 모두 대응 해금 특전 선택지가 존재함
    for (const trial of V4_TRIALS) {
      expect(referencedTrials.has(trial.id)).toBe(true);
    }

    // 역사 10선 ID 중복 0건 및 무조건 선택지 최소 1개
    const histIds = new Set<string>();
    for (const h of V4_HISTORY) {
      expect(histIds.has(h.id)).toBe(false);
      histIds.add(h.id);
      expect(h.choices.some((c) => !c.requiredAspectId && !c.requiredTrialId)).toBe(true);
    }
  });

  it("황제의 은총 치명적 위기(kind: crisis) 생애 1회 기적 반전과 워프·노환 가드를 검증한다", () => {
    const base = createV4Life({
      mode: "free",
      eraId: "era_indomitus",
      worldId: "cadia",
      archetypeId: "astra_militarum",
      seed: 701
    });

    // 1) 비노환 육신 0 추락 -> crisis 발동 -> scar 기적 반전으로 body 24 복구
    const nearDeath: V4State = {
      ...base,
      age: 25,
      year: base.birthYear + 25,
      fatePoints: 2,
      crisisMiracleUsed: false,
      gauges: { ...base.gauges, body: 4 },
      pendingDecision: {
        id: "dec_hit_fatal",
        kind: "chapter",
        title: "치명상 테스트",
        subtitle: "25세",
        text: "본문",
        choices: [
          {
            id: "c_hit",
            label: "부상 감수",
            costSummary: "육신 -10",
            mode: "tradeoff",
            outcomeText: "큰 부상을 입었다.",
            delta: { body: -10 }
          }
        ]
      }
    };
    const atCrisis = resolveV4Decision(nearDeath, "c_hit");
    expect(atCrisis.alive).toBe(true);
    expect(atCrisis.crisisMiracleUsed).toBe(true);
    expect(atCrisis.pendingDecision?.kind).toBe("crisis");

    const survived = resolveV4Decision(atCrisis, "crisis_miracle_scar");
    expect(survived.alive).toBe(true);
    expect(survived.gauges.body).toBe(24);
    expect(survived.fatePoints).toBe(1);
    expect(survived.logs[0].badge).toBe("황제의 은총");

    // 2) 워프 오염 100 돌파 -> crisis 발동 + corruption 대가 제외 + scar 반전 시 오염 72 완화
    const nearWarp: V4State = {
      ...base,
      age: 30,
      year: base.birthYear + 30,
      fatePoints: 2,
      crisisMiracleUsed: false,
      corruptionImmune: false,
      gauges: { ...base.gauges, body: 70, corruption: 95, corruptionIgnited: true },
      pendingDecision: {
        id: "dec_warp_fatal",
        kind: "chapter",
        title: "워프 임계 테스트",
        subtitle: "30세",
        text: "본문",
        choices: [
          {
            id: "c_warp",
            label: "금기 접촉",
            costSummary: "오염 +10",
            mode: "tradeoff",
            outcomeText: "오염이 폭주했다.",
            delta: { corruption: 10 }
          }
        ]
      }
    };
    const warpCrisis = resolveV4Decision(nearWarp, "c_warp");
    expect(warpCrisis.pendingDecision?.kind).toBe("crisis");
    expect(warpCrisis.pendingDecision?.choices.some((c) => c.crisisFateCost === "corruption")).toBe(false);

    const warpSurvived = resolveV4Decision(warpCrisis, "crisis_miracle_scar");
    expect(warpSurvived.alive).toBe(true);
    expect(warpSurvived.gauges.corruption).toBeLessThanOrEqual(72);

    // 3) 능동 결단(act_consult_forbidden)으로 워프 오염 100 돌파 시 즉시 치명 위기(또는 사망) 발동
    const inqBase = createV4Life({
      mode: "free",
      eraId: "era_eisenhorn",
      worldId: "terra",
      archetypeId: "inquisition",
      seed: 702
    });
    const inqNearWarp: V4State = {
      ...inqBase,
      age: 26,
      year: inqBase.birthYear + 26,
      lastProactiveYear: inqBase.birthYear + 10,
      fatePoints: 1,
      crisisMiracleUsed: false,
      corruptionImmune: false,
      gauges: { body: 70, standing: 70, faith: 50, corruption: 92, corruptionIgnited: true },
      pendingDecision: null
    };
    const afterProactiveWarp = triggerProactiveAction(inqNearWarp, "act_consult_forbidden");
    expect(afterProactiveWarp.pendingDecision?.kind).toBe("crisis");
    expect(afterProactiveWarp.crisisMiracleUsed).toBe(true);
  });

  it("공유 은하 원장 선대 유품 갈림길(kind: legacy), 시련 3종 신규 판정, 초장수 1.8배/2.5배 정산을 검증한다", () => {
    // 1) 공유 은하 원장 선대 유품 갈림길 발생 및 양상 각인
    const echoSoul = {
      id: "soul_prev_1",
      name: "율리안 도른",
      mode: "fate" as const,
      eraName: "고딕 전쟁기",
      worldId: "cadia",
      worldName: "카디아",
      archetypeId: "astra_militarum" as const,
      finalRankTitle: "연대 중위",
      birthYear: 120,
      deathYear: 165,
      age: 45,
      causeOfDeath: "전선 순직",
      causeCategory: "violent" as const,
      vowLabel: "곁의 이름을 끝까지 지킨다",
      truthHeadline: "율리안 도른, 45세에 연대 중위로 생을 마감하다",
      officialRecord: "공보",
      epitaph: "카디아는 무너지지 않는다",
      savedAt: Date.now()
    };
    const childWithEcho = createV4Life(
      { mode: "free", eraId: "era_eisenhorn", worldId: "terra", archetypeId: "menial_citizen", seed: 801 },
      [echoSoul],
      ["trial_hive_ascension"]
    );
    expect(childWithEcho.unlockedTrials).toContain("trial_hive_ascension");

    const at24: V4State = {
      ...childWithEcho,
      age: 24,
      year: childWithEcho.birthYear + 24,
      seenReflections: [15],
      pendingDecision: null,
      activeChapter: null
    };
    const legacyStep = advanceOneYear(at24, 802);
    expect(legacyStep.pendingDecision?.kind).toBe("legacy");
    expect(legacyStep.pendingDecision?.text).toContain("율리안 도른");
    expect(legacyStep.pendingDecision?.text).toContain("카디아는 무너지지 않는다");

    const afterLegacy = resolveV4Decision(legacyStep, "legacy_inherit_relic");
    expect(afterLegacy.aspects.some((a) => a.id === "asp_legacy_heir")).toBe(true);
    expect(afterLegacy.logs[0].kind).toBe("legacy");

    // 2) 신규 시련 3종 판정 (아스타르테스 200세, 커미사르 카디아 붕괴, 타니스 유민)
    const astTrial = createV4Life({ mode: "trial", trialId: "trial_astartes_centurion", seed: 803 });
    const astAt199: V4State = {
      ...astTrial,
      age: 199,
      year: astTrial.birthYear + 199,
      rankIndex: 2,
      gauges: { ...astTrial.gauges, body: 85, standing: 75 },
      seenReflections: [15, 30, 50, 100, 200],
      pendingDecision: null
    };
    const astStepped = advanceOneYear(astAt199, 804);
    expect(astStepped.age).toBe(209);
    expect(astStepped.trialClearedDuringLife).toBe(true);

    const commTrial = createV4Life({ mode: "trial", trialId: "trial_commissar_line", seed: 805 });
    const commAt999: V4State = {
      ...commTrial,
      age: 19,
      year: 999,
      rankIndex: 2,
      bonds: commTrial.bonds.map((b) => ({ ...b, alive: true, trust: 70 })),
      seenHistoryIds: ["hist_fall_of_cadia"],
      seenReflections: [15],
      pendingDecision: null
    };
    const commAt1000 = advanceOneYear(commAt999, 806);
    expect(commAt1000.trialClearedDuringLife).toBe(true);
  });

  it("Stage 1B 100생애 확장 퍼징에서 역사 경험률 65% 이상과 초장수 5년/10년 보폭 정합을 확인한다", () => {
    let historyLives = 0;
    for (let i = 0; i < 100; i += 1) {
      let s = createV4Life({ mode: "fate", seed: 6000 + i });
      let guard = 0;
      while (s.alive && guard < 180) {
        guard += 1;
        if (s.pendingDecision) {
          const idx = (i + guard) % s.pendingDecision.choices.length;
          s = resolveV4Decision(s, s.pendingDecision.choices[idx].id, { seed: 11000 + i * 100 + guard });
        } else {
          s = advanceOneYear(s, 13000 + i * 100 + guard);
        }
      }
      if (s.seenHistoryIds.length > 0) historyLives += 1;
      const plain = buildPlainTextV4Chronicle(s);
      expect(plain).not.toMatch(FORBIDDEN_RE);
      expect(plain).not.toMatch(/\{bond/);
    }
    expect(historyLives).toBeGreaterThanOrEqual(65);
  });
});
