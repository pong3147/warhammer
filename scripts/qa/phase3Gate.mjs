// Phase 3 (v2.0 2,000+ 코퍼스 정밀 정화 · D1-D6 · Phase 2 P2 6대 잔여결함 회귀) 상설 QA 게이트
const BANNED_TERMS = [
  /어뎁투스/g,
  /아비테스/g,
  /어드미니스트라툼/g,
  /인퀴지션/g,
  /스콜라 프로게니움/g,
  /임페리움 상투스/g,
  /키카트릭스/g,
  /배드압/g,
  /루그프트/g,
  /트라잔 발로리스/g,
  /로건 그림나르/g,
  /시기스문트/g,
  /캣찬 데블/g,
  /오크 노브/g,
  /크리그 데스 코어/g
];
const BANNED_SYMBOLS_RE = /[★↗←✓↑↓]/;
const VALID_SCENE_NEED_KEYS = new Set([
  "minUrban",
  "hasCivicMarkets",
  "hasManufactorum",
  "hasSpaceportTraffic",
  "frontline",
  "anyClimates",
  "excludeClimates"
]);

const ACQUIRED_NEG_SET = new Set([
  "crippled_limb",
  "shell_shocked",
  "warp_scarred",
  "chronic_toxins",
  "notorious_ruthless",
  "imperial_debt"
]);

// 실패 선택지에서 성공과 공유 허용되는 태그 목록 (모두 실제 피해/비용 동반 필수)
const FAIL_ALLOWED_SHARED_EXACT = new Set([
  "solemnace_debt",
  "sanctioned_psyker",
  "militarum",
  "imperial_military",
  "saint_mercy_aspect",
  "saint_wrath_aspect",
  "mark_khorne",
  "mark_tzeentch",
  "mark_nurgle",
  "mark_slaanesh",
  "bond_childhood_friend",
  "bond_guard_comrade",
  "bond_battle_brother",
  "bond_ordo_partner",
  "bond_void_companion",
  "bond_heretic_pact",
  "bond_comrade",
  "bond_mentor",
  "bond_rival",
  "bond_heir"
]);

const FAIL_STRUCTURAL_NO_FREEBIE_SET = new Set([
  "saint_mercy_aspect",
  "saint_wrath_aspect",
  "mark_khorne",
  "mark_tzeentch",
  "mark_nurgle",
  "mark_slaanesh",
  "bond_childhood_friend",
  "bond_guard_comrade",
  "bond_battle_brother",
  "bond_ordo_partner",
  "bond_void_companion",
  "bond_heretic_pact",
  "bond_comrade",
  "bond_mentor",
  "bond_rival",
  "bond_heir"
]);

function isAllowedSharedFailTag(tag) {
  if (!tag || typeof tag !== "string") return false;
  if (tag.startsWith("met_")) return true;
  if (tag.endsWith("_survivor") || tag.endsWith("_scar")) return true;
  return FAIL_ALLOWED_SHARED_EXACT.has(tag);
}

function checkCleanText(owner, text, fail, gateNum = 3) {
  if (typeof text !== "string" || !text.trim()) {
    fail(gateNum, `Phase 3 empty/non-string text in ${owner}`);
    return;
  }
  for (const re of BANNED_TERMS) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) fail(3, `Phase 3 forbidden term "${m[0]}" in ${owner}`);
  }
  const sym = text.match(BANNED_SYMBOLS_RE);
  if (sym) fail(3, `Phase 3 decorative symbol "${sym[0]}" in ${owner}`);
}

function hasSubstantialFailCost(outcome) {
  if (!outcome || typeof outcome !== "object") return false;
  if (outcome.wounds && outcome.wounds < 0) return true;
  if (outcome.corruption && outcome.corruption > 0) return true;
  if (outcome.faith && outcome.faith < 0) return true;
  if (outcome.stats && Object.values(outcome.stats).some((v) => v < 0)) return true;
  if (
    Array.isArray(outcome.addTags) &&
    outcome.addTags.some(
      (t) => ACQUIRED_NEG_SET.has(t) || t === "disowned_noble" || t === "heretic"
    )
  ) {
    return true;
  }
  if (Array.isArray(outcome.removeTags) && outcome.removeTags.length > 0) return true;
  return false;
}

