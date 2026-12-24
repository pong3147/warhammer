import {
  computeBodyClass,
  computeLifeChapterLabel,
  formatRollOutcomeLabel
} from "../engine/formatters.js";
import type {
  CharacterSummaryState,
  ChronicleEngineView,
  GameDataBundle,
  GameState,
  LogEntry
} from "../components/game/types";

export type ChronicleExportScope = "highlights" | "all" | "major" | "chronicle";

export const CHRONICLE_SCOPE_LABELS: Record<ChronicleExportScope, string> = {
  highlights: "핵심 전기",
  all: "전체 기록",
  major: "중대 기록",
  chronicle: "일상 기록"
};

export function isHighlightLogEntry(l: LogEntry): boolean {
  return Boolean(
    l.isHighlight ||
      l.kind === "birth" ||
      l.kind === "career" ||
      l.kind === "death" ||
      (typeof l.badge === "string" &&
        (l.badge.includes("역사") ||
          l.badge.includes("챕터") ||
          l.badge.includes("직군") ||
          l.badge.includes("진로") ||
          l.badge === "전역 정박" ||
          l.badge.includes("복리") ||
          l.badge.includes("도약") ||
          l.badge.includes("상흔")))
  );
}

export function filterChronicleLogs(logs: LogEntry[], scope: ChronicleExportScope): LogEntry[] {
  const isDaily = (l: LogEntry) =>
    l.kind === "chronicle" || l.kind === "chronicle-grim" || Boolean(l.isAutoResolvedEvent);
  if (scope === "highlights") return logs.filter(isHighlightLogEntry);
  if (scope === "chronicle") return logs.filter(isDaily);
  if (scope === "major") return logs.filter((l) => !isDaily(l));
  return logs;
}

export function getLifeChapter(
  age: number,
  entry?: LogEntry | null,
  state?: CharacterSummaryState | null,
  engine?: ChronicleEngineView | null
): string {
  if (entry && typeof entry.lifeChapter === "string" && entry.lifeChapter.trim().length > 0) {
    return entry.lifeChapter.trim();
  }
  const career = state && engine ? engine.getCareer(state.careerId) : null;
  const bodyClass = state ? computeBodyClass(state, career) : "mortal";
  const lifeExpectancy =
    state && engine && typeof engine.computeLifeExpectancy === "function"
      ? engine.computeLifeExpectancy(state)
      : 70;
  const rejCount =
    state && typeof (state as GameState).rejuvenatCount === "number"
      ? (state as GameState).rejuvenatCount || 0
      : 0;
  return computeLifeChapterLabel(age, {
    lifeRatio: age / Math.max(1, lifeExpectancy),
    lifeExpectancy,
    bodyClass,
    rejuvenatCount: rejCount
  });
}

export interface LifeChapterGroup {
  id: string;
  title: string;
  items: LogEntry[];
}

export function groupLogsByLifeChapter(
  logsNewestFirst: LogEntry[],
  order: "asc" | "desc",
  state?: CharacterSummaryState | null,
  engine?: ChronicleEngineView | null
): LifeChapterGroup[] {
  const ascLogs = [...logsNewestFirst].reverse();
  const rawGroups: { baseTitle: string; items: LogEntry[] }[] = [];
  let current: { baseTitle: string; items: LogEntry[] } | null = null;

  for (const item of ascLogs) {
    const baseTitle = getLifeChapter(item.age, item, state, engine);
    if (!current || current.baseTitle !== baseTitle) {
      current = { baseTitle, items: [] };
      rawGroups.push(current);
    }
    current.items.push(item);
  }

  const numbered: LifeChapterGroup[] = rawGroups.map((grp, idx) => {
    const title = grp.baseTitle.startsWith("제") ? grp.baseTitle : `제${idx + 1}장 · ${grp.baseTitle}`;
    return {
      id: `chron-chap-${idx}`,
      title,
      items: order === "desc" ? [...grp.items].reverse() : grp.items
    };
  });

  return order === "desc" ? numbered.reverse() : numbered;
}

