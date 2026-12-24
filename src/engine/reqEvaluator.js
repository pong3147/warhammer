// 조건 평가 · 파티션 버킷 인덱싱 · 4대 직교 컨텍스트 축 · 조건부 지문 변주 모듈 (무순환 DAG · createEngine 분리)
import {
  ROLE_BAND_ORDER,
  URBAN_LEVEL_ORDER,
  computeBodyClass,
  computeHabitat,
  computeLifeRealm,
  computeOriginClass,
  computeRoleBand,
  computeSocialTier,
  getAlignmentInfo,
  normalizeAlignment
} from "./formatters.js";

export const SOCIAL_TIER_RANK = { underclass: 0, common: 1, elite: 2, apex: 3 };
export const ROLE_BAND_RANK = Object.fromEntries(ROLE_BAND_ORDER.map((k, i) => [k, i]));
export const URBAN_LEVEL_RANK = Object.fromEntries(URBAN_LEVEL_ORDER.map((k, i) => [k, i]));

export function inferRoleBandBounds(req) {
  if (!req || typeof req !== "object") return { min: null, max: null };
  let min = req.minRoleBand || null;
  let max = req.maxRoleBand || null;
  if (!max) {
    if (req.maxSocialTier === "underclass") max = "menial";
    else if (req.maxCareerTier !== undefined) {
      if (req.maxCareerTier <= 1) max = "rank_and_file";
      else if (req.maxCareerTier === 2) max = "rank_and_file";
      else if (req.maxCareerTier === 3) max = "specialist_officer";
      else if (req.maxCareerTier === 4) max = "command_elite";
    }
  }
  if (!min && req.minSocialTier === "apex") {
    min = "apex_sovereign";
  }
  return { min, max };
}

export const SUPPORTED_REQ_KEYS = [
  "minAge",
  "maxAge",
  "minLifeRatio",
  "maxLifeRatio",
  "minYear",
  "maxYear",
  "difficulty",
  "gender",
  "minFaith",
  "maxFaith",
  "minCorruption",
  "maxCorruption",
  "minWounds",
  "maxWounds",
  "anyCareers",
  "anyTrees",
  "excludeTrees",
  "maxCareerTier",
  "minSocialTier",
  "maxSocialTier",
  "anySocialTiers",
  "minRoleBand",
  "maxRoleBand",
  "anyRealms",
  "excludeRealms",
  "anyBodyClasses",
  "excludeBodyClasses",
  "anyOriginClasses",
  "excludeOriginClasses",
  "anyHabitats",
  "excludeHabitats",
  "anyPastCareers",
  "excludePastCareers",
  "anyChapters",
  "excludeChapters",
  "anyWorlds",
  "anyHomeWorlds",
  "excludeWorlds",
  "excludeHomeWorlds",
  "anySegmenta",
  "anyFocus",
  "greatRift",
  "sceneNeeds",
  "maxYearsOnWorld",
  "firstVisitOnly",
  "stats",
  "allTags",
  "anyTags",
  "excludeTags",
  "minTagAge",
  "anyWorldTags",
  "excludeWorldTags",
  "minAlign",
  "maxAlign",
  "anyDominantAlign",
  "or"
];

