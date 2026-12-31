import type { ChapterScenario } from "../../types";
import { V4_CHAPTERS_STAGE1A } from "../chaptersStage1A";
import { V4_CHAPTERS_CHILD_MENIAL } from "./childhoodAndMenial";
import { V4_CHAPTERS_INQ_ASTARTES } from "./inquisitionAndAstartes";
import { V4_CHAPTERS_MILITARUM_SCHOLA } from "./militarumAndSchola";

export const V4_CHAPTERS_ALL: ChapterScenario[] = [
  ...V4_CHAPTERS_STAGE1A,
  ...V4_CHAPTERS_CHILD_MENIAL,
  ...V4_CHAPTERS_MILITARUM_SCHOLA,
  ...V4_CHAPTERS_INQ_ASTARTES
];