export interface PlainTextChronicleOptions {
  filter?: ChronicleExportScope;
}

export function buildPlainTextChronicle(
  charState: GameState | null,
  engine: ChronicleEngineView,
  data: Pick<GameDataBundle, "TIMELINE">,
  options?: PlainTextChronicleOptions
): string {
  if (!charState) return "";
  const scope: ChronicleExportScope = options?.filter || "all";
  const homeWorld = engine.getWorld(charState.homeWorldId);
  const curWorld = engine.getWorld(charState.worldId);
  const origin = engine.getOrigin(charState.originId);
  const trait = engine.getTrait
    ? engine.getTrait(charState.traitId)
    : { id: charState.traitId, name: charState.traitId };
  const chap = charState.chapterId ? engine.getChapter(charState.chapterId) : null;
  const grade = charState.finalGrade || (!charState.alive ? engine.evaluateLifeGrade(charState) : null);

  const lines: string[] = [];
  const scopeTitle = CHRONICLE_SCOPE_LABELS[scope] || "전체 기록";
  lines.push(`1 / QUADRILLION : IMPERIALIS VITA — 제국 생애 기록서 (${scopeTitle})`);
  lines.push("");
  lines.push("[생애 요약]");
  lines.push(`이름: ${charState.name} (${charState.gender === "male" ? "남성" : "여성"})${charState.difficulty === "grimdark" ? " [그림다크 모드]" : ""}`);
  lines.push(`신분·직책: ${engine.getCareerDisplayTitle(charState)}`);
  if (chap) lines.push(`소속 챕터: ${chap.name} ("${chap.battleCry}")`);
  lines.push(
    `생애 기간: ${engine.formatImperialYear(charState.birthYear)} ~ ${engine.formatImperialDate(charState.year, charState.quarter)} (${charState.age}세 · ${charState.alive ? "생존" : "사망"})`
  );
  lines.push(`출생 행성: ${homeWorld.name} / 최종 행성: ${curWorld.name}`);
  lines.push(`출생 신분: ${origin.name} / 선천 자질: ${trait.name}`);
  lines.push(`생명력: ${charState.wounds}/${charState.maxWounds} | 황제 신앙: ${charState.faith}/100 | 워프 오염: ${charState.corruption}/100`);
  const alignInfo = engine.getAlignmentInfo(charState);
  lines.push(`도덕 성향: ${alignInfo.fullLabel} (${alignInfo.detail})`);
  const statStr = Object.values(engine.STAT_META)
    .map((m) => `${m.name} ${Math.round(charState.stats[m.key] || 0)}`)
    .join(" · ");
  lines.push(`8대 특성치: ${statStr}`);
  const careerTrail = (charState.careerHistory || [charState.careerId])
    .filter((id: string) => id && id !== "child")
    .map((id: string) => engine.getCareer(id).name);
  if (careerTrail.length > 0) lines.push(`거쳐 온 진로: ${careerTrail.join(" · ")}`);

  const visited = (charState.visitedWorlds || [charState.homeWorldId])
    .map((id: string) => engine.getWorld(id).name)
    .join(", ");
  lines.push(`방문 행성: ${visited}`);

  if ((charState.metCharacters || []).length > 0) {
    const names = (charState.metCharacters || [])
      .map((id: string) => engine.getCharacter(id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map((c) => c.name)
      .join(", ");
    lines.push(`조우한 네임드 인물: ${names}`);
  }
  if ((charState.seenTimeline || []).length > 0) {
    const tls = (charState.seenTimeline || [])
      .map((id: string) => data.TIMELINE.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => `${engine.formatImperialYear(t.year)} ${t.title}`)
      .join(", ");
    lines.push(`목격한 역사 대사건: ${tls}`);
  }
  if ((charState.tags || []).length > 0) {
    lines.push(
      `보유 이력: ${charState.tags
        .map((t: string) =>
          engine.formatBondTagLabel
            ? engine.formatBondTagLabel(t, charState.bonds, engine.TAG_LABELS, "paren")
            : (engine.TAG_LABELS && engine.TAG_LABELS[t]) || t
        )
        .join(", ")}`
    );
  }
  const deceasedBonds = charState.deceasedBonds || {};
  const activeTagSet = new Set(charState.tags || []);
  const fallenComradeName =
    activeTagSet.has("bond_fallen_comrade") && typeof charState.bonds?.bond_fallen_comrade === "string"
      ? charState.bonds.bond_fallen_comrade.trim()
      : "";
  const deceasedPairs = Object.entries(deceasedBonds)
    .filter(([slot, name]) => {
      if (activeTagSet.has(slot) || typeof name !== "string") return false;
      const trimmed = name.trim();
      if (!trimmed) return false;
      if (fallenComradeName && trimmed === fallenComradeName) return false;
      return true;
    })
    .map(([slot, name]) => `${(engine.TAG_LABELS && engine.TAG_LABELS[slot]) || slot}(${(name as string).trim()})`);
  if (deceasedPairs.length > 0) {
    lines.push(`영면한 인연: ${deceasedPairs.join(", ")}`);
  }
  const scars = typeof engine.getPermanentScars === "function" ? engine.getPermanentScars(charState) : [];
  if (scars.length > 0) {
    lines.push(`영구 상흔: ${scars.map((s) => s.name).join(", ")}`);
  }
  if (Array.isArray(charState.completedCampaigns) && charState.completedCampaigns.length > 0) {
    lines.push(`참전 전역: ${charState.completedCampaigns.map((c) => `${c.title}(${c.outcome})`).join(", ")}`);
  }
  if (grade) {
    lines.push("");
    lines.push("[최종 부고 및 평결]");
    lines.push(`최종 부고: ${grade.rank} — ${grade.title}`);
    lines.push(`사인: ${charState.deathCause}`);
    lines.push(`평결: ${grade.verdict}`);
    if (grade.officialRecord) {
      lines.push(`제국 공식 기록서: ${grade.officialRecord}`);
    }
  }

  const filtered = filterChronicleLogs(charState.logs || [], scope);
  const truncatedNote =
    scope === "all" && (charState.logs || []).length >= 2400
      ? " · 보존 상한 2,400건 도달(일부 중반기 일상 기록 생략됨)"
      : "";
  lines.push("");
  lines.push(`[${scopeTitle} 연대기 — 출생순 · 총 ${filtered.length}건${truncatedNote}]`);

  const chapters = groupLogsByLifeChapter(filtered, "asc", charState, engine);
  for (const chapter of chapters) {
    lines.push("");
    lines.push(`[${chapter.title}]`);
    for (const item of chapter.items) {
      const badge = item.badge
        ? item.eventTitle
          ? ` [${item.badge}: ${item.eventTitle}]`
          : ` [${item.badge}]`
        : item.eventTitle
        ? ` [${item.eventTitle}]`
        : "";
      const roll = item.meta
        ? ` (d100 ${item.meta.roll}/${item.meta.target} ${formatRollOutcomeLabel(item.meta)})`
        : "";
      const isChoiceEntry = Boolean(item.eventTitle || item.eventPremise || item.choiceSummary);

      lines.push("");
      if (isChoiceEntry) {
        lines.push(`${item.year}, ${item.age}세${badge}`);
        if (item.eventPremise) lines.push(`상황: ${item.eventPremise}`);
        if (item.choiceSummary) lines.push(`선택: "${item.choiceSummary}"${roll}`);
        else if (roll) lines.push(`판정:${roll}`);
        lines.push(`결과: ${item.text}`);
      } else {
        lines.push(`${item.year}, ${item.age}세${badge}${roll}`);
        lines.push(item.text);
      }
      if (item.deltaText) lines.push(`변화: ${item.deltaText}`);
    }
  }
  lines.push("");
  return lines.join("\n");
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
