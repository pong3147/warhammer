import { fireEvent } from "@testing-library/react";
import { CORE_DATA } from "../src/data/core/index.js";
import { EVENTS, CHRONICLES } from "../src/data/narrative.js";
import { createImperiumEngine } from "../src/engine/createEngine.js";

export const FULL_DATA = { ...CORE_DATA, EVENTS, CHRONICLES };
export const realEngine = createImperiumEngine(FULL_DATA);

export function startCustomCharacter(container: HTMLElement) {
  fireEvent.change(container.querySelector("#sel-era")!, { target: { value: "armageddon" } });
  fireEvent.change(container.querySelector("#sel-world")!, { target: { value: "cadia" } });
  fireEvent.change(container.querySelector("#sel-origin")!, { target: { value: "imperial_citizen" } });
  fireEvent.change(container.querySelector("#sel-trait")!, { target: { value: "none" } });
  fireEvent.change(container.querySelector("#sel-gender")!, { target: { value: "male" } });
  fireEvent.change(container.querySelector("#inp-name")!, { target: { value: "포커스검증병" } });
  fireEvent.click(container.querySelector("#btn-start-custom")!);
}

export const MOCK_EVENTS = [
  {
    id: "ev_s26_test_basic",
    title: "방벽의 사수",
    category: "전선 시련",
    weight: 40,
    req: { minAge: 6 },
    text: "적이 성벽 아래로 몰려든다.",
    choices: [
      {
        label: "[의지 판정] 끝까지 방벽을 지킨다",
        effect: { text: "방벽을 지켜 냈다.", stats: { WP: 2 }, addTags: ["met_guilliman"] }
      }
    ]
  },
  {
    id: "ev_s26_test_guilliman_followup",
    title: "프라이마크의 전령",
    category: "네임드 후속",
    weight: 100,
    once: true,
    req: { allTags: ["met_guilliman"] },
    text: "길리먼과 친견했던 이력이 호출되었다.",
    choices: [
      { label: "명령을 받든다", effect: { text: "전령의 문서를 접수했다.", stats: { Inf: 2 } } }
    ]
  }
];

export const MOCK_CHRONICLES = [
  {
    id: "ch_s26_test_daily",
    priority: 1,
    badge: "제국 일상",
    req: { minAge: 0 },
    text: "고요한 하루가 지나갔다."
  },
  {
    id: "ch_s26_test_guilliman_mem",
    priority: 3,
    badge: "전설 회상",
    req: { allTags: ["met_guilliman"] },
    text: "길리먼을 친견했던 날의 기억이 떠올랐다."
  }
];

export function createTestRuntime() {
  const data = {
    ...CORE_DATA,
    EVENTS: MOCK_EVENTS,
    CHRONICLES: MOCK_CHRONICLES
  };
  return { data, engine: createImperiumEngine(data) };
}
