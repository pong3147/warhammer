// Phase 3 전용 스키마 검증 · 동적 생성기 29페르소나 × 25직군 임무 스윕 · Phase 2/3 회귀 게이트
// (9B·9C·9F·9I 정본 단언은 scripts/qa/coherenceGate.mjs로 이관 완료)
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

export async function runV2Phase3Gate({
  DATA,
  Engine,
  eventSourceByIndex,
  chronSourceByIndex,
  fail
}) {
  const origRand = Math.random;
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
    // 1. Phase 3 확장 스키마 검증 (roleBand / sceneNeeds / textVariants / deployOffer.eligibleReq)
    const allEvs = [
      ...DATA.EVENTS.map((ev, idx) => ({ ev, src: (eventSourceByIndex && eventSourceByIndex[idx]) || ev.id, kind: "EV" })),
      ...DATA.TIMELINE.map((tl) => ({ ev: tl, src: `timeline:${tl.id}`, kind: "TL" }))
    ];
    for (const { ev, src, kind } of allEvs) {
      const owner = `${src}#${ev.id}`;
      validateReqPhase3(owner, ev.req || ev.filter);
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
        validateReqPhase3(`${owner}.c[${ci}]`, ch.req);
      }
      if (kind === "TL" && ev.deployOffer && ev.deployOffer.eligibleReq) {
        validateReqPhase3(`${owner}.deployOffer.eligibleReq`, ev.deployOffer.eligibleReq);
      }
    }
    for (const [ci, ch] of DATA.CHRONICLES.entries()) {
      const cSrc = (chronSourceByIndex && chronSourceByIndex[ci]) || ch.id;
      validateReqPhase3(`${cSrc}#${ch.id}`, ch.req);
    }

    // 2. Round 2 canAccessWorld 직접 가드 회귀 (소로리타스-크리그, 이단/데몬 프린스-핵심성역)
    {
      const sorSt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "schola_progenium", traitId: "none", eraId: "eisenhorn", gender: "female" });
      sorSt.age = 22; sorSt.careerId = "adepta_sororitas"; sorSt.tags.push("sororitas");
      if (Engine.canAccessWorld(sorSt, "krieg").allowed) {
        fail(4, "Phase 3 regression: tier-1 adepta_sororitas allowed direct access to krieg");
      }
      const dpSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "indomitus", gender: "male" });
      dpSt.age = 120; dpSt.careerId = "menial_worker"; dpSt.tags.push("daemon_prince");
      for (const blockedW of ["krieg", "catachan", "macragge"]) {
        if (Engine.canAccessWorld(dpSt, blockedW).allowed) {
          fail(4, `Phase 3 regression: daemon_prince tag allowed direct access to ${blockedW}`);
        }
      }
    }

    // 3. 동적 생성기 전수 스윕 (Storylet 18+6 · Arcs 5×3 · Duties 25 · ProseSkeletons 33+1 × 29페르소나)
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
        if (RAW_BOND_TOKEN_RE.test(allTxt)) fail(3, `Phase 3 dynamic raw bond token in ${label}`);
        const m = allTxt.match(p.ban);
        if (m) fail(4, `Phase 3 dynamic leak for ${p.id} in ${label} [matched "${m[0]}"]`);
        if (ev.choices && ev.choices.length > 0) {
          if (ev.choices.every((c) => Boolean(c.req))) fail(5, `Phase 3 dynamic softlock in ${label}`);
          const prem = Engine.extractEventPremise(ev.text, ev.logPremise);
          if (prem.length > 95 || /\.\.\.|…/.test(prem)) fail(3, `Phase 3 dynamic premise issue in ${label} (len=${prem.length})`);
          for (const [ci, c] of ev.choices.entries()) {
            const sum = Engine.summarizeChoiceLabel(c.label, c.logSummary);
            if (sum.length > 80 || /\.\.\.|…/.test(sum)) fail(3, `Phase 3 dynamic choice summary issue in ${label}.c[${ci}] (len=${sum.length})`);
          }
        }
      };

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
      for (const aid of arcIds) {
        const st = makeSt();
        const s1 = Engine.startArc(st, aid, { delayQuarters: 1 });
        if (!s1) continue;
        if (!Array.isArray(st.activeArcs) || !st.activeArcs.some((a) => a.id === aid)) {
          fail(4, `Phase 3 startArc did not activate ${aid}`);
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
      const syn = Engine.synthesizeContextualChronicle(makeSt());
      scanDynamicEv({ title: "synth", text: syn.text, choices: [] }, `proseSynth.${p.id}`);
    }

    const expectedDutyKeys = Object.keys(Engine.FACTION_DUTY_PROFILES || {});
    if (seenDutyProfiles.size !== expectedDutyKeys.length) {
      fail(4, `Phase 3 dynamic persona sweep missed FACTION_DUTY_PROFILES: ${expectedDutyKeys.filter((k) => !seenDutyProfiles.has(k)).join(", ")}`);
    }

    // 4. Phase 3 Round 1-2 & Phase 2 P2 #1-#6 특정 회귀
    {
      const parSt = Engine.createCharacter({ mode: "custom", worldId: "generic_paradise", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      parSt.age = 26; parSt.year = 1038; parSt.careerId = "menial_worker";
      parSt.recentStorylets = generalIds.filter((x) => x !== "stl_hive_ration_riot");
      const parEv = Engine.pickDynamicStorylet(parSt, null, { skipEpoch: true, allowGeneral: true });
      if (parEv && String(parEv.id || "").startsWith("stl_hive_ration_riot")) fail(4, "stl_hive_ration_riot fired on generic_paradise");

      const nobSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
      nobSt.age = 26; nobSt.year = 1038; nobSt.careerId = "menial_worker";
      if (!nobSt.tags.includes("noble")) nobSt.tags.push("noble");
      nobSt.tags = nobSt.tags.filter((t) => t !== "disowned_noble");
      nobSt.recentStorylets = generalIds.filter((x) => x !== "stl_hive_ration_riot");
      const nobEv = Engine.pickDynamicStorylet(nobSt, null, { skipEpoch: true, allowGeneral: true });
      if (nobEv && String(nobEv.id || "").startsWith("stl_hive_ration_riot") && !String(nobEv.choices?.[0]?.label || "").includes("비상 곡물 창고")) {
        fail(4, "noble did not receive officer branch in stl_hive_ration_riot");
      }

      const govSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
      govSt.age = 42; govSt.year = 1038; govSt.careerId = "planetary_governor";
      govSt.activeEpoch = { id: "epoch_frontier_waaagh", name: "변경 대와아아!", shortName: "대와아아!", startYear: 1035, endYear: 1049, beatsSeen: 0 };
      const govEv = Engine.pickDynamicStorylet(govSt, null, { skipEpoch: false, allowGeneral: false });
      if (govEv && String(govEv.id || "").startsWith("stl_epoch_frontier_waaagh") && !govEv.text.includes("]로서")) fail(3, "expected ]로서 for planetary_governor");

      const lcmSt = Engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "planetary_noble", traitId: "none", eraId: "indomitus", gender: "male" });
      lcmSt.age = 55; lcmSt.year = 1038; lcmSt.careerId = "lord_commander_militant";
      lcmSt.activeEpoch = { id: "epoch_frontier_waaagh", name: "변경 대와아아!", shortName: "대와아아!", startYear: 1035, endYear: 1049, beatsSeen: 0 };
      const lcmEv = Engine.pickDynamicStorylet(lcmSt, null, { skipEpoch: false, allowGeneral: false });
      if (lcmEv && String(lcmEv.id || "").startsWith("stl_epoch_frontier_waaagh") && (!lcmEv.text.includes("]으로서") || lcmEv.text.includes("]로서"))) fail(3, "expected ]으로서 for lord_commander_militant");

      // Phase 2 P2 #1-#4
      const vInq = Engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      vInq.age = 28; vInq.careerId = "inquisitor";
      Engine.startArc(vInq, "arc_inquisition_cell", { delayQuarters: 1 });
      for (const s of [2, 3]) {
        vInq.year += 1; vInq.scheduledEvents[0].dueYear = vInq.year; vInq.scheduledEvents[0].dueQuarter = vInq.quarter || 1;
        const ev = Engine.popDueScheduledEvent(vInq);
        if (s === 3 && /하이브\s*하층\s*지구/.test(`${ev.text} ${ev.choices.map((c) => `${c.label} ${(c.effect && c.effect.text) || ""}`).join(" ")}`)) {
          fail(4, "P2 #1 regression: voidborn arc_inquisition_cell s3 leaked hive phrasing");
        }
        vInq.pendingEvent = ev;
        Engine.resolvePendingChoice(vInq, 0);
      }

      const ogSt = Engine.createCharacter({ mode: "custom", worldId: "generic_hive", originId: "imperial_citizen", traitId: "abhuman_ogryn", eraId: "indomitus", gender: "male" });
      ogSt.age = 22; ogSt.year = 1038; ogSt.careerId = "menial_worker";
      ogSt.activeEpoch = { id: "epoch_high_lords_schism", name: "x", shortName: "x", startYear: 1035, endYear: 1049, beatsSeen: 0 };
      if (Engine.pickDynamicStorylet(ogSt, null, { skipEpoch: false, allowGeneral: false }) !== null) fail(4, "P2 #2 regression: ogryn triggered stl_epoch_high_lords_schism");

      const sorSt = Engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "schola_progenium", traitId: "none", eraId: "indomitus", gender: "female" });
      sorSt.age = 24; sorSt.year = 1038; sorSt.careerId = "adepta_sororitas"; sorSt.tags.push("sororitas");
      sorSt.recentStorylets = generalIds.filter((x) => x !== "stl_noble_spire_intrigue");
      const sorEv = Engine.pickDynamicStorylet(sorSt, null, { skipEpoch: true, allowGeneral: true });
      if (sorEv && String(sorEv.id || "").startsWith("stl_noble_spire_intrigue")) fail(4, "P2 #2 regression: sororitas triggered stl_noble_spire_intrigue");

      const gkSt = Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "psyker", eraId: "indomitus", gender: "male" });
      gkSt.age = 60; gkSt.year = 1038; gkSt.careerId = "grey_knight"; gkSt.tags.push("astartes", "grey_knight");
      gkSt.recentStorylets = generalIds.filter((x) => x !== "stl_psyker_warp_echo");
      const gkEv = Engine.pickDynamicStorylet(gkSt, null, { skipEpoch: true, allowGeneral: true });
      if (gkEv && String(gkEv.id || "").startsWith("stl_psyker_warp_echo") && (gkEv.choices[1]?.label || "").includes("영혼 결속")) {
        fail(4, "P2 #2 regression: grey_knight stl_psyker_warp_echo leaked 영혼 결속");
      }

      const dnSt = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      dnSt.age = 260; dnSt.careerId = "astartes_veteran"; dnSt.tags.push("astartes", "dreadnought", "transhuman");
      for (let i = 0; i < 6; i++) {
        const syn = Engine.synthesizeContextualChronicle(dnSt);
        if (syn.skeletonId === "skel_astartes_void" || syn.skeletonId === "skel_astartes_surface") fail(4, `P2 #3 regression: dreadnought picked ${syn.skeletonId}`);
      }

      const uwSt = Engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
      uwSt.age = 22; uwSt.careerId = "underhive_ganger"; uwSt.lastFactionDutyYear = -999;
      Engine.performAction(uwSt, "faction_duty");
      const uwC2 = (uwSt.pendingEvent?.choices?.[1]?.success?.align || uwSt.pendingEvent?.choices?.[1]?.effect?.align || {});
      if (uwC2.humane || !uwC2.ruthless) fail(4, `P2 #4 regression: underworld duty c[1] align ${JSON.stringify(uwC2)}`);

      // P2 #5 & #6
      const dirtyRaw = JSON.stringify(Engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" }))
        .replace('"eventCounts":{}', '"eventCounts":{"__proto__":{"x":1},"ev_ok":2,"bad":"str"}')
        .replace('"careerRetryAfter":{}', '"careerRetryAfter":{"constructor":5,"astartes_scout":999}')
        .replace('"declinedCareers":{}', '"declinedCareers":{"prototype":1,"administratum":10}')
        .replace('"visitedWorlds":{}', '"visitedWorlds":{"__proto__":9,"terra":1}');
      const sanitized = Engine.migrateState(JSON.parse(dirtyRaw));
      if (Object.prototype.hasOwnProperty.call(sanitized.eventCounts, "__proto__") || sanitized.eventCounts.bad !== undefined || sanitized.eventCounts.ev_ok !== 2 || Object.prototype.hasOwnProperty.call(sanitized.careerRetryAfter, "constructor") || Object.prototype.hasOwnProperty.call(sanitized.declinedCareers, "prototype") || Object.prototype.hasOwnProperty.call(sanitized.visitedWorlds, "__proto__")) {
        fail(4, "P2 #5 regression: migrateState failed to sanitize polluted maps");
      }

      const age149 = Engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
      age149.age = 149; age149.year = 1150; age149.quarter = 3; age149.careerId = "astartes_brother";
      age149.tags.push("astartes", "transhuman"); age149.extraLifeBonus = 300; age149.quietCompressedCount = 2; age149.quietStartYear = 1149;
      age149.activeEpoch = { id: "epoch_high_lords_schism", name: "테라 궁정 분열", shortName: "궁정 분열", startYear: 1140, endYear: 1170, beatsSeen: 1 };
      age149.chronicleCounts = Object.fromEntries(DATA.CHRONICLES.map((c) => [c.id, 3]));
      age149.eventCounts = Object.fromEntries(DATA.EVENTS.map((e) => [e.id, 3]));
      age149.seenTimeline = DATA.TIMELINE.map((t) => t.id);
      Math.random = () => 0.99;
      Engine.advanceQuarter(age149);
      const flushed149 = age149.logs.find((l) => l.badge === "세월의 기록" && l.year === Engine.formatYearSpanLabel(1149, 1151));
      if (age149.age !== 150 || !flushed149 || age149.quietStartYear !== null) {
        fail(4, "P2 #6 regression: age 149->150 band transition failed to flush quiet span");
      }
    }

    console.log(`[Gate 4 - Phase 3] Schema, canAccessWorld, ${dynChecked} dynamic persona checks (29p×25 duties) & P2 #1-#6 regressions verified.`);
  } finally {
    Math.random = origRand;
  }
}
