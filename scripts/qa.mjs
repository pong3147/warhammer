#!/usr/bin/env node
/**
 * 1 / QUADRILLION : IMPERIALIS VITA — 상설 자동 QA 검증 스위트 (ESM · Node.js 22+)
 * AGENTS.md 6장 7대 게이트, 워해머 40k 개념 사전(GLOSSARY) 무결성, 정적 접근성 규칙,
 * 프로덕션 dist/ 번들 격리(Gate 8) 및 심층 밸런스를 검증한다.
 * 실행:
 *   node scripts/qa.mjs                  # 기본 6대 게이트 + 300생애 시뮬레이션 (5초점 x 60)
 *   node scripts/qa.mjs --deep           # 6대 게이트 + Gate 7(전직 그래프 모순 · 전수 합성 도달성 · 1,500생애 심층 감사)
 *   node scripts/qa.mjs --check-dist     # 기본 게이트 + Gate 8(dist/ 번들 격리 · SSR 카드 수량 검증)
 *   node scripts/qa.mjs --only-dist      # 빌드 직후 Gate 8(dist/ 번들 격리 · SSR 카드 수량)만 고속 검증
 *   node scripts/qa.mjs --deep --lives=N # --deep 정적 감사 + 초점당 N생애(총 6xN생애) 맞춤형 밸런스 감사
 */
import fs from "node:fs";
import path from "node:path";
import { collectDirFiles, loadNodeImperiumRuntime, ROOT } from "./_loadNodeData.mjs";
import {
  CAREER_TREE_GLOSSARY,
  CONTEXTUAL_GLOSSARY_LABELS,
  ORIGIN_GLOSSARY,
  TRAIT_GLOSSARY
} from "../src/lib/contextualGlossary.js";
import { CORE_DATA } from "../src/data/core/index.js";
import { GLOSSARY_TERMS } from "../src/data/glossary.js";
import { SUPPORTED_REQ_KEYS } from "../src/engine/reqEvaluator.js";
import { SUPERSEDE_TAG_RULES } from "../src/engine/narrativeMemory.js";
import { runDistBundleGate } from "./qa/distGate.mjs";
import { runPersonaAuditGate } from "./qa/personaGate.mjs";
import { runCareerAuditGate } from "./qa/careerGate.mjs";
import { runStageRegressionGateS17To23 } from "./qa/regressionGate_s17_23.mjs";
import { runStageRegressionGateS24To27 } from "./qa/regressionGate_s24_27.mjs";
import { runV2Phase1BRegressionGate } from "./qa/regressionGate_v2_p1b.mjs";
import { runV2Phase2RegressionGate } from "./qa/regressionGate_v2_p2.mjs";
import { runV2Phase3Gate } from "./qa/phase3Gate.mjs";
import { runV3Phase2RegressionGate } from "./qa/regressionGate_v3_p2.mjs";
import { runCoherenceGate } from "./qa/coherenceGate.mjs";

const DEEP_MODE = process.argv.includes("--deep");
const CHECK_DIST = process.argv.includes("--check-dist");
const ONLY_DIST = process.argv.includes("--only-dist");
const livesFlag = process.argv.find((a) => a.startsWith("--lives="));
const CUSTOM_LIVES_PER_FOCUS = livesFlag ? Math.max(10, parseInt(livesFlag.split("=")[1], 10) || 0) : 0;
const readRel = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

const errors = [];
const warnings = [];
const fail = (gate, msg) => errors.push(`[Gate ${gate}] ${msg}`);

if (ONLY_DIST) {
  console.log("=== 1 / QUADRILLION : IMPERIALIS VITA — Gate 8 Production dist/ Bundle Isolation Check ===");
  runDistBundleGate({ rootDir: ROOT, readRel, fail, coreData: CORE_DATA, glossaryTerms: GLOSSARY_TERMS });
  console.log(`\n=== DIST CHECK SUMMARY: ${errors.length} ERRORS ===`);
  if (errors.length) {
    errors.forEach((e) => console.error("  ERROR: " + e));
    process.exit(1);
  }
  console.log("GATE 8 (PRODUCTION DIST BUNDLE ISOLATION & SSR) PASSED WITH 0 ERRORS.");
  process.exit(0);
}

console.log(
  `=== 1 / QUADRILLION : IMPERIALIS VITA — QA Regression Suite (ESM)${DEEP_MODE ? " [DEEP MODE]" : ""} ===`
);

// ============================================================================
// Gate 1: ESM 데이터 로드 · 파일 크기 상한 · CSS 검증
// ============================================================================
const runtime = await loadNodeImperiumRuntime();
const { DATA, Engine, coreFiles, eventFiles, chronFiles, eventSourceByIndex, chronSourceByIndex } = runtime;
const engineFiles = collectDirFiles("src/engine", [".js"]);
const v4SourceFiles = collectDirFiles("src/v4", [".ts", ".tsx"]);
const v4StyleFiles = collectDirFiles("src/v4/styles", [".css"]);
const qaScriptFiles = collectDirFiles("scripts", [".mjs"]);
const testSuiteFiles = collectDirFiles("tests", [".ts", ".tsx"]);
const styleFiles = collectDirFiles("src/styles", [".css"]);

if (coreFiles.length === 0) fail(1, `No core data files found under ${path.join(ROOT, "src/data/core")}`);
if (eventFiles.length === 0 || DATA.EVENTS.length === 0) fail(1, `No event data loaded (files=${eventFiles.length}, events=${DATA.EVENTS.length})`);
if (chronFiles.length === 0 || DATA.CHRONICLES.length === 0) fail(1, `No chronicle data loaded (files=${chronFiles.length}, chronicles=${DATA.CHRONICLES.length})`);
if (engineFiles.length === 0) fail(1, `No engine files found under ${path.join(ROOT, "src/engine")}`);
if (styleFiles.length === 0 || !styleFiles.includes("src/styles/global.css")) {
  fail(1, `Missing required stylesheet src/styles/global.css (ROOT=${ROOT}, styleFiles=${styleFiles.length})`);
}

// Stage 19-D3 / Stage 27 / Stage 28 unified size discipline: core/events/engine/scripts/tests = 110KB·2200L hard cap (95KB·1950L warn); chronicles & styles = 70KB·1400L (58KB·1200L warn)
const STD_MAX_KB = 110;
const STD_MAX_LINES = 2200;
const STD_WARN_KB = 95;
const STD_WARN_LINES = 1950;
const CHRON_MAX_KB = 70;
const CHRON_MAX_LINES = 1400;
const CHRON_WARN_KB = 58;
const CHRON_WARN_LINES = 1200;
const CSS_MAX_KB = 70;
const CSS_MAX_LINES = 1400;
const CSS_WARN_KB = 58;
const CSS_WARN_LINES = 1200;
let maxEvKB = 0;
let maxChKB = 0;
let maxCoreKB = 0;
let maxEngineKB = 0;
let maxQaTestKB = 0;
let maxCssKB = 0;

for (const s of [...coreFiles, "src/data/glossary.js", ...eventFiles, ...chronFiles, ...engineFiles, ...v4SourceFiles, ...qaScriptFiles, ...testSuiteFiles]) {
  if (!fs.existsSync(path.join(ROOT, s))) continue;
  const rawSrc = readRel(s);
  const kb = Buffer.byteLength(rawSrc, "utf8") / 1024;
  const lineCount = rawSrc.split("\n").length;
  if (s.startsWith("src/data/chronicles/")) {
    if (kb > maxChKB) maxChKB = kb;
    if (kb > CHRON_MAX_KB || lineCount > CHRON_MAX_LINES) {
      fail(1, `Chronicle file exceeds 70KB/1400L limit: ${s} (${kb.toFixed(1)}KB, ${lineCount} lines)`);
    } else if (kb >= CHRON_WARN_KB || lineCount >= CHRON_WARN_LINES) {
      warnings.push(`Near-limit chronicle file ${s} (${kb.toFixed(1)}KB, ${lineCount} lines / limit 70KB·1400L)`);
    }
  } else {
    let kindLabel = "file";
    if (s.startsWith("src/engine/")) {
      if (kb > maxEngineKB) maxEngineKB = kb;
      kindLabel = "engine";
    } else if (s.startsWith("src/data/core/") || s === "src/data/glossary.js") {
      if (kb > maxCoreKB) maxCoreKB = kb;
      kindLabel = s === "src/data/glossary.js" ? "glossary" : "core";
    } else if (s.startsWith("src/data/events/")) {
      if (kb > maxEvKB) maxEvKB = kb;
      kindLabel = "event";
    } else if (s.startsWith("scripts/") || s.startsWith("tests/")) {
      if (kb > maxQaTestKB) maxQaTestKB = kb;
      kindLabel = s.startsWith("scripts/") ? "script" : "test";
    }
    if (kb > STD_MAX_KB || lineCount > STD_MAX_LINES) {
      fail(1, `${kindLabel} file exceeds unified 110KB/2200L limit: ${s} (${kb.toFixed(1)}KB, ${lineCount} lines)`);
    } else if (kb >= STD_WARN_KB || lineCount >= STD_WARN_LINES) {
      warnings.push(`Near-limit ${kindLabel} file ${s} (${kb.toFixed(1)}KB, ${lineCount} lines / limit 110KB·2200L)`);
    }
  }
}

