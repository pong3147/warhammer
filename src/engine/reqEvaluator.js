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
  const byTag = new Map();
  const general = [];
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
    } else {
      general.push(item);
    }
  }
  return { count: items.length, byChapter, byWorld, byCareer, byTag, general };
}

export function createReqEvaluatorModule({ DATA, getWorld, getCareer, getLifeExpectancy }) {
  const WORLD_TAG_SET_BY_ID = new Map((DATA.WORLDS || []).map((w) => [w.id, new Set(w.tags || [])]));
  const EVENT_BY_ID = new Map((DATA.EVENTS || []).map((e) => [e.id, e]));

  let EVENT_INDEX = buildPoolIndex(DATA.EVENTS || []);
  let CHRONICLE_INDEX = buildPoolIndex(DATA.CHRONICLES || []);

  function getEventBuckets(state) {
    if (EVENT_INDEX.count !== (DATA.EVENTS || []).length) EVENT_INDEX = buildPoolIndex(DATA.EVENTS || []);
    const buckets = [EVENT_INDEX.general];
    const bw = EVENT_INDEX.byWorld.get(state.worldId);
    if (bw) buckets.push(bw);
    const bc = EVENT_INDEX.byCareer.get(state.careerId);
    if (bc) buckets.push(bc);
    if (state.chapterId) {
      const bch = EVENT_INDEX.byChapter.get(state.chapterId);
      if (bch) buckets.push(bch);
    }
    const pushedTagBuckets = new Set();
    const tags = state.tags || [];
    for (let i = 0; i < tags.length; i++) {
      const t = tags[i];
      if (pushedTagBuckets.has(t)) continue;
      const bt = EVENT_INDEX.byTag.get(t);
      if (bt) {
        pushedTagBuckets.add(t);
        buckets.push(bt);
      }
    }
    const directMet = state.directMetCharacters || [];
    for (let i = 0; i < directMet.length; i++) {
      const vTag = `met_${directMet[i]}`;
      if (pushedTagBuckets.has(vTag)) continue;
      const bt = EVENT_INDEX.byTag.get(vTag);
      if (bt) {
        pushedTagBuckets.add(vTag);
        buckets.push(bt);
      }
    }
    return buckets;
  }

  function getChronicleBuckets(state) {
    if (CHRONICLE_INDEX.count !== (DATA.CHRONICLES || []).length) CHRONICLE_INDEX = buildPoolIndex(DATA.CHRONICLES || []);
    const buckets = [CHRONICLE_INDEX.general];
    const bw = CHRONICLE_INDEX.byWorld.get(state.worldId);
    if (bw) buckets.push(bw);
    const bc = CHRONICLE_INDEX.byCareer.get(state.careerId);
    if (bc) buckets.push(bc);
    if (state.chapterId) {
      const bch = CHRONICLE_INDEX.byChapter.get(state.chapterId);
      if (bch) buckets.push(bch);
    }
    const pushedTagBuckets = new Set();
    const tags = state.tags || [];
    for (let i = 0; i < tags.length; i++) {
      const t = tags[i];
      if (pushedTagBuckets.has(t)) continue;
      const bt = CHRONICLE_INDEX.byTag.get(t);
      if (bt) {
        pushedTagBuckets.add(t);
        buckets.push(bt);
      }
    }
    const directMet = state.directMetCharacters || [];
    for (let i = 0; i < directMet.length; i++) {
      const vTag = `met_${directMet[i]}`;
      if (pushedTagBuckets.has(vTag)) continue;
      const bt = CHRONICLE_INDEX.byTag.get(vTag);
      if (bt) {
        pushedTagBuckets.add(vTag);
        buckets.push(bt);
      }
    }
    return buckets;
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

  function checkReq(state, req, ctx) {
    if (!req) return true;

    if (req.minAge !== undefined && state.age < req.minAge) return false;
    if (req.maxAge !== undefined && state.age > req.maxAge) return false;
    if (req.minLifeRatio !== undefined || req.maxLifeRatio !== undefined) {
      const lr = ctx && Number.isFinite(ctx.lifeRatio) ? ctx.lifeRatio : computeLifeRatio(state);
      if (req.minLifeRatio !== undefined && lr < req.minLifeRatio) return false;
      if (req.maxLifeRatio !== undefined && lr > req.maxLifeRatio) return false;
    }
    if (req.minYear !== undefined && state.year < req.minYear) return false;
    if (req.maxYear !== undefined && state.year > req.maxYear) return false;
    if (req.difficulty && (state.difficulty || "standard") !== req.difficulty) return false;
    if (req.gender && state.gender !== req.gender) return false;
    if (req.minFaith !== undefined && state.faith < req.minFaith) return false;
    if (req.maxFaith !== undefined && state.faith > req.maxFaith) return false;
    if (req.minCorruption !== undefined && state.corruption < req.minCorruption) return false;
    if (req.maxCorruption !== undefined && state.corruption > req.maxCorruption) return false;
    if (req.minWounds !== undefined && state.wounds < req.minWounds) return false;
    if (req.maxWounds !== undefined && state.wounds > req.maxWounds) return false;

    if (req.anyCareers) {
      if (!req.anyCareers.includes(state.careerId)) return false;
    }

    if (req.anyTrees || req.excludeTrees || req.maxCareerTier !== undefined) {
      const careerObj = (ctx && ctx.career) || getCareer(state.careerId);
      if (req.anyTrees && !req.anyTrees.includes(careerObj.tree)) return false;
      if (req.excludeTrees && req.excludeTrees.includes(careerObj.tree)) return false;
      if (req.maxCareerTier !== undefined && (careerObj.tier || 0) > req.maxCareerTier) return false;
    }

    if (req.minSocialTier || req.maxSocialTier || req.anySocialTiers) {
      const stTier = (ctx && ctx.socialTier) || computeSocialTier(state, (ctx && ctx.career) || getCareer(state.careerId), ctx && ctx.tagSet);
      const rank = SOCIAL_TIER_RANK[stTier] ?? 1;
      if (req.minSocialTier && rank < (SOCIAL_TIER_RANK[req.minSocialTier] ?? 0)) return false;
      if (req.maxSocialTier && rank > (SOCIAL_TIER_RANK[req.maxSocialTier] ?? 3)) return false;
      if (req.anySocialTiers && !req.anySocialTiers.includes(stTier)) return false;
    }

    if (req.minRoleBand || req.maxRoleBand) {
      const rb = (ctx && ctx.roleBand) || computeRoleBand(state, (ctx && ctx.career) || getCareer(state.careerId), ctx && ctx.tagSet);
      const rbRank = ROLE_BAND_RANK[rb] ?? 1;
      if (req.minRoleBand && rbRank < (ROLE_BAND_RANK[req.minRoleBand] ?? 0)) return false;
      if (req.maxRoleBand && rbRank > (ROLE_BAND_RANK[req.maxRoleBand] ?? 4)) return false;
    }

    if (req.anyRealms || req.excludeRealms) {
      const realm = (ctx && ctx.lifeRealm) || computeLifeRealm(state, (ctx && ctx.career) || getCareer(state.careerId), (ctx && ctx.world) || getWorld(state.worldId), ctx && ctx.tagSet);
      if (req.anyRealms && !req.anyRealms.includes(realm)) return false;
      if (req.excludeRealms && req.excludeRealms.includes(realm)) return false;
    }

    if (req.anyBodyClasses || req.excludeBodyClasses) {
      const body = (ctx && ctx.bodyClass) || computeBodyClass(state, (ctx && ctx.career) || getCareer(state.careerId), ctx && ctx.tagSet);
      if (req.anyBodyClasses && !req.anyBodyClasses.includes(body)) return false;
      if (req.excludeBodyClasses && req.excludeBodyClasses.includes(body)) return false;
    }

    if (req.anyOriginClasses || req.excludeOriginClasses) {
      const oClass = (ctx && ctx.originClass) || computeOriginClass(state, ctx && ctx.tagSet);
      if (req.anyOriginClasses && !req.anyOriginClasses.includes(oClass)) return false;
      if (req.excludeOriginClasses && req.excludeOriginClasses.includes(oClass)) return false;
    }

    if (req.anyHabitats || req.excludeHabitats) {
      const hab = (ctx && ctx.habitat) || computeHabitat(state, (ctx && ctx.career) || getCareer(state.careerId), (ctx && ctx.world) || getWorld(state.worldId), ctx && ctx.tagSet);
      if (req.anyHabitats && !req.anyHabitats.includes(hab)) return false;
      if (req.excludeHabitats && req.excludeHabitats.includes(hab)) return false;
    }

    if (req.anyPastCareers) {
      const pastSet = ctx ? ctx.pastCareerSet : new Set(state.careerHistory || [state.careerId]);
      let ok = false;
      for (let i = 0; i < req.anyPastCareers.length; i++) {
        if (pastSet.has(req.anyPastCareers[i])) {
          ok = true;
          break;
        }
      }
      if (!ok) return false;
    }

    if (req.excludePastCareers) {
      const pastSet = ctx ? ctx.pastCareerSet : new Set(state.careerHistory || [state.careerId]);
      for (let i = 0; i < req.excludePastCareers.length; i++) {
        if (pastSet.has(req.excludePastCareers[i])) return false;
      }
    }

    if (req.anyChapters) {
      if (!state.chapterId || !req.anyChapters.includes(state.chapterId)) return false;
    }

    if (req.excludeChapters) {
      if (state.chapterId && req.excludeChapters.includes(state.chapterId)) return false;
    }

    if (req.anyWorlds) {
      if (!req.anyWorlds.includes(state.worldId)) return false;
    }

    if (req.anyHomeWorlds) {
      if (!req.anyHomeWorlds.includes(state.homeWorldId)) return false;
    }

    if (req.excludeWorlds) {
      if (req.excludeWorlds.includes(state.worldId)) return false;
    }

    if (req.excludeHomeWorlds) {
      if (req.excludeHomeWorlds.includes(state.homeWorldId)) return false;
    }

    if (req.anySegmenta) {
      if (!req.anySegmenta.includes(state.segmentum)) return false;
    }

    if (req.anyFocus) {
      if (!req.anyFocus.includes(state.focus)) return false;
    }

    if (req.greatRift !== undefined) {
      const opened = Boolean(state.globalFlags && state.globalFlags.greatRiftOpened);
      if (opened !== req.greatRift) return false;
    }

    if (req.sceneNeeds && typeof req.sceneNeeds === "object") {
      const w = (ctx && ctx.world) || getWorld(state.worldId);
      const caps = (w && w.capabilities) || {};
      const sn = req.sceneNeeds;
      if (sn.minUrban !== undefined) {
        const wRank = URBAN_LEVEL_RANK[caps.urbanLevel] ?? 0;
        const reqRank = URBAN_LEVEL_RANK[sn.minUrban] ?? 0;
        if (wRank < reqRank) return false;
      }
      if (sn.hasManufactorum !== undefined && Boolean(caps.hasManufactorum) !== Boolean(sn.hasManufactorum)) {
        return false;
      }
      if (sn.hasCivicMarkets !== undefined && Boolean(caps.hasCivicMarkets) !== Boolean(sn.hasCivicMarkets)) {
        return false;
      }
      if (sn.hasSpaceportTraffic !== undefined && Boolean(caps.hasSpaceportTraffic) !== Boolean(sn.hasSpaceportTraffic)) {
        return false;
      }
      if (sn.frontline !== undefined && Boolean(caps.isWarzone) !== Boolean(sn.frontline)) {
        return false;
      }
      if (Array.isArray(sn.anyClimates) && sn.anyClimates.length > 0 && !sn.anyClimates.includes(caps.climate)) {
        return false;
      }
      if (Array.isArray(sn.excludeClimates) && sn.excludeClimates.includes(caps.climate)) {
        return false;
      }
    }

    if (req.maxYearsOnWorld !== undefined) {
      const visitsMap = state.worldVisits && typeof state.worldVisits === "object" ? state.worldVisits : null;
      const entry = visitsMap ? visitsMap[state.worldId] : null;
      const arrivedYear =
        entry && Number.isFinite(entry.arrivedYear)
          ? entry.arrivedYear
          : (state.recentContext && Number.isFinite(state.recentContext.movedWorldAtYear) && state.recentContext.movedWorldAtYear >= 0
              ? state.recentContext.movedWorldAtYear
              : (Number.isFinite(state.year) ? state.year : 0));
      const yearsHere = Math.max(0, (Number.isFinite(state.year) ? state.year : 0) - arrivedYear);
      if (yearsHere > req.maxYearsOnWorld) return false;
    }

    if (req.firstVisitOnly === true) {
      const visitsMap = state.worldVisits && typeof state.worldVisits === "object" ? state.worldVisits : null;
      const entry = visitsMap ? visitsMap[state.worldId] : null;
      const visitCount = entry && Number.isFinite(entry.visits) ? entry.visits : 1;
      if (visitCount > 1) return false;
    }

    if (req.stats) {
      for (const k in req.stats) {
        if ((state.stats[k] || 0) < req.stats[k]) return false;
      }
    }

    const tagSet = ctx ? ctx.tagSet : (req.allTags || req.anyTags || req.excludeTags || req.minTagAge ? buildHydratedTagSet(state) : null);
    if (req.allTags) {
      for (let i = 0; i < req.allTags.length; i++) {
        const t = req.allTags[i];
        if (!tagSet.has(t)) return false;
      }
    }

    if (req.anyTags) {
      let ok = false;
      for (let i = 0; i < req.anyTags.length; i++) {
        const t = req.anyTags[i];
        if (tagSet.has(t)) {
          ok = true;
          break;
        }
      }
      if (!ok) return false;
    }

    if (req.excludeTags) {
      for (let i = 0; i < req.excludeTags.length; i++) {
        const t = req.excludeTags[i];
        if (tagSet.has(t)) return false;
      }
    }

    if (req.minTagAge && typeof req.minTagAge === "object") {
      const acqMap = state.tagAcquiredAge && typeof state.tagAcquiredAge === "object" ? state.tagAcquiredAge : null;
      for (const t in req.minTagAge) {
        if (!tagSet.has(t)) return false;
        const acquiredAge = acqMap && Number.isFinite(acqMap[t]) ? acqMap[t] : 0;
        if ((state.age || 0) - acquiredAge < req.minTagAge[t]) return false;
      }
    }

    if (req.anyWorldTags || req.excludeWorldTags) {
      const wTagSet = ctx ? ctx.worldTagSet : (WORLD_TAG_SET_BY_ID.get(state.worldId) || new Set((getWorld(state.worldId).tags) || []));
      if (req.anyWorldTags) {
        let ok = false;
        for (let i = 0; i < req.anyWorldTags.length; i++) {
          if (wTagSet.has(req.anyWorldTags[i])) {
            ok = true;
            break;
          }
        }
        if (!ok) return false;
      }
      if (req.excludeWorldTags) {
        for (let i = 0; i < req.excludeWorldTags.length; i++) {
          if (wTagSet.has(req.excludeWorldTags[i])) return false;
        }
      }
    }

    if (req.minAlign || req.maxAlign || req.anyDominantAlign) {
      const al = ctx && ctx.align ? ctx.align : normalizeAlignment(state);
      if (req.minAlign) {
        for (const k in req.minAlign) {
          if ((al[k] || 0) < req.minAlign[k]) return false;
        }
      }
      if (req.maxAlign) {
        for (const k in req.maxAlign) {
          if ((al[k] || 0) > req.maxAlign[k]) return false;
        }
      }
      if (req.anyDominantAlign) {
        const dom = ctx && ctx.alignDominant ? ctx.alignDominant : getAlignmentInfo(state).dominant;
        if (!req.anyDominantAlign.includes(dom)) return false;
      }
    }

    if (req.or && Array.isArray(req.or)) {
      let ok = false;
      for (let i = 0; i < req.or.length; i++) {
        if (checkReq(state, req.or[i], ctx)) {
          ok = true;
          break;
        }
      }
      if (!ok) return false;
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