export function buildPoolIndex(items) {
  const byChapter = new Map();
  const byWorld = new Map();
  const byCareer = new Map();
  const byTree = new Map();
  const byTag = new Map();
  const byFocus = new Map();
  const grimdarkOnly = [];
  const generalChild = [];
  const generalAdult = [];
  const generalElder = [];
  const generalAny = [];
  const pushTo = (map, key, item) => {
    let arr = map.get(key);
    if (!arr) {
      arr = [];
      map.set(key, arr);
    }
    arr.push(item);
  };
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const req = item.req;
    if (req && Array.isArray(req.anyChapters) && req.anyChapters.length) {
      const uniq = new Set(req.anyChapters);
      uniq.forEach((k) => pushTo(byChapter, k, item));
    } else if (req && Array.isArray(req.anyWorlds) && req.anyWorlds.length) {
      const uniq = new Set(req.anyWorlds);
      uniq.forEach((k) => pushTo(byWorld, k, item));
    } else if (req && Array.isArray(req.anyCareers) && req.anyCareers.length) {
      const uniq = new Set(req.anyCareers);
      uniq.forEach((k) => pushTo(byCareer, k, item));
    } else if (req && Array.isArray(req.allTags) && req.allTags.length) {
      pushTo(byTag, req.allTags[0], item);
    } else if (req && Array.isArray(req.anyTrees) && req.anyTrees.length) {
      const uniq = new Set(req.anyTrees);
      uniq.forEach((k) => pushTo(byTree, k, item));
    } else if (req && Array.isArray(req.anyFocus) && req.anyFocus.length) {
      const uniq = new Set(req.anyFocus);
      uniq.forEach((k) => pushTo(byFocus, k, item));
    } else if (req && req.difficulty === "grimdark") {
      grimdarkOnly.push(item);
    } else if (req && req.maxAge !== undefined && req.maxAge <= 13) {
      generalChild.push(item);
    } else if (req && req.minAge !== undefined && req.minAge >= 55) {
      generalElder.push(item);
    } else if (req && req.minAge !== undefined && req.minAge >= 14) {
      generalAdult.push(item);
    } else {
      generalAny.push(item);
    }
  }
  return {
    count: items.length,
    byChapter,
    byWorld,
    byCareer,
    byTree,
    byTag,
    byFocus,
    grimdarkOnly,
    generalChild,
    generalAdult,
    generalElder,
    generalAny,
    general: generalAny
  };
}