for (const cssRel of [...styleFiles, ...v4StyleFiles]) {
  const cssSrc = readRel(cssRel);
  const kb = Buffer.byteLength(cssSrc, "utf8") / 1024;
  const lineCount = cssSrc.split("\n").length;
  if (kb > maxCssKB) maxCssKB = kb;
  if (/@import\s+(?:url\(|["'])/i.test(cssSrc)) {
    fail(1, `Blocking @import present in ${cssRel} (use Astro ESM import in BaseLayout.astro or <link>)`);
  }
  if (kb > CSS_MAX_KB || lineCount > CSS_MAX_LINES) {
    fail(1, `Stylesheet exceeds 70KB/1400L limit: ${cssRel} (${kb.toFixed(1)}KB, ${lineCount} lines)`);
  } else if (kb >= CSS_WARN_KB || lineCount >= CSS_WARN_LINES) {
    warnings.push(`Near-limit stylesheet ${cssRel} (${kb.toFixed(1)}KB, ${lineCount} lines / limit 70KB·1400L)`);
  }
}

// Stage 29-D (B-2): BaseLayout.astro CSS domain import completeness & cascade order assertion
{
  const baseLayoutRel = "src/layouts/BaseLayout.astro";
  const baseLayoutSrc = readRel(baseLayoutRel);
  const importedCss = [...baseLayoutSrc.matchAll(/import\s+["']\.\.\/styles\/([^"']+\.css)["']\s*;/g)].map(
    (m) => `src/styles/${m[1]}`
  );
  const importedSet = new Set(importedCss);
  for (const cssRel of styleFiles) {
    if (!importedSet.has(cssRel)) {
      fail(1, `Stylesheet ${cssRel} is not ESM-imported in ${baseLayoutRel}`);
    }
  }
  if (importedCss[0] !== "src/styles/global.css") {
    fail(1, `CSS cascade order violated in ${baseLayoutRel}: expected src/styles/global.css first, got "${importedCss[0] || "none"}"`);
  }
}

console.log(
  `[Gate 1] ESM data verified (${coreFiles.length} core, ${eventFiles.length} events, ${chronFiles.length} chronicles, ${engineFiles.length} engine, ${styleFiles.length} styles, ${qaScriptFiles.length} scripts, ${testSuiteFiles.length} tests, glossary=${DATA.GLOSSARY_TERMS.length}; ` +
  `maxCore=${maxCoreKB.toFixed(1)}KB, maxEngine=${maxEngineKB.toFixed(1)}KB, maxEv=${maxEvKB.toFixed(1)}KB, maxCh=${maxChKB.toFixed(1)}KB, maxCss=${maxCssKB.toFixed(1)}KB, maxQaTest=${maxQaTestKB.toFixed(1)}KB).`
);

// ============================================================================
// Gate 2: Astro/React 소스 정적 접근성 불변식 검증
// ============================================================================
const uiFiles = [
  ...collectDirFiles("src/layouts", [".astro"]),
  ...collectDirFiles("src/pages", [".astro"]),
  ...collectDirFiles("src/components", [".tsx", ".ts", ".jsx", ".js"])
];

let srLiveCount = 0;
if (uiFiles.length === 0) {
  fail(2, `No Astro/React UI files found under ${path.join(ROOT, "src")} (ROOT=${ROOT})`);
}
const simEngineNames = engineFiles
  .map((p) => path.basename(p, ".js"))
  .filter((name) => name !== "formatters")
  .sort();
const simEnginePattern = simEngineNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
const FORBIDDEN_STATIC_ENGINE_RE = new RegExp(`\\bfrom\\s+["'][^"']*\\/engine\\/(?:${simEnginePattern})\\.js["']`);
const FORBIDDEN_DYNAMIC_ENGINE_RE = new RegExp(`\\bimport\\s*\\(\\s*["'][^"']*\\/engine\\/(?:${simEnginePattern})\\.js["']\\s*\\)`);
for (const f of uiFiles) {
  const src = readRel(f);
  // Single-letter keyboard shortcut ban (only Escape allowed)
  if (/addEventListener\s*\(\s*["']keydown["']/.test(src) || /onKeyDown/.test(src)) {
    const keyMatches = [...src.matchAll(/\.key\s*===\s*["']([^"']+)["']/g)].map((m) => m[1]);
    const badKeys = keyMatches.filter((k) => k.length === 1 && /[a-zA-Z]/.test(k));
    if (badKeys.length) {
      fail(2, `Forbidden single-letter key shortcut(s) in ${f}: ${badKeys.join(", ")}`);
    }
  }
  const liveMatches = src.match(/id=["']sr-live["']/g);
  if (liveMatches) srLiveCount += liveMatches.length;

  // Stage 19-D3 source-level static page engine isolation guard (catches tree-shaken named imports even after Rolldown minification)
  const isCodexOrGlossary =
    f.startsWith("src/pages/codex/") ||
    f.startsWith("src/pages/glossary/") ||
    f.startsWith("src/components/codex/") ||
    f.startsWith("src/components/glossary/");
  const isHall = f.startsWith("src/pages/hall/") || f.startsWith("src/components/hall/");
  if (isCodexOrGlossary && (FORBIDDEN_STATIC_ENGINE_RE.test(src) || FORBIDDEN_DYNAMIC_ENGINE_RE.test(src))) {
    fail(2, `Static Codex/Glossary file ${f} must not import simulation engine modules (use src/engine/formatters.js only)`);
  }
  if (isHall && FORBIDDEN_STATIC_ENGINE_RE.test(src)) {
    fail(2, `Hall file ${f} must not statically import simulation engine modules (only lazy dynamic import() of createEngine.js is allowed)`);
  }
}
if (srLiveCount === 0) {
  fail(2, "Missing #sr-live polite live region in src/ UI components");
}
// Stage 19-D1 static named spotlight a11y invariant (multi-line & attribute-order safe)
const activePanelPath = "src/components/game/ActiveEventPanel.tsx";
if (fs.existsSync(path.join(ROOT, activePanelPath))) {
  const apSrc = readRel(activePanelPath);
  const detailsMatch = apSrc.match(/<details\b[\s\S]*?>/g)?.find((tag) => /className=["'][^"']*\bnamed-spotlight\b/.test(tag));
  if (!detailsMatch) {
    fail(2, `${activePanelPath} missing <details className="named-spotlight"> element`);
  } else {
    if (/\bopen(?=\s|>|\/)/.test(detailsMatch) || /\bopen=\{true\}/.test(detailsMatch)) {
      fail(2, `${activePanelPath} hardcodes always-open named spotlight (must expand on first encounter and collapse on repeat encounter)`);
    }
    if (/\baria-label=/.test(detailsMatch)) {
      fail(2, `${activePanelPath} <details className="named-spotlight"> must not duplicate <summary> with aria-label`);
    }
  }
  const badgeMatch = apSrc.match(/<span\b[\s\S]*?>/g)?.find((tag) => /className=["'][^"']*\bev-badge\s+character\b/.test(tag));
  if (!badgeMatch || !/\baria-hidden=["']true["']/.test(badgeMatch)) {
    fail(2, `${activePanelPath} visual .ev-badge.character must carry aria-hidden="true" to avoid triple name announcement`);
  }
}
console.log(`[Gate 2] Static UI a11y & source import isolation verified (${uiFiles.length} Astro/React files, #sr-live declarations=${srLiveCount}).`);

// ============================================================================
// Gate 3: 나무위키 금지 구표기 · 장식 기호 금지 검사 (전 데이터 + 개념 사전 + UI)
// ============================================================================
const forbiddenTerms = [
  /어뎁투스/g,
  /아비테스/g,
  /어드미니스트라툼/g,
  /스콜라 프로게니움/g,
  /임페리움 상투스/g,
  /세그멘툼 퍼시피쿠스/g,
  /키카트릭스 말레딕툼/g,
  /배드압/g,
  /루그프트 휴론/g,
  /트라잔 발로리스/g,
  /워처스 액스/g,
  /로건 그림나르/g,
  /시기스문트/g,
  /라이온 엘'존슨/g,
  /더 록/g,
  /캣찬 데블/g,
  /스피드 프리크/g,
  /크리그 데스 코어/g,
  /발할란 빙하/g,
  /보스트로얀 장자/g,
  /타니스 제1유일/g,
  /오크\s*노브/g,
  /메가노브/g,
  /(?<![가-힣])노브(?=(?:가|를|는|와|의|들|[\s.,!?]))/g,
  /오피시오\s*어쌔시노룸/g,
  /나흐문트/g,
  /뮤니토룸/g,
  /어스쉐이커/g,
  /날나무/g,
  /\[(친교|사교|영향|근접)\s*판정\]/g,
  /이\(가\)/g,
  /은\(는\)/g,
  /\(으\)로/g,
  /승인\s+승인/g,
  /시련\]\s*시련/g
];
const forbiddenSymbols = /[★↗←✓↑↓]/g;

const scanFiles = [
  ...coreFiles,
  "src/data/glossary.js",
  ...eventFiles,
  ...chronFiles,
  ...engineFiles,
  ...v4SourceFiles,
  "src/lib/contextualGlossary.js",
  "src/lib/storage.ts",
  "src/lib/chronicleText.ts",
  ...uiFiles
].filter((f) => fs.existsSync(path.join(ROOT, f)));

for (const f of scanFiles) {
  const txt = readRel(f);
  for (const re of forbiddenTerms) {
    const m = txt.match(re);
    if (m) fail(3, `Forbidden spelling "${m[0]}" in ${f}`);
  }
  const sm = txt.match(forbiddenSymbols);
  if (sm) fail(3, `Forbidden decorative symbol "${[...new Set(sm)].join("")}" in ${f}`);
}

// Stage 29-A: Gate 3B Bond Placeholder Syntax Validator
{
  const validBondKeySet = new Set(Engine.BOND_TAG_KEYS || []);
  const validJosaSet = new Set(Engine.BOND_ALLOWED_JOSA_PAIRS || []);
  const narrativeFileSet = new Set([...eventFiles, ...chronFiles]);
  const strictPlaceholderRe = /^\{(bond_[a-z0-9_]+)(?::([^}]+))?\}$/;
  const rawBondRe = /\{bond_[^}]*\}/gi;
  let validatedBondTokens = 0;

  for (const f of scanFiles) {
    if (f.startsWith("src/engine/")) continue;
    const txt = readRel(f);
    const matches = txt.match(rawBondRe);
    if (!matches) continue;
    if (!narrativeFileSet.has(f)) {
      fail(3, `Raw bond placeholder "${matches[0]}" forbidden outside narrative files (${f})`);
      continue;
    }
    for (const token of matches) {
      const m = token.match(strictPlaceholderRe);
      if (!m) {
        fail(3, `Malformed bond placeholder "${token}" in ${f}`);
        continue;
      }
      const [, slot, josaPair] = m;
      if (!validBondKeySet.has(slot)) {
        fail(3, `Unknown bond placeholder slot "${slot}" in "${token}" (${f})`);
      }
      if (josaPair !== undefined && !validJosaSet.has(josaPair)) {
        fail(3, `Unsupported bond josa pair "${josaPair}" in "${token}" (${f})`);
      }
      validatedBondTokens++;
    }
  }
  const slotExtractRe = /\{(bond_[a-z0-9_]+)(?::[^}]+)?\}/g;
  for (const ch of DATA.CHRONICLES) {
    const slots = [...(ch.text || "").matchAll(slotExtractRe)].map((m) => m[1]);
    if (!slots.length) continue;
    const allTags = new Set(ch.req?.allTags || []);
    for (const s of slots) {
      if (!allTags.has(s)) {
        fail(3, `Chronicle "${ch.id}" uses bond placeholder "{${s}}" without requiring "${s}" in req.allTags`);
      }
    }
  }
  for (const ev of [...DATA.EVENTS, ...DATA.TIMELINE]) {
    const reqObj = ev.filter || ev.req || {};
    const evAll = new Set(reqObj.allTags || []);
    const evSingleAny = reqObj.anyTags?.length === 1 ? reqObj.anyTags : [];
    const checkBondSemantic = (str, owner, extra = []) => {
      if (!str) return;
      const avail = new Set([...evAll, ...evSingleAny, ...extra]);
      for (const m of str.matchAll(slotExtractRe)) {
        if (!avail.has(m[1])) {
          fail(3, `Event "${ev.id}" (${owner}) uses bond placeholder "{${m[1]}}" without requiring/adding "${m[1]}"`);
        }
      }
    };
    checkBondSemantic(ev.title, "title");
    checkBondSemantic(ev.text, "text");
    checkBondSemantic(ev.infantLog, "infantLog");
    checkBondSemantic(ev.dispatchText, "dispatchText");
    if (Array.isArray(ev.leadVariants)) {
      ev.leadVariants.forEach((lv, li) => {
        const lvReq = [...(lv?.req?.allTags || []), ...(lv?.req?.anyTags?.length === 1 ? lv.req.anyTags : [])];
        checkBondSemantic(lv?.lead || lv?.text, `leadVariants[${li}]`, lvReq);
      });
    }
    if (Array.isArray(ev.textVariants)) {
      ev.textVariants.forEach((tv, ti) => {
        const tvReq = [...(tv?.req?.allTags || []), ...(tv?.req?.anyTags?.length === 1 ? tv.req.anyTags : [])];
        checkBondSemantic(tv?.text, `textVariants[${ti}]`, tvReq);
      });
    }
    for (const [ci, c] of (ev.choices || []).entries()) {
      const cReq = [...(c.req?.allTags || []), ...(c.req?.anyTags?.length === 1 ? c.req.anyTags : [])];
      checkBondSemantic(c.label, `choice[${ci}].label`, cReq);
      for (const ok of ["effect", "success", "fail", "critSuccess", "critFail"]) {
        if (c[ok]?.text) {
          checkBondSemantic(c[ok].text, `choice[${ci}].${ok}`, [...cReq, ...(c[ok].addTags || [])]);
        }
        if (typeof c[ok]?.instantDeath === "string") {
          checkBondSemantic(c[ok].instantDeath, `choice[${ci}].${ok}.instantDeath`, [...cReq, ...(c[ok].addTags || [])]);
        }
      }
    }
  }
  console.log(`[Gate 3] Naming standard, decorative symbol & bond placeholder scan complete (${scanFiles.length} files, ${validatedBondTokens} valid bond tokens, semantic tag-check OK).`);
}

console.log(
  `[Data] WORLDS=${DATA.WORLDS.length}, ORIGINS=${DATA.ORIGINS.length}, TRAITS=${DATA.TRAITS.length}, ` +
  `CAREERS=${DATA.CAREERS.length}, CHAPTERS=${DATA.CHAPTERS.length}, CHARACTERS=${DATA.CHARACTERS.length}, ` +
  `TIMELINE=${DATA.TIMELINE.length}, EVENTS=${DATA.EVENTS.length}, CHRONICLES=${DATA.CHRONICLES.length}, ` +
  `GLOSSARY=${DATA.GLOSSARY_TERMS.length}`
);

// ============================================================================
// Gate 4G: 워해머 40k 주요 개념 사전 (GLOSSARY) & 상황별 매핑 무결성 검증
// ============================================================================
{
  const catIds = new Set(DATA.GLOSSARY_CATEGORIES.map((c) => c.id));
  const termIds = new Set();
  const validWorldIds = new Set(DATA.WORLDS.map((w) => w.id));
  const validOriginIds = new Set(DATA.ORIGINS.map((o) => o.id));
  const validTraitIds = new Set(DATA.TRAITS.map((t) => t.id));
  const selectableTrees = new Set(DATA.CAREERS.filter((c) => c.selectable).map((c) => c.tree));
  const validTreeIds = new Set([...selectableTrees].map((t) => `tree-${t}`));
  const validChapterIds = new Set(DATA.CHAPTERS.map((c) => c.id));
  const validTimelineIds = new Set(DATA.TIMELINE.map((t) => t.id));
  const validCharIds = new Set(DATA.CHARACTERS.map((c) => c.id));

  for (const item of DATA.GLOSSARY_TERMS) {
    if (!item || !item.id) {
      fail(4, "Glossary term missing id");
      continue;
    }
    if (termIds.has(item.id)) fail(4, `Duplicate glossary id "${item.id}"`);
    termIds.add(item.id);
    if (!catIds.has(item.category)) fail(4, `Glossary "${item.id}" references unknown category "${item.category}"`);
    for (const reqField of ["term", "en", "summary", "body", "inGameNote", "source"]) {
      if (!item[reqField] || typeof item[reqField] !== "string" || !item[reqField].trim()) {
        fail(4, `Glossary "${item.id}" missing required field "${reqField}"`);
      }
    }
  }
  for (const item of DATA.GLOSSARY_TERMS) {
    for (const relId of item.relatedGlossaryIds || []) {
      if (!termIds.has(relId)) fail(4, `Glossary "${item.id}" links to unknown relatedGlossaryId "${relId}"`);
      if (relId === item.id) fail(4, `Glossary "${item.id}" self-references in relatedGlossaryIds`);
    }
    for (const link of item.relatedCodexLinks || []) {
      const m = /^\/codex\/(worlds|careers|chapters|timeline|characters)\/(?:#([a-zA-Z0-9_-]+))?$/.exec(link.href || "");
      if (!m) {
        fail(4, `Glossary "${item.id}" has invalid codex link href "${link.href}"`);
        continue;
      }
      const [, section, anchor] = m;
      if (anchor) {
        const ok =
          (section === "worlds" && validWorldIds.has(anchor)) ||
          (section === "careers" && validTreeIds.has(anchor)) ||
          (section === "chapters" && validChapterIds.has(anchor)) ||
          (section === "timeline" && validTimelineIds.has(anchor)) ||
          (section === "characters" && validCharIds.has(anchor));
        if (!ok) fail(4, `Glossary "${item.id}" links to unknown codex anchor "${link.href}"`);
      }
    }
  }
  // Contextual DossierPanel glossary mapping validation
  for (const gid of Object.keys(CONTEXTUAL_GLOSSARY_LABELS)) {
    if (!termIds.has(gid)) fail(4, `contextualGlossary.js references unknown glossary id "${gid}"`);
  }
  for (const tree of selectableTrees) {
    const gid = CAREER_TREE_GLOSSARY[tree];
    if (!gid) fail(4, `contextualGlossary.js missing CAREER_TREE_GLOSSARY mapping for tree "${tree}"`);
    else if (!termIds.has(gid) || !CONTEXTUAL_GLOSSARY_LABELS[gid]) {
      fail(4, `contextualGlossary.js CAREER_TREE_GLOSSARY["${tree}"] -> invalid glossary id "${gid}"`);
    }
  }
  for (const [oid, gid] of Object.entries(ORIGIN_GLOSSARY)) {
    if (!validOriginIds.has(oid)) fail(4, `contextualGlossary.js ORIGIN_GLOSSARY unknown originId "${oid}"`);
    if (!termIds.has(gid) || !CONTEXTUAL_GLOSSARY_LABELS[gid]) {
      fail(4, `contextualGlossary.js ORIGIN_GLOSSARY["${oid}"] -> invalid glossary id "${gid}"`);
    }
  }
  for (const [tid, gid] of Object.entries(TRAIT_GLOSSARY)) {
    if (!validTraitIds.has(tid)) fail(4, `contextualGlossary.js TRAIT_GLOSSARY unknown traitId "${tid}"`);
    if (!termIds.has(gid) || !CONTEXTUAL_GLOSSARY_LABELS[gid]) {
      fail(4, `contextualGlossary.js TRAIT_GLOSSARY["${tid}"] -> invalid glossary id "${gid}"`);
    }
  }
  console.log(
    `[Gate 4G] Glossary verified (${DATA.GLOSSARY_CATEGORIES.length} categories, ${DATA.GLOSSARY_TERMS.length} terms, ` +
    `contextual mappings=${Object.keys(CONTEXTUAL_GLOSSARY_LABELS).length}, all 21 career trees valid).`
  );
}

// ============================================================================
// Gate 4: ID 중복 · 참조 무결성 · 미생산 태그 · TAG_LABELS · describeReq · 연표 정렬
// ============================================================================
const checkUnique = (arr, label, sourceList) => {
  const seen = new Map();
  arr.forEach((item, idx) => {
    const src = sourceList ? sourceList[idx] : null;
    if (!item || !item.id) fail(4, `Missing id in ${label}${src ? ` (${src})` : ""}`);
    else if (seen.has(item.id)) {
      const firstSrc = seen.get(item.id);
      fail(4, `Duplicate id "${item.id}" in ${label}${src ? ` (${firstSrc} vs ${src})` : ""}`);
    } else {
      seen.set(item.id, src || label);
    }
  });
};
checkUnique(DATA.WORLDS, "WORLDS");
checkUnique(DATA.ORIGINS, "ORIGINS");
checkUnique(DATA.TRAITS, "TRAITS");
checkUnique(DATA.CAREERS, "CAREERS");
checkUnique(DATA.CHAPTERS, "CHAPTERS");
checkUnique(DATA.CHARACTERS, "CHARACTERS");
checkUnique(DATA.TIMELINE, "TIMELINE");
checkUnique(DATA.EVENTS, "EVENTS", eventSourceByIndex);
checkUnique(DATA.CHRONICLES, "CHRONICLES", chronSourceByIndex);

// TIMELINE chronological order
for (let i = 1; i < DATA.TIMELINE.length; i++) {
  if (DATA.TIMELINE[i].year < DATA.TIMELINE[i - 1].year) {
    fail(4, `TIMELINE out of chronological order: ${DATA.TIMELINE[i - 1].id}(${DATA.TIMELINE[i - 1].year}) -> ${DATA.TIMELINE[i].id}(${DATA.TIMELINE[i].year})`);
  }
}

const worldIds = new Set(DATA.WORLDS.map((w) => w.id));
const careerIds = new Set(DATA.CAREERS.map((c) => c.id));
const chapterIds = new Set(DATA.CHAPTERS.map((c) => c.id));
const charIds = new Set(DATA.CHARACTERS.map((c) => c.id));
const segIds = new Set(Object.keys(DATA.SEGMENTA));
const focusIds = new Set(Object.keys(Engine.FOCUSES));
const tagLabels = Engine.TAG_LABELS;
const worldTagLabels = DATA.WORLD_TAG_LABELS || {};
const validStatKeys = new Set(Object.keys(Engine.STAT_META || {}));

const producedTags = new Set([
  "imperial_nihilus",
  "bionic",
  "rejuvenat",
  "clade_vindicare",
  "clade_callidus",
  "clade_eversor",
  "clade_culexus",
  "noble_commission",
  "disowned_noble",
  "scar_phantom_pain",
  "scar_trench_lung",
  "scar_burn_brand",
  "scar_warp_tinnitus",
  "scar_blood_feud",
  "ladder_guild",
  "ladder_cold_trade",
  "ladder_rogue_patron",
  "ladder_rosette",
  "reckoning_survivor",
  "reckoning_ruined",
  "campaign_active",
  "campaign_vraks",
  "campaign_sabbat",
  "campaign_armageddon",
  "campaign_cadia",
  "campaign_indomitus",
  "campaign_frontier",
  "campaign_hive_siege",
  "campaign_veteran",
  "comrade_blood_oath",
  ...DATA.ORIGINS.flatMap((o) => o.tags || []),
  ...DATA.TRAITS.flatMap((t) => t.tags || []),
  ...DATA.CAREERS.flatMap((c) => (c.onJoin && c.onJoin.addTags) || []),
  ...DATA.CHAPTERS.map((ch) => `chapter_${ch.id}`)
]);

function collectOutcomeTags(out) {
  if (!out) return;
  (out.addTags || []).forEach((t) => producedTags.add(t));
}
for (const ev of [...DATA.EVENTS, ...DATA.TIMELINE]) {
  for (const ch of (ev.choices || [])) {
    collectOutcomeTags(ch.effect);
    collectOutcomeTags(ch.success);
    collectOutcomeTags(ch.fail);
    collectOutcomeTags(ch.critSuccess);
    collectOutcomeTags(ch.critFail);
  }
}

const alignKeys = new Set(Engine.ALIGNMENT_KEYS || ["humane", "dogmatic", "ruthless"]);
const domAlignKeys = new Set(["humane", "dogmatic", "ruthless", "neutral"]);
const socialTierOrder = Engine.SOCIAL_TIER_ORDER || ["underclass", "common", "elite", "apex"];
const socialTierSet = new Set(socialTierOrder);
const originClassSet = new Set(Engine.ORIGIN_CLASS_KEYS || ["underclass", "common", "military_caste", "schola", "noble", "high_noble", "disowned"]);
const habitatSet = new Set(Engine.HABITAT_KEYS || ["void", "surface", "frontline", "cloister"]);
const lifeRealmSet = new Set(Engine.LIFE_REALM_KEYS || ["civilian", "cloistered", "military", "void", "mechanicus", "heretic"]);
const bodyClassSet = new Set(Engine.BODY_CLASS_KEYS || ["mortal", "augmetic", "transhuman", "dreadnought", "daemonic"]);
const careerTreeSet = new Set(DATA.CAREERS.map((c) => c.tree).filter(Boolean));

function validateAlignObj(obj, owner, allowNegative) {
  if (!obj) return;
  if (typeof obj !== "object" || Array.isArray(obj)) {
    fail(4, `Invalid align object in ${owner}`);
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (!alignKeys.has(k)) fail(4, `Unknown alignment key "${k}" in ${owner}`);
    if (typeof v !== "number" || !Number.isFinite(v)) {
      fail(4, `Non-numeric alignment value "${v}" for "${k}" in ${owner}`);
    } else if (!allowNegative && (v < 0 || v > 100)) {
      fail(4, `Out-of-bounds alignment threshold ${v} for "${k}" in ${owner}`);
    } else if (allowNegative && (v < -100 || v > 100)) {
      fail(4, `Out-of-bounds alignment delta ${v} for "${k}" in ${owner}`);
    }
  }
}

const VALID_REQ_KEYS = new Set(SUPPORTED_REQ_KEYS);

function validateReq(req, owner) {
  if (!req) return;
  for (const key of Object.keys(req)) {
    if (!VALID_REQ_KEYS.has(key)) {
      fail(4, `Unsupported req key "${key}" in ${owner}`);
    }
  }
  if (req.stats && typeof req.stats === "object") {
    for (const sk of Object.keys(req.stats)) {
      if (!validStatKeys.has(sk)) fail(4, `Unknown req.stats key "${sk}" in ${owner}`);
    }
  }
  (req.anyWorlds || []).forEach((w) => { if (!worldIds.has(w)) fail(4, `Unknown world "${w}" in ${owner}`); });
  (req.anyHomeWorlds || []).forEach((w) => { if (!worldIds.has(w)) fail(4, `Unknown homeWorld "${w}" in ${owner}`); });
  (req.excludeWorlds || []).forEach((w) => { if (!worldIds.has(w)) fail(4, `Unknown excludeWorld "${w}" in ${owner}`); });
  (req.excludeHomeWorlds || []).forEach((w) => { if (!worldIds.has(w)) fail(4, `Unknown excludeHomeWorld "${w}" in ${owner}`); });
  (req.anyWorldTags || []).forEach((wt) => { if (!worldTagLabels[wt]) fail(4, `Unknown anyWorldTag "${wt}" in ${owner}`); });
  (req.excludeWorldTags || []).forEach((wt) => { if (!worldTagLabels[wt]) fail(4, `Unknown excludeWorldTag "${wt}" in ${owner}`); });
  (req.anyCareers || []).forEach((c) => { if (!careerIds.has(c)) fail(4, `Unknown career "${c}" in ${owner}`); });
  (req.anyPastCareers || []).forEach((c) => { if (!careerIds.has(c)) fail(4, `Unknown pastCareer "${c}" in ${owner}`); });
  (req.excludePastCareers || []).forEach((c) => { if (!careerIds.has(c)) fail(4, `Unknown excludePastCareer "${c}" in ${owner}`); });
  (req.anyTrees || []).forEach((t) => { if (!careerTreeSet.has(t)) fail(4, `Unknown anyTree "${t}" in ${owner}`); });
  (req.excludeTrees || []).forEach((t) => { if (!careerTreeSet.has(t)) fail(4, `Unknown excludeTree "${t}" in ${owner}`); });
  if (req.maxCareerTier !== undefined && (typeof req.maxCareerTier !== "number" || req.maxCareerTier < 0 || req.maxCareerTier > 6)) {
    fail(4, `Invalid maxCareerTier "${req.maxCareerTier}" in ${owner}`);
  }
  if (req.minLifeRatio !== undefined && (typeof req.minLifeRatio !== "number" || !Number.isFinite(req.minLifeRatio) || req.minLifeRatio < 0 || req.minLifeRatio > 3)) {
    fail(4, `Invalid minLifeRatio "${req.minLifeRatio}" in ${owner}`);
  }
  if (req.maxLifeRatio !== undefined && (typeof req.maxLifeRatio !== "number" || !Number.isFinite(req.maxLifeRatio) || req.maxLifeRatio < 0 || req.maxLifeRatio > 3)) {
    fail(4, `Invalid maxLifeRatio "${req.maxLifeRatio}" in ${owner}`);
  }
  if (typeof req.minLifeRatio === "number" && typeof req.maxLifeRatio === "number" && req.minLifeRatio > req.maxLifeRatio) {
    fail(4, `Contradictory minLifeRatio ${req.minLifeRatio} > maxLifeRatio ${req.maxLifeRatio} in ${owner}`);
  }
  if (req.minSocialTier && !socialTierSet.has(req.minSocialTier)) fail(4, `Unknown minSocialTier "${req.minSocialTier}" in ${owner}`);
  if (req.maxSocialTier && !socialTierSet.has(req.maxSocialTier)) fail(4, `Unknown maxSocialTier "${req.maxSocialTier}" in ${owner}`);
  if (req.minSocialTier && req.maxSocialTier && socialTierOrder.indexOf(req.minSocialTier) > socialTierOrder.indexOf(req.maxSocialTier)) {
    fail(4, `Contradictory minSocialTier "${req.minSocialTier}" > maxSocialTier "${req.maxSocialTier}" in ${owner}`);
  }
  (req.anySocialTiers || []).forEach((s) => { if (!socialTierSet.has(s)) fail(4, `Unknown socialTier "${s}" in ${owner}`); });
  (req.anyOriginClasses || []).forEach((oc) => { if (!originClassSet.has(oc)) fail(4, `Unknown originClass "${oc}" in ${owner}`); });
  (req.excludeOriginClasses || []).forEach((oc) => { if (!originClassSet.has(oc)) fail(4, `Unknown excludeOriginClass "${oc}" in ${owner}`); });
  (req.anyHabitats || []).forEach((hb) => { if (!habitatSet.has(hb)) fail(4, `Unknown habitat "${hb}" in ${owner}`); });
  (req.excludeHabitats || []).forEach((hb) => { if (!habitatSet.has(hb)) fail(4, `Unknown excludeHabitat "${hb}" in ${owner}`); });
  (req.anyRealms || []).forEach((r) => { if (!lifeRealmSet.has(r)) fail(4, `Unknown realm "${r}" in ${owner}`); });
  (req.excludeRealms || []).forEach((r) => { if (!lifeRealmSet.has(r)) fail(4, `Unknown excludeRealm "${r}" in ${owner}`); });
  (req.anyBodyClasses || []).forEach((b) => { if (!bodyClassSet.has(b)) fail(4, `Unknown bodyClass "${b}" in ${owner}`); });
  (req.excludeBodyClasses || []).forEach((b) => { if (!bodyClassSet.has(b)) fail(4, `Unknown excludeBodyClass "${b}" in ${owner}`); });
  (req.anyChapters || []).forEach((c) => { if (!chapterIds.has(c)) fail(4, `Unknown chapter "${c}" in ${owner}`); });
  (req.excludeChapters || []).forEach((c) => { if (!chapterIds.has(c)) fail(4, `Unknown excludeChapter "${c}" in ${owner}`); });
  (req.anySegmenta || []).forEach((s) => { if (!segIds.has(s)) fail(4, `Unknown segmentum "${s}" in ${owner}`); });
  (req.anyFocus || []).forEach((f) => { if (!focusIds.has(f)) fail(4, `Unknown focus "${f}" in ${owner}`); });
  if (req.minAlign) validateAlignObj(req.minAlign, `${owner}.minAlign`, false);
  if (req.maxAlign) validateAlignObj(req.maxAlign, `${owner}.maxAlign`, false);
  if (req.minAlign && req.maxAlign) {
    for (const k of Object.keys(req.minAlign)) {
      if (req.maxAlign[k] !== undefined && req.minAlign[k] > req.maxAlign[k]) {
        fail(4, `Contradictory minAlign > maxAlign for "${k}" in ${owner}`);
      }
    }
  }
  (req.anyDominantAlign || []).forEach((a) => {
    if (!domAlignKeys.has(a)) fail(4, `Unknown dominant alignment "${a}" in ${owner}`);
  });
  (req.or || []).forEach((sub) => validateReq(sub, `${owner}.or`));

  const checkTagList = (list) => (list || []).forEach((t) => {
    if (!t.startsWith("met_") && !t.startsWith("chapter_") && !tagLabels[t]) {
      fail(4, `Missing TAG_LABELS entry for "${t}" in ${owner}`);
    }
    if (!producedTags.has(t)) {
      fail(4, `Unproduced tag "${t}" referenced in ${owner}`);
    }
  });
  checkTagList(req.allTags);
  checkTagList(req.anyTags);
  checkTagList(req.excludeTags);
  if (req.minTagAge && typeof req.minTagAge === "object") {
    checkTagList(Object.keys(req.minTagAge));
    for (const [tk, yrs] of Object.entries(req.minTagAge)) {
      if (typeof yrs !== "number" || !Number.isFinite(yrs) || yrs < 0) {
        fail(4, `Invalid minTagAge value "${yrs}" for tag "${tk}" in ${owner}`);
      }
    }
  }
}

for (const c of DATA.CAREERS) {
  validateReq(c.req, `career:${c.id}`);
  if (c.req && !Engine.describeReq(c.req)) {
    fail(4, `Empty describeReq for career:${c.id}`);
  }
  if (!c.tree || !c.treeName) fail(4, `Missing tree/treeName on career:${c.id}`);
  if (!["open", "event"].includes(c.entryMode)) fail(4, `Invalid entryMode "${c.entryMode}" on career:${c.id}`);
  if (!c.transitTier || !c.actionGroup) fail(4, `Missing transitTier/actionGroup on career:${c.id}`);
  if (c.onJoin && c.onJoin.addTags) {
    c.onJoin.addTags.forEach((t) => {
      if (!t.startsWith("met_") && !t.startsWith("chapter_") && !tagLabels[t]) {
        fail(4, `Missing TAG_LABELS for career.onJoin tag "${t}" on career:${c.id}`);
      }
    });
  }
}

function validateEventChoices(ev, owner) {
  if (!ev || typeof ev !== "object") {
    fail(4, `Invalid event object in ${owner}`);
    return;
  }
  const choices = Array.isArray(ev.choices) ? ev.choices : [];
  if (choices.length === 0) {
    fail(5, `Event ${owner} has 0 choices`);
    return;
  }
  if (choices.filter((ch) => !ch.req).length === 0) {
    fail(5, `Softlock risk (0 unconditional choices) in ${owner}`);
  }
  for (let ci = 0; ci < choices.length; ci++) {
    const ch = choices[ci];
    const chOwner = `${owner}:choice[${ci}]`;
    validateReq(ch.req, chOwner);
    if (ch.req && !Engine.describeReq(ch.req)) {
      fail(4, `Empty describeReq on choice in ${chOwner}`);
    }
    if (ch.outcome !== undefined) {
      fail(4, `Choice in ${chOwner} uses dead field "outcome" (engine reads "effect" or "success"/"fail")`);
    }
    if (ch.check) {
      if (!validStatKeys.has(ch.check.stat)) {
        fail(4, `Invalid check.stat "${ch.check.stat}" in ${chOwner}`);
      }
      for (const nestedKey of ["success", "fail", "critSuccess", "critFail"]) {
        if (ch.check[nestedKey] !== undefined) {
          fail(4, `Nested ch.check.${nestedKey} in ${chOwner} (must be sibling of check on choice object)`);
        }
      }
      if (!ch.success || !ch.fail) {
        fail(4, `Checked choice in ${chOwner} missing required success/fail outcome`);
      }
    } else if (!ch.effect && !ch.success) {
      fail(4, `Unchecked choice in ${chOwner} missing effect/success outcome`);
    }
    if ((ch.critSuccess || ch.critFail) && !ch.check) {
      fail(4, `Choice in ${chOwner} defines critSuccess/critFail without a d100 check`);
    }
    [ch.effect, ch.success, ch.fail, ch.critSuccess, ch.critFail].forEach((o) => {
      if (!o) return;
      if (typeof o.text !== "string" || !o.text.trim()) {
        fail(4, `Missing or empty outcome.text in ${chOwner}`);
      }
      if (o.stats) {
        for (const sk of Object.keys(o.stats)) {
          if (!validStatKeys.has(sk)) fail(4, `Unknown outcome.stats key "${sk}" in ${chOwner}`);
        }
      }
      if (o.forceCareer && !careerIds.has(o.forceCareer)) fail(4, `Unknown forceCareer "${o.forceCareer}" in ${chOwner}`);
      if (o.moveWorld && !worldIds.has(o.moveWorld)) fail(4, `Unknown moveWorld "${o.moveWorld}" in ${chOwner}`);
      if (o.align) validateAlignObj(o.align, `${chOwner}:outcome.align`, true);
      (o.addTags || []).forEach((t) => {
        if (!t.startsWith("met_") && !t.startsWith("chapter_") && !tagLabels[t]) {
          fail(4, `Missing TAG_LABELS for added tag "${t}" in ${chOwner}`);
        }
      });
      (o.removeTags || []).forEach((t) => {
        if (!tagLabels[t]) {
          fail(4, `Missing TAG_LABELS for removed tag "${t}" in ${chOwner}`);
        }
      });
    });
  }
}

for (const ev of DATA.EVENTS) {
  if (ev.filter !== undefined) {
    fail(4, `Event ${ev.id} uses dead field "filter" (EVENTS must use "req")`);
  }
}
for (const tl of DATA.TIMELINE) {
  if (tl.req !== undefined) {
    fail(4, `Timeline ${tl.id} uses dead field "req" (TIMELINE must use "filter")`);
  }
}
for (const ev of [...DATA.EVENTS, ...DATA.TIMELINE]) {
  validateReq(ev.req || ev.filter, ev.id);
  if (ev.alignBias && !alignKeys.has(ev.alignBias)) {
    fail(4, `Unknown alignBias "${ev.alignBias}" on event ${ev.id}`);
  }
  (ev.characters || []).forEach((cid) => {
    if (!charIds.has(cid)) fail(4, `Unknown character "${cid}" in ${ev.id}`);
  });
  if (ev.leadVariants !== undefined) {
    if (!Array.isArray(ev.leadVariants)) {
      fail(4, `Invalid non-array leadVariants on ${ev.id}`);
    } else {
      ev.leadVariants.forEach((v, vi) => {
        const vo = `${ev.id}:leadVariants[${vi}]`;
        if (!v || typeof v.lead !== "string" || !v.lead.trim()) fail(4, `Empty or non-string lead in ${vo}`);
        validateReq(v && v.req, vo);
        for (const re of forbiddenTerms) {
          const m = (v?.lead || "").match(re);
          if (m) fail(3, `Forbidden spelling "${m[0]}" in ${vo}`);
        }
        const sm = (v?.lead || "").match(forbiddenSymbols);
        if (sm) fail(3, `Forbidden decorative symbol "${[...new Set(sm)].join("")}" in ${vo}`);
      });
    }
  }
  if (ev.textVariants !== undefined) {
    if (!Array.isArray(ev.textVariants)) {
      fail(4, `Invalid non-array textVariants on ${ev.id}`);
    } else {
      ev.textVariants.forEach((v, vi) => {
        const vo = `${ev.id}:textVariants[${vi}]`;
        if (!v || typeof v.text !== "string" || !v.text.trim()) fail(4, `Empty or non-string text in ${vo}`);
        validateReq(v && v.req, vo);
        for (const re of forbiddenTerms) {
          const m = (v?.text || "").match(re);
          if (m) fail(3, `Forbidden spelling "${m[0]}" in ${vo}`);
        }
        const sm = (v?.text || "").match(forbiddenSymbols);
        if (sm) fail(3, `Forbidden decorative symbol "${[...new Set(sm)].join("")}" in ${vo}`);
      });
    }
  }
  validateEventChoices(ev, ev.id);
}

// Stage 21 invariants: 23 world perks, 12 traits (weights=100), 12 acquired traits, statCaps & removeTags
if (DATA.TRAITS.length !== 12) {
  fail(4, `Stage 21 expected 12 TRAITS, found ${DATA.TRAITS.length}`);
}
const traitWeightSum = DATA.TRAITS.reduce((acc, t) => acc + (t.weight || 0), 0);
if (Math.abs(traitWeightSum - 100) > 0.01) {
  fail(4, `Stage 21 TRAITS weight sum must equal 100 (got ${traitWeightSum})`);
}
for (const w of DATA.WORLDS) {
  if (!w.perk || !w.perk.name || !w.perk.desc) {
    fail(4, `Stage 21 world "${w.id}" missing lifetime perk metadata`);
  }
}
for (const tr of DATA.TRAITS) {
  if (!tr.talent || !tr.talent.name || !tr.talent.desc) {
    fail(4, `Stage 21 trait "${tr.id}" missing talent metadata`);
  }
}
{
  const childCapProbe = Engine.createCharacter({
    mode: "custom",
    worldId: "generic_civilised",
    originId: "imperial_citizen",
    traitId: "none",
    eraId: "armageddon",
    gender: "male"
  });
  const childWsCap = Engine.getStatCap(childCapProbe, "WS");
  if (childWsCap > 50) {
    fail(4, `Stage 21 child baseline WS cap expected <=50, got ${childWsCap}`);
  }
  childCapProbe.stats.WS = childWsCap;
  const overGain = Engine.applyDiminishedStatGain(childCapProbe, "WS", 5, "event");
  if (overGain !== 0 || childCapProbe.stats.WS !== childWsCap) {
    fail(4, `Stage 21 statCap hard ceiling failed: overGain=${overGain}, WS=${childCapProbe.stats.WS}`);
  }
  // removeTags + augmetics/penance healing test
  const healProbe = Engine.createCharacter({
    mode: "custom",
    worldId: "terra",
    originId: "planetary_noble",
    traitId: "none",
    eraId: "armageddon",
    gender: "female"
  });
  healProbe.age = 26;
  healProbe.careerId = "administratum";
  healProbe.stats.Inf = 60;
  healProbe.corruption = 20;
  healProbe.tags.push("crippled_limb", "shell_shocked");
  const penRes = Engine.performAction(healProbe, "penance");
  if (!penRes.ok || healProbe.tags.includes("shell_shocked")) {
    fail(4, "Stage 21 penance failed to heal shell_shocked");
  }
  const augRes = Engine.performAction(healProbe, "augmetics");
  if (!augRes.ok || healProbe.tags.includes("crippled_limb")) {
    fail(4, "Stage 21 augmetics failed to heal crippled_limb");
  }
}

// Krieg Vita-Womb family leak scan across all chronicles & events (child & adult)
const KRIEG_FAMILY_RE = /어머니|아버지|부모님|자장가|가족 식탁|가정식|엄마|아빠/;
const kriegCheckState = Engine.createCharacter({
  mode: "custom",
  worldId: "krieg",
  originId: "imperial_citizen",
  traitId: "none",
  eraId: "armageddon",
  gender: "male"
});
// Stage 28 / Phase 1B-2 Gate 4 positive schema whitelist for CHRONICLES + SUPERSEDE_TAG_RULES key & value-tag integrity
for (const [supCid, supTags] of Object.entries(SUPERSEDE_TAG_RULES)) {
  if (!careerIds.has(supCid)) {
    fail(4, `SUPERSEDE_TAG_RULES references unknown career ID "${supCid}"`);
  }
  if (!Array.isArray(supTags) || supTags.length === 0) {
    fail(4, `SUPERSEDE_TAG_RULES["${supCid}"] must be a non-empty array of tag IDs`);
    continue;
  }
  for (const supTag of supTags) {
    if (typeof supTag !== "string" || (!supTag.startsWith("met_") && !tagLabels[supTag])) {
      fail(4, `SUPERSEDE_TAG_RULES["${supCid}"] contains unknown tag ID "${supTag}" missing from TAG_LABELS`);
    }
  }
}
const VALID_CHRONICLE_KEYS = new Set([
  "id",
  "req",
  "priority",
  "once",
  "maxRepeats",
  "allowRepeat",
  "alignBias",
  "badge",
  "text",
  "effect",
  "source"
]);
const VALID_CHRONICLE_EFFECT_KEYS = new Set([
  "stats",
  "wounds",
  "faith",
  "corruption",
  "align",
  "removeTags"
]);
for (const ch of DATA.CHRONICLES) {
  for (const key of Object.keys(ch)) {
    if (!VALID_CHRONICLE_KEYS.has(key)) {
      fail(4, `Unsupported chronicle top-level key "${key}" in ${ch.id} (allowed: ${[...VALID_CHRONICLE_KEYS].join(", ")})`);
    }
  }
  validateReq(ch.req, ch.id);
  if (ch.alignBias && !alignKeys.has(ch.alignBias)) {
    fail(4, `Unknown alignBias "${ch.alignBias}" on chronicle ${ch.id}`);
  }
  if (ch.effect !== undefined) {
    if (!ch.effect || typeof ch.effect !== "object" || Array.isArray(ch.effect)) {
      fail(4, `Chronicle ${ch.id} has non-object effect field`);
    } else {
      for (const ek of Object.keys(ch.effect)) {
        if (!VALID_CHRONICLE_EFFECT_KEYS.has(ek)) {
          fail(4, `Unsupported chronicle effect key "${ek}" in ${ch.id} (applyChronicle only consumes: ${[...VALID_CHRONICLE_EFFECT_KEYS].join(", ")})`);
        }
      }
      if (ch.effect.align) {
        validateAlignObj(ch.effect.align, `${ch.id}:effect.align`, true);
      }
      if (ch.effect.stats) {
        for (const sk of Object.keys(ch.effect.stats)) {
          if (!validStatKeys.has(sk)) {
            fail(4, `Unknown chronicle effect.stats key "${sk}" in ${ch.id}`);
          }
        }
      }
      if (ch.effect.removeTags) {
        for (const t of ch.effect.removeTags) {
          if (!tagLabels[t]) {
            fail(4, `Missing TAG_LABELS for chronicle effect.removeTags "${t}" in ${ch.id}`);
          }
        }
      }
    }
  }
  kriegCheckState.age = Math.max(1, (ch.req && ch.req.minAge) || 5);
  const cleaned = (ch.text || "").replace(/어머니의 품 대신/g, "");
  if (KRIEG_FAMILY_RE.test(cleaned) && Engine.checkReq(kriegCheckState, ch.req)) {
    fail(3, `Krieg Vita-Womb family leak in chronicle ${ch.id}`);
  }
}
const kriegAdultState = Engine.createCharacter({
  mode: "custom",
  worldId: "krieg",
  originId: "imperial_citizen",
  traitId: "none",
  eraId: "armageddon",
  gender: "male"
});
kriegAdultState.careerId = "astra_militarum";
kriegAdultState.tags = [...new Set([...kriegAdultState.tags, "militarum"])];
for (const ev of DATA.EVENTS) {
  const testAges = [
    Math.max(1, (ev.req && ev.req.minAge) || 10),
    Math.max(18, (ev.req && ev.req.minAge) || 25)
  ];
  for (const age of testAges) {
    const st = age < 14 ? kriegCheckState : kriegAdultState;
    st.age = age;
    st.year = st.birthYear + age;
    if (!Engine.checkReq(st, ev.req)) continue;
    const parts = [ev.title || "", ev.text || ""];
    for (const ch of ev.choices || []) {
      if (ch.req && !Engine.checkReq(st, ch.req)) continue;
      parts.push(ch.label || "");
      for (const o of [ch.effect, ch.success, ch.fail, ch.critSuccess, ch.critFail]) {
        if (o && o.text) parts.push(o.text);
      }
    }
    const cleaned = parts.join(" ").replace(/어머니의 품 대신/g, "");
    if (KRIEG_FAMILY_RE.test(cleaned)) {
      fail(3, `Krieg Vita-Womb family leak in event ${ev.id} (age ${age})`);
      break;
    }
  }
}

// Unit test: forceCareer downgrade protection, Astartes chaos redirect, dynamic offers, anyPastCareers, apex obituaries, save migration, honorable ending, status summary, Stage 16.5 alignment
{
  const cust = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "armageddon", gender: "male" });
  if (cust.saveVersion !== Engine.SAVE_VERSION) {
    fail(4, `createCharacter missing saveVersion (got ${cust.saveVersion}, expected ${Engine.SAVE_VERSION})`);
  }
  cust.careerId = "adeptus_custodes";
  cust.tags.push("custodes", "transhuman");
  cust.pendingEvent = {
    id: "qa_downgrade_test",
    title: "QA Downgrade Test",
    choices: [{ label: "test", effect: { text: "ok", forceCareer: "pdf_trooper" } }]
  };
  Engine.resolvePendingChoice(cust, 0);
  if (cust.careerId !== "adeptus_custodes") {
    fail(4, `forceCareer downgraded custodes to ${cust.careerId}`);
  }
  cust.pendingEvent = {
    id: "qa_custodes_corrupt_test",
    title: "QA Custodes Incorruptible Test",
    choices: [{ label: "test", effect: { text: "ok", forceCareer: "chaos_cultist" } }]
  };
  Engine.resolvePendingChoice(cust, 0);
  if (cust.careerId !== "adeptus_custodes") {
    fail(4, `forceCareer corrupted custodes to ${cust.careerId}`);
  }

  const marine = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
  marine.age = 40;
  marine.careerId = "astartes_brother";
  marine.careerHistory = ["child", "astartes_scout", "astartes_brother"];
  marine.tags.push("astartes", "transhuman");
  marine.corruption = 60;
  if (Engine.checkReq(marine, Engine.getCareer("chaos_cultist").req)) {
    fail(4, `Astartes should not qualify for mortal chaos_cultist`);
  }
  if (!Engine.checkReq(marine, Engine.getCareer("renegade_marine").req)) {
    fail(4, `Corrupted Astartes failed to qualify for renegade_marine`);
  }
  marine.pendingEvent = {
    id: "qa_csm_redirect_test",
    title: "QA CSM Redirect Test",
    choices: [{ label: "test", effect: { text: "ok", forceCareer: "chaos_cultist" } }]
  };
  Engine.resolvePendingChoice(marine, 0);
  if (marine.careerId !== "renegade_marine") {
    fail(4, `forceCareer chaos_cultist on Astartes did not redirect to renegade_marine (got ${marine.careerId})`);
  }

  const recruit = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
  recruit.careerId = "menial_worker";
  recruit.pendingEvent = {
    id: "qa_tag_sync_test",
    title: "QA Tag Sync Test",
    choices: [{ label: "test", effect: { text: "ok", forceCareer: "astra_militarum" } }]
  };
  Engine.resolvePendingChoice(recruit, 0);
  if (recruit.careerId !== "astra_militarum" || !recruit.tags.includes("militarum")) {
    fail(4, `forceCareer failed to merge onJoin.addTags for astra_militarum`);
  }

  // anyPastCareers + excludePastCareers + dynamic career offer accept/decline cooldown
  const gen = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "militarum_family", traitId: "none", eraId: "armageddon", gender: "male" });
  gen.age = 56;
  gen.careerId = "militarum_general";
  gen.careerHistory = ["child", "astra_militarum", "militarum_sergeant", "militarum_officer", "militarum_general"];
  gen.stats = { WS: 65, BS: 70, T: 60, Ag: 55, Int: 86, WP: 86, Fel: 84, Inf: 92 };
  if (!Engine.checkReq(gen, { anyPastCareers: ["astra_militarum"], excludePastCareers: ["underhive_ganger"] })) {
    fail(4, `anyPastCareers/excludePastCareers check failed`);
  }
  if (!Engine.describeReq({ anyPastCareers: ["astra_militarum"] })) {
    fail(4, `describeReq failed for anyPastCareers`);
  }
  if (Engine.attemptCareerChange(gen, "planetary_governor").ok) {
    fail(4, `Manual attemptCareerChange allowed event-only planetary_governor`);
  }
  const wmOffer = Engine.createDynamicCareerOfferEvent(gen, null, { forceOffer: true, targetCareerId: "warmaster" });
  if (!wmOffer || wmOffer.offeredCareerId !== "warmaster" || wmOffer.choices.length < 2 || !wmOffer.choices[0].check) {
    fail(4, `createDynamicCareerOfferEvent failed to generate warmaster trial offer`);
  }
  gen.pendingEvent = wmOffer;
  Engine.resolvePendingChoice(gen, 1); // Decline warmaster
  if (gen.declinedCareers.warmaster !== gen.year) {
    fail(4, `Declining dynamic career offer did not record cooldown`);
  }
  const reOffer = Engine.createDynamicCareerOfferEvent(gen, null, { forceOffer: true, targetCareerId: "warmaster" });
  if (reOffer && reOffer.offeredCareerId === "warmaster") {
    fail(4, `Declined career was immediately re-offered within 8-year cooldown`);
  }
  const govOffer = Engine.createDynamicCareerOfferEvent(gen, null, { forceOffer: true, targetCareerId: "planetary_governor" });
  if (!govOffer || govOffer.offeredCareerId !== "planetary_governor" || govOffer.choices[0].check) {
    fail(4, `createDynamicCareerOfferEvent failed to generate deterministic planetary_governor offer`);
  }
  gen.pendingEvent = govOffer;
  Engine.resolvePendingChoice(gen, 0); // Deterministic accept (no trialCheck)
  if (gen.careerId !== "planetary_governor" || !gen.tags.includes("planetary_governor") || !gen.careerHistory.includes("planetary_governor")) {
    fail(4, `Accepting dynamic career offer failed to transition to planetary_governor`);
  }

  // Apex obituaries & Daemon Prince corruption-100 immunity
  const dp = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
  dp.age = 80;
  dp.careerId = "daemon_prince";
  dp.tags.push("daemon_prince", "heretic", "chaos_aligned", "mark_khorne");
  dp.corruption = 100;
  Engine.advanceQuarter(dp);
  if (!dp.alive || dp.corruption !== 99) {
    fail(4, `Daemon Prince failed corruption-100 immunity (alive=${dp.alive}, corr=${dp.corruption})`);
  }
  const dpGrade = Engine.evaluateLifeGrade(dp);
  if (!dpGrade.rank.includes("DAEMON PRINCE")) fail(4, `Daemon Prince obituary rank mismatch: ${dpGrade.rank}`);
  const govGrade = Engine.evaluateLifeGrade(gen);
  if (!govGrade.rank.includes("IMPERIAL COMMANDER")) fail(4, `Planetary Governor obituary rank mismatch: ${govGrade.rank}`);
  gen.careerId = "warmaster";
  gen.tags.push("warmaster");
  const wmGrade = Engine.evaluateLifeGrade(gen);
  if (!wmGrade.rank.includes("WARMASTER")) fail(4, `Warmaster obituary rank mismatch: ${wmGrade.rank}`);

  // Stage 16.2 / 16.5: migrateState legacy save compatibility (including alignment backfill)
  const legacyRaw = {
    id: "soul_legacy_test",
    name: "구버전 테스트",
    gender: "male",
    birthYear: 985,
    year: 1005,
    age: 20,
    alive: true,
    worldId: "baal",
    homeWorldId: "baal",
    originId: "imperial_citizen",
    traitId: "none",
    careerId: "astra_militarum",
    stats: { WS: 40, BS: 42 },
    logs: []
  };
  const migrated = Engine.migrateState(legacyRaw);
  if (
    !migrated ||
    migrated.saveVersion !== Engine.SAVE_VERSION ||
    !migrated.tags.includes("imperial_nihilus") ||
    !migrated.declinedCareers ||
    migrated.stats.Int !== 25 ||
    !migrated.alignment ||
    migrated.alignment.humane !== 0 ||
    migrated.alignment.dogmatic !== 0 ||
    migrated.alignment.ruthless !== 0
  ) {
    fail(4, `migrateState failed to upgrade legacy save properly`);
  }

  // Stage 16.2: Honorable retirement / ending event (cancel keeps alive, confirm ends cleanly with obituary)
  cust.age = 220;
  if (!Engine.canRetireHonorably(cust).ok) {
    fail(4, `220-year-old Custodes should qualify for honorable ending`);
  }
  const openRes = Engine.performAction(cust, "retire_honorable");
  if (!openRes.ok || !cust.pendingEvent || !cust.pendingEvent.isHonorableEnding) {
    fail(4, `performAction(retire_honorable) did not open honorable ending event`);
  }
  Engine.resolvePendingChoice(cust, 1); // Cancel choice
  if (!cust.alive) fail(4, `Honorable ending cancel choice killed character`);
  Engine.performAction(cust, "retire_honorable");
  Engine.resolvePendingChoice(cust, 0); // Confirm honorable retirement
  if (cust.alive || !cust.finalGrade || !cust.finalGrade.rank.includes("TEN THOUSAND")) {
    fail(4, `Honorable ending confirm choice failed to conclude Custodes life cleanly`);
  }

  // Stage 16.2 / 16.5: buildStatusSummary screen reader clarity check
  const summary = Engine.buildStatusSummary(gen);
  if (!summary || !summary.includes(gen.name) || !summary.includes("도덕 성향") || forbiddenSymbols.test(summary)) {
    fail(4, `buildStatusSummary invalid or missing alignment/contains forbidden symbols: "${summary}"`);
  }

  // Stage 16.5: 3-way Alignment Engine Unit Tests
  const aTest = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
  aTest.age = 26;
  const info0 = Engine.getAlignmentInfo(aTest);
  if (info0.dominant !== "neutral" || info0.tier !== 0 || info0.label !== "실리적 중립") {
    fail(4, `Initial alignment info mismatch: ${JSON.stringify(info0)}`);
  }
  Engine.applyAlignDelta(aTest, { humane: 20, dogmatic: 20, ruthless: -5 });
  const infoTie = Engine.getAlignmentInfo(aTest);
  if (infoTie.dominant !== "neutral" || !infoTie.tied || infoTie.label !== "갈등하는 신념" || aTest.alignment.ruthless !== 0) {
    fail(4, `Tied alignment or clamp mismatch: ${JSON.stringify(infoTie)}`);
  }
  Engine.applyAlignDelta(aTest, { humane: 160 });
  if (aTest.alignment.humane !== 100 || Engine.getAlignmentInfo(aTest).dominant !== "humane" || Engine.getAlignmentInfo(aTest).tier !== 3) {
    fail(4, `Alignment upper clamp or tier 3 mismatch: ${JSON.stringify(Engine.getAlignmentInfo(aTest))}`);
  }
  if (!Engine.checkReq(aTest, { minAlign: { humane: 60 }, maxAlign: { ruthless: 10 }, anyDominantAlign: ["humane"] })) {
    fail(4, `checkReq alignment conditions failed on valid state`);
  }
  if (Engine.checkReq(aTest, { anyDominantAlign: ["ruthless"] })) {
    fail(4, `checkReq anyDominantAlign matched wrong dominant alignment`);
  }
  const descAlign = Engine.describeReq({ minAlign: { humane: 20 }, maxAlign: { ruthless: 15 }, anyDominantAlign: ["humane"] });
  if (!descAlign || !descAlign.includes("자비") || !descAlign.includes("암흑")) {
    fail(4, `describeReq alignment formatting failed: "${descAlign}"`);
  }

  // Underhive boss offer blocked for humane dominant
  aTest.careerId = "underhive_ganger";
  aTest.stats = { WS: 60, BS: 50, T: 55, Ag: 55, Int: 50, WP: 50, Fel: 60, Inf: 65 };
  const blockedCrimeOffer = Engine.createDynamicCareerOfferEvent(aTest, null, { forceOffer: true, targetCareerId: "hive_crime_lord" });
  if (blockedCrimeOffer && blockedCrimeOffer.offeredCareerId === "hive_crime_lord") {
    fail(4, `Humane dominant character was offered hive_crime_lord`);
  }

  // Ruthless secular villain separation, chaos_cultist shortcut (corr>=35 + ruthless>=40), obituary epilogue & penance shift
  const ruth = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
  ruth.age = 30;
  ruth.careerId = "menial_worker";
  ruth.corruption = 18;
  ruth.alignment = { humane: 0, dogmatic: 5, ruthless: 40 };
  if (Engine.checkReq(ruth, Engine.getCareer("chaos_cultist").req)) {
    fail(4, `Low-corruption secular ruthless character (corr=18) should not unlock chaos_cultist`);
  }
  const ruthGrade = Engine.evaluateLifeGrade(ruth);
  if (!ruthGrade.verdict.includes("세속적 악인")) {
    fail(4, `Secular ruthless obituary epilogue missing: "${ruthGrade.verdict}"`);
  }
  ruth.corruption = 36;
  if (!Engine.checkReq(ruth, Engine.getCareer("chaos_cultist").req)) {
    fail(4, `Ruthless >= 40 + corruption >= 35 shortcut failed to unlock chaos_cultist`);
  }
  ruth.year = 960;
  const penRes = Engine.performAction(ruth, "penance");
  if (!penRes.ok || ruth.alignment.ruthless !== 37 || ruth.alignment.dogmatic !== 6) {
    fail(4, `Penance failed to shift ruthless(-3) / dogmatic(+1): ${JSON.stringify(ruth.alignment)}`);
  }

  // Red-Team regression: Custodes, Grey Knight & Living Saint remain incorruptible even under forbidden focus
  for (const [cid, tag] of [["adeptus_custodes", "custodes"], ["grey_knight", "grey_knight"], ["living_saint", "living_saint"]]) {
    const inc = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "armageddon", gender: "male" });
    inc.age = 40;
    inc.careerId = cid;
    inc.tags.push(tag, "transhuman");
    inc.corruption = 0;
    inc.focus = "forbidden";
    for (let q = 0; q < 30; q++) {
      inc.pendingEvent = null;
      inc.wounds = inc.maxWounds;
      Engine.advanceQuarter(inc);
      inc.pendingEvent = null;
    }
    if (!inc.alive || inc.corruption !== 0) {
      fail(4, `Incorruptible ${cid} gained corruption under forbidden focus (alive=${inc.alive}, corr=${inc.corruption})`);
    }
  }

  await runStageRegressionGateS17To23({
    DATA,
    Engine,
    fail,
    eventFiles,
    eventSourceByIndex,
    validateEventChoices,
    producedTags,
    gen,
    wmOffer,
    govOffer
  });
  await runStageRegressionGateS24To27({
    DATA,
    Engine,
    fail,
    validateEventChoices,
    forbiddenTerms,
    forbiddenSymbols
  });
  await runV2Phase1BRegressionGate({
    DATA,
    Engine,
    fail
  });
  await runV2Phase2RegressionGate({
    DATA,
    Engine,
    fail
  });
  await runV2Phase3Gate({ DATA, Engine, eventSourceByIndex, chronSourceByIndex, fail });
  await runV3Phase2RegressionGate({ DATA, Engine, fail });
}

console.log(`[Gate 4] Integrity, ${DATA.CAREERS.filter((c) => c.selectable).length}-career metadata, alignment schema, tag production, describeReq, dynamic offers, migration, honorable ending & Stage 17-27 / Phase 1B-2 guards verified.`);

// ============================================================================
// Gate 4P: 대표 페르소나 신분·생활권·신체 정합성 & 최소 풀 하한(>= 8) 검증 (모듈 위임)
// ============================================================================
runPersonaAuditGate({ DATA, Engine, fail });

// ============================================================================
// Gate 9 (9A ~ 9I): 서사 정합성 불변량 통합 정본 게이트 (기본 qa / CI 상시 승격)
// ============================================================================
await runCoherenceGate({ DATA, Engine, eventSourceByIndex, chronSourceByIndex, deepMode: DEEP_MODE, fail });

// ============================================================================
// Gate 5: 소프트락 · 유년기 풀(22행성 각 4+) · fastChildhood · 2400로그 보존 · 중복률
// ============================================================================
let minAge2 = 999;
let minAge10 = 999;
for (const w of DATA.WORLDS) {
  const st = Engine.createCharacter({ mode: "custom", worldId: w.id, originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
  st.age = 2;
  const c2 = DATA.CHRONICLES.filter((c) => Engine.checkReq(st, c.req)).length;
  st.age = 10;
  const c10 = DATA.CHRONICLES.filter((c) => Engine.checkReq(st, c.req)).length;
  if (c2 < 4) fail(5, `World ${w.id} age 2 chronicle pool < 4 (${c2})`);
  if (c10 < 4) fail(5, `World ${w.id} age 10 chronicle pool < 4 (${c10})`);
  minAge2 = Math.min(minAge2, c2);
  minAge10 = Math.min(minAge10, c10);
}

function pickSmartChoice(st) {
  let bestIdx = -1;
  let bestScore = -9999;
  const choices = (st.pendingEvent && st.pendingEvent.choices) || [];
  for (let idx = 0; idx < choices.length; idx++) {
    const ch = choices[idx];
    if (!Engine.checkReq(st, ch.req)) continue;
    let sc = 50;
    if (ch.check) sc = Engine.computeCheckPreview(st, ch.check).target;
    else if (ch.effect && ch.effect.instantDeath) sc = -500;
    else if (ch.effect && (ch.effect.wounds || 0) < 0) sc = 45 + ch.effect.wounds;
    if (sc > bestScore) {
      bestScore = sc;
      bestIdx = idx;
    }
  }
  return bestIdx >= 0 ? bestIdx : choices.findIndex((ch) => !ch.req);
}

// fastChildhood unit test
{
  const fastSt = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
  let ticks = 0;
  while (fastSt.alive && fastSt.age < 13 && ticks < 40) {
    Engine.advanceQuarter(fastSt, { fastChildhood: true });
    while (fastSt.alive && fastSt.pendingEvent) Engine.resolvePendingChoice(fastSt, pickSmartChoice(fastSt));
    ticks++;
  }
  if (ticks > 16) fail(5, `fastChildhood took ${ticks} ticks to reach age 13 (expected <= 16)`);
}

// 2400-log birth preservation unit test
{
  const longSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "planetary_noble", traitId: "none", eraId: "eisenhorn", gender: "male" });
  longSt.careerId = "adeptus_custodes";
  longSt.tags.push("custodes", "transhuman");
  const birthLog = longSt.logs[0];
  for (let i = 0; i < 2520; i++) {
    longSt.alive = true;
    longSt.wounds = 100;
    longSt.corruption = 0;
    longSt.pendingEvent = null;
    Engine.advanceQuarter(longSt);
    longSt.pendingEvent = null;
  }
  if (longSt.logs.length > 2400) fail(5, `Log retention exceeded 2400 (${longSt.logs.length})`);
  if (!longSt.logs.includes(birthLog)) fail(5, `Birth log was pruned at 2400 cap`);
}

// Childhood duplication rate across 100 lives
let kidTotal = 0;
let kidDup = 0;
for (let i = 0; i < 100; i++) {
  const st = Engine.createCharacter({ mode: "random" });
  const seenText = new Set();
  let g = 0;
  while (st.alive && st.age < 14 && g < 80) {
    g++;
    Engine.advanceQuarter(st);
    while (st.alive && st.pendingEvent) Engine.resolvePendingChoice(st, pickSmartChoice(st));
  }
  for (const l of st.logs) {
    if (l.kind === "chronicle" || l.kind === "chronicle-grim") {
      kidTotal++;
      if (seenText.has(l.text)) kidDup++;
      seenText.add(l.text);
    }
  }
}
const kidDupRate = kidTotal ? (kidDup / kidTotal) * 100 : 0;
if (kidDupRate > 30) fail(5, `Childhood duplication rate ${kidDupRate.toFixed(1)}% exceeded 30%`);
console.log(`[Gate 5] Softlocks=0, childhood pool min(age2=${minAge2}, age10=${minAge10}), dupRate=${kidDupRate.toFixed(1)}%, 2400-log birth preserved.`);

// ============================================================================
// Gate 7A/7B (--deep 우선 실행): 전직 그래프 모순 · 전수 합성 도달성 감사 (Fail-Fast)
// ============================================================================
const careerById = new Map(DATA.CAREERS.map((c) => [c.id, c]));
const selectableCareers = DATA.CAREERS.filter((c) => c.selectable);

if (DEEP_MODE) {
  runCareerAuditGate({ DATA, Engine, eventSourceByIndex, chronSourceByIndex, fail });
}

// ============================================================================
// Gate 6 / 7C: 멀티-초점 스트레스 시뮬레이션 (기본 300생애 / --deep 1,500생애) & 1,000분기 벤치마크
// ============================================================================
const focuses = DEEP_MODE
  ? ["survival", "combat", "lore", "faith", "politics", "forbidden"]
  : ["survival", "combat", "lore", "faith", "politics"];
const LIVES_PER_FOCUS = CUSTOM_LIVES_PER_FOCUS || (DEEP_MODE ? 250 : 60);
const totalSimLives = focuses.length * LIVES_PER_FOCUS;

let maxRepeat = 0;
let nihilusMismatch = 0;
let scholaStuck = 0;
let childStuck = 0;
let s8Triggers = 0;
let youthFatalStandTriggers = 0;
let age0InfTriggers = 0;
let unreplacedBondPlaceholders = 0;
let careerOfferTriggers = 0;
let resolvedEventChecks = 0;
let missingEventTitleLogs = 0;
let totalLifeChronicles = 0;
let dupLifeChronicles = 0;
let perLifeChronDupRateSum = 0;
let mortalChronTotal = 0;
let mortalChronDup = 0;
const RAW_BOND_LEAK_RE = /\{bond_[^}]*\}/i;
const reachedCareers = new Set();
const seenEvents = new Set();
const tierReached = { 4: 0, 5: 0, 6: 0 };
const alignDist = { humane: 0, dogmatic: 0, ruthless: 0, neutral: 0 };
const milestones = {
  highLord: 0,
  governor: 0,
  rogueTrader: 0,
  astartes: 0,
  custodes: 0,
  greyKnight: 0,
  navigator: 0,
  assassin: 0,
  knight: 0,
  livingSaint: 0,
  chaos: 0,
  daemonPrince: 0
};

for (const foc of focuses) {
  const allAges = [];
  const mortalAges = [];
  let violent = 0;
  let heretic = 0;
  for (let i = 0; i < LIVES_PER_FOCUS; i++) {
    const st = Engine.createCharacter({ mode: "random" });
    st.focus = foc;
    let steps = 0;
    while (st.alive && steps < 2400) {
      steps++;
      Engine.advanceQuarter(st);
      if (st.globalFlags.greatRiftOpened) {
        const w = Engine.getWorld(st.worldId);
        const seg = DATA.SEGMENTA[st.segmentum];
        const expected = w.sanctusOverride ? false : Boolean(w.nihilusOverride || (seg && seg.nihilusAfterRift));
        if (st.tags.includes("imperial_nihilus") !== expected) nihilusMismatch++;
      }
      if (st.age >= 19 && st.careerId === "child") {
        childStuck++;
        if (st.tags.includes("schola")) scholaStuck++;
      } else if (st.age >= 19 && st.careerId === "schola_cadet") {
        scholaStuck++;
      }
      while (st.alive && st.pendingEvent) {
        if ((st.pendingEvent.id || "").startsWith("ev_s8_crisis_")) s8Triggers++;
        if (st.pendingEvent.id === "dyn_youth_fatal_stand") youthFatalStandTriggers++;
        if (st.pendingEvent.isCareerOffer) careerOfferTriggers++;
        if (
          (st.pendingEvent.title && RAW_BOND_LEAK_RE.test(st.pendingEvent.title)) ||
          (st.pendingEvent.text && RAW_BOND_LEAK_RE.test(st.pendingEvent.text)) ||
          (st.pendingEvent.choices || []).some((ch) => ch && ch.label && RAW_BOND_LEAK_RE.test(ch.label))
        ) {
          unreplacedBondPlaceholders++;
        }
        const prevTop = (st.logs && st.logs[0]) || null;
        const res = Engine.resolvePendingChoice(st, pickSmartChoice(st));
        if (res && res.eventTitle) {
          resolvedEventChecks++;
          let foundTitled = false;
          for (let li = 0; li < (st.logs || []).length; li++) {
            if (st.logs[li] === prevTop) break;
            if (st.logs[li] && typeof st.logs[li].eventTitle === "string" && st.logs[li].eventTitle.trim().length > 0) {
              foundTitled = true;
              break;
            }
          }
          if (!foundTitled) missingEventTitleLogs++;
        }
      }
    }
    for (let li = 0; li < (st.logs || []).length; li++) {
      const le = st.logs[li];
      if (
        le &&
        ((typeof le.text === "string" && RAW_BOND_LEAK_RE.test(le.text)) ||
          (typeof le.eventPremise === "string" && RAW_BOND_LEAK_RE.test(le.eventPremise)) ||
          (typeof le.choiceSummary === "string" && RAW_BOND_LEAK_RE.test(le.choiceSummary)))
      ) {
        unreplacedBondPlaceholders++;
      }
    }
    if (
      (st.deathCause && RAW_BOND_LEAK_RE.test(st.deathCause)) ||
      (st.finalGrade && st.finalGrade.verdict && RAW_BOND_LEAK_RE.test(st.finalGrade.verdict))
    ) {
      unreplacedBondPlaceholders++;
    }
    const lifeChronCounts = st.chronicleCounts || {};
    let lc = 0;
    let ld = 0;
    for (const [cid, cnt] of Object.entries(lifeChronCounts)) {
      lc += cnt;
      if (cnt > 1) ld += cnt - 1;
      if (cid.startsWith("ch_s26_inf0_")) age0InfTriggers += cnt;
    }
    totalLifeChronicles += lc;
    dupLifeChronicles += ld;
    perLifeChronDupRateSum += lc ? (ld / lc) * 100 : 0;
    if (st.age < 100) {
      mortalChronTotal += lc;
      mortalChronDup += ld;
    }
    let maxTier = 0;
    for (const cid of (st.careerHistory || [st.careerId])) {
      if (!cid || cid === "child") continue;
      reachedCareers.add(cid);
      const co = careerById.get(cid);
      if (co && co.tier > maxTier) maxTier = co.tier;
    }
    const domAlign = Engine.getAlignmentInfo(st).dominant;
    alignDist[domAlign] = (alignDist[domAlign] || 0) + 1;
    if (DEEP_MODE) {
      if (maxTier >= 4) tierReached[4]++;
      if (maxTier >= 5) tierReached[5]++;
      if (maxTier >= 6) tierReached[6]++;
      if (st.tags.includes("high_lord_terra")) milestones.highLord++;
      if (st.tags.includes("planetary_governor") || st.tags.includes("sector_lord")) milestones.governor++;
      if (st.tags.includes("rogue_trader")) milestones.rogueTrader++;
      if (st.tags.includes("astartes")) milestones.astartes++;
      if (st.tags.includes("custodes")) milestones.custodes++;
      if (st.tags.includes("grey_knight")) milestones.greyKnight++;
      if (st.tags.includes("navigator")) milestones.navigator++;
      if (st.tags.includes("assassin")) milestones.assassin++;
      if (st.tags.includes("imperial_knight")) milestones.knight++;
      if (st.tags.includes("living_saint")) milestones.livingSaint++;
      if (st.tags.includes("heretic") || st.tags.includes("chaos_aligned")) { milestones.chaos++; heretic++; }
      if (st.tags.includes("daemon_prince")) milestones.daemonPrince++;
    }
    allAges.push(st.age);
    if (!st.tags.includes("astartes") && !st.tags.includes("custodes") && !st.tags.includes("rejuvenat") && !st.tags.includes("daemon_prince") && !st.tags.includes("living_saint") && !st.tags.includes("navigator")) {
      mortalAges.push(st.age);
    }
    if (!Engine.isNonViolentDeathCause(st.deathCause)) violent++;
    for (const [eid, cnt] of Object.entries(st.eventCounts || {})) {
      if (DEEP_MODE) seenEvents.add(eid);
      if (cnt > maxRepeat) maxRepeat = cnt;
    }
  }
  allAges.sort((a, b) => a - b);
  mortalAges.sort((a, b) => a - b);
  const allMed = allAges[Math.floor(allAges.length / 2)];
  const mortMed = mortalAges.length ? mortalAges[Math.floor(mortalAges.length / 2)] : 0;
  const hereticCol = DEEP_MODE ? ` heretic=${String(Math.round((heretic / LIVES_PER_FOCUS) * 100)).padStart(2)}%` : "";
  console.log(
    `  Focus=${foc.padEnd(9)} allMed=${String(allMed).padStart(3)} ` +
    `mortalMed=${String(mortMed).padStart(3)} (n=${String(mortalAges.length).padStart(3)}) ` +
    `violent=${String(Math.round((violent / LIVES_PER_FOCUS) * 100)).padStart(2)}%${hereticCol}`
  );
}

const perLifeChronDupRate = totalSimLives ? perLifeChronDupRateSum / totalSimLives : 0;
const mortalChronDupRate = mortalChronTotal ? (mortalChronDup / mortalChronTotal) * 100 : 0;
const rawChronDupRate = totalLifeChronicles ? (dupLifeChronicles / totalLifeChronicles) * 100 : 0;
const eventTitleRate = resolvedEventChecks ? ((resolvedEventChecks - missingEventTitleLogs) / resolvedEventChecks) * 100 : 100;

if (maxRepeat > 2) fail(6, `Event repeat count exceeded 2: ${maxRepeat}`);
if (nihilusMismatch > 0) fail(6, `imperial_nihilus mismatch detected in ${nihilusMismatch} quarters`);
if (scholaStuck > 0) fail(6, `schola career remained child past age 18 in ${scholaStuck} quarters`);
if (childStuck > 0) fail(6, `character remained child past age 18 in ${childStuck} quarters`);
if (careerOfferTriggers === 0) fail(6, `No dynamic career offers triggered across ${totalSimLives} simulated lives`);
if (age0InfTriggers === 0) fail(6, `No age-0 infant chronicles (ch_s26_inf0_*) triggered across ${totalSimLives} simulated lives`);
if (missingEventTitleLogs > 0) fail(6, `Event outcome logs missing eventTitle: ${missingEventTitleLogs}/${resolvedEventChecks}`);
if (unreplacedBondPlaceholders > 0) fail(6, `Unreplaced {bond_*} placeholder detected at runtime: ${unreplacedBondPlaceholders}`);
if (perLifeChronDupRate > 28) fail(6, `Per-life mean chronicle repeat rate ${perLifeChronDupRate.toFixed(1)}% exceeded 28%`);
if (mortalChronDupRate > 22) fail(6, `Mortal (<100y) chronicle repeat rate ${mortalChronDupRate.toFixed(1)}% exceeded 22%`);

// 1,000-quarter engine CPU benchmark
const benchSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "male" });
benchSt.careerId = "inquisitor";
benchSt.tags.push("inquisitor", "rosette", "ordo_hereticus", "rejuvenat");
const t0 = performance.now();
for (let i = 0; i < 1000; i++) {
  benchSt.alive = true;
  benchSt.wounds = 100;
  benchSt.corruption = 0;
  benchSt.pendingEvent = null;
  Engine.advanceQuarter(benchSt);
  benchSt.pendingEvent = null;
}
const benchMs = performance.now() - t0;

