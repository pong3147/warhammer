import type { AptitudeRank } from "../types";

export function hasBatchim(word: string): boolean {
  if (!word) return false;
  const trimmed = word.trim();
  for (let i = trimmed.length - 1; i >= 0; i -= 1) {
    const code = trimmed.charCodeAt(i);
    if (code >= 0xac00 && code <= 0xd7a3) {
      return (code - 0xac00) % 28 !== 0;
    }
    if (code >= 0x30 && code <= 0x39) {
      const digit = trimmed[i];
      return digit === "0" || digit === "1" || digit === "3" || digit === "6" || digit === "7" || digit === "8";
    }
  }
  return false;
}

export type JosaPair = "은/는" | "이/가" | "을/를" | "와/과" | "으로/로" | "와의/과의";

export function josa(word: string, pair: JosaPair): string {
  const b = hasBatchim(word);
  if (pair === "은/는") return `${word}${b ? "은" : "는"}`;
  if (pair === "이/가") return `${word}${b ? "이" : "가"}`;
  if (pair === "을/를") return `${word}${b ? "을" : "를"}`;
  if (pair === "와/과") return `${word}${b ? "과" : "와"}`;
  if (pair === "와의/과의") return `${word}${b ? "과의" : "와의"}`;
  if (pair === "으로/로") {
    const trimmed = word.trim();
    const lastChar = trimmed[trimmed.length - 1] || "";
    const last = trimmed.charCodeAt(trimmed.length - 1);
    const isRieulHangul = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 === 8;
    const isRieulDigit = lastChar === "1" || lastChar === "7" || lastChar === "8";
    return `${word}${!b || isRieulHangul || isRieulDigit ? "로" : "으로"}`;
  }
  return word;
}

export function formatImperialYear(year: number): string {
  if (year >= 1000) {
    const m42 = year - 1000;
    return `${String(m42).padStart(3, "0")}.M42`;
  }
  return `${String(Math.max(1, year)).padStart(3, "0")}.M41`;
}

export function formatYearSpan(startYear: number, endYear: number): string {
  if (endYear <= startYear) return formatImperialYear(startYear);
  return `${formatImperialYear(startYear)}~${formatImperialYear(endYear)}`;
}

export function getAptitudeRank(points: number): AptitudeRank {
  if (points >= 85) return 4;
  if (points >= 60) return 3;
  if (points >= 35) return 2;
  if (points >= 15) return 1;
  return 0;
}

export function formatCohortSurvival(age: number, worldId: string): { survived: number; topPct: number } {
  const harshMult =
    worldId === "krieg" || worldId === "catachan" || worldId === "necromunda"
      ? 1.35
      : worldId === "cadia" || worldId === "armageddon" || worldId === "baal"
        ? 1.18
        : worldId === "macragge" || worldId === "generic_paradise"
          ? 0.72
          : 1.0;

  const baseDecay = Math.exp(-Math.pow(Math.max(1, age) / 48, 1.45) * harshMult);
  const ratio = Math.max(0.0005, Math.min(0.92, baseDecay));
  const survived = Math.max(50, Math.round(1_000_000 * ratio));
  const topPct = Math.max(0.1, Math.min(99, Number((ratio * 100).toFixed(1))));
  return { survived, topPct };
}