export function createReqEvaluatorModule({ DATA, getWorld, getCareer, getLifeExpectancy }) {
  const WORLD_TAG_SET_BY_ID = new Map((DATA.WORLDS || []).map((w) => [w.id, new Set(w.tags || [])]));
  const EVENT_BY_ID = new Map((DATA.EVENTS || []).map((e) => [e.id, e]));

  let EVENT_INDEX = buildPoolIndex(DATA.EVENTS || []);
  let CHRONICLE_INDEX = buildPoolIndex(DATA.CHRONICLES || []);

  function collectBuckets(index, state, ctx = null) {
    const age = state.age || 0;
    const buckets = [index.generalAny];
    if (age <= 13) {
      if (index.generalChild.length) buckets.push(index.generalChild);
    } else {
      if (index.generalAdult.length) buckets.push(index.generalAdult);
      if (age >= 55 && index.generalElder.length) buckets.push(index.generalElder);
    }
    if ((state.difficulty || "standard") === "grimdark" && index.grimdarkOnly.length) {
      buckets.push(index.grimdarkOnly);
    }
    const bw = index.byWorld.get(state.worldId);
    if (bw) buckets.push(bw);
    const bc = index.byCareer.get(state.careerId);
    if (bc) buckets.push(bc);
    const careerObj = (ctx && ctx.career) || getCareer(state.careerId);
    if (careerObj && careerObj.tree) {
      const bt = index.byTree.get(careerObj.tree);
      if (bt) buckets.push(bt);
    }
    if (state.focus) {
      const bf = index.byFocus.get(state.focus);
      if (bf) buckets.push(bf);
    }
    if (state.chapterId) {
      const bch = index.byChapter.get(state.chapterId);
      if (bch) buckets.push(bch);
    }
    const pushedTagBuckets = new Set();
    const tags = state.tags || [];
    for (let i = 0; i < tags.length; i++) {
      const t = tags[i];
      if (pushedTagBuckets.has(t)) continue;
      const btag = index.byTag.get(t);
      if (btag) {
        pushedTagBuckets.add(t);
        buckets.push(btag);
      }
    }
    const directMet = state.directMetCharacters || [];
    for (let i = 0; i < directMet.length; i++) {
      const vTag = `met_${directMet[i]}`;
      if (pushedTagBuckets.has(vTag)) continue;
      const btag = index.byTag.get(vTag);
      if (btag) {
        pushedTagBuckets.add(vTag);
        buckets.push(btag);
      }
    }
    return buckets;
  }

  function getEventBuckets(state, ctx = null) {
    if (EVENT_INDEX.count !== (DATA.EVENTS || []).length) EVENT_INDEX = buildPoolIndex(DATA.EVENTS || []);
    return collectBuckets(EVENT_INDEX, state, ctx);
  }

  function getChronicleBuckets(state, ctx = null) {
    if (CHRONICLE_INDEX.count !== (DATA.CHRONICLES || []).length) CHRONICLE_INDEX = buildPoolIndex(DATA.CHRONICLES || []);
    return collectBuckets(CHRONICLE_INDEX, state, ctx);
  }

  function buildHydratedTagSet(state) {
    const tagSet = new Set(state.tags || []);
    const directMet = state.directMetCharacters;
    if (Array.isArray(directMet)) {
      for (let i = 0; i < directMet.length; i++) {
        tagSet.add(`met_${directMet[i]}`);
      }
    }
    return tagSet;
  }

  function getStratification(state) {
    const world = getWorld(state.worldId);
    const career = getCareer(state.careerId);
    const tagSet = buildHydratedTagSet(state);
    return {
      socialTier: computeSocialTier(state, career, tagSet),
      roleBand: computeRoleBand(state, career, tagSet),
      lifeRealm: computeLifeRealm(state, career, world, tagSet),
      bodyClass: computeBodyClass(state, career, tagSet),
      originClass: computeOriginClass(state, tagSet),
      habitat: computeHabitat(state, career, world, tagSet)
    };
  }

  function computeLifeRatio(state) {
    const exp = typeof getLifeExpectancy === "function" ? getLifeExpectancy(state) : 70;
    return (state && Number.isFinite(state.age) ? state.age : 0) / Math.max(1, Number.isFinite(exp) ? exp : 70);
  }

  function makeReqContext(state) {
    const world = getWorld(state.worldId);
    const career = getCareer(state.careerId);
    const tagSet = buildHydratedTagSet(state);
    const align = normalizeAlignment(state);
    const alignInfo = getAlignmentInfo(state);
    const lifeRatio = computeLifeRatio(state);
    return {
      world,
      career,
      worldTagSet: WORLD_TAG_SET_BY_ID.get(world.id) || new Set(world.tags || []),
      tagSet,
      pastCareerSet: new Set(state.careerHistory || [state.careerId]),
      align,
      alignInfo,
      alignDominant: alignInfo.dominant,
      lifeRatio,
      socialTier: computeSocialTier(state, career, tagSet),
      roleBand: computeRoleBand(state, career, tagSet),
      lifeRealm: computeLifeRealm(state, career, world, tagSet),
      bodyClass: computeBodyClass(state, career, tagSet),
      originClass: computeOriginClass(state, tagSet),
      habitat: computeHabitat(state, career, world, tagSet)
    };
  }

  const COMPILED_REQ_CACHE = new WeakMap();

  function makeValueMatcher(arr) {
    if (arr.length === 0) return () => false;
    if (arr.length === 1) {
      const only = arr[0];
      return (v) => v === only;
    }
    const set = new Set(arr);
    return (v) => set.has(v);
  }

  function makeExcludeMatcher(arr) {
    if (arr.length === 0) return () => true;
    if (arr.length === 1) {
      const only = arr[0];
      return (v) => v !== only;
    }
    const set = new Set(arr);
    return (v) => !set.has(v);
  }

  function compileReq(req) {
    const fns = [];

    // 1. Cheap scalar checks first
    if (req.minAge !== undefined) { const v = req.minAge; fns.push((s) => s.age >= v); }
    if (req.maxAge !== undefined) { const v = req.maxAge; fns.push((s) => s.age <= v); }
    if (req.minYear !== undefined) { const v = req.minYear; fns.push((s) => s.year >= v); }
    if (req.maxYear !== undefined) { const v = req.maxYear; fns.push((s) => s.year <= v); }
    if (req.difficulty) { const v = req.difficulty; fns.push((s) => (s.difficulty || "standard") === v); }
    if (req.gender) { const v = req.gender; fns.push((s) => s.gender === v); }
    if (req.minFaith !== undefined) { const v = req.minFaith; fns.push((s) => s.faith >= v); }
    if (req.maxFaith !== undefined) { const v = req.maxFaith; fns.push((s) => s.faith <= v); }
    if (req.minCorruption !== undefined) { const v = req.minCorruption; fns.push((s) => s.corruption >= v); }
    if (req.maxCorruption !== undefined) { const v = req.maxCorruption; fns.push((s) => s.corruption <= v); }
    if (req.minWounds !== undefined) { const v = req.minWounds; fns.push((s) => s.wounds >= v); }
    if (req.maxWounds !== undefined) { const v = req.maxWounds; fns.push((s) => s.wounds <= v); }
    if (req.greatRift !== undefined) {
      const needOpen = req.greatRift;
      fns.push((s) => Boolean(s.globalFlags && s.globalFlags.greatRiftOpened) === needOpen);
    }

    // 2. Direct string membership checks (Set or ===)
    if (req.anyCareers) { const m = makeValueMatcher(req.anyCareers); fns.push((s) => m(s.careerId)); }
    if (req.anyWorlds) { const m = makeValueMatcher(req.anyWorlds); fns.push((s) => m(s.worldId)); }
    if (req.excludeWorlds) { const m = makeExcludeMatcher(req.excludeWorlds); fns.push((s) => m(s.worldId)); }
    if (req.anyHomeWorlds) { const m = makeValueMatcher(req.anyHomeWorlds); fns.push((s) => m(s.homeWorldId)); }
    if (req.excludeHomeWorlds) { const m = makeExcludeMatcher(req.excludeHomeWorlds); fns.push((s) => m(s.homeWorldId)); }
    if (req.anySegmenta) { const m = makeValueMatcher(req.anySegmenta); fns.push((s) => m(s.segmentum)); }
    if (req.anyFocus) { const m = makeValueMatcher(req.anyFocus); fns.push((s) => m(s.focus)); }
    if (req.anyChapters) { const m = makeValueMatcher(req.anyChapters); fns.push((s) => Boolean(s.chapterId) && m(s.chapterId)); }
    if (req.excludeChapters) { const m = makeExcludeMatcher(req.excludeChapters); fns.push((s) => !s.chapterId || m(s.chapterId)); }

    // 3. Career tree & tier
    if (req.anyTrees || req.excludeTrees || req.maxCareerTier !== undefined) {
      const mAny = req.anyTrees ? makeValueMatcher(req.anyTrees) : null;
      const mExcl = req.excludeTrees ? makeExcludeMatcher(req.excludeTrees) : null;
      const maxT = req.maxCareerTier;
      fns.push((s, c) => {
        const careerObj = (c && c.career) || getCareer(s.careerId);
        if (mAny && !mAny(careerObj.tree)) return false;
        if (mExcl && !mExcl(careerObj.tree)) return false;
        if (maxT !== undefined && (careerObj.tier || 0) > maxT) return false;
        return true;
      });
    }

    // 4. Stratification axes
    if (req.minSocialTier || req.maxSocialTier || req.anySocialTiers) {
      const minR = req.minSocialTier ? (SOCIAL_TIER_RANK[req.minSocialTier] ?? 0) : null;
      const maxR = req.maxSocialTier ? (SOCIAL_TIER_RANK[req.maxSocialTier] ?? 3) : null;
      const mAny = req.anySocialTiers ? makeValueMatcher(req.anySocialTiers) : null;
      fns.push((s, c) => {
        const stTier = (c && c.socialTier) || computeSocialTier(s, (c && c.career) || getCareer(s.careerId), c && c.tagSet);
        const rank = SOCIAL_TIER_RANK[stTier] ?? 1;
        if (minR !== null && rank < minR) return false;
        if (maxR !== null && rank > maxR) return false;
        if (mAny && !mAny(stTier)) return false;
        return true;
      });
    }
    if (req.minRoleBand || req.maxRoleBand) {
      const minR = req.minRoleBand ? (ROLE_BAND_RANK[req.minRoleBand] ?? 0) : null;
      const maxR = req.maxRoleBand ? (ROLE_BAND_RANK[req.maxRoleBand] ?? 4) : null;
      fns.push((s, c) => {
        const rb = (c && c.roleBand) || computeRoleBand(s, (c && c.career) || getCareer(s.careerId), c && c.tagSet);
        const rbRank = ROLE_BAND_RANK[rb] ?? 1;
        if (minR !== null && rbRank < minR) return false;
        if (maxR !== null && rbRank > maxR) return false;
        return true;
      });
    }
    if (req.anyRealms || req.excludeRealms) {
      const mAny = req.anyRealms ? makeValueMatcher(req.anyRealms) : null;
      const mExcl = req.excludeRealms ? makeExcludeMatcher(req.excludeRealms) : null;
      fns.push((s, c) => {
        const realm = (c && c.lifeRealm) || computeLifeRealm(s, (c && c.career) || getCareer(s.careerId), (c && c.world) || getWorld(s.worldId), c && c.tagSet);
        if (mAny && !mAny(realm)) return false;
        if (mExcl && !mExcl(realm)) return false;
        return true;
      });
    }
    if (req.anyBodyClasses || req.excludeBodyClasses) {
      const mAny = req.anyBodyClasses ? makeValueMatcher(req.anyBodyClasses) : null;
      const mExcl = req.excludeBodyClasses ? makeExcludeMatcher(req.excludeBodyClasses) : null;
      fns.push((s, c) => {
        const body = (c && c.bodyClass) || computeBodyClass(s, (c && c.career) || getCareer(s.careerId), c && c.tagSet);
        if (mAny && !mAny(body)) return false;
        if (mExcl && !mExcl(body)) return false;
        return true;
      });
    }
    if (req.anyOriginClasses || req.excludeOriginClasses) {
      const mAny = req.anyOriginClasses ? makeValueMatcher(req.anyOriginClasses) : null;
      const mExcl = req.excludeOriginClasses ? makeExcludeMatcher(req.excludeOriginClasses) : null;
      fns.push((s, c) => {
        const oClass = (c && c.originClass) || computeOriginClass(s, c && c.tagSet);
        if (mAny && !mAny(oClass)) return false;
        if (mExcl && !mExcl(oClass)) return false;
        return true;
      });
    }
    if (req.anyHabitats || req.excludeHabitats) {
      const mAny = req.anyHabitats ? makeValueMatcher(req.anyHabitats) : null;
      const mExcl = req.excludeHabitats ? makeExcludeMatcher(req.excludeHabitats) : null;
      fns.push((s, c) => {
        const hab = (c && c.habitat) || computeHabitat(s, (c && c.career) || getCareer(s.careerId), (c && c.world) || getWorld(s.worldId), c && c.tagSet);
        if (mAny && !mAny(hab)) return false;
        if (mExcl && !mExcl(hab)) return false;
        return true;
      });
    }

    // 5. Life ratio
    if (req.minLifeRatio !== undefined || req.maxLifeRatio !== undefined) {
      const minLR = req.minLifeRatio;
      const maxLR = req.maxLifeRatio;
      fns.push((s, c) => {
        const lr = c && Number.isFinite(c.lifeRatio) ? c.lifeRatio : computeLifeRatio(s);
        if (minLR !== undefined && lr < minLR) return false;
        if (maxLR !== undefined && lr > maxLR) return false;
        return true;
      });
    }

    // 6. Tag predicates
    if (req.allTags) {
      const arr = req.allTags;
      fns.push((s, c) => {
        const tagSet = c ? c.tagSet : buildHydratedTagSet(s);
        for (let i = 0; i < arr.length; i++) if (!tagSet.has(arr[i])) return false;
        return true;
      });
    }
    if (req.anyTags) {
      const arr = req.anyTags;
      fns.push((s, c) => {
        const tagSet = c ? c.tagSet : buildHydratedTagSet(s);
        for (let i = 0; i < arr.length; i++) if (tagSet.has(arr[i])) return true;
        return false;
      });
    }
    if (req.excludeTags) {
      const arr = req.excludeTags;
      fns.push((s, c) => {
        const tagSet = c ? c.tagSet : buildHydratedTagSet(s);
        for (let i = 0; i < arr.length; i++) if (tagSet.has(arr[i])) return false;
        return true;
      });
    }
    if (req.minTagAge && typeof req.minTagAge === "object") {
      const entries = Object.entries(req.minTagAge);
      fns.push((s, c) => {
        const tagSet = c ? c.tagSet : buildHydratedTagSet(s);
        const acqMap = s.tagAcquiredAge && typeof s.tagAcquiredAge === "object" ? s.tagAcquiredAge : null;
        const age = s.age || 0;
        for (let i = 0; i < entries.length; i++) {
          const t = entries[i][0];
          if (!tagSet.has(t)) return false;
          const acquiredAge = acqMap && Number.isFinite(acqMap[t]) ? acqMap[t] : 0;
          if (age - acquiredAge < entries[i][1]) return false;
        }
        return true;
      });
    }

    // 7. World tags
    if (req.anyWorldTags || req.excludeWorldTags) {
      const anyArr = req.anyWorldTags || null;
      const exclArr = req.excludeWorldTags || null;
      fns.push((s, c) => {
        const wTagSet = c ? c.worldTagSet : (WORLD_TAG_SET_BY_ID.get(s.worldId) || new Set((getWorld(s.worldId).tags) || []));
        if (anyArr) {
          let ok = false;
          for (let i = 0; i < anyArr.length; i++) {
            if (wTagSet.has(anyArr[i])) { ok = true; break; }
          }
          if (!ok) return false;
        }
        if (exclArr) {
          for (let i = 0; i < exclArr.length; i++) {
            if (wTagSet.has(exclArr[i])) return false;
          }
        }
        return true;
      });
    }

    // 8. Past careers
    if (req.anyPastCareers) {
      const arr = req.anyPastCareers;
      fns.push((s, c) => {
        const pastSet = c ? c.pastCareerSet : new Set(s.careerHistory || [s.careerId]);
        for (let i = 0; i < arr.length; i++) if (pastSet.has(arr[i])) return true;
        return false;
      });
    }
    if (req.excludePastCareers) {
      const arr = req.excludePastCareers;
      fns.push((s, c) => {
        const pastSet = c ? c.pastCareerSet : new Set(s.careerHistory || [s.careerId]);
        for (let i = 0; i < arr.length; i++) if (pastSet.has(arr[i])) return false;
        return true;
      });
    }

    // 9. Stats
    if (req.stats) {
      const entries = Object.entries(req.stats);
      fns.push((s) => {
        const st = s.stats;
        for (let i = 0; i < entries.length; i++) {
          if ((st[entries[i][0]] || 0) < entries[i][1]) return false;
        }
        return true;
      });
    }

    // 10. World scene capabilities & visit history
    if (req.sceneNeeds && typeof req.sceneNeeds === "object") {
      const sn = req.sceneNeeds;
      const minUrbanRank = sn.minUrban !== undefined ? (URBAN_LEVEL_RANK[sn.minUrban] ?? 0) : null;
      const hasMfg = sn.hasManufactorum !== undefined ? Boolean(sn.hasManufactorum) : null;
      const hasMkt = sn.hasCivicMarkets !== undefined ? Boolean(sn.hasCivicMarkets) : null;
      const hasPort = sn.hasSpaceportTraffic !== undefined ? Boolean(sn.hasSpaceportTraffic) : null;
      const isFront = sn.frontline !== undefined ? Boolean(sn.frontline) : null;
      const mAnyClim = Array.isArray(sn.anyClimates) && sn.anyClimates.length > 0 ? makeValueMatcher(sn.anyClimates) : null;
      const mExclClim = Array.isArray(sn.excludeClimates) ? makeExcludeMatcher(sn.excludeClimates) : null;
      fns.push((s, c) => {
        const w = (c && c.world) || getWorld(s.worldId);
        const caps = (w && w.capabilities) || {};
        if (minUrbanRank !== null && (URBAN_LEVEL_RANK[caps.urbanLevel] ?? 0) < minUrbanRank) return false;
        if (hasMfg !== null && Boolean(caps.hasManufactorum) !== hasMfg) return false;
        if (hasMkt !== null && Boolean(caps.hasCivicMarkets) !== hasMkt) return false;
        if (hasPort !== null && Boolean(caps.hasSpaceportTraffic) !== hasPort) return false;
        if (isFront !== null && Boolean(caps.isWarzone) !== isFront) return false;
        if (mAnyClim && !mAnyClim(caps.climate)) return false;
        if (mExclClim && !mExclClim(caps.climate)) return false;
        return true;
      });
    }
    if (req.maxYearsOnWorld !== undefined) {
      const maxY = req.maxYearsOnWorld;
      fns.push((s) => {
        const visitsMap = s.worldVisits && typeof s.worldVisits === "object" ? s.worldVisits : null;
        const entry = visitsMap ? visitsMap[s.worldId] : null;
        const arrivedYear =
          entry && Number.isFinite(entry.arrivedYear)
            ? entry.arrivedYear
            : (s.recentContext && Number.isFinite(s.recentContext.movedWorldAtYear) && s.recentContext.movedWorldAtYear >= 0
                ? s.recentContext.movedWorldAtYear
                : (Number.isFinite(s.year) ? s.year : 0));
        const yearsHere = Math.max(0, (Number.isFinite(s.year) ? s.year : 0) - arrivedYear);
        return yearsHere <= maxY;
      });
    }
    if (req.firstVisitOnly === true) {
      fns.push((s) => {
        const visitsMap = s.worldVisits && typeof s.worldVisits === "object" ? s.worldVisits : null;
        const entry = visitsMap ? visitsMap[s.worldId] : null;
        const visitCount = entry && Number.isFinite(entry.visits) ? entry.visits : 1;
        return visitCount <= 1;
      });
    }

    // 11. Alignment
    if (req.minAlign || req.maxAlign || req.anyDominantAlign) {
      const minE = req.minAlign ? Object.entries(req.minAlign) : null;
      const maxE = req.maxAlign ? Object.entries(req.maxAlign) : null;
      const mDom = req.anyDominantAlign ? makeValueMatcher(req.anyDominantAlign) : null;
      fns.push((s, c) => {
        const al = c && c.align ? c.align : normalizeAlignment(s);
        if (minE) {
          for (let i = 0; i < minE.length; i++) if ((al[minE[i][0]] || 0) < minE[i][1]) return false;
        }
        if (maxE) {
          for (let i = 0; i < maxE.length; i++) if ((al[maxE[i][0]] || 0) > maxE[i][1]) return false;
        }
        if (mDom) {
          const dom = c && c.alignDominant ? c.alignDominant : getAlignmentInfo(s).dominant;
          if (!mDom(dom)) return false;
        }
        return true;
      });
    }

    // 12. Logical OR (compiled recursively)
    if (req.or && Array.isArray(req.or)) {
      const branches = req.or.map((br) => (br ? compileReq(br) : null));
      fns.push((s, c) => {
        for (let i = 0; i < branches.length; i++) {
          const bfns = branches[i];
          if (!bfns) return true;
          let ok = true;
          for (let j = 0; j < bfns.length; j++) {
            if (!bfns[j](s, c)) { ok = false; break; }
          }
          if (ok) return true;
        }
        return false;
      });
    }

    return fns;
  }

  function checkReq(state, req, ctx) {
    if (!req) return true;
    let fns = COMPILED_REQ_CACHE.get(req);
    if (!fns) {
      fns = compileReq(req);
      COMPILED_REQ_CACHE.set(req, fns);
    }
    for (let i = 0; i < fns.length; i++) {
      if (!fns[i](state, ctx)) return false;
    }
    return true;
  }

  function resolveEventText(ev, state, ctx) {
    if (!ev || typeof ev !== "object") return "";
    const reqCtx = ctx || (state ? makeReqContext(state) : null);
    let body = typeof ev.text === "string" ? ev.text : "";

    if (Array.isArray(ev.textVariants) && state) {
      for (let i = 0; i < ev.textVariants.length; i++) {
        const variant = ev.textVariants[i];
        if (!variant || typeof variant.text !== "string" || !variant.text.trim()) continue;
        if (!variant.req || checkReq(state, variant.req, reqCtx)) {
          body = variant.text;
          break;
        }
      }
    }

    if (Array.isArray(ev.leadVariants) && state) {
      for (let i = 0; i < ev.leadVariants.length; i++) {
        const variant = ev.leadVariants[i];
        if (!variant || typeof variant.lead !== "string" || !variant.lead.trim()) continue;
        if (!variant.req || checkReq(state, variant.req, reqCtx)) {
          body = body ? `${variant.lead} ${body}` : variant.lead;
          break;
        }
      }
    }

    return body;
  }

  return {
    WORLD_TAG_SET_BY_ID,
    EVENT_BY_ID,
    getEventBuckets,
    getChronicleBuckets,
    getStratification,
    makeReqContext,
    checkReq,
    resolveEventText
  };
}