export async function runV2Phase3Gate({
  DATA,
  Engine,
  eventSourceByIndex,
  chronSourceByIndex,
  fail
}) {
  const origRand = Math.random;
  const worldIdSet = new Set(DATA.WORLDS.map((w) => w.id));
  const roleBandSet = new Set(Engine.ROLE_BAND_ORDER || []);
  const urbanOrderSet = new Set(Engine.URBAN_LEVEL_ORDER || []);
  const climateSet = new Set(Object.keys(Engine.CLIMATE_LABELS || {}));

  const validateReqPhase3 = (owner, req) => {
    if (!req || typeof req !== "object") return;
    if (req.minRoleBand !== undefined && !roleBandSet.has(req.minRoleBand)) {
      fail(4, `Phase 3 invalid minRoleBand "${req.minRoleBand}" in ${owner}`);
    }
    if (req.maxRoleBand !== undefined && !roleBandSet.has(req.maxRoleBand)) {
      fail(4, `Phase 3 invalid maxRoleBand "${req.maxRoleBand}" in ${owner}`);
    }
    if (req.sceneNeeds !== undefined) {
      if (!req.sceneNeeds || typeof req.sceneNeeds !== "object" || Array.isArray(req.sceneNeeds)) {
        fail(4, `Phase 3 invalid sceneNeeds object in ${owner}`);
      } else {
        for (const [k, v] of Object.entries(req.sceneNeeds)) {
          if (!VALID_SCENE_NEED_KEYS.has(k)) {
            fail(4, `Phase 3 unsupported sceneNeeds key "${k}" in ${owner}`);
          } else if (k === "minUrban") {
            if (!urbanOrderSet.has(v)) fail(4, `Phase 3 invalid sceneNeeds.minUrban "${v}" in ${owner}`);
          } else if (k === "anyClimates" || k === "excludeClimates") {
            if (!Array.isArray(v) || v.some((c) => typeof c !== "string" || !climateSet.has(c))) {
              fail(4, `Phase 3 invalid sceneNeeds.${k} value in ${owner}`);
            }
          } else if (typeof v !== "boolean") {
            fail(4, `Phase 3 sceneNeeds.${k} must be boolean in ${owner}`);
          }
        }
      }
    }
    if (req.maxYearsOnWorld !== undefined && (!Number.isFinite(req.maxYearsOnWorld) || req.maxYearsOnWorld < 0)) {
      fail(4, `Phase 3 invalid maxYearsOnWorld in ${owner}`);
    }
    if (req.firstVisitOnly !== undefined && typeof req.firstVisitOnly !== "boolean") {
      fail(4, `Phase 3 invalid firstVisitOnly in ${owner}`);
    }
    if (Array.isArray(req.or)) {
      req.or.forEach((sub, idx) => validateReqPhase3(`${owner}.or[${idx}]`, sub));
    }
  };

  try {
    // -------------------------------------------------------------------------
    // 1 & 2. Phase 3 스키마 검증 + 무생략 로그 프레미스/선택지 요약 0건 게이트
    // -------------------------------------------------------------------------
    const allEvs = [
      ...DATA.EVENTS.map((ev, idx) => ({ ev, src: (eventSourceByIndex && eventSourceByIndex[idx]) || ev.id, kind: "EV" })),
      ...DATA.TIMELINE.map((tl) => ({ ev: tl, src: `timeline:${tl.id}`, kind: "TL" }))
    ];

    let premiseChecked = 0;
    let choiceSummaryChecked = 0;

    for (const { ev, src, kind } of allEvs) {
      const owner = `${src}#${ev.id}`;
      validateReqPhase3(owner, ev.req || ev.filter);

      if (ev.logPremise !== undefined) {
        checkCleanText(`${owner}.logPremise`, ev.logPremise, fail, 3);
        const lp = String(ev.logPremise || "").trim();
        if (lp.length > 95) {
          fail(4, `Phase 3 logPremise > 95 chars (${lp.length}) in ${owner}: ${lp}`);
        }
        if (/(\.\.\.|…)$/.test(lp)) {
          fail(4, `Phase 3 logPremise ends with ellipsis in ${owner}: ${lp}`);
        }
      }

      const effPremise = Engine.extractEventPremise(ev.text || "", ev.logPremise || null);
      premiseChecked++;
      if (!effPremise) {
        fail(4, `Phase 3 empty extractEventPremise in ${owner}`);
      } else {
        if (effPremise.length > 95) {
          fail(4, `Phase 3 first-sentence premise > 95 chars (${effPremise.length}) without <=95 logPremise in ${owner}`);
        }
        if (/(\.\.\.|…)$/.test(effPremise)) {
          fail(4, `Phase 3 premise has trailing ellipsis in ${owner}: ${effPremise}`);
        }
      }

      if (ev.textVariants !== undefined) {
        if (!Array.isArray(ev.textVariants)) {
          fail(4, `Phase 3 textVariants must be array in ${owner}`);
        } else {
          ev.textVariants.forEach((tv, vi) => {
            if (!tv || typeof tv !== "object" || typeof tv.text !== "string" || !tv.req) {
              fail(4, `Phase 3 malformed textVariants[${vi}] in ${owner}`);
            } else {
              validateReqPhase3(`${owner}.textVariants[${vi}]`, tv.req);
              checkCleanText(`${owner}.textVariants[${vi}]`, tv.text, fail, 3);
            }
          });
        }
      }

      for (const [ci, ch] of (ev.choices || []).entries()) {
        const chOwner = `${owner}.c[${ci}]`;
        validateReqPhase3(chOwner, ch.req);
        if (ch.logSummary !== undefined) {
          checkCleanText(`${chOwner}.logSummary`, ch.logSummary, fail, 3);
          const ls = String(ch.logSummary || "").trim();
          if (ls.length > 80) {
            fail(4, `Phase 3 logSummary > 80 chars (${ls.length}) in ${chOwner}: ${ls}`);
          }
          if (/(\.\.\.|…)$/.test(ls)) {
            fail(4, `Phase 3 logSummary ends with ellipsis in ${chOwner}: ${ls}`);
          }
        }
        const strippedLabel = String(ch.label || "")
          .replace(/^(?:\[[^\]]+\]\s*)+/, "")
          .trim();
        choiceSummaryChecked++;
        if (!ch.logSummary && strippedLabel.length > 80) {
          fail(4, `Phase 3 choice label > 80 chars (${strippedLabel.length}) lacks ch.logSummary <= 80 in ${chOwner}`);
        }
      }

      if (kind === "TL") {
        if (ev.deployOffer !== undefined) {
          const dof = ev.deployOffer;
          if (!dof || typeof dof !== "object") {
            fail(4, `Phase 3 invalid deployOffer in ${owner}`);
          } else {
            if (!dof.targetWorldId || !worldIdSet.has(dof.targetWorldId)) {
              fail(4, `Phase 3 deployOffer invalid targetWorldId "${dof.targetWorldId}" in ${owner}`);
            }
            if (
              dof.targetSegmentum !== undefined &&
              !["solar", "obscurus", "ultima", "pacificus", "tempestus"].includes(dof.targetSegmentum)
            ) {
              fail(4, `Phase 3 deployOffer invalid targetSegmentum "${dof.targetSegmentum}" in ${owner}`);
            }
            if (dof.eligibleReq) validateReqPhase3(`${owner}.deployOffer.eligibleReq`, dof.eligibleReq);
            checkCleanText(`${owner}.deployOffer.offerTitle`, dof.offerTitle, fail, 3);
            checkCleanText(`${owner}.deployOffer.offerText`, dof.offerText, fail, 3);
            checkCleanText(`${owner}.deployOffer.acceptLabel`, dof.acceptLabel, fail, 3);
            checkCleanText(`${owner}.deployOffer.acceptText`, dof.acceptText, fail, 3);
            checkCleanText(`${owner}.deployOffer.declineLabel`, dof.declineLabel, fail, 3);
            if (!dof.declineEffect || typeof dof.declineEffect.text !== "string") {
              fail(4, `Phase 3 deployOffer missing declineEffect.text in ${owner}`);
            } else {
              checkCleanText(`${owner}.deployOffer.declineEffect.text`, dof.declineEffect.text, fail, 3);
            }
          }
        } else if (
          ev.filter &&
          Array.isArray(ev.filter.or) &&
          ev.filter.or.some((sub) => Array.isArray(sub.anyWorlds)) &&
          ev.filter.or.some((sub) => Array.isArray(sub.anyTags) || Array.isArray(sub.anyCareers))
        ) {
          fail(4, `Phase 3 TIMELINE ${ev.id} still retains unguarded filter.or mixing anyWorlds and tags without deployOffer`);
        }
      }
    }

    for (const [ci, ch] of DATA.CHRONICLES.entries()) {
      const cSrc = (chronSourceByIndex && chronSourceByIndex[ci]) || ch.id;
      validateReqPhase3(`${cSrc}#${ch.id}`, ch.req);
    }

    // -------------------------------------------------------------------------
    // 3. Death World (catachan / baal) & Factoryless (nocturne) 도시 어휘 누출 0건
    // -------------------------------------------------------------------------
    const STRICT_NO_URBAN_RE =
      /노점상|장터\s*골목|시장\s*한복판|중고\s*데이터\s*슬레이트\s*좌판|하층\s*하이브|언더하이브|상층\s*첨탑|매뉴팩토룸|압연\s*라인|주조\s*용광로|임대료\s*고지|거주\s*구역\s*세입자|배수로\s*아래|공업\s*지구/;
    const NO_CIVIC_MARKET_RE =
      /노점상|장터\s*골목|시장\s*한복판|중고\s*데이터\s*슬레이트\s*좌판|임대료\s*고지|거주\s*구역\s*세입자/;
    const NOCTURNE_NO_HIVE_FACTORY_RE =
      /하층\s*하이브|언더하이브|상층\s*첨탑|매뉴팩토룸|압연\s*라인|주조\s*공장|컨베이어\s*벨트|길드\s*공방\s*감독/;
    const VOIDBORN_BAN_RE =
      /농작물|추수|밀밭|하층\s*하이브|언더하이브|매뉴팩토룸|압연\s*라인|방어선\s*수문/;
    const OPHELIA_BAN_RE =
      /매뉴팩토룸|압연\s*라인|주조\s*공장|컨베이어\s*벨트/;
    const worldBanSpecs = [
      ...["catachan", "baal", "fenris", "generic_feral"].map((w) => ({ worldId: w, banRe: STRICT_NO_URBAN_RE })),
      ...["krieg", "mars", "generic_forge"].map((w) => ({ worldId: w, banRe: NO_CIVIC_MARKET_RE })),
      ...["nocturne", "generic_agri", "generic_paradise", "generic_knight", "tanith"].map((w) => ({ worldId: w, banRe: NOCTURNE_NO_HIVE_FACTORY_RE })),
      { worldId: "voidborn", banRe: VOIDBORN_BAN_RE },
      { worldId: "ophelia7", banRe: OPHELIA_BAN_RE }
    ];
    const sampleCareers = [
      "menial_worker",
      "administratum",
      "astra_militarum",
      "ecclesiarchy_priest",
      "underhive_ganger",
      "guild_artisan",
      "chaos_cultist",
      "rogue_trader"
    ];
    let urbanLeaks = 0;

    for (const { worldId, banRe } of worldBanSpecs) {
      for (const careerId of sampleCareers) {
        const st = Engine.createCharacter({
          mode: "custom",
          worldId,
          originId: "imperial_citizen",
          traitId: "none",
          eraId: worldId === "tanith" ? "eisenhorn" : "armageddon",
          gender: "male"
        });
        st.age = 26;
        st.year = worldId === "tanith" ? 750 : 960;
        st.careerId = careerId;
        if (careerId === "chaos_cultist") {
          st.tags.push("heretic", "chaos_aligned");
          st.corruption = 25;
        }
        for (const ch of DATA.CHRONICLES) {
          if (!Engine.checkReq(st, ch.req)) continue;
          const m = (ch.text || "").match(banRe);
          if (m) {
            urbanLeaks++;
            fail(4, `Phase 3 urban leak on ${worldId}/${careerId} chronicle ${ch.id} [matched "${m[0]}"]`);
          }
        }
        for (const ev of DATA.EVENTS) {
          if (!Engine.checkReq(st, ev.req)) continue;
          const choiceTxts = (ev.choices || [])
            .filter((c) => !c.req || Engine.checkReq(st, c.req))
            .map((c) =>
              [
                c.label || "",
                (c.effect && c.effect.text) || "",
                (c.success && c.success.text) || "",
                (c.fail && c.fail.text) || "",
                (c.critSuccess && c.critSuccess.text) || "",
                (c.critFail && c.critFail.text) || ""
              ].join(" ")
            )
            .join(" ");
          const txt = `${ev.title || ""} ${Engine.resolveEventText(ev, st)} ${choiceTxts}`;
          const m = txt.match(banRe);
          if (m) {
            urbanLeaks++;
            fail(4, `Phase 3 urban leak on ${worldId}/${careerId} event ${ev.id} [matched "${m[0]}"]`);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // 4. Fail Valence(D3 무피해 실패 양성 보너스 0건) + 공유 태그 규율 + 런타임 가드
    // -------------------------------------------------------------------------
    let failChecked = 0;
    for (const { ev, src } of allEvs) {
      for (const [ci, ch] of (ev.choices || []).entries()) {
        if (!ch.fail || ch.fail.instantDeath || ch.fail.trialFailFor) continue;
        failChecked++;
        const f = ch.fail;
        const hasHarm = hasSubstantialFailCost(f);
        const hasPosStat = Boolean(f.stats && Object.values(f.stats).some((v) => v > 0));
        const hasTag = Boolean(Array.isArray(f.addTags) && f.addTags.length > 0);
        if ((hasPosStat || hasTag) && !hasHarm) {
          fail(4, `Phase 3 harmless positive fail outcome in ${src}#${ev.id}.c[${ci}] (must carry real cost)`);
        }

        const succTags = new Set([
          ...((ch.success && ch.success.addTags) || []),
          ...((ch.critSuccess && ch.critSuccess.addTags) || [])
        ]);
        const failTags = Array.isArray(f.addTags) ? f.addTags : [];
        for (const ft of failTags) {
          if (!succTags.has(ft)) continue;
          if (!isAllowedSharedFailTag(ft)) {
            fail(4, `Phase 3 forbidden shared fail.addTags "${ft}" in ${src}#${ev.id}.c[${ci}]`);
          } else if (!hasHarm) {
            fail(4, `Phase 3 shared fail tag "${ft}" lacks real fail cost in ${src}#${ev.id}.c[${ci}]`);
          } else if (FAIL_STRUCTURAL_NO_FREEBIE_SET.has(ft) && hasPosStat) {
            fail(4, `Phase 3 structural shared fail tag "${ft}" still has positive stats on fail in ${src}#${ev.id}.c[${ci}]`);
          }
        }
      }
    }

    // 런타임 Fail 양수 스탯 억제 가드 검증
    {
      const gSt = Engine.createCharacter({
        mode: "custom",
        worldId: "terra",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      });
      gSt.age = 22;
      const wpBefore = gSt.stats.WP;
      gSt.pendingEvent = {
        id: "ev_p3_guard_harmless",
        title: "테스트 가드",
        text: "가드 검증 사건.",
        choices: [
          {
            label: "판정",
            check: { stat: "WP", diff: -20 },
            success: { text: "성공", stats: { WP: 5 } },
            fail: { text: "실패", stats: { WP: 5 } }
          }
        ]
      };
      Math.random = () => 0.99;
      Engine.resolvePendingChoice(gSt, 0);
      if (gSt.stats.WP !== wpBefore) {
        fail(4, `Phase 3 runtime fail guard allowed positive stat gain without cost (${wpBefore} -> ${gSt.stats.WP})`);
      }

      const wpBeforeHurt = gSt.stats.WP;
      gSt.pendingEvent = {
        id: "ev_p3_guard_hurt",
        title: "테스트 피해",
        text: "피해 실패 검증.",
        choices: [
          {
            label: "판정",
            check: { stat: "WP", diff: -20 },
            success: { text: "성공", stats: { WP: 5 } },
            fail: { text: "부상 실패", wounds: -10, stats: { WP: -2 } }
          }
        ]
      };
      Engine.resolvePendingChoice(gSt, 0);
      if (gSt.stats.WP >= wpBeforeHurt || gSt.wounds >= gSt.maxWounds) {
        fail(4, `Phase 3 runtime fail guard corrupted injured penalty fail`);
      }
    }

    // -------------------------------------------------------------------------
    // 5. TIMELINE 3단계 deployOffer 런타임 검증 & 고정 요새 네임드 잠금 검증
    // -------------------------------------------------------------------------
    {
      // Stage 1: 아마겟돈 본인은 998.M41 진입 시 tl_armageddon_3 직접 조우
      const armaSt = Engine.createCharacter({
        mode: "custom",
        worldId: "armageddon",
        originId: "militarum_family",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      });
      armaSt.age = 24;
      armaSt.birthYear = 998 - 24;
      armaSt.year = 997;
      armaSt.quarter = 3;
      armaSt.careerId = "astra_militarum";
      armaSt.tags.push("militarum");
      armaSt.stats.WP = 60;
      let directTl = false;
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(armaSt);
        if (armaSt.pendingEvent && armaSt.pendingEvent.id === "tl_armageddon_3") {
          directTl = true;
          break;
        }
        armaSt.pendingEvent = null;
      }
      if (!directTl) {
        fail(4, `Phase 3 Stage 1 local Armageddon actor did not receive tl_armageddon_3 directly at year 998`);
      }

      // Stage 2: 타 행성 참전 자격자(macragge militarum) -> deployOffer -> Accept -> moveWorld + 즉시 체인
      const offAccSt = Engine.createCharacter({
        mode: "custom",
        worldId: "macragge",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      });
      offAccSt.age = 22;
      offAccSt.birthYear = 998 - 22;
      offAccSt.year = 997;
      offAccSt.quarter = 3;
      offAccSt.careerId = "astra_militarum";
      offAccSt.tags.push("militarum");
      let offerShown = false;
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(offAccSt);
        if (offAccSt.pendingEvent && offAccSt.pendingEvent.id === "dyn_tl_deploy_tl_armageddon_3") {
          offerShown = true;
          break;
        }
        offAccSt.pendingEvent = null;
      }
      if (!offerShown) {
        fail(4, `Phase 3 Stage 2 eligible Macragge militarum did not receive dyn_tl_deploy_tl_armageddon_3`);
      } else {
        Engine.resolvePendingChoice(offAccSt, 0); // 수락
        if (offAccSt.worldId !== "armageddon") {
          fail(4, `Phase 3 deployOffer Accept did not move worldId to armageddon (got ${offAccSt.worldId})`);
        }
        if (!offAccSt.pendingEvent || offAccSt.pendingEvent.id !== "tl_armageddon_3") {
          fail(4, `Phase 3 deployOffer Accept did not chain tl_armageddon_3 immediately (pending=${offAccSt.pendingEvent && offAccSt.pendingEvent.id})`);
        } else {
          const ui = offAccSt.pendingEvent.choices.findIndex((c) => !c.req);
          Engine.resolvePendingChoice(offAccSt, ui >= 0 ? ui : 0);
          if (offAccSt.worldId !== "macragge" || offAccSt.deployReturn !== null) {
            fail(4, `Phase 3 Round 2 regression: tl_armageddon_3 did not return offworld visitor to macragge (world=${offAccSt.worldId}, ret=${JSON.stringify(offAccSt.deployReturn)})`);
          }
        }
      }

      // Stage 2 Decline: worldId 유지 + seenTimeline 기록 + pendingEvent 종료
      const offDecSt = Engine.createCharacter({
        mode: "custom",
        worldId: "macragge",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      });
      offDecSt.age = 22;
      offDecSt.birthYear = 998 - 22;
      offDecSt.year = 997;
      offDecSt.quarter = 3;
      offDecSt.careerId = "astra_militarum";
      offDecSt.tags.push("militarum");
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(offDecSt);
        if (offDecSt.pendingEvent && offDecSt.pendingEvent.id === "dyn_tl_deploy_tl_armageddon_3") break;
        offDecSt.pendingEvent = null;
      }
      if (offDecSt.pendingEvent && offDecSt.pendingEvent.id === "dyn_tl_deploy_tl_armageddon_3") {
        Engine.resolvePendingChoice(offDecSt, 1); // 거부
        if (offDecSt.worldId !== "macragge" || offDecSt.pendingEvent !== null || !offDecSt.seenTimeline.includes("tl_armageddon_3")) {
          fail(4, `Phase 3 deployOffer Decline state invariant broken (world=${offDecSt.worldId}, pending=${Boolean(offDecSt.pendingEvent)})`);
        }
      }

      // Stage 3: 무관한 후방 민간인 -> dispatchText 로그만 기록
      const rearSt = Engine.createCharacter({
        mode: "custom",
        worldId: "generic_agri",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "female"
      });
      rearSt.age = 25;
      rearSt.birthYear = 998 - 25;
      rearSt.year = 997;
      rearSt.quarter = 3;
      rearSt.careerId = "menial_worker";
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(rearSt);
        rearSt.pendingEvent = null;
      }
      if (!rearSt.heardNews.includes("tl_armageddon_3") || !rearSt.logs.some((l) => (l.badge === "은하 속보" || l.badge === "성역 속보") && l.text.includes("아마겟돈"))) {
        fail(4, `Phase 3 Stage 3 rear civilian did not receive historical dispatchText log for tl_armageddon_3`);
      }

      // moveSegmentum 검증: tl_sabbat_crusade (year 755, voidborn + targetSegmentum: "pacificus")
      const sabSt = Engine.createCharacter({
        mode: "custom",
        worldId: "terra",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "eisenhorn",
        gender: "male"
      });
      sabSt.age = 22;
      sabSt.birthYear = 755 - 22;
      sabSt.year = 754;
      sabSt.quarter = 3;
      sabSt.careerId = "astra_militarum";
      sabSt.tags.push("militarum");
      for (let q = 0; q < 4; q++) {
        Engine.advanceQuarter(sabSt);
        if (sabSt.pendingEvent && sabSt.pendingEvent.id === "dyn_tl_deploy_tl_sabbat_crusade") break;
        sabSt.pendingEvent = null;
      }
      if (!sabSt.pendingEvent || sabSt.pendingEvent.id !== "dyn_tl_deploy_tl_sabbat_crusade") {
        fail(4, `Phase 3 moveSegmentum offer dyn_tl_deploy_tl_sabbat_crusade did not fire for Terra militarum at 755`);
      } else {
        Engine.resolvePendingChoice(sabSt, 0);
        if (sabSt.worldId !== "voidborn" || sabSt.segmentum !== "pacificus" || !sabSt.pendingEvent || sabSt.pendingEvent.id !== "tl_sabbat_crusade") {
          fail(4, `Phase 3 moveSegmentum deployOffer failed (world=${sabSt.worldId}, seg=${sabSt.segmentum}, pending=${sabSt.pendingEvent && sabSt.pendingEvent.id})`);
        } else {
          const ui = sabSt.pendingEvent.choices.findIndex((c) => !c.req);
          Engine.resolvePendingChoice(sabSt, ui >= 0 ? ui : 0);
          if (sabSt.worldId !== "terra" || sabSt.segmentum !== "solar" || sabSt.deployReturn !== null) {
            fail(4, `Phase 3 deployReturn round-trip failed for tl_sabbat_crusade (world=${sabSt.worldId}, seg=${sabSt.segmentum}, ret=${JSON.stringify(sabSt.deployReturn)})`);
          }
        }
      }

      // Round 1 regression: tl_plague_wars Chaos actor -> voidborn/ultima (never macragge) -> returns to necromunda
      {
        const pwSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "indomitus", gender: "male" });
        pwSt.age = 120;
        pwSt.birthYear = 1013 - 120;
        pwSt.year = 1012;
        pwSt.quarter = 3;
        pwSt.careerId = "daemon_prince";
        pwSt.tags.push("heretic", "chaos_aligned", "daemon_prince", "transhuman");
        pwSt.corruption = 95;
        pwSt.faith = 0;
        pwSt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 1013).map((t) => t.id);
        for (let q = 0; q < 4; q++) {
          Engine.advanceQuarter(pwSt);
          if (pwSt.pendingEvent && pwSt.pendingEvent.id === "dyn_tl_deploy_tl_plague_wars") break;
          pwSt.pendingEvent = null;
        }
        if (!pwSt.pendingEvent || pwSt.pendingEvent.id !== "dyn_tl_deploy_tl_plague_wars") {
          fail(4, `Phase 3 Round 1 regression: daemon_prince on necromunda did not receive dyn_tl_deploy_tl_plague_wars`);
        } else {
          Engine.resolvePendingChoice(pwSt, 0);
          if (pwSt.worldId !== "voidborn" || pwSt.segmentum !== "ultima" || !pwSt.pendingEvent || pwSt.pendingEvent.id !== "tl_plague_wars") {
            fail(4, `Phase 3 Round 1 regression: tl_plague_wars Chaos deploy invalid (world=${pwSt.worldId}, seg=${pwSt.segmentum}, pending=${pwSt.pendingEvent && pwSt.pendingEvent.id})`);
          } else {
            const ui = pwSt.pendingEvent.choices.findIndex((c) => !c.req);
            Engine.resolvePendingChoice(pwSt, ui >= 0 ? ui : 0);
            if (pwSt.worldId !== "necromunda" || pwSt.deployReturn !== null) {
              fail(4, `Phase 3 Round 1 regression: tl_plague_wars Chaos return failed (world=${pwSt.worldId}, ret=${JSON.stringify(pwSt.deployReturn)})`);
            }
          }
        }
      }

      // Round 1 regression: planet-bound pdf_trooper blocked from deployOffer on baal/macragge/catachan/krieg
      for (const pdfW of ["baal", "macragge", "catachan", "krieg"]) {
        const pdfSt = Engine.createCharacter({ mode: "custom", worldId: pdfW, originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
        pdfSt.age = 22;
        pdfSt.birthYear = 998 - 22;
        pdfSt.year = 997;
        pdfSt.quarter = 3;
        pdfSt.careerId = "pdf_trooper";
        pdfSt.tags.push("militarum");
        pdfSt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 998).map((t) => t.id);
        for (let q = 0; q < 4; q++) {
          Engine.advanceQuarter(pdfSt);
          if (pdfSt.pendingEvent && pdfSt.pendingEvent.id === "dyn_tl_deploy_tl_armageddon_3") {
            fail(4, `Phase 3 Round 1 regression: planet-bound pdf_trooper on ${pdfW} received deployOffer`);
            break;
          }
          pdfSt.pendingEvent = null;
        }
      }

      // Round 2 regression: direct canAccessWorld guards (sororitas vs krieg, heretic/daemon_prince vs krieg/catachan/macragge)
      {
        const sorSt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "schola_progenium", traitId: "none", eraId: "eisenhorn", gender: "female" });
        sorSt.age = 22; sorSt.careerId = "adepta_sororitas"; sorSt.tags.push("sororitas");
        if (Engine.canAccessWorld(sorSt, "krieg").allowed) {
          fail(4, `Phase 3 Round 2 regression: tier-1 adepta_sororitas allowed direct access to krieg`);
        }

        const dpSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "indomitus", gender: "male" });
        dpSt.age = 120; dpSt.careerId = "menial_worker"; dpSt.tags.push("daemon_prince");
        for (const blockedW of ["krieg", "catachan", "macragge"]) {
          if (Engine.canAccessWorld(dpSt, blockedW).allowed) {
            fail(4, `Phase 3 Round 2 regression: daemon_prince tag allowed direct access to ${blockedW}`);
          }
        }
      }

      // Round 2 regression: tl_vraks_siege (ophelia7 sororitas -> voidborn/obscurus -> returns to ophelia7)
      {
        const vrSt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "schola_progenium", traitId: "none", eraId: "eisenhorn", gender: "female" });
        vrSt.age = 22; vrSt.birthYear = 813 - 22; vrSt.year = 812; vrSt.quarter = 3;
        vrSt.careerId = "adepta_sororitas"; vrSt.tags.push("sororitas");
        vrSt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 813).map((t) => t.id);
        for (let q = 0; q < 4; q++) {
          Engine.advanceQuarter(vrSt);
          if (vrSt.pendingEvent && vrSt.pendingEvent.id === "dyn_tl_deploy_tl_vraks_siege") break;
          vrSt.pendingEvent = null;
        }
        if (!vrSt.pendingEvent || vrSt.pendingEvent.id !== "dyn_tl_deploy_tl_vraks_siege") {
          fail(4, `Phase 3 Round 2 regression: adepta_sororitas did not receive dyn_tl_deploy_tl_vraks_siege`);
        } else {
          Engine.resolvePendingChoice(vrSt, 0);
          if (vrSt.worldId !== "voidborn" || vrSt.segmentum !== "obscurus" || vrSt.pendingEvent?.id !== "tl_vraks_siege") {
            fail(4, `Phase 3 Round 2 regression: tl_vraks_siege deploy invalid (world=${vrSt.worldId}, seg=${vrSt.segmentum}, pending=${vrSt.pendingEvent?.id})`);
          } else {
            const ui = vrSt.pendingEvent.choices.findIndex((c) => !c.req);
            Engine.resolvePendingChoice(vrSt, ui >= 0 ? ui : 0);
            if (vrSt.worldId !== "ophelia7" || vrSt.deployReturn !== null) {
              fail(4, `Phase 3 Round 2 regression: tl_vraks_siege return failed (world=${vrSt.worldId}, ret=${JSON.stringify(vrSt.deployReturn)})`);
            }
          }
        }
      }

      // Round 2 regression: tl_cain_valhalla (cadia commissar -> voidborn/ultima -> returns to cadia)
      {
        const cvSt = Engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "schola_progenium", traitId: "none", eraId: "armageddon", gender: "male" });
        cvSt.age = 28; cvSt.birthYear = 931 - 28; cvSt.year = 930; cvSt.quarter = 3;
        cvSt.careerId = "commissar"; cvSt.tags.push("commissar");
        cvSt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 931).map((t) => t.id);
        for (let q = 0; q < 4; q++) {
          Engine.advanceQuarter(cvSt);
          if (cvSt.pendingEvent && cvSt.pendingEvent.id === "dyn_tl_deploy_tl_cain_valhalla") break;
          cvSt.pendingEvent = null;
        }
        if (!cvSt.pendingEvent || cvSt.pendingEvent.id !== "dyn_tl_deploy_tl_cain_valhalla") {
          fail(4, `Phase 3 Round 2 regression: cadia commissar did not receive dyn_tl_deploy_tl_cain_valhalla`);
        } else {
          Engine.resolvePendingChoice(cvSt, 0);
          if (cvSt.worldId !== "voidborn" || cvSt.segmentum !== "ultima" || cvSt.pendingEvent?.id !== "tl_cain_valhalla") {
            fail(4, `Phase 3 Round 2 regression: tl_cain_valhalla deploy invalid (world=${cvSt.worldId}, seg=${cvSt.segmentum}, pending=${cvSt.pendingEvent?.id})`);
          } else {
            const ui = cvSt.pendingEvent.choices.findIndex((c) => !c.req);
            Engine.resolvePendingChoice(cvSt, ui >= 0 ? ui : 0);
            if (cvSt.worldId !== "cadia" || cvSt.deployReturn !== null) {
              fail(4, `Phase 3 Round 2 regression: tl_cain_valhalla return failed (world=${cvSt.worldId}, ret=${JSON.stringify(cvSt.deployReturn)})`);
            }
          }
        }
      }

      // Round 1 regression: raw unsanctioned psyker blocked from tl_eisenhorn_malleus deployOffer
      {
        const psySt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "psyker", eraId: "eisenhorn", gender: "male" });
        psySt.age = 24;
        psySt.birthYear = 345 - 24;
        psySt.year = 344;
        psySt.quarter = 3;
        psySt.careerId = "menial_worker";
        psySt.tags = psySt.tags.filter((t) => t !== "sanctioned_psyker");
        psySt.seenTimeline = DATA.TIMELINE.filter((t) => t.year < 345).map((t) => t.id);
        for (let q = 0; q < 4; q++) {
          Engine.advanceQuarter(psySt);
          if (psySt.pendingEvent && psySt.pendingEvent.id === "dyn_tl_deploy_tl_eisenhorn_malleus") {
            fail(4, `Phase 3 Round 1 regression: raw unsanctioned psyker received tl_eisenhorn_malleus deployOffer`);
            break;
          }
          psySt.pendingEvent = null;
        }
      }

      // 고정 요새 네임드 공간 잠금 검증
      const checkNamedEv = (id, validPatch, invalidWorlds, extraInvalidPatch = {}) => {
        const ev = DATA.EVENTS.find((e) => e.id === id);
        if (!ev) {
          fail(4, `Phase 3 missing named event ${id}`);
          return;
        }
        const okSt = Engine.createCharacter({ mode: "custom", worldId: validPatch.worldId, originId: "imperial_citizen", traitId: "none", eraId: validPatch.eraId || "indomitus", gender: "male" });
        Object.assign(okSt, validPatch);
        if (!Engine.checkReq(okSt, ev.req)) {
          fail(4, `Phase 3 named event ${id} rejected valid home bastion ${validPatch.worldId}`);
        }
        for (const badW of invalidWorlds) {
          const badSt = Engine.createCharacter({ mode: "custom", worldId: badW, originId: "imperial_citizen", traitId: "none", eraId: validPatch.eraId || "indomitus", gender: "male" });
          Object.assign(badSt, validPatch, extraInvalidPatch, { worldId: badW });
          if (Engine.checkReq(badSt, ev.req)) {
            fail(4, `Phase 3 fixed-bastion named event ${id} leaked onto offworld ${badW}`);
          }
        }
      };
      checkNamedEv("ev_named_valoris", { worldId: "terra", eraId: "indomitus", year: 1005, age: 30, careerId: "adeptus_custodes", tags: ["custodes", "hero_of_imperium"] }, ["catachan", "baal"]);
      checkNamedEv("ev_named_creed", { worldId: "cadia", eraId: "armageddon", year: 985, age: 24, careerId: "astra_militarum", tags: ["militarum"] }, ["terra", "macragge"]);
      checkNamedEv("ev_named_grimnar", { worldId: "fenris", eraId: "armageddon", year: 960, age: 40, careerId: "astartes_veteran", chapterId: "space_wolves", tags: ["astartes"] }, ["terra", "baal"]);
    }

    // -------------------------------------------------------------------------
    // 6. 동적 생성기 전수 스윕 (Storylet 18+6 · Arcs 5×3 · Duties 25 · ProseSkeletons 32 × 29페르소나)
    // -------------------------------------------------------------------------
    const RAW_BOND_TOKEN_RE = /\{bond_[^}]*\}/i;
    const KRIEG_FAMILY_RE = /어머니|아버지|부모님|자장가|가족 식탁|가정식|엄마|아빠/;
    const dynPersonas = [
      { id: "voidborn", cfg: { worldId: "voidborn", originId: "imperial_citizen", age: 28, careerId: "tech_priest", tags: ["mechanicus", "voidborn"] }, ban: /노점상|장터\s*골목|지표면\s*행군|행성\s*총독부|농작물|추수|밀밭|도시\s*하수도|방어선\s*수문/ },
      { id: "catachan", cfg: { worldId: "catachan", originId: "imperial_citizen", age: 26, careerId: "astra_militarum", tags: ["militarum"] }, ban: /하층\s*하이브|언더하이브|매뉴팩토룸|상층\s*첨탑|지하\s*배수로|임대료/ },
      { id: "baal", cfg: { worldId: "baal", originId: "imperial_citizen", age: 26, careerId: "astra_militarum", tags: ["militarum"] }, ban: /하층\s*하이브|언더하이브|매뉴팩토룸|상층\s*첨탑|지하\s*배수로|임대료|궤도\s*정거장|방어선\s*수문/ },
      { id: "ogryn", cfg: { worldId: "generic_hive", originId: "imperial_citizen", traitId: "abhuman_ogryn", age: 24, careerId: "menial_worker", tags: ["ogryn", "abhuman"] }, ban: /하이\s*로드|테라\s*원로원/ },
      { id: "ratling", cfg: { worldId: "generic_agri", originId: "imperial_citizen", traitId: "abhuman_ratling", age: 24, careerId: "menial_worker", tags: ["ratling", "abhuman"] }, ban: /하이\s*로드|테라\s*원로원/ },
      { id: "astartes", cfg: { worldId: "macragge", originId: "imperial_citizen", age: 85, careerId: "astartes_brother", chapterId: "ultramarines", tags: ["astartes", "transhuman", "battle_brother"] }, ban: /시체 전분|배급소에 줄|영혼 결속 의식/ },
      { id: "dreadnought", cfg: { worldId: "macragge", originId: "imperial_citizen", age: 240, careerId: "astartes_veteran", chapterId: "ultramarines", tags: ["astartes", "transhuman", "dreadnought", "battle_brother"] }, ban: /전투\s*형제들이\s*가벼운|드롭\s*포드\s*안전벨트|볼터의\s*약실을\s*직접/ },
      { id: "custodes", cfg: { worldId: "terra", originId: "terra_high_blood", age: 120, careerId: "adeptus_custodes", tags: ["custodes", "transhuman"] }, ban: /시체 전분|배급표|영혼 결속 의식/ },
      { id: "grey_knight", cfg: { worldId: "terra", originId: "imperial_citizen", traitId: "psyker", age: 95, careerId: "grey_knight", tags: ["astartes", "grey_knight", "transhuman"], faith: 92 }, ban: /시체 전분|영혼 결속 의식/ },
      { id: "sororitas", cfg: { worldId: "ophelia7", originId: "schola_progenium", age: 24, gender: "female", careerId: "adepta_sororitas", tags: ["sororitas"] }, ban: /무도회.*가문/ },
      { id: "ecclesiarchy", cfg: { worldId: "ophelia7", originId: "ecclesiarchy_novice", age: 30, careerId: "ecclesiarchy_priest", tags: ["ecclesiarchy"] }, ban: /무도회.*가문/ },
      { id: "high_lord", cfg: { worldId: "terra", originId: "planetary_noble", age: 60, careerId: "master_of_administratum", tags: ["administratum", "high_lord_terra"] }, ban: /시체 전분|배급소에 줄/ },
      { id: "living_saint", cfg: { worldId: "ophelia7", originId: "ecclesiarchy_novice", age: 55, gender: "female", careerId: "living_saint", tags: ["living_saint", "saint_vessel", "transhuman"], faith: 98 }, ban: /시체 전분|암시장\s*중개인/ },
      { id: "daemon_prince", cfg: { worldId: "necromunda", originId: "underhive_scum", age: 160, careerId: "daemon_prince", tags: ["heretic", "chaos_aligned", "daemon_prince", "transhuman"], corruption: 95, faith: 0 }, ban: /아퀼라\s*성호|성당\s*사제가\s*미사/ },
      { id: "krieg", cfg: { worldId: "krieg", originId: "imperial_citizen", age: 22, careerId: "astra_militarum", tags: ["militarum", "krieg"] }, ban: KRIEG_FAMILY_RE },
      { id: "underworld", cfg: { worldId: "necromunda", originId: "underhive_scum", age: 25, careerId: "underhive_ganger", tags: ["streetwise"] }, ban: /황궁의 금빛 회랑/ },
      { id: "schola_cadet", cfg: { worldId: "ophelia7", originId: "schola_progenium", age: 15, careerId: "schola_cadet", tags: ["schola"] }, ban: /시체 전분|배급소에 줄/ },
      { id: "commissariat", cfg: { worldId: "cadia", originId: "schola_progenium", age: 28, careerId: "commissar", tags: ["commissar"] }, ban: /시체 전분/ },
      { id: "navy", cfg: { worldId: "voidborn", originId: "imperial_citizen", age: 28, careerId: "imperial_navy", tags: ["navy", "voidborn"] }, ban: /농작물|추수|밀밭|방어선\s*수문/ },
      { id: "arbites", cfg: { worldId: "necromunda", originId: "schola_progenium", age: 28, careerId: "arbites", tags: ["arbites"] }, ban: /시체 전분/ },
      { id: "governor", cfg: { worldId: "generic_civilised", originId: "planetary_noble", age: 42, careerId: "planetary_governor", tags: ["noble", "governor"] }, ban: /시체 전분|배급소에 줄/ },
      { id: "rogue_trader", cfg: { worldId: "voidborn", originId: "rogue_trader_scion", age: 35, careerId: "rogue_trader", tags: ["rogue_trader", "noble"] }, ban: /시체 전분|배급소에 줄/ },
      { id: "rt_seneschal", cfg: { worldId: "voidborn", originId: "rogue_trader_scion", age: 30, careerId: "rt_seneschal", tags: ["voidborn"] }, ban: /농작물|추수|밀밭/ },
      { id: "inquisition", cfg: { worldId: "terra", originId: "schola_progenium", age: 34, careerId: "inquisitor", tags: ["inquisitor"] }, ban: /시체 전분|배급소에 줄/ },
      { id: "psyker", cfg: { worldId: "terra", originId: "imperial_citizen", traitId: "psyker", age: 26, careerId: "sanctioned_psyker", tags: ["sanctioned_psyker"] }, ban: /하이\s*로드(?!\s*직속)|테라\s*원로원/ },
      { id: "navis_navigator", cfg: { worldId: "voidborn", originId: "navigator_house", age: 28, careerId: "nav_apprentice", tags: ["navigator", "voidborn"] }, ban: /농작물|추수|밀밭/ },
      { id: "officio_assassinorum", cfg: { worldId: "terra", originId: "schola_progenium", age: 26, careerId: "assassin_initiate", tags: ["assassin"] }, ban: /시체 전분|배급소에 줄/ },
      { id: "imperial_knight", cfg: { worldId: "generic_knight", originId: "knight_house", age: 26, careerId: "knight_squire", tags: ["imperial_knight", "noble"] }, ban: /언더하이브|매뉴팩토룸/ },
      { id: "saint_vessel", cfg: { worldId: "ophelia7", originId: "ecclesiarchy_novice", age: 28, gender: "female", careerId: "saint_vessel", tags: ["saint_vessel"], faith: 90 }, ban: /암시장\s*중개인/ }
    ];

    const generalIds = (Engine.GENERAL_STORYLETS || []).map((s) => s.id);
    const epochIds = (Engine.EPOCH_CRISES || []).map((e) => e.id);
    const arcIds = (Engine.FLAGSHIP_ARCS || []).map((a) => a.id).filter(Boolean);
    if (arcIds.length !== 5) {
      fail(4, `Phase 3 expected 5 FLAGSHIP_ARCS ids, got ${JSON.stringify(arcIds)}`);
    }
    const seenDutyProfiles = new Set();
    let dynChecked = 0;

    for (const p of dynPersonas) {
      const makeSt = () => {
        const st = Engine.createCharacter({
          mode: "custom",
          worldId: p.cfg.worldId,
          originId: p.cfg.originId,
          traitId: p.cfg.traitId || "none",
          eraId: "indomitus",
          gender: p.cfg.gender || "male"
        });
        st.age = p.cfg.age;
        st.year = 1038;
        st.careerId = p.cfg.careerId;
        if (p.cfg.chapterId) st.chapterId = p.cfg.chapterId;
        if (p.cfg.tags) st.tags = [...new Set([...st.tags, ...p.cfg.tags])];
        if (p.cfg.faith !== undefined) st.faith = p.cfg.faith;
        if (p.cfg.corruption !== undefined) st.corruption = p.cfg.corruption;
        st.stats = { WS: 72, BS: 72, T: 72, Ag: 72, Int: 72, WP: 75, Fel: 70, Inf: 75 };
        return st;
      };

      const scanDynamicEv = (ev, label) => {
        if (!ev) return;
        dynChecked++;
        const allTxt = [
          ev.title || "",
          ev.text || "",
          ...(ev.choices || []).map((c) => `${c.label || ""} ${(c.effect && c.effect.text) || ""} ${(c.success && c.success.text) || ""} ${(c.fail && c.fail.text) || ""}`)
        ].join(" ");
        checkCleanText(label, allTxt, fail, 3);
        if (RAW_BOND_TOKEN_RE.test(allTxt)) {
          fail(3, `Phase 3 dynamic raw bond token in ${label}: ${allTxt}`);
        }
        const m = allTxt.match(p.ban);
        if (m) {
          fail(4, `Phase 3 dynamic generator leak for ${p.id} in ${label} [matched "${m[0]}"]`);
        }
        if (ev.choices && ev.choices.length > 0) {
          if (ev.choices.every((c) => Boolean(c.req))) {
            fail(5, `Phase 3 dynamic softlock in ${label}`);
          }
          const prem = Engine.extractEventPremise(ev.text, ev.logPremise);
          if (prem.length > 95 || /\.\.\.|…/.test(prem)) {
            fail(3, `Phase 3 dynamic premise truncated/too long in ${label} (len=${prem.length}): "${prem}"`);
          }
          for (const [ci, c] of ev.choices.entries()) {
            const sum = Engine.summarizeChoiceLabel(c.label, c.logSummary);
            if (sum.length > 80 || /\.\.\.|…/.test(sum)) {
              fail(3, `Phase 3 dynamic choice summary truncated/too long in ${label}.c[${ci}] (len=${sum.length}): "${sum}"`);
            }
          }
        }
      };

      // 18 General storylets (+ resolvePendingChoice smoke)
      for (const gid of generalIds) {
        const st = makeSt();
        st.recentStorylets = generalIds.filter((x) => x !== gid);
        const ev = Engine.pickDynamicStorylet(st, null, { skipEpoch: true, allowGeneral: true });
        if (ev && String(ev.id || "").startsWith(gid)) {
          scanDynamicEv(ev, `general[${gid}].${p.id}`);
          st.pendingEvent = ev;
          const ui = ev.choices.findIndex((c) => !c.req);
          Engine.resolvePendingChoice(st, ui >= 0 ? ui : 0);
        }
      }

      // 6 Epoch storylets (+ resolvePendingChoice smoke)
      for (const eid of epochIds) {
        const st = makeSt();
        st.activeEpoch = { id: eid, name: eid, shortName: eid, startYear: 1035, endYear: 1049, beatsSeen: 0 };
        const ev = Engine.pickDynamicStorylet(st, null, { skipEpoch: false, allowGeneral: false });
        if (ev) {
          scanDynamicEv(ev, `epoch[${eid}].${p.id}`);
          st.pendingEvent = ev;
          const ui = ev.choices.findIndex((c) => !c.req);
          Engine.resolvePendingChoice(st, ui >= 0 ? ui : 0);
        }
      }

      // 5 Flagship arcs (steps 1-3)
      for (const aid of arcIds) {
        const st = makeSt();
        const s1 = Engine.startArc(st, aid, { delayQuarters: 1 });
        if (!s1) continue;
        if (!Array.isArray(st.activeArcs) || !st.activeArcs.some((a) => a.id === aid)) {
          fail(4, `Phase 3 startArc did not activate expected arc id ${aid}`);
        }
        for (const step of [2, 3]) {
          if (!st.scheduledEvents.length) break;
          st.year += 1;
          st.scheduledEvents[0].dueYear = st.year;
          st.scheduledEvents[0].dueQuarter = st.quarter || 1;
          const beat = Engine.popDueScheduledEvent(st);
          if (beat) {
            scanDynamicEv(beat, `arc[${aid}.s${step}].${p.id}`);
            st.pendingEvent = beat;
            const ui = beat.choices.findIndex((c) => !c.req);
            Engine.resolvePendingChoice(st, ui >= 0 ? ui : 0);
          }
        }
      }

      // Faction duty (+ resolvePendingChoice smoke + profile coverage)
      const stDuty = makeSt();
      stDuty.lastFactionDutyYear = -999;
      const prof = Engine.getFactionDutyProfile(stDuty, Engine.getCareer(stDuty.careerId));
      if (prof && prof.key) seenDutyProfiles.add(prof.key);
      if (Engine.getFactionDutyActionOption(stDuty)) {
        const dRes = Engine.performAction(stDuty, "faction_duty");
        if (dRes && dRes.ok && stDuty.pendingEvent) {
          scanDynamicEv(stDuty.pendingEvent, `duty.${p.id}`);
          const ui = stDuty.pendingEvent.choices.findIndex((c) => !c.req);
          Engine.resolvePendingChoice(stDuty, ui >= 0 ? ui : 0);
        }
      }

      // Prose synthesizer
      const syn = Engine.synthesizeContextualChronicle(makeSt());
      scanDynamicEv({ title: "synth", text: syn.text, choices: [] }, `proseSynth.${p.id}`);
    }

    const expectedDutyKeys = Object.keys(Engine.FACTION_DUTY_PROFILES || {});
    if (seenDutyProfiles.size !== expectedDutyKeys.length) {
      const missing = expectedDutyKeys.filter((k) => !seenDutyProfiles.has(k));
      fail(4, `Phase 3 dynamic persona sweep missed FACTION_DUTY_PROFILES: ${missing.join(", ")}`);
    }

    // Round 1 regression: stl_hive_ration_riot excludes generic_paradise and gives noble officer branch
    {
      const parSt = Engine.createCharacter({ mode: "custom", worldId: "generic_paradise", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      parSt.age = 26; parSt.year = 1038; parSt.careerId = "menial_worker";
      parSt.recentStorylets = generalIds.filter((x) => x !== "stl_hive_ration_riot");
      const parEv = Engine.pickDynamicStorylet(parSt, null, { skipEpoch: true, allowGeneral: true });
      if (parEv && String(parEv.id || "").startsWith("stl_hive_ration_riot")) {
        fail(4, `Phase 3 Round 1 regression: stl_hive_ration_riot fired on generic_paradise`);
      }

      const nobSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
      nobSt.age = 26; nobSt.year = 1038; nobSt.careerId = "menial_worker";
      if (!nobSt.tags.includes("noble")) nobSt.tags.push("noble");
      nobSt.tags = nobSt.tags.filter((t) => t !== "disowned_noble");
      nobSt.recentStorylets = generalIds.filter((x) => x !== "stl_hive_ration_riot");
      const nobEv = Engine.pickDynamicStorylet(nobSt, null, { skipEpoch: true, allowGeneral: true });
      if (nobEv && String(nobEv.id || "").startsWith("stl_hive_ration_riot") && !String(nobEv.choices?.[0]?.label || "").includes("비상 곡물 창고")) {
        fail(4, `Phase 3 Round 1 regression: noble did not receive officer branch in stl_hive_ration_riot`);
      }

      // Round 2 regression: stl_epoch_frontier_waaagh dynamic josa (consonant-ending lord_commander_militant -> ]으로서, vowel-ending planetary_governor -> ]로서)
      const govSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
      govSt.age = 42; govSt.year = 1038; govSt.careerId = "planetary_governor";
      govSt.activeEpoch = { id: "epoch_frontier_waaagh", name: "변경 대와아아!", shortName: "대와아아!", startYear: 1035, endYear: 1049, beatsSeen: 0 };
      const govEv = Engine.pickDynamicStorylet(govSt, null, { skipEpoch: false, allowGeneral: false });
      if (govEv && String(govEv.id || "").startsWith("stl_epoch_frontier_waaagh") && !govEv.text.includes("]로서")) {
        fail(3, `Phase 3 Round 2 regression: expected ]로서 for planetary_governor in stl_epoch_frontier_waaagh: ${govEv.text}`);
      }
      const lcmSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
      lcmSt.age = 55; lcmSt.year = 1038; lcmSt.careerId = "lord_commander_militant";
      lcmSt.activeEpoch = { id: "epoch_frontier_waaagh", name: "변경 대와아아!", shortName: "대와아아!", startYear: 1035, endYear: 1049, beatsSeen: 0 };
      const lcmEv = Engine.pickDynamicStorylet(lcmSt, null, { skipEpoch: false, allowGeneral: false });
      if (lcmEv && String(lcmEv.id || "").startsWith("stl_epoch_frontier_waaagh") && (!lcmEv.text.includes("]으로서") || lcmEv.text.includes("]로서"))) {
        fail(3, `Phase 3 Round 2 regression: expected ]으로서 for lord_commander_militant in stl_epoch_frontier_waaagh: ${lcmEv.text}`);
      }
    }

    // Phase 2 P2 #1-#4 직접 회귀 단언
    {
      // P2 #1: arc_inquisition_cell s3 choice 2 on voidborn & outpost
      const vInq = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      vInq.age = 28; vInq.careerId = "inquisitor";
      Engine.startArc(vInq, "arc_inquisition_cell", { delayQuarters: 1 });
      for (const s of [2, 3]) {
        vInq.year += 1;
        vInq.scheduledEvents[0].dueYear = vInq.year;
        vInq.scheduledEvents[0].dueQuarter = vInq.quarter || 1;
        const ev = Engine.popDueScheduledEvent(vInq);
        if (s === 3) {
          const allStr = `${ev.text} ${ev.choices.map((c) => `${c.label} ${(c.effect && c.effect.text) || ""}`).join(" ")}`;
          if (/하이브\s*하층\s*지구/.test(allStr)) {
            fail(4, `Phase 2 P2 #1 regression: voidborn arc_inquisition_cell s3 leaked hive phrasing`);
          }
        }
        vInq.pendingEvent = ev;
        Engine.resolvePendingChoice(vInq, 0);
      }

      // P2 #2: ogryn/astartes_recruit never stl_epoch_high_lords_schism; sororitas/ecclesiarchy never stl_noble_spire_intrigue; grey_knight choice 2 no 영혼 결속
      const ogSt = Engine.createCharacter({ mode: "custom", worldId: "generic_hive", originId: "imperial_citizen", traitId: "abhuman_ogryn", eraId: "indomitus", gender: "male" });
      ogSt.age = 22; ogSt.year = 1038; ogSt.careerId = "menial_worker";
      ogSt.activeEpoch = { id: "epoch_high_lords_schism", name: "x", shortName: "x", startYear: 1035, endYear: 1049, beatsSeen: 0 };
      if (Engine.pickDynamicStorylet(ogSt, null, { skipEpoch: false, allowGeneral: false }) !== null) {
        fail(4, `Phase 2 P2 #2 regression: ogryn triggered stl_epoch_high_lords_schism`);
      }

      const sorSt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "schola_progenium", traitId: "none", eraId: "indomitus", gender: "female" });
      sorSt.age = 24; sorSt.year = 1038; sorSt.careerId = "adepta_sororitas"; sorSt.tags.push("sororitas");
      sorSt.recentStorylets = generalIds.filter((x) => x !== "stl_noble_spire_intrigue");
      const sorEv = Engine.pickDynamicStorylet(sorSt, null, { skipEpoch: true, allowGeneral: true });
      if (sorEv && String(sorEv.id || "").startsWith("stl_noble_spire_intrigue")) {
        fail(4, `Phase 2 P2 #2 regression: sororitas triggered stl_noble_spire_intrigue`);
      }

      const gkSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "psyker", eraId: "indomitus", gender: "male" });
      gkSt.age = 60; gkSt.year = 1038; gkSt.careerId = "grey_knight"; gkSt.tags.push("astartes", "grey_knight");
      gkSt.recentStorylets = generalIds.filter((x) => x !== "stl_psyker_warp_echo");
      const gkEv = Engine.pickDynamicStorylet(gkSt, null, { skipEpoch: true, allowGeneral: true });
      if (gkEv && String(gkEv.id || "").startsWith("stl_psyker_warp_echo")) {
        if ((gkEv.choices[1]?.label || "").includes("영혼 결속")) {
          fail(4, `Phase 2 P2 #2 regression: grey_knight stl_psyker_warp_echo leaked 영혼 결속`);
        }
      }

      // P2 #3: dreadnought excludes skel_astartes_void/surface
      const dnSt = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      dnSt.age = 260; dnSt.careerId = "astartes_veteran"; dnSt.tags.push("astartes", "dreadnought", "transhuman");
      for (let i = 0; i < 6; i++) {
        const syn = Engine.synthesizeContextualChronicle(dnSt);
        if (syn.skeletonId === "skel_astartes_void" || syn.skeletonId === "skel_astartes_surface") {
          fail(4, `Phase 2 P2 #3 regression: dreadnought picked ${syn.skeletonId}`);
        }
      }

      // P2 #4: underworld duty choice 2 uses ruthless (not humane)
      const uwSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
      uwSt.age = 22; uwSt.careerId = "underhive_ganger"; uwSt.lastFactionDutyYear = -999;
      Engine.performAction(uwSt, "faction_duty");
      const uwC2 = (uwSt.pendingEvent?.choices?.[1]?.success?.align || uwSt.pendingEvent?.choices?.[1]?.effect?.align || {});
      if (uwC2.humane || !uwC2.ruthless) {
        fail(4, `Phase 2 P2 #4 regression: underworld duty c[1] align unexpected ${JSON.stringify(uwC2)}`);
      }
    }

    // -------------------------------------------------------------------------
    // 7. Phase 2 P2 #5 (오염 키/잘못된 맵 위생) & P2 #6 (age 149->150 플러시) 회귀 검증
    // -------------------------------------------------------------------------
    {
      const dirtyRaw = JSON.stringify(
        Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" })
      )
        .replace('"eventCounts":{}', '"eventCounts":{"__proto__":{"x":1},"ev_ok":2,"bad":"str"}')
        .replace('"careerRetryAfter":{}', '"careerRetryAfter":{"constructor":5,"astartes_scout":999}')
        .replace('"declinedCareers":{}', '"declinedCareers":{"prototype":1,"administratum":10}')
        .replace('"visitedWorlds":{}', '"visitedWorlds":{"__proto__":9,"terra":1}');
      const sanitized = Engine.migrateState(JSON.parse(dirtyRaw));
      if (
        Object.prototype.hasOwnProperty.call(sanitized.eventCounts, "__proto__") ||
        sanitized.eventCounts.bad !== undefined ||
        sanitized.eventCounts.ev_ok !== 2 ||
        Object.prototype.hasOwnProperty.call(sanitized.careerRetryAfter, "constructor") ||
        Object.prototype.hasOwnProperty.call(sanitized.declinedCareers, "prototype") ||
        Object.prototype.hasOwnProperty.call(sanitized.visitedWorlds, "__proto__")
      ) {
        fail(4, `Phase 2 P2 #5 regression: migrateState did not sanitize polluted numeric maps`);
      }

      const age149 = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      age149.age = 149;
      age149.year = 1150;
      age149.quarter = 3;
      age149.careerId = "astartes_brother";
      age149.tags.push("astartes", "transhuman");
      age149.extraLifeBonus = 300;
      age149.quietCompressedCount = 2;
      age149.quietStartYear = 1149;
      age149.activeEpoch = {
        id: "epoch_high_lords_schism",
        name: "테라 궁정 분열",
        shortName: "궁정 분열",
        startYear: 1140,
        endYear: 1170,
        beatsSeen: 1
      };
      age149.chronicleCounts = Object.fromEntries(DATA.CHRONICLES.map((c) => [c.id, 3]));
      age149.eventCounts = Object.fromEntries(DATA.EVENTS.map((e) => [e.id, 3]));
      age149.seenTimeline = DATA.TIMELINE.map((t) => t.id);
      Math.random = () => 0.99;
      Engine.advanceQuarter(age149);
      const flushed149 = age149.logs.find((l) => l.badge === "세월의 기록" && l.year === Engine.formatYearSpanLabel(1149, 1151));
      if (age149.age !== 150 || !flushed149 || age149.quietStartYear !== null) {
        fail(4, `Phase 2 P2 #6 regression: age 149->150 band transition failed to flush quiet span cleanly (age=${age149.age}, qStart=${age149.quietStartYear})`);
      }
    }

    console.log(
      `[Gate 4 - Phase 3] Verified ${premiseChecked} premises, ${choiceSummaryChecked} choices, ${failChecked} fail outcomes, 3-stage deployOffer, ${dynChecked} dynamic persona checks (urbanLeaks=${urbanLeaks}).`
    );
  } finally {
    Math.random = origRand;
  }
}
