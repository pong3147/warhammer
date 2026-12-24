// 동적 추모 에필로그 · 부고 등급 판정 · 사망 마감 모듈 (endings.js 2분할)
import {
  PEACEFUL_DEATH_RE,
  formatImperialYear,
  getAlignmentInfo,
  josa,
  resolveFactionEndingKey
} from "./formatters.js";
import { getAcquiredTraits } from "./statCaps.js";
import { resolveBondText } from "./narrativeMemory.js";
import { FLAGSHIP_ARCS } from "./narrativeDirector.js";
import {
  buildFiveLineScorecard,
  buildOfficialImperialRecord
} from "./cohortLegacy.js";

export function createObituaryModule(deps) {
  const {
    getWorld,
    getCareer,
    getCharacter,
    getCareerShortName,
    getLivingSaintAspect,
    addLog
  } = deps;

  function pickMostMemorableCharacter(state, career, epilogueMet) {
    if (!Array.isArray(epilogueMet) || epilogueMet.length === 0) return null;
    const metSet = new Set(epilogueMet);
    const tree = (career && career.tree) || "";
    const chapId = state.chapterId || "";

    // 직군·세력·챕터 친화도 최우선 매칭 (프라이마크 무조건 고정 편중 해소)
    const affinityOrder = [];
    if (tree === "inquisition") affinityOrder.push("eisenhorn", "amberley_vail", "kryptman");
    else if (tree === "militarum" || tree === "commissariat") affinityOrder.push("yarrick", "gaunt", "creed", "cain", "macharius", "marbo");
    else if (tree === "navy") affinityOrder.push("ravensburg", "macharius");
    else if (tree === "mechanicus") affinityOrder.push("cawl", "trazyn");
    else if (tree === "custodes") affinityOrder.push("valoris", "guilliman");
    else if (tree === "grey_knights") affinityOrder.push("kaldor_draigo", "grimnar");
    else if (tree === "sororitas" || tree === "ecclesiarchy" || tree === "living_saint") affinityOrder.push("celestine", "morvenn_vahl", "grimaldus");
    else if (tree === "imperial_knight") affinityOrder.push("canis_rex");
    else if (tree === "chaos") affinityOrder.push("abaddon", "mortarion", "trazyn");
    else if (tree === "astartes") {
      if (chapId === "blood_angels") affinityOrder.push("dante");
      else if (chapId === "space_wolves") affinityOrder.push("grimnar");
      else if (chapId === "black_templars") affinityOrder.push("grimaldus");
      else if (chapId === "dark_angels") affinityOrder.push("lion", "azrael");
      else if (chapId === "ultramarines") affinityOrder.push("calgar", "guilliman");
      else if (chapId === "salamanders") affinityOrder.push("tushan");
      affinityOrder.push("dante", "grimnar", "grimaldus", "calgar", "azrael", "tushan", "lion", "guilliman");
    }

    for (let i = 0; i < affinityOrder.length; i++) {
      if (metSet.has(affinityOrder[i])) return affinityOrder[i];
    }

    // 세력 친화 매칭이 없으면 희귀도·극적 순위로 선별
    const rareOrder = [
      "trazyn", "kaldor_draigo", "canis_rex", "eisenhorn", "celestine", "morvenn_vahl",
      "valoris", "cawl", "abaddon", "mortarion", "ghazghkull", "kryptman",
      "yarrick", "gaunt", "creed", "cain", "amberley_vail", "grimaldus",
      "macharius", "ravensburg", "dante", "grimnar", "calgar", "azrael",
      "tushan", "marbo", "lion", "guilliman"
    ];
    for (let i = 0; i < rareOrder.length; i++) {
      if (metSet.has(rareOrder[i])) return rareOrder[i];
    }
    return epilogueMet[0];
  }

  function buildNamedEpilogueLine(charId, isSecretGuardian = false) {
    if (!charId) return "";
    if (charId === "guilliman" || charId === "lion") {
      return isSecretGuardian
        ? "살아 돌아온 프라이마크와 마주했던 기밀 작전의 증언이 황궁 극비 서고에 익명으로 봉인되었다."
        : "살아 돌아온 프라이마크를 직접 친견했던 목격자의 기록으로 성역 서고에 별도 주석이 달렸다.";
    }
    if (charId === "trazyn") {
      return "솔렘나스 무한 박물관의 정지장 전시 목록 한 줄에 그대의 흔적이 남았다는 소문이 은하 외곽을 떠돌았다.";
    }
    if (charId === "kaldor_draigo") {
      return "공식 역사서에서는 지워졌으나, 타이탄 극비 서고에 은빛 방랑자와 마주한 증언이 봉인되었다.";
    }
    if (charId === "kryptman") {
      return "공식 기록에서는 지워졌으나, 오르도 제노스 극비 서고에 방화선의 진실을 증언한 조서가 봉인되었다.";
    }
    if (charId === "eisenhorn") {
      return "이단심문소 비밀 문서고의 오랜 각주 속에 그레고르 아이젠혼과 교차했던 그대의 이름이 남았다.";
    }
    if (charId === "cain" || charId === "amberley_vail") {
      return "후일 이단심문소 기록보관소의 비밀 회고록 각주에 그대의 활약상이 뜻밖의 유머와 함께 수록되었다.";
    }
    if (charId === "abaddon" || charId === "ghazghkull" || charId === "mortarion") {
      return "은하 최악의 대적자를 마주하고도 끝내 버텨 냈던 생존자의 증언은 후대 전술 교범의 사료로 남았다.";
    }
    if (charId === "celestine") {
      return isSecretGuardian
        ? "살아 있는 성녀 셀레스틴과 같은 전선에 섰던 목격 기록이 비밀 서고의 익명 전승으로 봉인되었다."
        : "살아 있는 성녀 셀레스틴의 황금 성광 곁에 섰던 참전 이력이 대성당 추모록의 높은 줄에 새겨졌다.";
    }
    if (charId === "morvenn_vahl") {
      return isSecretGuardian
        ? "아베스 상크토룸 모르벤 발의 전열을 엄호했던 기밀 공훈이 황궁 비밀 문서고에 익명으로 남았다."
        : "아베스 상크토룸 모르벤 발과 함께 성전을 치른 참전 이력이 대성당 추모록의 높은 줄에 새겨졌다.";
    }
    if (charId === "cawl" || charId === "valoris") {
      const ch = getCharacter(charId);
      const cName = ch ? ch.name : "황궁의 거인";
      return isSecretGuardian
        ? `${cName}의 그림자 곁에서 제국의 운명이 움직이는 순간을 지켜본 기밀 증언이 비밀 서고에 익명으로 봉인되었다.`
        : `${cName}의 그림자 곁에서 제국의 운명이 움직이는 순간을 목격한 희귀한 증인으로 이름이 병기되었다.`;
    }
    if (["gaunt", "yarrick", "creed", "grimaldus", "macharius", "ravensburg", "canis_rex", "dante", "grimnar", "calgar", "azrael", "tushan", "marbo"].includes(charId)) {
      const ch = getCharacter(charId);
      const cName = ch ? ch.name : "전장의 전설";
      return isSecretGuardian
        ? `${cName}${josa(cName, "와/과")} 같은 전선에서 어둠을 막아 섰던 작전 기록이 극비 기록보관소의 익명 전승으로 남았다.`
        : `${cName}${josa(cName, "와/과")} 같은 전선에서 어깨를 나란히 했던 이력이 추모비의 가장 높은 줄에 새겨졌다.`;
    }
    const ch = getCharacter(charId);
    if (!ch) return "";
    return isSecretGuardian
      ? `생전에 ${ch.name}의 그림자를 직접 스쳐 지나갔던 기밀 증언이 비밀 서고의 익명 각주에 남았다.`
      : `생전에 ${ch.name}의 그림자를 직접 스쳐 지나갔던 희귀한 증인으로서 이름이 기록 끝에 병기되었다.`;
  }

  function buildBondEpilogueLine(state, tags, mode) {
    const bonds = state && state.bonds && typeof state.bonds === "object" ? state.bonds : {};
    const deceasedBonds =
      state && state.deceasedBonds && typeof state.deceasedBonds === "object" ? state.deceasedBonds : {};
    const bn = (slot) =>
      Object.prototype.hasOwnProperty.call(bonds, slot) && typeof bonds[slot] === "string" && bonds[slot].trim()
        ? bonds[slot].trim()
        : "";
    const dec = (slot) =>
      Object.prototype.hasOwnProperty.call(deceasedBonds, slot) &&
      typeof deceasedBonds[slot] === "string" &&
      deceasedBonds[slot].trim()
        ? deceasedBonds[slot].trim()
        : "";

    const hasAnyBond =
      tags.some((t) => typeof t === "string" && t.startsWith("bond_")) ||
      Boolean(dec("bond_family") || dec("bond_heir"));
    if (!hasAnyBond) return "";

    if (mode === "spawn") {
      return "과거 맺었던 인연들마저 이단심문소의 기억 소거 속에 흔적 없이 지워졌다.";
    }
    if (mode === "heretic") {
      if (tags.includes("bond_heretic_pact")) {
        const hp = bn("bond_heretic_pact");
        return hp
          ? `피의 혈맹을 나누었던 배교 동료 ${hp}${josa(hp, "와/과")} 그 패거리만이 약탈선의 술잔을 기울이며 그대의 악명을 되뇌었다.`
          : "피의 혈맹을 나누었던 배교 동료들만이 약탈선의 술잔을 기울이며 그대의 악명을 되뇌었다.";
      }
      return "남겨진 인연들 또한 그대의 배교 기록 앞에서 침묵하거나 뿔뿔이 흩어졌다.";
    }

    const isLongLived = (state.age || 0) >= 110;
    const decFam = dec("bond_family");
    const decHeir = dec("bond_heir");

    // 1) 가족·후계자 (영면 보관 deceasedBonds 포함)
    if (tags.includes("bond_heir") && tags.includes("bond_family")) {
      const fam = bn("bond_family");
      const heir = bn("bond_heir");
      if (isLongLived) {
        return heir
          ? `그대의 피와 가르침을 이어받은 자녀 ${heir}의 후손들이 가문 예배당의 촛불 아래 낡은 유품을 기렸다.`
          : "그대의 피와 가르침을 이어받은 후손들이 가문 예배당의 촛불 아래 낡은 유품을 기렸다.";
      }
      if (fam && heir) {
        return `배우자 ${fam}${josa(fam, "와/과")} 장성한 자녀 ${heir}${josa(heir, "이/가")} 그대의 낡은 유품을 품에 안고 제국의 다음 세대를 이어 나갔다.`;
      }
      return "장성한 자녀와 배우자가 그대의 낡은 유품을 품에 안고 제국의 다음 세대를 이어 나갔다.";
    }
    if (tags.includes("bond_heir")) {
      const heir = bn("bond_heir");
      if (decFam) {
        return heir
          ? `먼저 영면한 배우자 ${decFam}의 반지와 그대의 유품을 물려받은 자녀 ${heir}${josa(heir, "이/가")} 가문 예배당의 촛불 아래 두 사람의 이름을 함께 기렸다.`
          : `먼저 영면한 배우자 ${decFam}의 기억과 함께 남겨진 자녀가 가문 예배당의 촛불 아래 그대를 조용히 기렸다.`;
      }
      return heir
        ? `그대의 피와 가르침을 물려받은 자녀 ${heir}${josa(heir, "이/가")} 성당의 촛불 아래 그대의 이름을 조용히 기렸다.`
        : "그대의 피와 가르침을 물려받은 자녀가 성당의 촛불 아래 그대의 이름을 조용히 기렸다.";
    }
    if (tags.includes("bond_family")) {
      const fam = bn("bond_family");
      if (decHeir) {
        return fam
          ? `먼저 세상을 떠난 자녀 ${decHeir}의 흔적과 함께 남은 배우자 ${fam}${josa(fam, "이/가")} 등불 아래 그대의 유품을 고이 간직했다.`
          : `먼저 세상을 떠난 자녀 ${decHeir}의 흔적과 함께 홀로 남은 배우자가 등불 아래 그대의 유품을 고이 간직했다.`;
      }
      if (isLongLived) {
        return fam
          ? `오래전 먼저 떠난 배우자 ${fam}의 낡은 반지를 마지막 순간까지 품에 지닌 채 생애를 마쳤다.`
          : "오래전 먼저 떠난 배우자의 낡은 반지를 마지막 순간까지 품에 지닌 채 생애를 마쳤다.";
      }
      return fam
        ? `홀로 남은 배우자 ${fam}${josa(fam, "이/가")} 등불 아래 그대의 유품과 반지를 고이 간직하며 긴 밤을 버텼다.`
        : "홀로 남은 배우자가 등불 아래 그대의 유품과 반지를 고이 간직하며 긴 밤을 버텼다.";
    }
    if (decFam && decHeir) {
      return `오래전 먼저 떠난 배우자 ${decFam}${josa(decFam, "와/과")} 자녀 ${decHeir}의 후손들이 가문 예배당의 촛불 아래 그대의 낡은 유품을 기렸다.`;
    }
    if (decHeir) {
      return `긴 세월 끝 먼저 영면한 자녀 ${decHeir}의 후손들이 가문 예배당의 촛불 아래 그대의 이름과 유품을 조용히 기렸다.`;
    }
    if (decFam) {
      return `오래전 먼저 떠난 배우자 ${decFam}의 낡은 반지를 마지막 순간까지 품에 지닌 채 생애를 마쳤다.`;
    }

    // 2) 지켜 낸 전우애 · 초인 배틀 브라더 · 동료
    if (tags.includes("bond_battle_brother")) {
      const bb = bn("bond_battle_brother");
      return bb
        ? `전장을 함께 누빈 ${bb}${josa(bb, "이/가")} 챕터 추모 석벽 앞에 무릎을 꿇고 침묵의 경례를 올렸다.`
        : "생을 함께한 배틀 브라더가 챕터 추모 석벽 앞에 무릎을 꿇고 침묵의 경례를 올렸다.";
    }
    if (tags.includes("bond_oath_fulfilled")) {
      const oath = bn("bond_oath_fulfilled");
      return oath
        ? `${oath}${josa(oath, "와/과")} 죽음의 문턱에서도 서로를 버리지 않았던 전우애의 맹세는 끝내 부서지지 않은 명예로 남았다.`
        : "죽음의 문턱에서도 서로를 버리지 않았던 전우애의 맹세는 끝내 부서지지 않은 명예로 남았다.";
    }
    if (tags.includes("bond_ordo_partner")) {
      const ordo = bn("bond_ordo_partner");
      if (isLongLived) {
        return ordo
          ? `함께 이단의 그림자를 쫓던 옛 동료 ${ordo}의 낡은 암호 수첩이 그대의 유품 곁에 고이 남았다.`
          : "함께 이단의 그림자를 쫓던 옛 동료들의 낡은 암호 수첩이 그대의 유품 곁에 고이 남았다.";
      }
      return ordo
        ? `그림자 속에서 등을 맡겼던 동료 ${ordo}${josa(ordo, "이/가")} 비밀 보고서 여백에 짧은 애도를 남겼다.`
        : "그림자 속에서 등을 맡겼던 심문·성직 동료가 비밀 보고서 여백에 짧은 애도를 남겼다.";
    }
    if (tags.includes("bond_void_companion")) {
      const vc = bn("bond_void_companion");
      if (isLongLived) {
        return vc
          ? `수많은 워프 항해를 함께 버틴 동반자 ${vc}의 유품이 선실 벽면에 조용히 남았다.`
          : "수많은 워프 항해를 함께 버틴 옛 승무원 동료들의 유품이 선실 벽면에 조용히 남았다.";
      }
      return vc
        ? `함선과 공방을 함께 지켰던 동반자 ${vc}${josa(vc, "이/가")} 원자로 불빛 아래 그대의 몫까지 잔을 기울였다.`
        : "함선과 공방을 함께 지켰던 동반자가 원자로 불빛 아래 그대의 몫까지 잔을 기울였다.";
    }
    if (tags.includes("bond_comrade") || tags.includes("bond_guard_comrade")) {
      const com = bn("bond_guard_comrade") || bn("bond_comrade");
      const isKrieg = state.homeWorldId === "krieg" || state.worldId === "krieg";
      if (isLongLived) {
        return com
          ? `오래전 먼저 떠난 전우 ${com}의 낡은 인식표와 기억이 그대의 마지막 길을 배웅했다.`
          : "오래전 먼저 떠난 옛 전우들의 낡은 인식표와 기억이 그대의 마지막 길을 배웅했다.";
      }
      if (isKrieg) {
        return com
          ? `포화를 함께 견뎠던 전우 ${com}${josa(com, "이/가")} 흙먼지 묻은 인식표를 수습해 대열의 침묵으로 속죄의 완수를 기렸다.`
          : "포화를 함께 견뎠던 전우가 흙먼지 묻은 인식표를 수습해 대열의 침묵으로 속죄의 완수를 기렸다.";
      }
      return com
        ? `포화를 함께 견뎠던 전우 ${com}${josa(com, "이/가")} 빈 술잔 하나를 채워 두고 그대의 몫까지 살아남으리라 맹세했다.`
        : "포화를 함께 견뎠던 전우가 빈 술잔 하나를 채워 두고 그대의 몫까지 살아남으리라 맹세했다.";
    }
    if (tags.includes("bond_fallen_comrade")) {
      const fallen = bn("bond_fallen_comrade");
      const fallenLabel =
        fallen && (fallen.startsWith("형제 ") || fallen.startsWith("병사 ")) ? fallen : `전우 ${fallen}`;
      return fallen
        ? `평생 품고 다녔던 먼저 떠난 ${fallenLabel}의 유품이 마침내 그대의 곁에 함께 안장되었다.`
        : "평생 품고 다녔던 전사한 전우의 유품이 마침내 그대의 곁에 함께 안장되었다.";
    }
    if (tags.includes("bond_mentor_legacy")) {
      const ml = bn("bond_mentor_legacy");
      return ml
        ? `먼저 떠난 스승 ${ml}의 유훈을 끝까지 저버리지 않고 완수한 제자의 삶으로 기억되었다.`
        : "먼저 떠난 스승의 유훈을 끝까지 저버리지 않고 완수한 제자의 삶으로 기억되었다.";
    }
    if (tags.includes("bond_mentor")) {
      const men = bn("bond_mentor");
      if (isLongLived) {
        return men
          ? `젊은 날 스승 ${men}${josa(men, "이/가")} 남겼던 낡은 가르침이 긴 생애의 마지막 줄까지 등불이 되었다.`
          : "젊은 날 스승이 남겼던 낡은 가르침이 긴 생애의 마지막 줄까지 등불이 되었다.";
      }
      return men
        ? `옛 스승 ${men}의 낡은 수첩 여백에 그대의 마지막 발자취가 경건한 추모 문장으로 남았다.`
        : "옛 스승의 낡은 수첩 여백에 그대의 마지막 발자취가 경건한 추모 문장으로 남았다.";
    }
    if (tags.includes("bond_rival_resolved")) {
      const rr = bn("bond_rival_resolved");
      return rr
        ? `숙명의 정적 ${rr}${josa(rr, "와/과")} 끝내 결판을 지었던 오랜 악연의 기록이 연대기의 한 장을 닫았다.`
        : "숙명의 정적과 끝내 결판을 지었던 오랜 악연의 기록이 연대기의 한 장을 닫았다.";
    }
    if (tags.includes("bond_rival")) {
      const riv = bn("bond_rival");
      if (isLongLived) {
        return riv
          ? `한 시대를 겨루었던 옛 정적 ${riv}${josa(riv, "와/과")} 벌인 치열한 승부가 낡은 기록 속에 전설처럼 남았다.`
          : "한 시대를 겨루었던 옛 정적과의 치열한 승부가 낡은 기록 속에 전설처럼 남았다.";
      }
      return riv
        ? `평생을 겨루었던 숙명의 정적 ${riv}만이 그대의 부고 앞에서 말없이 모자를 벗고 잔을 기울였다.`
        : "평생을 겨루었던 숙명의 정적만이 그대의 부고 앞에서 말없이 모자를 벗고 잔을 기울였다.";
    }
    if (tags.includes("bond_childhood_friend")) {
      const cf = bn("bond_childhood_friend");
      if (isLongLived) {
        return cf
          ? `까마득한 유년기 소꿉친구 ${cf}${josa(cf, "와/과")} 나누었던 오래된 기억이 생애의 끝자락에 잔잔히 떠올랐다.`
          : "까마득한 유년기 소꿉친구와 나누었던 오래된 기억이 생애의 끝자락에 잔잔히 떠올랐다.";
      }
      return cf
        ? `어린 날의 기억을 나누던 옛 소꿉친구 ${cf}${josa(cf, "이/가")} 먼 소식을 듣고 성당에 작은 촛불을 밝혔다.`
        : "어린 날의 기억을 나누던 옛 소꿉친구가 먼 소식을 듣고 성당에 작은 촛불을 밝혔다.";
    }
    return "";
  }

  function buildTrajectoryLine(state, career, tags, mode) {
    const history = Array.isArray(state.careerHistory) ? state.careerHistory : [state.careerId];
    const homeWorld = getWorld(state.homeWorldId || state.worldId);
    const curTitle = getCareerShortName(state.careerId);

    if (mode === "spawn" || mode === "heretic") {
      // 과거 제국 고위직(Tier 4+ 또는 심문관/총독/아스타르테스/성직자)에서의 타락 낙차 회고
      let peakImperial = null;
      for (let i = 0; i < history.length; i++) {
        const c = getCareer(history[i]);
        if (!c || c.id === "child" || c.tree === "chaos") continue;
        if (!peakImperial || (c.tier || 0) > (peakImperial.tier || 0)) {
          peakImperial = c;
        }
      }
      if (peakImperial && (peakImperial.tier >= 3 || peakImperial.isTranshuman)) {
        const pName = getCareerShortName(peakImperial.id);
        return `한때 제국의 [${pName}] 자리에까지 올랐던 영광을 등지고 어둠으로 추락한 비극적 낙차였다.`;
      }
      return `${homeWorld.name}에서 시작한 삶은 끝내 제국의 서약을 저버리고 심연으로 기울고 말았다.`;
    }

    if (tags.includes("disowned_noble") && (career.tier || 0) >= 3) {
      return `귀족 가문과 의절한 뒤 맨손으로 일어서 [${curTitle}]의 자리에 오른 집념의 행적이었다.`;
    }
    if ((tags.includes("lowborn") || state.originId === "underhive_scum") && ((career.tier || 0) >= 4 || career.isTranshuman)) {
      return `${homeWorld.name} 하층의 먼지 속에서 태어나 [${curTitle}]까지 올라선 드문 입지전이었다.`;
    }
    if ((tags.includes("noble") || tags.includes("terra_elite")) && ["militarum", "commissariat", "sororitas", "ecclesiarchy"].includes(career.tree)) {
      return `귀족 가문의 안온함을 넘어 전선과 성소의 [${curTitle}]${josa(curTitle, "으로/로")} 스스로를 증명했다.`;
    }
    if (state.homeWorldId === "voidborn" && (state.visitedWorlds || []).length >= 3) {
      return `함선의 강철 격벽 아래서 태어나 ${(state.visitedWorlds || []).length}개 성계를 누빈 유랑의 항적이었다.`;
    }
    if ((state.visitedWorlds || []).length >= 5) {
      return `${homeWorld.name}${josa(homeWorld.name, "을/를")} 떠나 은하 ${(state.visitedWorlds || []).length}개 행성을 가로지른 파란만장한 여정이었다.`;
    }
    return "";
  }

  function buildObituaryEpilogue(state, mode) {
    const tags = state.tags || [];
    const met = state.metCharacters || [];
    const career = getCareer(state.careerId);
    const alignInfo = getAlignmentInfo(state);
    const lines = [];

    // 1) 출신 -> 최종 궤적 대비 (최대 1문장)
    const trajLine = buildTrajectoryLine(state, career, tags, mode);
    if (trajLine) lines.push(trajLine);

    // 2) 핵심 인연 추모 (구 5종 + 신 8종 + 상태 전이 2종 전원 통합, 최대 1문장)
    const bondLine = buildBondEpilogueLine(state, tags, mode);
    if (bondLine) lines.push(bondLine);

    // 3) 도덕 성향 & 신앙/후천 특성 결 (최대 1문장)
    const acquired = getAcquiredTraits(state);
    const posTrait = acquired.find((t) => t.kind === "positive") || null;
    const traitTagPhrase = posTrait ? `'${posTrait.name}'${josa(posTrait.name, "이라/라")} 불렸던 저력과 함께 ` : "";

    if (mode === "spawn") {
      if (alignInfo.dominant === "ruthless") {
        lines.push("끝없는 탐욕과 무자비한 야망이 부른 참혹한 귀결이었다.");
      } else {
        lines.push("금단의 유혹 앞에서 끝내 버티지 못한 필멸 영혼의 처절한 종말이었다.");
      }
      return lines.slice(0, 4).join(" ");
    }

    if (mode === "heretic") {
      if (alignInfo.dominant === "ruthless") {
        lines.push(`${traitTagPhrase}권력과 약탈을 위해 모든 것을 팔아넘겼던 냉혹한 삶은 심연의 법칙으로 귀결되었다.`);
      } else if (alignInfo.dominant === "humane") {
        lines.push("제국의 폭정에 맞서려던 연민마저 암흑의 속삭임에 뒤틀려 반역의 낙인으로 남았다.");
      } else if (alignInfo.dominant === "dogmatic") {
        lines.push("타협 없는 광신과 오만이 도리어 배교의 낭떠러지로 그대를 밀어 넣었다.");
      }
      return lines.slice(0, 4).join(" ");
    }

    const isSecretGuardian =
      tags.includes("grey_knight") ||
      tags.includes("custodes") ||
      tags.includes("sister_of_silence") ||
      tags.includes("assassin");
    if (alignInfo.dominant === "humane") {
      if (isSecretGuardian) {
        lines.push(`${traitTagPhrase}이름조차 남길 수 없는 비밀의 사명 속에서도 필멸의 생명을 아끼던 절제가 동료들의 기억에 남았다.`);
      } else if (state.faith >= 60) {
        lines.push(`${traitTagPhrase}황제의 자비를 몸소 증명한 선행은 하층 구역의 등불 같은 전설로 구전되었다.`);
      } else {
        lines.push(`${traitTagPhrase}냉혹한 제국의 톱니바퀴 속에서도 끝내 인간적 양심을 지킨 드문 영혼으로 기억되었다.`);
      }
    } else if (alignInfo.dominant === "dogmatic") {
      if (isSecretGuardian) {
        lines.push(`${traitTagPhrase}일말의 동요도 없이 어둠의 적들을 단죄한 냉혹한 수호의 기록은 극소수 기밀 보관소에만 남았다.`);
      } else if (state.faith >= 60) {
        lines.push(`${traitTagPhrase}일말의 타협도 허용하지 않았던 철혈의 신앙은 이단자들에게 영원한 공포의 본보기로 남았다.`);
      } else {
        lines.push(`${traitTagPhrase}오직 제국법과 규율만을 잣대로 삼았던 서릿발 같은 생애는 두려움 섞인 경외 속에 기록되었다.`);
      }
    } else if (alignInfo.dominant === "ruthless") {
      if (isSecretGuardian) {
        lines.push(`${traitTagPhrase}수단과 방법을 가리지 않고 제국의 이면을 도려낸 그 행적은 결코 세속의 역사에 기록되지 않았다.`);
      } else if (state.corruption < 35) {
        lines.push(`${traitTagPhrase}워프에 굴복하지 않고도 냉혹한 수완만으로 제국의 권력 암투를 지배했던 세속적 악인의 표본이었다.`);
      } else {
        lines.push(`${traitTagPhrase}수단과 방법을 가리지 않았던 암흑의 행적은 이단심문소 비밀 문서고의 의혹 속에 봉인되었다.`);
      }
    } else if (posTrait) {
      lines.push(`[${posTrait.name}]의 면모만큼은 전우와 후배들의 회고에 뚜렷이 남았다.`);
    }

    // 4) 인상적 네임드 1인 (directMetCharacters 우선 + 직군 친화도 기반 선별, 최대 1문장)
    const directMet =
      Array.isArray(state.directMetCharacters) && state.directMetCharacters.length > 0
        ? state.directMetCharacters
        : tags.filter((t) => t.startsWith("met_")).map((t) => t.slice(4));
    const epilogueMet = directMet.length > 0 ? directMet : met;
    const spotlightId = pickMostMemorableCharacter(state, career, epilogueMet);
    const namedLine = buildNamedEpilogueLine(spotlightId, isSecretGuardian);
    if (namedLine) lines.push(namedLine);

    // 5) 완수 서사 아크 또는 행성 족적 회고 (최대 1문장)
    if (Array.isArray(state.completedArcs) && state.completedArcs.length > 0) {
      const arcDef = FLAGSHIP_ARCS.find((a) => a.id === state.completedArcs[0]);
      const arcTitle = arcDef ? arcDef.title : "장기 서사";
      lines.push(`[${arcTitle}]${josa(arcTitle, "을/를")} 끝까지 완수한 행적은 성역 서고의 굵직한 기록으로 보존되었다.`);
    } else if (state.worldLedger && typeof state.worldLedger === "object") {
      const ledgerEntries = Object.entries(state.worldLedger);
      let latestDeed = null;
      let latestWorldId = null;
      for (let i = 0; i < ledgerEntries.length; i++) {
        const [wId, arr] = ledgerEntries[i];
        if (!Array.isArray(arr) || arr.length === 0) continue;
        const top = arr[0];
        if (top && top.summary && (!latestDeed || (top.year || 0) >= (latestDeed.year || 0))) {
          latestDeed = top;
          latestWorldId = wId;
        }
      }
      if (latestDeed && latestWorldId) {
        const deedWorld = getWorld(latestWorldId);
        const wName = deedWorld ? deedWorld.name : "변경 성계";
        lines.push(`${wName}에 새긴 '${latestDeed.summary}'의 발자취는 생애가 끝난 뒤에도 오랫동안 회자되었다.`);
      }
    }

    if (Array.isArray(state.completedCampaigns) && state.completedCampaigns.length > 0) {
      const cTitle = state.completedCampaigns[0].title;
      const suffix = state.completedCampaigns.length > 1 ? ` 외 ${state.completedCampaigns.length - 1}개 전역` : "";
      lines.push(`${cTitle}${suffix}의 포화와 전선을 견뎌 낸 복무가 최후의 증언으로 남았다.`);
    }
    if (tags.includes("reckoning_survivor")) {
      lines.push("복리로 불어난 파국의 청산 앞에서 끝내 무너지지 않고 살아 돌아온 생존자로 기록되었다.");
    } else if (tags.includes("reckoning_ruined")) {
      lines.push("지위와 기반을 잃는 참혹한 청산을 치렀으나, 끝까지 숨을 붙인 채 제국의 그늘을 통과했다.");
    }

    return lines.slice(0, 7).join(" ");
  }

  function evaluateLifeGrade(state) {
    const tags = state.tags || [];
    const career = getCareer(state.careerId);
    const factionKey = resolveFactionEndingKey(state, career);
    const isPeacefulEnd = PEACEFUL_DEATH_RE.test(state.deathCause || "");

    const withEpilogue = (res, mode = "loyal") => {
      const extra = buildObituaryEpilogue(state, mode);
      const merged = extra ? { ...res, verdict: `${res.verdict} ${extra}` } : { ...res };
      const getCareerDisplayTitle = deps.getCareerDisplayTitle || ((st) => (getCareer(st.careerId) || {}).name || st.careerId);
      merged.officialRecord = buildOfficialImperialRecord(state, merged, { getWorld, getCareer });
      merged.scorecardLines = buildFiveLineScorecard(state, merged, {
        getWorld,
        getCareer,
        getCareerDisplayTitle
      });
      return merged;
    };

    const chaosGodNames = [];
    if (tags.includes("mark_khorne")) chaosGodNames.push("코른");
    if (tags.includes("mark_tzeentch")) chaosGodNames.push("젠취");
    if (tags.includes("mark_nurgle")) chaosGodNames.push("너글");
    if (tags.includes("mark_slaanesh")) chaosGodNames.push("슬라네쉬");

    if (factionKey === "daemon_prince") {
      const patron = chaosGodNames.length ? `${chaosGodNames.join("·")}의 ` : "암흑 사대신의 ";
      return withEpilogue({
        rank: "APOTHEOSIS — DAEMON PRINCE BANISHED",
        title: `${patron}불멸 데몬 프린스 워프 추방 기록`,
        verdict: "필멸의 육신은 끝내 파괴되었으나 영혼은 죽지 않았다. 그대의 이름은 오르도 말레우스 금서고의 가장 깊은 철제 금고에 새겨졌으며, 수백 년 뒤 워프의 균열 너머로 다시 돌아올 것이다."
      }, "heretic");
    }

    if (state.corruption >= 100) {
      return withEpilogue({
        rank: "CHAOS SPAWN TERMINATED",
        title: "뒤틀린 변이체 정화 기록",
        verdict: "워프의 축복을 감당하지 못해 육신과 이성이 카오스 스폰으로 붕괴했다. 이단심문소 정화반이 흔적조차 남기지 않고 소각했다."
      }, "spawn");
    }

    if (factionKey === "chaos_heretic" && (tags.includes("chaos_lord") || tags.includes("renegade_marine"))) {
      const title = tags.includes("chaos_lord") ? "배신자 군단의 공포 — 카오스 로드 최후" : "거짓 황제를 등진 배신자 아스타르테스";
      return withEpilogue({
        rank: "EXCOMMUNICATE TRAITORIS — LONG WAR",
        title,
        verdict: `${chaosGodNames.length ? `${chaosGodNames.join("·")}의 축복을 품고 ` : ""}수많은 제국 성계를 불태운 타락한 천사가 마침내 쓰러졌다. 과거 소속 챕터는 그대의 진명을 석비에서 영구히 지워 버렸다.`
      }, "heretic");
    }

    if ((factionKey === "chaos_heretic" || state.corruption >= 65) && chaosGodNames.length > 0) {
      return withEpilogue({
        rank: "DAMNATUS — CHAMPION OF RUIN",
        title: `${chaosGodNames[0]}의 낙인이 찍힌 배교자`,
        verdict: `암흑 신 ${chaosGodNames.join("·")}의 속삭임에 영혼을 내어 준 배교자였다. 오르도 헤레티쿠스의 칙령에 따라 생애 기록 전체가 금서고에 영구 봉인되었다.`
      }, "heretic");
    }

    if (
      factionKey === "chaos_heretic" ||
      state.corruption >= 65 ||
      (tags.includes("wanted_by_inquisition") &&
        !tags.includes("high_lord_terra") &&
        factionKey !== "living_saint" &&
        factionKey !== "custodes" &&
        factionKey !== "grey_knight")
    ) {
      return withEpilogue({
        rank: "EXCOMMUNICATE TRAITORIS",
        title: "이단 기록 말소 대상",
        verdict: "오르도 헤레티쿠스 명령에 따라 본 개체의 생애 기록은 영구 봉인 및 소각 처리되었다."
      }, "heretic");
    }

    const score =
      career.tier * 22 +
      state.seenTimeline.length * 14 +
      state.metCharacters.length * 10 +
      Math.floor(state.age * 0.4) +
      Math.floor(state.stats.Inf * 0.5);

    if (tags.includes("high_lord_terra")) {
      return withEpilogue({
        rank: "SENATORUM IMPERIALIS — HIGH LORD OF TERRA",
        title: `테라의 하이 로드 · ${getCareerShortName(state.careerId)}`,
        verdict: "인류제국 100만 행성과 수천조 영혼의 운명을 황궁 의회에서 직접 재단했던 열두 지배자 가운데 한 명이었다. 황금 옥좌의 대리인으로서 남긴 칙령들은 수천 년 동안 제국의 법전으로 남았다."
      });
    }

    if (factionKey === "living_saint") {
      const saintNoun = state.gender === "female" ? "성녀" : "성인";
      const aspect = getLivingSaintAspect(state);
      const isMercy = aspect === "mercy";
      const isWrath = aspect === "wrath";
      return withEpilogue({
        rank: "IMPERIAL LIVING SAINT — GOLDEN APOTHEOSIS",
        title: isMercy
          ? `자비의 성광을 비춘 살아 있는 ${saintNoun}`
          : isWrath
          ? `심판의 불꽃을 내린 살아 있는 ${saintNoun}`
          : `황금 날개의 살아 있는 ${saintNoun}`,
        verdict: isMercy
          ? "가장 깊은 어둠 속에서도 피난민과 부상병의 손을 놓지 않고 자비의 기적을 현현시켰던 불멸의 등불이었다. 인류가 다시 절망에 잠길 때 그대의 황금빛 날개가 어김없이 내려올 것이다."
          : isWrath
          ? "타협 없는 성광의 불길로 악마와 배교의 군세를 잿더미로 만들었던 황제의 살아 있는 심판자였다. 오펠리아 VII과 테라 대성당의 종이 그대의 이름을 영원히 기린다."
          : `필멸의 한계를 넘어 황제의 기적을 전장에 직접 구현했던 살아 있는 ${saintNoun === "성녀" ? "성녀였다" : "성인이었다"}. 시노드 대성당의 황금 성인전 첫머리에 그대의 전설이 영구 봉안되었다.`
      });
    }

    if (tags.includes("warmaster") || state.careerId === "warmaster") {
      return withEpilogue({
        rank: "WARMASTER OF THE IMPERIAL CRUSADE",
        title: "은하를 정복한 대성전 워마스터",
        verdict: "수억 명의 장병과 전함을 이끌고 암흑의 성계에 황제의 깃발을 꽂았던 불세출의 총사령관이었다. 성역의 모든 군사 사관학교가 그대의 전역을 영원한 교범으로 기린다."
      });
    }

    if (factionKey === "dreadnought") {
      return withEpilogue({
        rank: "ETERNAL SLUMBER OF THE ANCIENT",
        title: "강철 석관의 영원한 안식",
        verdict: `육신이 스러진 뒤에도 고대 드레드노트 석관 속에서 싸워 온 ${state.chapterName || "아스타르테스"}의 영웅이 마침내 영면에 들었다. 챕터 영웅의 전당에 불멸의 이름이 새겨졌다.`
      });
    }

    if (tags.includes("chapter_master") || state.careerId === "chapter_master") {
      return withEpilogue({
        rank: "LORD OF THE CHAPTER — ETERNAL GUARDIAN",
        title: `${state.chapterName || "아스타르테스"}의 위대한 챕터 마스터`,
        verdict: "챕터의 전투 형제들과 성채와 함대를 이끌며 수세기의 암흑을 버텨 낸 불멸의 군주였다. 그대의 유품 갑주와 무구는 챕터 성소의 가장 높은 제단에 영원히 봉안되었다."
      });
    }

    if (factionKey === "custodes") {
      return withEpilogue({
        rank: tags.includes("captain_general") ? "CAPTAIN-GENERAL OF THE TEN THOUSAND" : "NAMES OF THE TEN THOUSAND",
        title: tags.includes("captain_general") ? "만 명의 수호자를 이끈 캡틴-제너럴" : "황금 갑주 안쪽에 새겨진 이름",
        verdict: "황금 옥좌의 방패로 살다 간 불멸의 수호자였다. 황궁 영원의 회랑에 그대의 수백 개 진명이 경건히 각인되었다."
      });
    }

    if (tags.includes("sister_of_silence")) {
      return withEpilogue({
        rank: "TALONS OF THE EMPEROR — ANATHEMA PSYKANA",
        title: "침묵의 맹세를 지킨 황제의 발톱",
        verdict: "말 한마디 남기지 않은 채 검은 함선과 전장의 워프 폭풍을 잠재웠던 침묵의 자매였다. 오직 황궁의 소수 기록관만이 그대의 고요한 헌신을 기억한다."
      });
    }

    if (factionKey === "grey_knight") {
      return withEpilogue({
        rank: tags.includes("gk_supreme_master") ? "SUPREME GRAND MASTER OF TITAN" : "HALL OF CHAMPIONS — TITAN",
        title: tags.includes("gk_supreme_master") ? "타이탄의 불멸 슈프림 그랜드 마스터" : "타이탄 영웅의 전당 등재",
        verdict: "제국 시민 누구도 그대의 이름을 알지 못한다. 오직 토성의 위성 타이탄 지하 석벽만이 악마와 맞선 은빛 형제의 희생을 영원히 기억한다."
      });
    }

    if (factionKey === "officio_assassinorum") {
      const cladeLabel = tags.includes("clade_vindicare")
        ? "빈디카레 템플의 유령 저격수"
        : tags.includes("clade_callidus")
        ? "칼리두스 템플의 천의 얼굴"
        : tags.includes("clade_eversor")
        ? "에버서 템플의 광폭한 심판자"
        : tags.includes("clade_culexus")
        ? "쿨렉수스 템플의 영혼 없는 파멸자"
        : "오피시오 아사시노룸의 그림자 요원";
      return withEpilogue({
        rank: "OFFICIO ASSASSINORUM — REDACTED ARCHIVE",
        title: cladeLabel,
        verdict: "제국 공식 연대기 어디에도 그대의 이름은 남아 있지 않다. 그러나 단 한 발의 총성과 단 한 번의 잠입으로 무너진 반역 왕조의 폐허가 그대의 공훈을 영원히 증언한다."
      });
    }

    if (factionKey === "imperial_knight") {
      if (tags.includes("knight_high_king") || state.careerId === "knight_high_king") {
        const kingWord = state.gender === "female" ? "하이 퀸" : "하이 킹";
        return withEpilogue({
          rank: "HIGH MONARCH OF THE KNIGHT WORLD",
          title: `기사 가문 대의회를 이끈 ${kingWord}`,
          verdict: "수십 기의 임페리얼 나이트와 기사 행성의 명예를 어깨에 짊어졌던 불굴의 대군주였다. 그대의 기억과 기사도는 스론 메카니쿰의 가장 고귀한 메아리로 영원히 계승된다."
        });
      }
      if (tags.includes("knight_freeblade") || state.careerId === "knight_freeblade") {
        return withEpilogue({
          rank: "LEGEND OF THE FREEBLADE",
          title: "문장 없이 싸운 전설의 프리블레이드",
          verdict: "가문의 울타리를 떠나 가장 절망적인 제국 전선마다 홀로 강림했던 방랑 기사였다. 그대가 구해 낸 행성들의 서사시 속에 이름 없는 거신의 전설이 남았다."
        });
      }
      if (state.careerId === "knight_squire" && !tags.includes("knight_scion")) {
        return withEpilogue({
          rank: "HELM MECHANICUM — ARMIGER SQUIRE",
          title: "헬름 메카니쿰에 서약한 기사 가문 종자",
          verdict: "아미저의 리퍼 체인클리버와 이온 실드로 귀족 기사들의 측면을 엄호했던 충직한 종자였다. 비록 대기사 스론에 오르기 전에 생을 마감했으나, 가문의 종소리 속에 용맹한 서약의 이름이 새겨졌다."
        });
      }
      return withEpilogue({
        rank: "THRONE MECHANICUM — HONORED SCION",
        title: "스론 메카니쿰에 새겨진 임페리얼 나이트",
        verdict: "이온 실드와 리퍼 체인소드로 제국의 적진을 돌파했던 고귀한 기사였다. 사크리스탄 성소의 축성 종소리 속에 그대의 인장이 가문 제단에 영원히 봉안되었다."
      });
    }

    if (
      factionKey === "navis_navigator" &&
      (career.tree === "navis_navigator" || tags.includes("nav_novator") || tags.includes("navis_officer") || tags.includes("paternoval_envoy"))
    ) {
      const isNovator = tags.includes("nav_novator") || state.careerId === "nav_novator";
      const isSenior = tags.includes("navis_officer") || state.careerId === "nav_senior";
      const inNihilus = tags.includes("imperial_nihilus");
      return withEpilogue({
        rank: isNovator
          ? "NOVATOR OF THE NAVIS NOBILITE"
          : isSenior
          ? inNihilus
            ? "CHARTMASTER OF THE DARK IMPERIUM"
            : "CHARTMASTER OF THE ASTRONOMICAN"
          : "APPRENTICE OF THE THIRD EYE",
        title: isNovator
          ? "은하 항로를 지배한 항법사 대가주 노바토르"
          : isSenior
          ? inNihilus
            ? "암흑의 워프를 가른 니힐루스 선임 항법사"
            : "아스트로노미칸의 빛을 읽은 선임 항법사"
          : "제3의 눈으로 첫 성도를 열었던 견습 항법사",
        verdict: isNovator
          ? "수백 명의 항법사와 제국 성간 항로 지분을 통괄했던 나비스 노빌리테 대가문의 수장이었다. 그대가 개척한 황금 성도는 수세기 동안 제국 함대의 생명선이 되었다."
          : isSenior
          ? "제3의 눈으로 워프 폭풍을 꿰뚫으며 수많은 함선과 장병을 안전히 실우주로 인도했던 선임 항법사였다. 가문 대서고에 그대가 그린 성도가 영구 보존되었다."
          : "가문 탑을 떠나 제3의 눈으로 워프의 조류를 처음 읽었던 젊은 견습 항법사였다. 짧은 항해 끝에 남긴 초안 성도가 가문 서고의 한쪽 구석에 경건히 보관되었다."
      });
    }

    if (factionKey === "inquisition") {
      const isRadical = state.corruption >= 25 || tags.includes("tech_heresy") || tags.includes("xenos_contact");
      if (isRadical) {
        return withEpilogue({
          rank: "INQUISITORIAL SEAL — RADICAL ARCHIVE",
          title: "심문소 금서고 봉인 조서",
          verdict: "제국을 구하기 위해 스스로 금단의 경계를 걸었던 급진파 이단심문관이었다. 공훈은 찬란했으나 그 수단은 영구 기밀로 봉인되었다."
        });
      }
      return withEpilogue({
        rank: "ROSETTE OF UNYIELDING PURITY",
        title: tags.includes("lord_inquisitor") ? "성역 원로원의 불굴 로드 이단심문관" : "오르도의 불굴 심판관",
        verdict: "단 한 치의 타협도 없이 이단과 외계와 악마를 정화한 정통 이단심문관이었다. 그대가 남긴 로제트는 다음 세대 수행원에게 계승되었다."
      });
    }

    if (factionKey === "governor") {
      const isSector = tags.includes("sector_lord");
      return withEpilogue({
        rank: isSector ? "LORD OF THE SECTOR — IMPERIAL SOVEREIGN" : "IMPERIAL COMMANDER — RULER OF WORLDS",
        title: isSector ? "성역을 통치한 불세출의 섹터 로드" : "행성의 운명을 짊어진 임페리얼 커맨더",
        verdict: isSector
          ? "수십 개 행성과 수조 시민의 십일조와 방어를 통괄했던 성역의 대영주였다. 그대가 세운 통치 왕조는 성역 수도 첨탑의 황금 부조로 영원히 남았다."
          : "황제의 이름으로 한 행성 전체를 다스리며 십일조와 방위군을 지켜 낸 행성 총독이었다. 후계 가문이 그대의 인장과 영지를 계승했다."
      });
    }

    if (factionKey === "astartes" && tags.includes("astartes")) {
      if (tags.includes("role_chaplain") || tags.includes("role_apothecary") || tags.includes("role_techmarine") || tags.includes("role_librarian")) {
        const chapName = state.chapterName || "아스타르테스";
        if (tags.includes("role_chaplain")) {
          return withEpilogue({
            rank: "RECLUSIAM — KEEPER OF FAITH",
            title: `${chapName}의 영원한 채플린`,
            verdict: "해골 투구 아래 흔들림 없는 증오의 기도문으로 형제들의 영혼을 지킨 영적 수호자였다. 그대가 휘두른 크로지우스 아르카눔은 챕터 성소에 경건히 안치되었다."
          });
        }
        if (tags.includes("role_apothecary")) {
          return withEpilogue({
            rank: "APOTHECARION — GUARDIAN OF GENESEED",
            title: `${chapName}의 위대한 아포세카리`,
            verdict: "포화 속에서도 전사한 형제들의 진시드를 끝까지 회수해 챕터의 미래를 이어 낸 백색 갑주의 수호자였다. 수십 세대의 배틀 브라더가 그대의 헌신 덕분에 살아 숨 쉰다."
          });
        }
        if (tags.includes("role_techmarine")) {
          return withEpilogue({
            rank: "ARMOURY — MASTER OF THE FORGE",
            title: `${chapName}의 붉은 대장장이`,
            verdict: "화성의 비술과 챕터의 형제애를 함께 짊어지고 전차와 드레드노트의 기계령을 깨워 온 테크마린이었다. 챕터 무기고의 모든 화로가 그대의 안식을 위해 이진법 찬가를 울린다."
          });
        }
        return withEpilogue({
          rank: "LIBRARIUS — KEEPER OF THE VEIL",
          title: `${chapName}의 고결한 라이브러리안`,
          verdict: "워프의 광풍과 악마의 속삭임에 맞서 정신 방벽과 챕터의 역사를 지켜 낸 푸른 갑주의 현자였다. 그대의 전술 기록과 예지는 라이브러리우스 서고에 영구 보존되었다."
        });
      }
      if (tags.includes("astartes_captain") || tags.includes("terminator_honors") || state.age >= 120 || score >= 150) {
        return withEpilogue({
          rank: "CODEX HONORIS — ANGEL OF DEATH",
          title: `${state.chapterName || "아스타르테스"}의 불멸 전설`,
          verdict: "수많은 전장을 누빈 죽음의 천사였다. 아포세카리가 회수한 그대의 진시드는 다음 세대 배틀 브라더의 가슴속에서 다시 고동칠 것이다."
        });
      }
    }

    if (factionKey === "rogue_trader") {
      return withEpilogue({
        rank: "WARRANT OF TRADE — BEYOND THE HALO STARS",
        title: tags.includes("rt_lord_captain") ? "헤일로 스타를 제패한 로그 트레이더 대왕조 총수" : "무역 영장의 전설적 개척자",
        verdict: "제국의 성도 바깥 미지의 변경까지 항로를 넓힌 호걸이었다. 가문 함대의 기함 함교에는 그대의 초상화가 영원히 걸리게 되었다."
      });
    }

    if (factionKey === "mechanicus" && (tags.includes("stc_finder") || tags.includes("magos"))) {
      return withEpilogue({
        rank: "OMNISSIAH'S CHOSEN — MARS ARCHIVE",
        title: "화성 대서고 등재 현자",
        verdict: "잊힌 암흑기 기술의 불꽃을 되살린 옴니시아의 사도였다. 화성 대성전의 이진법 찬가가 그대의 업적을 영원히 송출한다."
      });
    }

    // 최고위 직책 아래에 배치된 시성 청원 (퇴임·영면 시 "순교" 대신 "헌신과 행적" 분기)
    if (tags.includes("living_miracle") || (tags.includes("saint_spark") && state.faith >= 80)) {
      return withEpilogue({
        rank: "BEATIFICATION PETITION — IMPERIAL SAINT",
        title: "에클레시아키 시성 청원 대상",
        verdict: isPeacefulEnd
          ? "칠흑 같은 어둠 속에서 황제의 기적을 몸소 증명한 삶이었다. 시노드 원로회가 그대의 헌신과 행적을 성인전에 등재하기 위한 심사에 착수했다."
          : "칠흑 같은 어둠 속에서 황제의 기적을 몸소 증명한 삶이었다. 시노드 원로회가 그대의 순교와 행적을 성인전에 등재하기 위한 심사에 착수했다."
      });
    }

    // 일반 제국 핵심 8개 트리 + 템페스투스 + 기계교·민간 전문직 전용 부고 (상위 4종 편중 <= 40% 달성)
    const tier = career.tier || 0;
    if (career.tree === "commissariat" && tier >= 2) {
      return withEpilogue({
        rank: "OFFICIO PREFECTUS — COMMISSARIAT ARCHIVE",
        title: tier >= 5 ? "전선의 규율을 세운 총커미사르" : "두려움과 경외의 제국 커미사르",
        verdict: "무너져 가던 방어선마다 검은 외투와 볼트 피스톨로 사기를 바로 세웠던 제국의 규율 집행자였다. 스콜라 프로제니움 사관 교범에 그대의 판결과 전훈이 수록되었다."
      });
    }
    if (career.tree === "sororitas" && tier >= 2) {
      const sorTitle =
        tier >= 5
          ? "성전의 화염을 이끈 캐노네스"
          : tier >= 4
          ? "신앙의 선봉에 선 셀레스티안 · 팔라틴"
          : tier >= 3
          ? "볼터와 성가로 싸운 전투 수녀"
          : "서원을 향해 걸은 소로리타스 수련 수녀";
      return withEpilogue({
        rank: "ADEPTA SORORITAS — MARTYROLOGY",
        title: sorTitle,
        verdict: "삼위일체의 화염과 흔들림 없는 신앙으로 어둠을 불살랐던 아뎁타 소로리타스의 딸이었다. 수도회 성당의 순교록에 그대의 서약과 행적이 영원히 봉헌되었다."
      });
    }
    if (career.tree === "ecclesiarchy" && tier >= 2) {
      return withEpilogue({
        rank: "ADEPTUS MINISTORUM — SYNOD CHRONICLE",
        title: tier >= 5 ? "성역의 신앙을 이끈 추기경" : tier >= 3 ? "교구의 영혼을 인도한 고해사" : "황제의 복음을 전한 국교 사제",
        verdict: "인류 제국의 수많은 신자들에게 황제의 계율과 구원의 불씨를 전파했던 아뎁투스 미니스토룸의 기둥이었다. 대성당의 종소리가 그대의 영면을 기린다."
      });
    }
    if (state.careerId === "tempestus_prime_cmd" || state.careerId === "tempestus_scion") {
      return withEpilogue({
        rank: "MILITARUM TEMPESTUS — ORDO TEMPESTUS",
        title: state.careerId === "tempestus_prime_cmd" ? "강하 특전대를 통솔한 템페스투스 프라임" : "강하선을 뚫은 정예 템페스투스 사이온",
        verdict: "스콜라 프로제니움의 극한 단련을 통과해 가장 치명적인 적진 한가운데로 강하했던 정예 특전사였다. 오르도 템페스투스 전사에 그대의 작전 코드와 무훈이 영구히 기록되었다."
      });
    }
    if (career.tree === "militarum" && tier >= 3) {
      return withEpilogue({
        rank: "ASTRA MILITARUM — HONOURED OFFICER",
        title: state.careerId === "militarum_general" || tier >= 4 ? "수백만 장병을 지휘한 제국 장군" : "포화 속에서 연대를 이끈 제국군 지휘관",
        verdict: "수많은 참호와 행성 공방전 속에서 황제의 망치를 휘둘렀던 아스트라 밀리타룸의 지휘관이었다. 참전 연대의 군기에 그대가 지켜 낸 전선의 이름이 영구히 수놓였다."
      });
    }
    if (career.tree === "navy" && tier >= 2) {
      return withEpilogue({
        rank: "NAVIS IMPERIALIS — FLEET HONOURS",
        title: tier >= 5 ? "성역 함대를 통솔한 제국 제독" : tier >= 3 ? "공허의 포화를 뚫은 제국 함장" : "성간 전선을 지킨 임페리얼 네이비 사관",
        verdict: "칠흑 같은 공허와 워프 폭풍 속에서 제국의 전함을 지켜 냈던 임페리얼 네이비의 종복이었다. 궤도 조선소 기념비에 기함의 명패와 함께 이름이 남았다."
      });
    }
    if (career.tree === "arbites" && tier >= 2) {
      return withEpilogue({
        rank: "ADEPTUS ARBITES — LEX IMPERIALIS",
        title: tier >= 5 ? "성역의 법을 집행한 아르비테스 마셜" : tier >= 3 ? "렉스 임페리알리스의 철혈 판관" : "제국법을 집행한 아르비테스 치안관",
        verdict: "하이브의 혼란과 귀족의 음모 앞에서도 단 한 번 굽히지 않았던 아뎁투스 아르비테스의 집행자였다. 요새 법정의 판례집에 그대의 엄정한 판결이 남았다."
      });
    }
    if (career.tree === "administratum" && tier >= 2) {
      return withEpilogue({
        rank: "ADEPTUS ADMINISTRATUM — IMPERIAL LEDGER",
        title: tier >= 5 ? "성역의 십일조를 관장한 행정 국장" : tier >= 3 ? "제국의 장부를 지탱한 고위 감사관" : "천년 제국의 원장을 지킨 서기관",
        verdict: "수억 톤의 양피지와 데이터슬레이트 속에서 행성 십일조와 군수 보급을 끝까지 유지했던 아드미니스트라툼의 실무자였다. 그대의 인장이 찍힌 원장이 대서고에 보존되었다."
      });
    }
    if (career.tree === "psyker" && tier >= 2) {
      return withEpilogue({
        rank: "ASTRA TELEPATHICA — SANCTIONED ARCHIVE",
        title: tier >= 4 ? "워프의 뇌우를 다스린 프리마리스 사이커" : "이성을 지켜 낸 공인 사이커",
        verdict: "매 순간 워프 악마의 속삭임과 영혼의 붕괴를 견디면서도 끝내 황제에게 충성했던 아스트라 텔레파티카의 종복이었다. 검은 함선의 서약은 마지막 숨결까지 지켜졌다."
      });
    }
    if (career.tree === "mechanicus" && tier >= 2) {
      const mechTitle =
        state.careerId === "tech_priest"
          ? "기계령을 섬긴 포지의 테크프리스트"
          : state.careerId === "skitarii_marshal"
          ? "누스피어 전열을 지휘한 스키타리 마셜"
          : "옴니시아의 군세를 이룬 스키타리 전사";
      return withEpilogue({
        rank: "ADEPTUS MECHANICUS — SERVANT OF THE OMNISSIAH",
        title: mechTitle,
        verdict: "살과 뼈의 한계를 강철과 이진법 찬가로 극복하며 포지 월드의 성화를 지켰던 아뎁투스 메카니쿠스의 사도였다. 그대의 연산 로그는 성소 데이터 저장소에 보존되었다."
      });
    }

    if (tags.includes("stc_finder")) {
      return withEpilogue({
        rank: "OMNISSIAH'S CHOSEN — MARS ARCHIVE",
        title: "화성 대서고 등재 현자",
        verdict: "잊힌 암흑기 기술의 불꽃을 되살린 공훈으로 화성 대서고에 이름이 새겨졌다. 기계교의 이진법 찬가가 그대의 업적을 영원히 송출한다."
      });
    }

    if (state.homeWorldId === "krieg" && state.age >= 14) {
      return withEpilogue({
        rank: "ATONEMENT FULFILLED — KRIEG",
        title: "속죄 완수 기록",
        verdict: "비타-움에서 태어나 이름 대신 번호로 싸웠던 크리그의 종복은 마침내 500년 반역의 빚을 피로 갚고 황제의 용서를 얻었다."
      });
    }

    if (career.tree === "militarum" && state.age >= 22) {
      return withEpilogue({
        rank: "ASTRA MILITARUM — WALL OF GUNS",
        title: "황제의 망치를 지탱한 백전의 가드맨",
        verdict: "수십억 병사 중 이름 없는 한 자루의 라스건이었으나, 끝까지 참호를 지키며 인류의 방벽을 떠받쳤던 아스트라 밀리타룸의 전사였다."
      });
    }

    if ((state.careerId === "guild_magnate" || state.careerId === "guild_artisan") && state.age >= 22) {
      return withEpilogue({
        rank: "MERCHANT GUILD — PILLAR OF THE SPIRE",
        title: state.careerId === "guild_magnate" ? "하이브 상권을 호령한 길드 거두" : "제국의 공방을 지탱한 길드 장인",
        verdict: "무역 계약과 정교한 공방 기술로 행성 경제와 십일조 납기를 지탱했던 상인 조합의 실력자였다. 길드 회관의 청동 명판에 그대의 거래 기록이 남았다."
      });
    }

    if ((state.careerId === "hive_crime_lord" || state.careerId === "underhive_boss" || state.careerId === "underhive_ganger") && state.age >= 22) {
      const crimeTitle =
        state.careerId === "hive_crime_lord"
          ? "암흑가와 밀수망을 주무른 하이브 거두"
          : state.careerId === "underhive_boss"
          ? "하층 구역을 지배한 언더하이브 군주"
          : "어둠의 거리를 버텨 낸 언더하이브 갱단원";
      return withEpilogue({
        rank: "UNDERHIVE SYNDICATE — SHADOW OF THE SUMP",
        title: crimeTitle,
        verdict: "제국법의 빛조차 닿지 않는 하이브 최하층의 녹슨 철골 아래서 오직 배짱과 흉터만으로 살아남았던 거리의 생존자였다."
      });
    }

    if ((tags.includes("cadia_stands") || tags.includes("tanith_ghost")) && score >= 100) {
      return withEpilogue({
        rank: "THE PLANET BROKE BEFORE THE GUARD DID",
        title: "부서진 별을 가슴에 품은 불굴의 생존자",
        verdict: "고향 행성이 불타고 갈라진 뒤에도 끝까지 총을 놓지 않았던 증인이었다. 그대가 남긴 발자취가 곧 무너지지 않은 고향의 증거다."
      });
    }
    if (tags.includes("baal_survivor") && score >= 100) {
      return withEpilogue({
        rank: "SURVIVOR OF THE DEVASTATION OF BAAL",
        title: "붉은 사막의 대격전을 버텨낸 바알의 생존자",
        verdict: "하이브 플리트 레비아탄의 물결 앞에서도 생귀니우스의 성역을 끝까지 지켜 낸 증인이었다. 붉은 모래 위에 남은 발자취가 불굴의 헌신을 증명한다."
      });
    }

    if (score >= 250) {
      return withEpilogue({
        rank: "IMPERIAL SAINT-CLASS ARCHIVE",
        title: "인류제국 황금 기록서 등재 영웅",
        verdict: "수천조 필멸자 중 별처럼 빛난 생애였다. 아드미니스트라툼 서기관들이 황금 잉크로 그대의 이름을 새겼다."
      });
    }
    if (score >= 110 || career.tier >= 3) {
      return withEpilogue({
        rank: "HONORED SERVANT OF THE THRONE",
        title: "옥좌의 충실한 수호자",
        verdict: "험난한 41번째 천년기 속에서도 뚜렷한 공훈을 남긴 제국의 모범적 종복이었다."
      });
    }
    if (state.age < 22) {
      return withEpilogue({
        rank: "EXPENDABLE TITHE #40K",
        title: "짧고 잔혹했던 제국의 십일조",
        verdict: "인류제국에서 인간의 목숨은 가장 흔하고 값싼 화폐다. 그대는 통계표의 소수점 하나로 산화했다."
      });
    }
    return withEpilogue({
      rank: "STANDARD IMPERIAL RECORD",
      title: "제국 거대 톱니바퀴의 일원",
      verdict: "거대한 제국 기계장치 속에서 묵묵히 제 몫을 다하고 조용히 사라진 평범한 인류의 삶이었다."
    });
  }

  function finalizeDeath(state, cause) {
    if (!state.alive) return;
    const resolvedCause = resolveBondText(cause, state);
    state.alive = false;
    state.wounds = 0;
    state.pendingEvent = null;
    state.deathCause = resolvedCause;
    state.finalGrade = evaluateLifeGrade(state);
    addLog(state, `[사망 기록] ${formatImperialYear(state.year)} (향년 ${state.age}세) — ${resolvedCause}`, "death", null, {
      badge: "최후의 기록",
      isHighlight: true
    });
  }

  return {
    buildObituaryEpilogue,
    evaluateLifeGrade,
    finalizeDeath
  };
}
