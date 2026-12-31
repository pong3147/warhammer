import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import V4App from "../src/v4/components/V4App";
import {
  advanceOneYear,
  buildPlainTextV4Chronicle,
  createV4Life,
  resolveV4Decision,
  triggerProactiveAction
} from "../src/v4/engine/v4Engine";
import { computeMyImperiumStats, loadV4Hall, saveV4SoulToHall } from "../src/v4/lib/v4Storage";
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
});