console.log(
  `[Gate 6${DEEP_MODE ? "/7C" : ""}] ${totalSimLives} lives complete: maxRepeat=${maxRepeat}, nihilusMismatch=${nihilusMismatch}, ` +
  `childStuck=${childStuck}, careerOffers=${careerOfferTriggers}, youthStands=${youthFatalStandTriggers}, age0Inf=${age0InfTriggers}, bondLeaks=${unreplacedBondPlaceholders}, reachedCareers=${reachedCareers.size}/${selectableCareers.length}, ` +
  `eventTitlePreserved=${eventTitleRate.toFixed(1)}%, chronDup(perLife=${perLifeChronDupRate.toFixed(1)}%, mortal=${mortalChronDupRate.toFixed(1)}%, raw=${rawChronDupRate.toFixed(1)}%), ` +
  `s8Crises=${s8Triggers} (avg ${(s8Triggers / totalSimLives).toFixed(1)}/life), 1000q=${benchMs.toFixed(1)}ms`
);
if (DEEP_MODE) {
  console.log(
    `  [Deep Distribution] naturalEvents=${seenEvents.size}/${DATA.EVENTS.length} | ` +
    `Align(H=${alignDist.humane}, D=${alignDist.dogmatic}, R=${alignDist.ruthless}, N=${alignDist.neutral}) | ` +
    `T4+=${tierReached[4]}, T5+=${tierReached[5]}, T6=${tierReached[6]} | ` +
    `HighLord=${milestones.highLord}, Gov=${milestones.governor}, RT=${milestones.rogueTrader}, ` +
    `Astartes=${milestones.astartes}, Custodes=${milestones.custodes}, GK=${milestones.greyKnight}, ` +
    `Nav=${milestones.navigator}, Ass=${milestones.assassin}, Knight=${milestones.knight}, Saint=${milestones.livingSaint}, ` +
    `Chaos=${milestones.chaos}, DaemonPrince=${milestones.daemonPrince}`
  );

  // Stage 16.5: 3-way comparative alignment roleplay bias check (when biased events exist for all 3 axes)
  const biasedCounts = {
    humane: DATA.EVENTS.filter((e) => e.alignBias === "humane").length,
    dogmatic: DATA.EVENTS.filter((e) => e.alignBias === "dogmatic").length,
    ruthless: DATA.EVENTS.filter((e) => e.alignBias === "ruthless").length
  };
  if (biasedCounts.humane >= 4 && biasedCounts.dogmatic >= 4 && biasedCounts.ruthless >= 4) {
    const pickAlignedChoice = (st, targetAxis) => {
      const choices = (st.pendingEvent && st.pendingEvent.choices) || [];
      const others = ["humane", "dogmatic", "ruthless"].filter((k) => k !== targetAxis);
      let bestIdx = -1;
      let bestScore = -9999;
      for (let idx = 0; idx < choices.length; idx++) {
        const ch = choices[idx];
        if (!Engine.checkReq(st, ch.req)) continue;
        const outs = [ch.effect, ch.success].filter(Boolean);
        let netAlign = null;
        for (const o of outs) {
          if (o.align) {
            const gain = o.align[targetAxis] || 0;
            const rival = Math.max(0, o.align[others[0]] || 0) + Math.max(0, o.align[others[1]] || 0);
            const cur = gain - rival * 0.5;
            if (netAlign === null || cur > netAlign) netAlign = cur;
          }
        }
        let sc = netAlign !== null ? netAlign * 20 : 0;
        if (ch.effect && ch.effect.instantDeath) sc -= 1000;
        if (netAlign === null) {
          if (ch.check) sc = ((st.stats[ch.check.stat] || 20) + (ch.check.diff || 0)) * 0.15;
          else sc = 4;
        }
        if (sc > bestScore) {
          bestScore = sc;
          bestIdx = idx;
        }
      }
      return bestIdx >= 0 ? bestIdx : choices.findIndex((ch) => !ch.req);
    };
    const compSummary = [];
    for (const targetAxis of ["humane", "dogmatic", "ruthless"]) {
      const seenBias = { humane: 0, dogmatic: 0, ruthless: 0 };
      let domMatched = 0;
      const COMP_LIVES = 45;
      for (let i = 0; i < COMP_LIVES; i++) {
        const st = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
        st.focus = targetAxis === "dogmatic" ? "faith" : targetAxis === "ruthless" ? "politics" : "survival";
        let steps = 0;
        while (st.alive && steps < 900) {
          steps++;
          Engine.advanceQuarter(st);
          while (st.alive && st.pendingEvent) {
            const b = st.pendingEvent.alignBias;
            if (b && seenBias[b] !== undefined) seenBias[b]++;
            Engine.resolvePendingChoice(st, pickAlignedChoice(st, targetAxis));
          }
        }
        if (Engine.getAlignmentInfo(st).dominant === targetAxis) domMatched++;
      }
      compSummary.push(`${targetAxis}(dom=${domMatched}/${COMP_LIVES}, H:${seenBias.humane}/D:${seenBias.dogmatic}/R:${seenBias.ruthless})`);
      const others = ["humane", "dogmatic", "ruthless"].filter((k) => k !== targetAxis);
      if (domMatched < Math.floor(COMP_LIVES * 0.35)) {
        fail(7, `Alignment roleplay "${targetAxis}" reached dominant in only ${domMatched}/${COMP_LIVES} lives`);
      }
      if (seenBias[targetAxis] <= seenBias[others[0]] || seenBias[targetAxis] <= seenBias[others[1]]) {
        fail(7, `Alignment bias weighting failed for "${targetAxis}": ${JSON.stringify(seenBias)}`);
      }
    }
    console.log(`  [Alignment Comparative] ${compSummary.join(" | ")}`);
  }

  // Stage 22-C: Grimdark Mode 300-life dual-mode probe & req.difficulty isolation check
  const grimdarkOnlyIds = new Set(
    DATA.EVENTS.filter((e) => e.req && e.req.difficulty === "grimdark").map((e) => e.id)
  );
  let standardGrimLeaks = 0;
  for (const eid of seenEvents) {
    if (grimdarkOnlyIds.has(eid)) standardGrimLeaks++;
  }
  if (standardGrimLeaks > 0) {
    fail(7, `Grimdark-only events leaked into standard mode simulation (${standardGrimLeaks} leaks)`);
  }

  const GRIM_LIVES = 300;
  const grimAges = [];
  const grimReached = new Set();
  let grimViolent = 0;
  let grimEventsHit = 0;
  let grimMaxRep = 0;
  for (let i = 0; i < GRIM_LIVES; i++) {
    const st = Engine.createCharacter({ mode: "random", difficulty: "grimdark" });
    st.focus = focuses[i % focuses.length];
    let steps = 0;
    while (st.alive && steps < 1800) {
      steps++;
      Engine.advanceQuarter(st);
      while (st.alive && st.pendingEvent) {
        if (grimdarkOnlyIds.has(st.pendingEvent.id)) grimEventsHit++;
        Engine.resolvePendingChoice(st, pickSmartChoice(st));
      }
    }
    grimAges.push(st.age);
    if (!Engine.isNonViolentDeathCause(st.deathCause)) grimViolent++;
    for (const cid of (st.careerHistory || [st.careerId])) {
      if (cid && cid !== "child") grimReached.add(cid);
    }
    for (const cnt of Object.values(st.eventCounts || {})) {
      if (cnt > grimMaxRep) grimMaxRep = cnt;
    }
  }
  grimAges.sort((a, b) => a - b);
  const grimMedAge = grimAges[Math.floor(grimAges.length / 2)];
  if (grimEventsHit === 0) fail(7, "Grimdark-only events never triggered in 300 grimdark lives");
  if (grimMaxRep > 2) fail(7, `Grimdark mode event repeat exceeded 2: ${grimMaxRep}`);
  console.log(
    `  [Grimdark Probe] ${GRIM_LIVES} lives: medAge=${grimMedAge}, violent=${Math.round((grimViolent / GRIM_LIVES) * 100)}%, ` +
    `grimdarkEvents=${grimEventsHit}, reachedCareers=${grimReached.size}/${selectableCareers.length}, standardLeaks=${standardGrimLeaks}`
  );
}

if (CHECK_DIST) {
  runDistBundleGate({ rootDir: ROOT, readRel, fail, coreData: DATA, glossaryTerms: DATA.GLOSSARY_TERMS });
}

if (warnings.length) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  warnings.forEach((w) => console.log("  - " + w));
}

console.log(`\n=== QA SUMMARY: ${errors.length} ERRORS ===`);
if (errors.length) {
  errors.forEach((e) => console.error("  ERROR: " + e));
  process.exit(1);
}
console.log(DEEP_MODE ? "ALL 7 QA GATES + GATE 9 (INCLUDING --deep) PASSED WITH 0 ERRORS." : "ALL 6 QA GATES + GATE 9 PASSED WITH 0 ERRORS.");

