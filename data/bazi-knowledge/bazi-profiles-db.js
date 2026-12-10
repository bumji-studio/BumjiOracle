/**
 * Bazi Knowledge Base - 5 Structures & 10 Profiles Strength Database & Calculator
 * (โมดูลคำนวณและแสดงผล 5 โครงสร้างชะตา 五型格 และ 10 โพรไฟล์สิบเทพ 十神格)
 * 
 * ถ่ายทอดตามมาตรฐานวิชา BaZi Profiling System:
 * 1. 5 Structures (五型格):
 *    - Managers / 管理型 (Wealth Structure - 偏财/正财)
 *    - Supporters / 忠诚型 (Influence Structure - 正官/七杀)
 *    - Thinkers / 智慧型 (Resources Structure - 正印/偏印)
 *    - Connectors / 交际型 (Companion Structure - 比肩/劫财)
 *    - Creators / 创作型 (Output Structure - 食神/伤官)
 * 
 * 2. 10 Profiles (十神格):
 *    - The Pioneer (Indirect Wealth) 偏财格
 *    - The Director (Direct Wealth) 正财格
 *    - The Friend (Friend) 比肩格
 *    - The Leader (Rob Wealth) 劫财格
 *    - The Artist (Eating God) 食神格
 *    - The Performer (Hurting Officer) 伤官格
 *    - The Diplomat (Direct Officer) 正官格
 *    - The Warrior (Seven Killings) 七杀格
 *    - The Analyzer (Direct Resource) 正印格
 *    - The Philosopher (Indirect Resource) 偏印格
 */

var BaziProfilesDB = (function () {
  'use strict';

  // 1. Definition of the 10 Profiles
  const TEN_PROFILES = [
    {
      godZh: '偏财',
      godTh: 'เพี้ยงใช้',
      enName: 'The Pioneer',
      godEn: 'Indirect Wealth',
      patternZh: '偏财格',
      structureKey: 'wealth',
      descTh: 'นักบุกเบิก มุ่งมั่น โอกาสใหม่ ลาภลอย การลงทุน คล่องตัวในการหมุนเงิน'
    },
    {
      godZh: '正财',
      godTh: 'เจี้ยใช้',
      enName: 'The Director',
      godEn: 'Direct Wealth',
      patternZh: '正财格',
      structureKey: 'wealth',
      descTh: 'ผู้อำนวยการ บริหารสินทรัพย์ ความมั่นคง รอบคอบ วางแผนการเงินเป็นระบบ'
    },
    {
      godZh: '比肩',
      godTh: 'ปี่เจียน',
      enName: 'The Friend',
      godEn: 'Friend',
      patternZh: '比肩格',
      structureKey: 'companion',
      descTh: 'มิตรสหาย รักความเท่าเทียม พึ่งพาตนเอง มีศักดิ์ศรี เป็นเพื่อนร่วมทางที่จริงใจ'
    },
    {
      godZh: '劫财',
      godTh: 'เกียบใช้',
      enName: 'The Leader',
      godEn: 'Rob Wealth',
      patternZh: '劫财格',
      structureKey: 'companion',
      descTh: 'ผู้นำมวลชน กล้าได้กล้าเสีย ทะเยอทะยาน มีเสน่ห์ในการจูงใจผู้อื่น'
    },
    {
      godZh: '食神',
      godTh: 'เจียะซิ้ง',
      enName: 'The Artist',
      godEn: 'Eating God',
      patternZh: '食神格',
      structureKey: 'output',
      descTh: 'ศิลปิน ความคิดสร้างสรรค์ลุ่มลึก สุนทรียภาพ รสนิยมประณีต มีความสุขในชีวิต'
    },
    {
      godZh: '伤官',
      godTh: 'เซียกัว',
      enName: 'The Performer',
      godEn: 'Hurting Officer',
      patternZh: '伤官格',
      structureKey: 'output',
      descTh: 'นักแสดง/ผู้สร้างสรรค์ ปฏิภาณไหวพริบ คารมคมคาย กล้าคิดกล้าทำ ท้าทายสิ่งใหม่'
    },
    {
      godZh: '正官',
      godTh: 'เจี้ยกัว',
      enName: 'The Diplomat',
      godEn: 'Direct Officer',
      patternZh: '正官格',
      structureKey: 'influence',
      descTh: 'นักการทูต รักความถูกต้อง ยุติธรรม วินัย เกียรติยศ และความซื่อตรง'
    },
    {
      godZh: '七杀',
      godTh: 'ชิกสัวะ',
      enName: 'The Warrior',
      godEn: 'Seven Killings',
      patternZh: '七杀格',
      structureKey: 'influence',
      descTh: 'นักรบ/ขุนพล เด็ดขาด เฉียบคม กล้าหาญ พร้อมฟันฝ่าวิกฤตและแรงกดดัน'
    },
    {
      godZh: '正印',
      godTh: 'เจี้ยอิ่ง',
      enName: 'The Analyzer',
      godEn: 'Direct Resource',
      patternZh: '正印格',
      structureKey: 'resource',
      descTh: 'นักวิเคราะห์ คุณธรรม ความรอบรู้ตามแบบแผน เอกสารสัญญา เมตตาและสุขุม'
    },
    {
      godZh: '偏印',
      godTh: 'เพี้ยงอิ่ง',
      enName: 'The Philosopher',
      godEn: 'Indirect Resource',
      patternZh: '偏印格',
      structureKey: 'resource',
      descTh: 'นักปรัชญา ปัญญาญาณ ศาสตร์ลี้ลับ การคิดนอกกรอบ ความรู้เฉพาะทางลึกซึ้ง'
    }
  ];

  // 2. Definition of the 5 Structures
  const FIVE_STRUCTURES = {
    wealth: {
      key: 'wealth',
      nameEn: 'Wealth (Manager)',
      mainNameEn: 'Managers',
      nameZh: '管理型',
      roleZh: '管理型',
      profileGods: ['偏财', '正财'],
      descTh: 'นักบริหารจัดการ มุ่งเน้นผลลัพธ์ ควบคุมการใช้ทรัพยากร และสร้างความมั่งคั่ง',
      axisIndex: 0 // Top
    },
    influence: {
      key: 'influence',
      nameEn: 'Influence (Supporters)',
      mainNameEn: 'Supporters',
      nameZh: '忠诚型',
      roleZh: '忠诚型',
      profileGods: ['正官', '七杀'],
      descTh: 'ผู้สนับสนุนและผดุงกฎเกณฑ์ มีวินัย สัจจะ เกียรติยศ และความจงรักภักดี',
      axisIndex: 1 // Right
    },
    resource: {
      key: 'resource',
      nameEn: 'Resources (Thinkers)',
      mainNameEn: 'Thinkers',
      nameZh: '智慧型',
      roleZh: '智慧型',
      profileGods: ['正印', '偏印'],
      descTh: 'นักคิดและผู้วางแผน แสวงหาปัญญา ข้อมูล ความรู้ และกลยุทธ์ระยะยาว',
      axisIndex: 2 // Bottom Right
    },
    companion: {
      key: 'companion',
      nameEn: 'Companion (Connectors)',
      mainNameEn: 'Connectors',
      nameZh: '交际型',
      roleZh: '交际型',
      profileGods: ['比肩', '劫财'],
      descTh: 'นักเชื่อมสัมพันธ์ ผู้นำมิตรภาพ เครือข่าย การประสานงาน และมวลชนสัมพันธ์',
      axisIndex: 3 // Bottom Left
    },
    output: {
      key: 'output',
      nameEn: 'Output (Creators)',
      mainNameEn: 'Creators',
      nameZh: '创作型',
      roleZh: '创作型',
      profileGods: ['食神', '伤官'],
      descTh: 'นักสร้างสรรค์และนวัตกร แสดงออกซึ่งพรสวรรค์ นวัตกรรม ศิลปะ และไอเดียใหม่',
      axisIndex: 4 // Top Left
    }
  };

  const STEM_LIST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const STEM_META = {
    '甲': { zh: '甲', pinyin: 'Jia', element: 'wood', polarity: 'yang' },
    '乙': { zh: '乙', pinyin: 'Yi', element: 'wood', polarity: 'yin' },
    '丙': { zh: '丙', pinyin: 'Bing', element: 'fire', polarity: 'yang' },
    '丁': { zh: '丁', pinyin: 'Ding', element: 'fire', polarity: 'yin' },
    '戊': { zh: '戊', pinyin: 'Wu', element: 'earth', polarity: 'yang' },
    '己': { zh: '己', pinyin: 'Ji', element: 'earth', polarity: 'yin' },
    '庚': { zh: '庚', pinyin: 'Geng', element: 'metal', polarity: 'yang' },
    '辛': { zh: '辛', pinyin: 'Xin', element: 'metal', polarity: 'yin' },
    '壬': { zh: '壬', pinyin: 'Ren', element: 'water', polarity: 'yang' },
    '癸': { zh: '癸', pinyin: 'Gui', element: 'water', polarity: 'yin' }
  };

  const BRANCH_HIDDEN_STEMS = {
    '子': [{ stem: '癸', weight: 1.00 }],
    '丑': [{ stem: '己', weight: 0.60 }, { stem: '癸', weight: 0.30 }, { stem: '辛', weight: 0.16 }],
    '寅': [{ stem: '甲', weight: 0.60 }, { stem: '丙', weight: 0.30 }, { stem: '戊', weight: 0.16 }],
    '卯': [{ stem: '乙', weight: 1.00 }],
    '辰': [{ stem: '戊', weight: 0.60 }, { stem: '乙', weight: 0.32 }, { stem: '癸', weight: 0.20 }],
    '巳': [{ stem: '丙', weight: 0.60 }, { stem: '庚', weight: 0.30 }, { stem: '戊', weight: 0.16 }],
    '午': [{ stem: '丁', weight: 0.70 }, { stem: '己', weight: 0.32 }],
    '未': [{ stem: '己', weight: 0.58 }, { stem: '丁', weight: 0.32 }, { stem: '乙', weight: 0.18 }],
    '申': [{ stem: '庚', weight: 0.60 }, { stem: '壬', weight: 0.30 }, { stem: '戊', weight: 0.16 }],
    '酉': [{ stem: '辛', weight: 1.00 }],
    '戌': [{ stem: '戊', weight: 0.60 }, { stem: '辛', weight: 0.30 }, { stem: '丁', weight: 0.18 }],
    '亥': [{ stem: '壬', weight: 0.70 }, { stem: '甲', weight: 0.35 }]
  };

  // Month Branch (月令) commands all of its hidden stems strongly (Main, Secondary, Residual/Treasury)
  const MONTH_HIDDEN_WEIGHTS = {
    1: [1.00],
    2: [0.74, 0.48],
    3: [0.64, 0.54, 0.42]
  };

  const ELEMENT_RELATIONS = {
    wood: { companion: 'wood', output: 'fire', wealth: 'earth', influence: 'metal', resource: 'water' },
    fire: { companion: 'fire', output: 'earth', wealth: 'metal', influence: 'water', resource: 'wood' },
    earth: { companion: 'earth', output: 'metal', wealth: 'water', influence: 'wood', resource: 'fire' },
    metal: { companion: 'metal', output: 'water', wealth: 'wood', influence: 'fire', resource: 'earth' },
    water: { companion: 'water', output: 'wood', wealth: 'fire', influence: 'earth', resource: 'metal' }
  };

  const ELEMENT_LABELS = {
    wood: { zh: '木', en: 'WOOD' },
    fire: { zh: '火', en: 'FIRE' },
    earth: { zh: '土', en: 'EARTH' },
    metal: { zh: '金', en: 'METAL' },
    water: { zh: '水', en: 'WATER' }
  };

  // Helper to get Ten God for any stem relative to DM
  function getGodRelation(dmStem, targetStem) {
    if (!dmStem || !targetStem) return null;
    const dm = typeof dmStem === 'string' ? STEM_META[dmStem] : dmStem;
    const target = typeof targetStem === 'string' ? STEM_META[targetStem] : targetStem;
    if (!dm || !target) return null;

    const relMap = ELEMENT_RELATIONS[dm.element];
    const isSamePol = dm.polarity === target.polarity;

    if (target.element === relMap.companion) {
      return isSamePol ? '比肩' : '劫财';
    } else if (target.element === relMap.output) {
      return isSamePol ? '食神' : '伤官';
    } else if (target.element === relMap.wealth) {
      return isSamePol ? '偏财' : '正财';
    } else if (target.element === relMap.influence) {
      return isSamePol ? '七杀' : '正官';
    } else if (target.element === relMap.resource) {
      return isSamePol ? '偏印' : '正印';
    }
    return '比肩';
  }

  // Calculate annual pillar for any year
  function getAnnualPillar(year) {
    const yrSIdx = ((year - 4) % 10 + 10) % 10;
    const yrBIdx = ((year - 4) % 12 + 12) % 12;
    const stemsArr = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const branchesArr = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    return {
      stemZh: stemsArr[yrSIdx],
      branchZh: branchesArr[yrBIdx],
      year: year
    };
  }

  const ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
  const ELEMENT_GEN = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  const ELEMENT_CTRL = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };
  const ELEMENT_MOTHER = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };
  const ELEMENT_CTRL_BY = { wood: 'metal', fire: 'water', earth: 'wood', metal: 'fire', water: 'earth' };

  // Seasonal Strength Multipliers (旺相休囚死) by Month Branch (月令 — including 4 Treasury months 辰戌丑未)
  const MONTH_SEASON_MULT = {
    '寅': { wood: 1.38, fire: 1.18, water: 1.08, earth: 0.84, metal: 0.70 },
    '卯': { wood: 1.40, fire: 1.16, water: 1.08, earth: 0.84, metal: 0.68 },
    '辰': { earth: 1.20, wood: 1.24, water: 1.14, metal: 0.98, fire: 1.08 },
    '巳': { fire: 1.38, earth: 1.18, wood: 1.06, metal: 0.78, water: 0.66 },
    '午': { fire: 1.40, earth: 1.16, wood: 1.06, metal: 0.76, water: 0.64 },
    '未': { fire: 1.28, earth: 1.16, wood: 1.16, metal: 0.86, water: 0.62 },
    '申': { metal: 1.38, water: 1.18, earth: 1.06, wood: 0.80, fire: 0.70 },
    '酉': { metal: 1.40, water: 1.16, earth: 1.06, wood: 0.78, fire: 0.68 },
    '戌': { earth: 1.24, metal: 1.18, fire: 1.14, water: 0.74, wood: 0.78 },
    '亥': { water: 1.38, wood: 1.22, metal: 1.06, earth: 0.82, fire: 0.64 },
    '子': { water: 1.42, wood: 1.22, metal: 1.06, earth: 0.84, fire: 0.62 },
    '丑': { earth: 1.24, water: 1.18, metal: 1.18, wood: 0.84, fire: 0.70 }
  };

  // Heavenly Stem Combinations (天干五合) & Heavenly Stem Clashes (天干相冲)
  const STEM_COMBINATIONS = [
    { pair: ['甲', '己'], element: 'earth', stems: ['戊', '己'] },
    { pair: ['乙', '庚'], element: 'metal', stems: ['庚', '辛'] },
    { pair: ['丙', '辛'], element: 'water', stems: ['壬', '癸'] },
    { pair: ['丁', '壬'], element: 'wood', stems: ['甲', '乙'] },
    { pair: ['戊', '癸'], element: 'fire', stems: ['丙', '丁'] }
  ];

  const STEM_CLASHES = [
    { pair: ['甲', '庚'], winner: '庚', loser: '甲' },
    { pair: ['乙', '辛'], winner: '辛', loser: '乙' },
    { pair: ['丙', '壬'], winner: '壬', loser: '丙' },
    { pair: ['丁', '癸'], winner: '癸', loser: '丁' }
  ];

  // Classical Branch Combinations & Interactions (三合 / 三会 / 六合 / 六冲 / 六破)
  const THREE_HARMONY = [
    { branches: ['亥', '卯', '未'], element: 'wood', stems: ['乙', '甲'] },
    { branches: ['寅', '午', '戌'], element: 'fire', stems: ['丁', '丙'] },
    { branches: ['巳', '酉', '丑'], element: 'metal', stems: ['辛', '庚'] },
    { branches: ['申', '子', '辰'], element: 'water', stems: ['癸', '壬'] }
  ];

  const THREE_MEETINGS = [
    { branches: ['寅', '卯', '辰'], element: 'wood', stems: ['甲', '乙'] },
    { branches: ['巳', '午', '未'], element: 'fire', stems: ['丙', '丁'] },
    { branches: ['申', '酉', '戌'], element: 'metal', stems: ['庚', '辛'] },
    { branches: ['亥', '子', '丑'], element: 'water', stems: ['壬', '癸'] }
  ];

  const SIX_HARMONY = [
    { pair: ['寅', '亥'], elements: ['wood'], stems: ['甲', '乙'] },
    { pair: ['午', '未'], elements: ['fire', 'earth'], stems: ['丁', '丙', '己', '戊'] },
    { pair: ['子', '丑'], elements: ['earth', 'water'], stems: ['己', '癸'] },
    { pair: ['卯', '戌'], elements: ['fire'], stems: ['丁', '丙'] },
    { pair: ['辰', '酉'], elements: ['metal'], stems: ['辛', '庚'] },
    { pair: ['巳', '申'], elements: ['water', 'metal'], stems: ['壬', '庚'] }
  ];

  const SIX_CLASHES = [
    ['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']
  ];

  const SIX_DESTRUCTIONS = [
    ['子', '酉'], ['卯', '午'], ['辰', '丑'], ['未', '戌']
  ];

  const BRANCH_ELEMENT = {
    '子': 'water', '丑': 'earth', '寅': 'wood', '卯': 'wood',
    '辰': 'earth', '巳': 'fire', '午': 'fire', '未': 'earth',
    '申': 'metal', '酉': 'metal', '戌': 'earth', '亥': 'water'
  };

  /**
   * Multi-Chart Calibrated Five-Element & Heavenly-Stem Qi Engine (Joey Yap Profiling Model)
   * Incorporating:
   * - Rooted (通根) vs Unrooted (无根) Stem Resonance + Day Master Reference Weighting
   * - Month Branch Command (月令藏干) across Main, Secondary, and Treasury Hidden Stems
   * - Heavenly Stem Combinations (天干五合) & Binding of Unrooted Stems
   * - Branch Combinations & Interactions (三会 / 三合 / 六合 / 六冲 / 六破)
   * - Seasonal Strength (旺相休囚死) + Five-Element Flow, Mediation (通关) & Continuous Flow (顺生)
   */
  function evaluateQiEnvironment(pillarsList, monthBranchZh, isAnnualMode) {
    const stemRaw = {};
    const stemRootScore = {};
    const elemRootScore = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    const stemRevealed = {};
    const stemExtRevealed = {};
    const stemAnnualRoot = {};
    const stemMonthPresence = {};
    const elemRaw = {};
    let dmStemZh = null;

    STEM_LIST.forEach(s => {
      stemRaw[s] = 0;
      stemRootScore[s] = 0;
      stemRevealed[s] = 0;
      stemExtRevealed[s] = 0;
      stemAnnualRoot[s] = 0;
      stemMonthPresence[s] = 0;
    });
    ELEMENTS.forEach(e => { elemRaw[e] = 0; });

    const branches = [];
    const stemsPresent = [];

    pillarsList.forEach(p => {
      if (!p) return;
      const sChar = p.stem;
      const bChar = p.branch;
      const isDay = p.role === 'day';
      const isMonth = p.role === 'month';
      const isExt = p.role === 'luck' || p.role === 'annual';
      const isAnnual = p.role === 'annual';
      if (isDay && sChar) dmStemZh = sChar;

      const sW = p.stemWeight || 12;
      const bW = p.branchWeight || 14;

      if (sChar && STEM_META[sChar]) {
        stemsPresent.push({ stem: sChar, role: p.role, weight: sW });
        stemRaw[sChar] += sW;
        stemRevealed[sChar] += sW;
        if (isExt) stemExtRevealed[sChar] += sW;
        elemRaw[STEM_META[sChar].element] += sW;
      }
      if (bChar && BRANCH_HIDDEN_STEMS[bChar]) {
        branches.push({ branch: bChar, role: p.role, weight: bW });
        const hList = BRANCH_HIDDEN_STEMS[bChar];
        const mWeights = isMonth ? MONTH_HIDDEN_WEIGHTS[hList.length] : null;
        hList.forEach((h, idx) => {
          const w = mWeights ? mWeights[idx] : h.weight;
          const val = bW * w;
          stemRaw[h.stem] += val;
          stemRootScore[h.stem] += val;
          elemRootScore[STEM_META[h.stem].element] += val;
          if (isAnnual) stemAnnualRoot[h.stem] += val;
          if (isMonth) stemMonthPresence[h.stem] += val;
          elemRaw[STEM_META[h.stem].element] += val;
        });
      }
    });

    // Unrooted Day Master has reduced standalone observer mass (rooted DM keeps full strength!)
    if (dmStemZh && stemRootScore[dmStemZh] < 3) {
      const dmDayEntry = stemsPresent.find(x => x.role === 'day');
      if (dmDayEntry) {
        const cut = dmDayEntry.weight * 0.55;
        stemRaw[dmStemZh] -= cut;
        stemRevealed[dmStemZh] -= cut;
        elemRaw[STEM_META[dmStemZh].element] -= cut;
      }
    }

    const branchSet = new Set(branches.map(b => b.branch));
    const branchCount = {};
    branches.forEach(b => { branchCount[b.branch] = (branchCount[b.branch] || 0) + 1; });

    const stemSet = new Set(stemsPresent.map(s => s.stem));
    const stemCount = {};
    stemsPresent.forEach(s => { stemCount[s.stem] = (stemCount[s.stem] || 0) + 1; });

    const elemComboBonus = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    const elemComboDrain = { wood: 1, fire: 1, earth: 1, metal: 1, water: 1 };
    const stemComboBonus = {};
    const stemPenalty = {};
    const stemExtComboBoost = {};
    STEM_LIST.forEach(s => {
      stemComboBonus[s] = 0;
      stemPenalty[s] = 1.0;
      stemExtComboBoost[s] = 0;
    });

    const seasonMult = MONTH_SEASON_MULT[monthBranchZh] || { wood: 1, fire: 1, earth: 1, metal: 1, water: 1 };

    // 0. Earth Treasury Clashes (辰戌冲 / 丑未冲 -> Earth opens & surges; opposing hidden stems weaken)
    const clashedTreasuries = new Set();
    if (branchSet.has('辰') && branchSet.has('戌')) {
      clashedTreasuries.add('辰');
      clashedTreasuries.add('戌');
      const chenIsExtOnly = isAnnualMode &&
        branches.some(b => (b.role === 'luck' || b.role === 'annual') && b.branch === '辰') &&
        !branches.some(b => b.role !== 'luck' && b.role !== 'annual' && b.branch === '辰');
      elemComboBonus['earth'] += chenIsExtOnly ? 24 : (isAnnualMode ? 8 : 3);
      stemComboBonus['戊'] += chenIsExtOnly ? 14 : (isAnnualMode ? 4 : 0);
      if (chenIsExtOnly) {
        stemPenalty['乙'] *= 0.0; // Destroyed in external 辰戌冲 (乙辛冲)
        elemComboDrain['wood'] *= 0.48;
        elemComboDrain['metal'] *= 0.72;
      }
    }
    if (branchSet.has('丑') && branchSet.has('未')) {
      clashedTreasuries.add('丑');
      clashedTreasuries.add('未');
      elemComboBonus['earth'] += isAnnualMode ? 16 : 10;
      stemComboBonus['己'] += isAnnualMode ? 10 : 6;
    }

    // 1. Heavenly Stem Combinations (天干五合)
    STEM_COMBINATIONS.forEach(sc => {
      const [a, b] = sc.pair;
      if (stemSet.has(a) && stemSet.has(b)) {
        const pairs = Math.min(stemCount[a] || 0, stemCount[b] || 0);
        const isExtCombo = isAnnualMode && stemsPresent.some(x => (x.role === 'luck' || x.role === 'annual') && (x.stem === a || x.stem === b));
        const targetSupported = elemRootScore[sc.element] > 0;
        const boost = (isExtCombo ? (targetSupported ? 24 : 10) : (targetSupported ? 8 : 3)) * pairs;
        elemComboBonus[sc.element] += boost;
        sc.stems.forEach((st, idx) => {
          if (stemRaw[st] > 0 || (isAnnualMode && targetSupported && elemRaw[sc.element] >= 20)) {
            stemComboBonus[st] += boost * (idx === 0 ? 0.45 : 0.55);
          }
        });

        // Bind a partner stem only if it lacks root support or is actively controlled by a dominant partner (never bind Annual self-rooted stem like 丙午!)
        [a, b].forEach(st => {
          const stEl = STEM_META[st].element;
          if (stEl === sc.element) return;
          const noElemRoot = elemRootScore[stEl] === 0;
          const weakElemRoot = elemRootScore[stEl] < 10;
          const isAnnualStem = isAnnualMode && stemsPresent.some(x => x.role === 'annual' && x.stem === st);
          const annBranchMatchesEl = isAnnualMode && branches.some(x => x.role === 'annual' && BRANCH_ELEMENT[x.branch] === stEl);
          if (isAnnualStem && annBranchMatchesEl) return;

          const other = st === a ? b : a;
          const otherEl = STEM_META[other].element;
          const controlledByPartner = ELEMENT_CTRL[otherEl] === stEl && elemRaw[otherEl] > elemRaw[stEl] * 1.6;
          if (noElemRoot || (isExtCombo && controlledByPartner && weakElemRoot)) {
            stemPenalty[st] *= isExtCombo ? 0.22 : 0.62;
          } else if (stemRootScore[st] === 0 && weakElemRoot && seasonMult[stEl] < 0.95) {
            stemPenalty[st] *= isExtCombo ? 0.28 : 0.65;
          } else if (stemRootScore[st] === 0 && weakElemRoot) {
            stemPenalty[st] *= 0.82;
          }
        });
      }
    });

    // 1B. Heavenly Stem Clashes (天干相冲: 甲庚冲, 乙辛冲, 丙壬冲, 丁癸冲)
    STEM_CLASHES.forEach(sc => {
      const [a, b] = sc.pair;
      if (stemSet.has(a) && stemSet.has(b)) {
        const isExt = isAnnualMode && stemsPresent.some(x => (x.role === 'luck' || x.role === 'annual') && (x.stem === a || x.stem === b));
        if (isExt) {
          const loserRooted = elemRootScore[STEM_META[sc.loser].element] >= 8;
          stemPenalty[sc.loser] *= loserRooted ? 0.96 : 0.62;
          if (!loserRooted) {
            elemComboDrain[STEM_META[sc.loser].element] *= 0.58;
          }
          if (elemRootScore[STEM_META[sc.winner].element] === 0) {
            stemPenalty[sc.winner] *= 0.25;
            elemComboDrain[STEM_META[sc.winner].element] *= 0.40;
          }
        }
      }
    });

    // 2. Three Meetings / Directional Frame (三会 - Highest priority branch frame)
    const activeThreeMeetings = new Set();
    THREE_MEETINGS.forEach(tm => {
      const present = tm.branches.filter(b => branchSet.has(b));
      if (present.length === 3) {
        activeThreeMeetings.add(tm.element);
        const bonus = isAnnualMode ? 44 : 28;
        elemComboBonus[tm.element] += bonus;
        stemComboBonus[tm.stems[0]] += bonus * 0.45;
        stemComboBonus[tm.stems[1]] += bonus * 0.45;
      }
    });

    // 3. External Six Harmonies & Destructions (Luck/Annual interacting with Natal)
    const distractedBranches = new Set();
    if (isAnnualMode) {
      const extBranches = branches.filter(b => b.role === 'luck' || b.role === 'annual').map(b => b.branch);
      const natBranches = branches.filter(b => b.role !== 'luck' && b.role !== 'annual').map(b => b.branch);

      SIX_HARMONY.forEach(h => {
        const [a, b] = h.pair;
        if ((extBranches.includes(a) && natBranches.includes(b)) || (extBranches.includes(b) && natBranches.includes(a))) {
          const totalPairs = Math.min(branchCount[a] || 0, branchCount[b] || 0);
          const mult = 1 + Math.max(0, totalPairs - 1) * 0.55;

          if (h.pair.includes('午') && h.pair.includes('未')) {
            // 午未合: Fire vs Earth dominance follows branch balance & revealed stems
            const fireRevealed = (stemRevealed['丙'] || 0) + (stemRevealed['丁'] || 0);
            const earthRevealed = (stemRevealed['戊'] || 0) + (stemRevealed['己'] || 0);
            const earthBranchCount = (branchCount['辰'] || 0) + (branchCount['戌'] || 0) + (branchCount['丑'] || 0) + (branchCount['未'] || 0);
            const annBranchIsWei = branches.some(x => x.role === 'annual' && x.branch === '未');
            const weiEarthDom = annBranchIsWei && (branchCount['未'] || 0) >= (branchCount['午'] || 0) && earthBranchCount >= 3;
            const earthLead = weiEarthDom || (earthRevealed > fireRevealed * 0.90);
            const fireScale = activeThreeMeetings.has('fire') ? 1.25 : (weiEarthDom ? 0.15 : (earthLead ? 0.82 : 1.45));
            const earthScale = activeThreeMeetings.has('fire') ? 0.35 : (weiEarthDom ? 1.50 : (earthLead ? 1.60 : 0.60));
            elemComboBonus['fire'] += 20 * mult * fireScale;
            elemComboBonus['earth'] += 14 * mult * earthScale;
            stemComboBonus['丁'] += 8 * mult * fireScale;
            stemComboBonus['丙'] += 5 * mult * fireScale;
            stemComboBonus['己'] += (weiEarthDom ? 2.5 : 4.5) * mult * earthScale;
            stemComboBonus['戊'] += 5.5 * mult * Math.max(0.85, earthScale);
            stemExtComboBoost['戊'] += 1;
            if (weiEarthDom) {
              // Massive Earth year (e.g. 丁未 with >=3 Earth branches) drains Fire into Earth
              elemComboDrain['fire'] *= 0.72;
            }
          } else {
            h.elements.forEach((el, idx) => {
              elemComboBonus[el] += (idx === 0 ? 20 : 14) * mult;
            });
            h.stems.forEach((st, idx) => {
              if (stemRaw[st] > 0 || idx < 2) {
                stemComboBonus[st] += (idx < 2 ? 6.5 : 4.5) * mult;
              }
            });
          }
          if (natBranches.includes(a)) distractedBranches.add(a);
          if (natBranches.includes(b)) distractedBranches.add(b);
        }
      });

      // External Destruction (六破) weakens the Main Qi stem of the hit natal branch
      SIX_DESTRUCTIONS.forEach(([a, b]) => {
        if ((extBranches.includes(a) && natBranches.includes(b)) || (extBranches.includes(b) && natBranches.includes(a))) {
          const hitNat = natBranches.includes(a) ? a : b;
          const extHits = extBranches.filter(x => x === (hitNat === a ? b : a)).length;
          const hitHidden = BRANCH_HIDDEN_STEMS[hitNat];
          if (hitHidden && hitHidden[0]) {
            stemPenalty[hitHidden[0].stem] *= Math.pow(0.86, extHits);
          }
        }
      });
    }

    // 4. Three Harmony (三合 & Half-Three-Harmony 半三合)
    THREE_HARMONY.forEach(th => {
      const present = th.branches.filter(b => branchSet.has(b));
      if (present.length === 3) {
        const pulled = present.some(b => distractedBranches.has(b) || clashedTreasuries.has(b));
        const bonus = pulled ? 14 : 24;
        elemComboBonus[th.element] += bonus;
        th.stems.forEach((st, idx) => {
          if (stemRaw[st] > 0) stemComboBonus[st] += bonus * (idx === 0 ? 0.45 : 0.45);
        });
      } else if (present.length === 2 && present.includes(th.branches[1])) {
        const treasuryBranch = th.branches[2];
        const blockedByTreasuryClash = present.includes(treasuryBranch) && clashedTreasuries.has(treasuryBranch) && th.element === 'water';
        if (!blockedByTreasuryClash) {
          const hasExt = isAnnualMode && branches.some(b => (b.role === 'annual' || b.role === 'luck') && present.includes(b.branch));
          const bonus = hasExt ? 20 : 9;
          elemComboBonus[th.element] += bonus;
          th.stems.forEach((st) => {
            if (stemRaw[st] > 0) stemComboBonus[st] += bonus * 0.45;
          });
        }
      }
    });

    // 5. Internal Six Harmony (六合 — including 午未合火 drawing unrevealed 己 toward 丁 when Fire is revealed)
    SIX_HARMONY.forEach(h => {
      const [a, b] = h.pair;
      if (branchSet.has(a) && branchSet.has(b)) {
        const pairs = Math.min(branchCount[a] || 0, branchCount[b] || 0);
        if (h.pair.includes('午') && h.pair.includes('未')) {
          const fireRev = (stemRevealed['丙'] || 0) + (stemRevealed['丁'] || 0);
          const jiRev = (stemRevealed['己'] || 0);
          const earthBranchCount = (branchCount['辰'] || 0) + (branchCount['戌'] || 0) + (branchCount['丑'] || 0) + (branchCount['未'] || 0);
          const annBranchIsWei = isAnnualMode && branches.some(x => x.role === 'annual' && x.branch === '未');
          const weiEarthDom = annBranchIsWei && (branchCount['未'] || 0) >= (branchCount['午'] || 0) && earthBranchCount >= 3;
          const fireTransform = !weiEarthDom && (fireRev > jiRev);
          elemComboBonus['fire'] += (fireTransform ? 14 : (weiEarthDom ? 1 : 6)) * pairs;
          elemComboBonus['earth'] += (fireTransform ? 1 : 8) * pairs;
          if (stemRaw['丁'] > 0) stemComboBonus['丁'] += (fireTransform ? 12 : (weiEarthDom ? 1 : 3)) * pairs;
          if (stemRaw['丙'] > 0) stemComboBonus['丙'] += (fireTransform ? 2.5 : 1.0) * pairs;
          if (fireTransform && jiRev === 0 && (branchCount['未'] || 0) <= pairs) {
            stemPenalty['己'] *= 0.56;
          } else if (weiEarthDom && jiRev === 0) {
            stemPenalty['己'] *= 0.68;
          }
        } else {
          h.elements.forEach((el, idx) => {
            elemComboBonus[el] += (idx === 0 ? 8 : 4) * pairs;
          });
          h.stems.forEach((st, idx) => {
            if (stemRaw[st] > 0) {
              stemComboBonus[st] += (idx < 2 ? 3.5 : 2.0) * pairs;
            }
          });
        }
      }
    });

    // 6. Six Clashes (六冲 — excluding Earth Treasury clashes handled above)
    const elemClashFactor = { wood: 1, fire: 1, earth: 1, metal: 1, water: 1 };
    SIX_CLASHES.forEach(([a, b]) => {
      if ((a === '辰' && b === '戌') || (a === '丑' && b === '未')) return;
      if (branchSet.has(a) && branchSet.has(b)) {
        const elA = BRANCH_ELEMENT[a];
        const elB = BRANCH_ELEMENT[b];
        const annBranch = isAnnualMode ? (branches.find(x => x.role === 'annual') || {}).branch : null;
        const hitByAnnual = annBranch && (annBranch === a || annBranch === b);
        if (hitByAnnual) {
          const other = (annBranch === a) ? b : a;
          const otherNatCount = branches.filter(x => x.role !== 'annual' && x.branch === other).length;
          const otherEl = BRANCH_ELEMENT[other];
          const annEl = BRANCH_ELEMENT[annBranch];
          if (otherNatCount >= 2) {
            elemClashFactor[otherEl] *= Math.max(0.68, 0.80 - (otherNatCount - 1) * 0.05);
            elemClashFactor[annEl] *= 0.96;
          } else {
            const strA = elemRaw[elA] + elemComboBonus[elA];
            const strB = elemRaw[elB] + elemComboBonus[elB];
            if (strA < strB) { elemClashFactor[elA] *= 0.64; elemClashFactor[elB] *= 0.95; }
            else { elemClashFactor[elB] *= 0.64; elemClashFactor[elA] *= 0.95; }
          }
        } else {
          elemClashFactor[elA] *= 0.88;
          elemClashFactor[elB] *= 0.88;
        }
      }
    });

    // 7. Seasonal Strength (旺相休囚死)
    const elemAfterSeason = {};
    const elemEnvMult = {};
    ELEMENTS.forEach(el => {
      const base = elemRaw[el] + elemComboBonus[el];
      if (base <= 0) {
        elemAfterSeason[el] = 0;
        elemEnvMult[el] = 1;
      } else {
        const mult = isAnnualMode ? (1 + (seasonMult[el] - 1) * 0.45) : seasonMult[el];
        elemAfterSeason[el] = base * mult * elemClashFactor[el] * elemComboDrain[el];
        elemEnvMult[el] = mult * elemClashFactor[el] * elemComboDrain[el];
      }
    });

    // 8. Multiplicative Five-Element Flow, Mediation (通关) & Continuous Flow (顺生)
    const totalQi = ELEMENTS.reduce((acc, el) => acc + elemAfterSeason[el], 0) || 1;
    const fireShareTotal = (elemAfterSeason['fire'] || 0) / totalQi;
    const elemFinal = {};
    const elemFlowFactor = {};
    ELEMENTS.forEach(el => {
      const self = elemAfterSeason[el];
      if (self <= 0) {
        elemFinal[el] = 0;
        elemFlowFactor[el] = 0;
        return;
      }
      const motherShare = (elemAfterSeason[ELEMENT_MOTHER[el]] || 0) / totalQi;
      const childShare = (elemAfterSeason[ELEMENT_GEN[el]] || 0) / totalQi;
      const ctrlShare = (elemAfterSeason[ELEMENT_CTRL_BY[el]] || 0) / totalQi;
      const targetShare = (elemAfterSeason[ELEMENT_CTRL[el]] || 0) / totalQi;

      // Dry hot Earth under blazing Fire (火炎土燥) cannot mediate Fire's melting of Metal;
      // Conversely, Earth-dominant annual year (e.g. 丁未 with >=3 Earth branches & <2 午) strongly feeds Metal (土生金)
      const isBlazingDryMetal = (el === 'metal' && isAnnualMode && fireShareTotal > 0.30 && (branchCount['午'] || 0) >= 2);
      const isEarthFeedingMetal = (el === 'metal' && isAnnualMode && !isBlazingDryMetal && motherShare >= 0.34);
      const mediationCap = isBlazingDryMetal ? 0.18 : (isEarthFeedingMetal ? 0.90 : 0.74);
      const mediationRatio = Math.min(mediationCap, motherShare * (isEarthFeedingMetal ? 2.6 : 2.1));
      const effectiveCtrlShare = ctrlShare * (1 - mediationRatio);

      const flowBuffer = Math.min(0.65, motherShare * 2.4);
      const effectiveChildShare = childShare * (1 - flowBuffer);

      const genBoost = 1 + motherShare * (isAnnualMode ? (isBlazingDryMetal ? 0.25 : (isEarthFeedingMetal ? 1.85 : 1.05)) : 0.32);
      const drainFactor = Math.max(0.64, 1 - effectiveChildShare * (isAnnualMode ? 0.38 : 0.12));
      const ctrlFactor = Math.max(0.10, 1 - effectiveCtrlShare * (isAnnualMode ? 2.25 : 0.28));
      const exhaustFactor = Math.max(0.76, 1 - targetShare * (isAnnualMode ? 0.30 : 0.08));

      elemFlowFactor[el] = genBoost * drainFactor * ctrlFactor * exhaustFactor;
      elemFinal[el] = self * elemFlowFactor[el];
    });

    // 9. Stem Final Scores — Individual Stem Qi × Root-Gated Sibling Resonance (prevents weak sibling inflation!)
    const stemFinal = {};
    STEM_LIST.forEach(s => {
      const el = STEM_META[s].element;
      const rawS = stemRaw[s] + stemComboBonus[s];
      if (rawS <= 0) {
        stemFinal[s] = 0;
        return;
      }
      const siblingStem = STEM_LIST.find(x => x !== s && STEM_META[x].element === el);
      const rawSib = (stemRaw[siblingStem] || 0) + (stemComboBonus[siblingStem] || 0);
      const exactRoot = stemRootScore[s];
      const revStr = stemRevealed[s];
      const inMonthBranch = stemMonthPresence[s] > 0;
      const isRevealed = revStr > 0;

      const effectiveExactRoot = exactRoot * (stemPenalty[s] < 0.85 ? 0.40 : 1.0);
      const sibShareWeight = effectiveExactRoot >= 12 ? 0.58
        : (effectiveExactRoot >= 6 ? 0.26 : (isRevealed ? 0.12 : 0.04));
      const ownPlusRes = rawS + (rawSib * sibShareWeight);

      const monthBoost = inMonthBranch ? (isAnnualMode ? 1.52 : 1.72) : 1.0;
      const dmRootBoost = (s === dmStemZh && exactRoot >= 15) ? 1.48 : 1.0;
      const revealBoost = (isRevealed && exactRoot >= 4) ? 1.15 : (isRevealed ? 0.96 : (inMonthBranch ? 1.16 : 0.88));
      const extBoost = (isAnnualMode && stemExtRevealed[s] > 0) ? 1.10 : 1.0;

      // Heavy control suppression on truly unrooted stems under dominant attacking element
      let unrootedAttackPenalty = 1.0;
      if (isAnnualMode && elemRootScore[el] === 0) {
        const ctrlShare = (elemAfterSeason[ELEMENT_CTRL_BY[el]] || 0) / totalQi;
        if (ctrlShare > 0.24) {
          unrootedAttackPenalty = Math.max(0.0, 1 - (ctrlShare - 0.20) * 3.2);
        }
      }

      stemFinal[s] = ownPlusRes * elemEnvMult[el] * elemFlowFactor[el] * monthBoost * dmRootBoost * revealBoost * extBoost * stemPenalty[s] * unrootedAttackPenalty;
    });

    // 10. Blend Element Final with Stem-Level Month Command Qi so 5 Structures Radar aligns with 10 Profiles
    const elemRadarScore = {};
    ELEMENTS.forEach(el => {
      const pairStems = STEM_LIST.filter(s => STEM_META[s].element === el);
      const pairSum = pairStems.reduce((acc, s) => acc + (stemFinal[s] || 0), 0);
      elemRadarScore[el] = (elemFinal[el] * 0.45) + (pairSum * 0.55);
    });

    return { stemRaw, stemRootScore, elemRootScore, stemAnnualRoot, stemExtComboBoost, stemFinal, elemRaw, elemFinal, elemRadarScore };
  }

  /**
   * Resolve active 10-Year Luck Pillar (大运) for a target calendar year
   */
  function findActiveLuckPillar(chart, targetYear) {
    if (!chart || !Array.isArray(chart.daYunPillars) || chart.daYunPillars.length === 0) return null;
    const birthYear = chart.birthDateString
      ? parseInt(String(chart.birthDateString).split('-')[0], 10)
      : (chart.birthYear || null);
    const ageInYear = birthYear ? (targetYear - birthYear) : null;

    // 1. Prefer exact yearFrom / yearTo match among non-birth luck pillars
    let found = chart.daYunPillars.find(d =>
      !d.isBirthPillar &&
      typeof d.yearFrom === 'number' && typeof d.yearTo === 'number' &&
      targetYear >= d.yearFrom && targetYear <= d.yearTo
    );

    // 2. Fallback to ageFrom / ageTo match
    if (!found && ageInYear !== null) {
      found = chart.daYunPillars.find(d =>
        !d.isBirthPillar &&
        typeof d.ageFrom === 'number' && typeof d.ageTo === 'number' &&
        ageInYear >= d.ageFrom && ageInYear <= d.ageTo
      );
    }

    // 3. Fallback to birth pillar (childhood before first Da Yun)
    if (!found) {
      found = chart.daYunPillars.find(d =>
        d.isBirthPillar &&
        ((typeof d.yearTo === 'number' && targetYear <= d.yearTo) ||
          (ageInYear !== null && typeof d.ageTo === 'number' && ageInYear <= d.ageTo))
      );
    }

    if (!found || !found.stem || !found.branch) return null;
    const stemZh = found.stem.zh || found.stem;
    const branchZh = found.branch.zh || found.branch;
    if (!STEM_META[stemZh] || !BRANCH_HIDDEN_STEMS[branchZh]) return null;
    return {
      stemZh: stemZh,
      branchZh: branchZh,
      ageRange: found.ageRange || ''
    };
  }

  /**
   * Main calculation function: Joey Yap Calibrated 10 Profiles & 5 Structures strength (0 - 100%)
   * @param {Object} chart - BaZi chart object with pillars & daYunPillars
   * @param {number} annualYear - Year to evaluate (e.g. 2026, 2027)
   */
  function calculateProfilesAndStructures(chart, annualYear) {
    if (!chart || !chart.pillars) return null;

    const dmStem = (chart.dayMaster && chart.dayMaster.zh) ||
      (chart.pillars.day && chart.pillars.day.stem && chart.pillars.day.stem.zh) || '丙';
    const dmMeta = STEM_META[dmStem] || STEM_META['丙'];
    const yr = annualYear || (chart.currentYear || new Date().getFullYear());
    const annualPillar = getAnnualPillar(yr);
    const activeLuck = findActiveLuckPillar(chart, yr);

    const monthBranchZh = (chart.pillars.month && chart.pillars.month.branch)
      ? (chart.pillars.month.branch.zh || chart.pillars.month.branch)
      : '卯';

    const extractPillar = (role, pObj, stemWeight, branchWeight) => {
      if (!pObj || pObj.isUnknown) return null;
      const stem = pObj.stem ? (pObj.stem.zh || pObj.stem) : null;
      const branch = pObj.branch ? (pObj.branch.zh || pObj.branch) : null;
      if (!stem && !branch) return null;
      return { role, stem, branch, stemWeight, branchWeight };
    };

    // 1. Evaluate Natal 4 Pillars Qi Environment
    const natalList = [
      extractPillar('year', chart.pillars.year, 12, 16),
      extractPillar('month', chart.pillars.month, 16, 32),
      extractPillar('day', chart.pillars.day, 12, 20),
      extractPillar('hour', chart.pillars.hour, 12, 16)
    ].filter(Boolean);

    const natEval = evaluateQiEnvironment(natalList, monthBranchZh, false);

    // 2. Evaluate Annual Qi Environment = Natal + Current 10-Year Luck Pillar (大运) + Annual Pillar (流年)
    const annualList = [
      extractPillar('year', chart.pillars.year, 10, 14),
      extractPillar('month', chart.pillars.month, 14, 28),
      extractPillar('day', chart.pillars.day, 10, 17),
      extractPillar('hour', chart.pillars.hour, 10, 14),
      activeLuck ? { role: 'luck', stem: activeLuck.stemZh, branch: activeLuck.branchZh, stemWeight: 16, branchWeight: 20 } : null,
      annualPillar ? { role: 'annual', stem: annualPillar.stemZh, branch: annualPillar.branchZh, stemWeight: 24, branchWeight: 30 } : null
    ].filter(Boolean);

    const annEval = evaluateQiEnvironment(annualList, monthBranchZh, true);

    // 3. Normalize 10 Profiles
    const totNatEl = ELEMENTS.reduce((acc, e) => acc + natEval.elemFinal[e], 0) || 1;
    const totAnnEl = ELEMENTS.reduce((acc, e) => acc + annEval.elemFinal[e], 0) || 1;
    const maxNatElShare = Math.max(...ELEMENTS.map(e => natEval.elemFinal[e] / totNatEl));
    const maxAnnElShare = Math.max(...ELEMENTS.map(e => annEval.elemFinal[e] / totAnnEl));
    const natTopCap = Math.min(100, Math.round(76 + Math.min(1, maxNatElShare / 0.44) * 24));
    const annTopCap = Math.min(100, Math.round(78 + Math.min(1, maxAnnElShare / 0.48) * 22));

    const presentStems = STEM_LIST.filter(s => natEval.stemRaw[s] > 0);
    const maxNatStem = Math.max(...presentStems.map(s => natEval.stemFinal[s]), 1);
    const maxAnnStem = Math.max(...presentStems.map(s => annEval.stemFinal[s]), 1);

    const scaleProfilePct = (s, val, maxVal, isAnnual, existsInNatal) => {
      if (val <= 0) return 0;
      const r = Math.min(1, val / maxVal);
      if (!existsInNatal) {
        const inAnnualOrCombo = annEval.stemAnnualRoot[s] > 0 || (annEval.stemExtComboBoost && annEval.stemExtComboBoost[s] > 0);
        if (r < (inAnnualOrCombo ? 0.05 : 0.09)) return 0;
        const cap = inAnnualOrCombo ? 28 : 10;
        const scale = inAnnualOrCombo ? 38 : 14;
        return Math.max(0, Math.min(cap, Math.round(Math.pow(r, 0.72) * scale)));
      }
      const topCap = isAnnual ? annTopCap : natTopCap;
      const pct = Math.round(Math.pow(r, isAnnual ? 0.42 : 0.37) * topCap);
      return Math.max(0, Math.min(100, pct));
    };

    const natalPcts = {};
    const annualPcts = {};
    STEM_LIST.forEach(s => {
      const existsInNatal = natEval.stemRaw[s] > 0;
      const existsInAnnual = annEval.stemFinal[s] > 0;
      natalPcts[s] = existsInNatal ? scaleProfilePct(s, natEval.stemFinal[s], maxNatStem, false, true) : 0;
      annualPcts[s] = existsInAnnual ? scaleProfilePct(s, annEval.stemFinal[s], maxAnnStem, true, existsInNatal) : 0;
    });

    // 4. Map Stems to the 10 Profiles relative to Day Master
    const profileResults = TEN_PROFILES.map(prof => {
      const stemChar = STEM_LIST.find(s => getGodRelation(dmStem, s) === prof.godZh) || '甲';
      const stemData = STEM_META[stemChar];
      const isDM = stemChar === dmStem;
      const natalPct = natalPcts[stemChar] || 0;
      const annualPct = annualPcts[stemChar] || 0;

      return {
        ...prof,
        profileNameTh: `${prof.enName} (${prof.godTh})`,
        profileNameEn: `${prof.enName} (${prof.godEn})`,
        stemZh: stemChar,
        stemPinyin: stemData.pinyin,
        isDM: isDM,
        natalPct: natalPct,
        annualPct: annualPct,
        rawNatalScore: natEval.stemFinal[stemChar] || 0
      };
    });

    // Sort profiles descending by Natal percentage, breaking ties by raw Natal Qi then Annual
    profileResults.sort((a, b) => {
      if (b.natalPct !== a.natalPct) return b.natalPct - a.natalPct;
      if (b.rawNatalScore !== a.rawNatalScore) return b.rawNatalScore - a.rawNatalScore;
      return b.annualPct - a.annualPct;
    });

    // 5. Calculate 5 Structures Radar Scores using Blended Element + Month-Command Qi
    const structures = {};
    const rel = ELEMENT_RELATIONS[dmMeta.element];
    const totNatRad = ELEMENTS.reduce((acc, e) => acc + natEval.elemRadarScore[e], 0) || 1;
    const totAnnRad = ELEMENTS.reduce((acc, e) => acc + annEval.elemRadarScore[e], 0) || 1;

    Object.keys(FIVE_STRUCTURES).forEach(key => {
      const struct = FIVE_STRUCTURES[key];
      const elemKey = rel[key] || 'earth';
      const elemLabel = ELEMENT_LABELS[elemKey] || { zh: '土', en: 'EARTH' };
      const shN = natEval.elemRaw[elemKey] > 0 ? (natEval.elemRadarScore[elemKey] / totNatRad) : 0;
      const shA = annEval.elemRadarScore[elemKey] > 0 ? (annEval.elemRadarScore[elemKey] / totAnnRad) : 0;

      const natalScore = shN > 0
        ? Math.max(0, Math.min(100, Math.round(Math.pow(Math.min(1, shN / 0.40), 0.62) * 100)))
        : 0;
      const annualScore = shA > 0
        ? Math.max(0, Math.min(100, Math.round(Math.pow(Math.min(1, shA / 0.38), 0.78) * 100)))
        : 0;

      structures[key] = {
        ...struct,
        nameTh: `${struct.mainNameEn} ${struct.nameZh} (${struct.nameEn})`,
        elementKey: elemKey,
        elementZh: elemLabel.zh,
        elementEn: elemLabel.en,
        natalPct: natalScore,
        annualPct: annualScore
      };
    });

    // Determine Main Structure & Main Profile (Joey Yap rule: Main Profile follows top non-DM profile unless Month Main Qi is DM)
    let mainStructureKey = 'wealth';
    let maxStructNatal = -1;
    Object.keys(structures).forEach(k => {
      if (structures[k].natalPct > maxStructNatal) {
        maxStructNatal = structures[k].natalPct;
        mainStructureKey = k;
      }
    });

    const mainStructure = structures[mainStructureKey];
    const monthMainStem = (BRANCH_HIDDEN_STEMS[monthBranchZh] && BRANCH_HIDDEN_STEMS[monthBranchZh][0])
      ? BRANCH_HIDDEN_STEMS[monthBranchZh][0].stem
      : null;
    const topProf = profileResults[0] || TEN_PROFILES[0];
    const mainProfile = (topProf && topProf.isDM && monthMainStem !== dmStem && profileResults[1])
      ? profileResults[1]
      : topProf;

    return {
      dayMasterStem: dmStem,
      dayMasterPinyin: dmMeta.pinyin,
      dayMasterElement: dmMeta.element,
      annualYear: yr,
      annualPillar: annualPillar,
      luckPillar: activeLuck,
      profiles: profileResults,
      topProfiles: profileResults.slice(0, 5),
      structures: structures,
      axesOrder: ['wealth', 'influence', 'resource', 'companion', 'output'],
      mainStructure: mainStructure,
      mainProfile: {
        ...mainProfile,
        nameTh: `${mainProfile.enName} (${mainProfile.godEn}) ${mainProfile.patternZh}`
      }
    };
  }

  /**
   * Render complete HTML matching the user's reference image
   * @param {HTMLElement|string} container - Element or ID to render inside
   * @param {Object} data - Result from calculateProfilesAndStructures
   */
  function renderStructuresAndProfilesCard(container, data) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el || !data) return;

    const yr = data.annualYear;
    const mainStruct = data.mainStructure;
    const mainProf = data.mainProfile;

    // SVG Pentagon Radar Calculations — Joey Yap Reference Spacing & Proportions
    const cx = 250;
    const cy = 222;
    const maxR = 124;
    const axesOrder = data.axesOrder; // ['wealth', 'influence', 'resource', 'companion', 'output']

    // Coordinates of 5 axes: Top (-90°), Right (-18°), Bottom-Right (54°), Bottom-Left (126°), Top-Left (198°)
    const angles = [-90, -18, 54, 126, 198].map(deg => (deg * Math.PI) / 180);

    // Compute polygon points for a given radius
    const getPentagonPoints = (radius) => {
      return angles.map(a => `${(cx + radius * Math.cos(a)).toFixed(1)},${(cy + radius * Math.sin(a)).toFixed(1)}`).join(' ');
    };

    const getScorePoints = (isAnnual) => {
      return axesOrder.map((key, i) => {
        const val = isAnnual ? data.structures[key].annualPct : data.structures[key].natalPct;
        const r = (val / 100) * maxR;
        const a = angles[i];
        return {
          x: (cx + r * Math.cos(a)).toFixed(1),
          y: (cy + r * Math.sin(a)).toFixed(1)
        };
      });
    };

    const natalPoints = getScorePoints(false);
    const annualPoints = getScorePoints(true);
    const natalPolyStr = natalPoints.map(p => `${p.x},${p.y}`).join(' ');
    const annualPolyStr = annualPoints.map(p => `${p.x},${p.y}`).join(' ');

    // Tick marks & numeric scale markers (20, 40, 60, 80, 100) along ALL 5 spokes
    const tickNumberOffsets = [
      { dx: 8, dy: 3.5, anchor: 'start' },  // 0: Top (-90°) -> right of vertical spoke
      { dx: 0, dy: 14, anchor: 'middle' }, // 1: Top-Right (-18°) -> below spoke
      { dx: -11, dy: 6, anchor: 'end' },    // 2: Bottom-Right (54°) -> left of spoke
      { dx: -11, dy: -2, anchor: 'end' },    // 3: Bottom-Left (126°) -> left/above spoke
      { dx: 0, dy: -8, anchor: 'middle' }  // 4: Top-Left (198°) -> above spoke
    ];

    const ticksAndNumbersHtml = angles.map((a, axisIdx) => {
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      // Perpendicular unit vector for short tick lines
      const px = -sinA * 4.2;
      const py = cosA * 4.2;
      const numOff = tickNumberOffsets[axisIdx];

      return [20, 40, 60, 80, 100].map(v => {
        const r = (v / 100) * maxR;
        const tx = cx + r * cosA;
        const ty = cy + r * sinA;
        const nx = tx + numOff.dx;
        const ny = ty + numOff.dy;
        return `
          <line x1="${(tx - px).toFixed(1)}" y1="${(ty - py).toFixed(1)}" x2="${(tx + px).toFixed(1)}" y2="${(ty + py).toFixed(1)}" stroke="#dfd7be" stroke-width="1.2" />
          <text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="${numOff.anchor}" fill="#9ca3af" font-size="10.5" font-weight="500">${v}</text>
        `;
      }).join('');
    }).join('');

    // Split "Wealth (Manager)" -> title: "Wealth", sub: "(Manager)"
    const splitNameEn = (str) => {
      const m = String(str || '').match(/^([^(]+)\s*(\(.+\))$/);
      return m ? { title: m[1].trim(), sub: m[2].trim() } : { title: str, sub: '' };
    };

    // Exact label layout positions matching Joey Yap's 5 Structures card
    const labelConfigs = [
      { type: 'top', x: 250, badgeY: 22, textY: 72 },  // 0: Top (Wealth)
      { type: 'stack', x: 436, badgeY: 112, textY: 162 }, // 1: Top-Right (Influence)
      { type: 'stack', x: 396, badgeY: 256, textY: 306 }, // 2: Bottom-Right (Resources)
      { type: 'stack', x: 104, badgeY: 256, textY: 306 }, // 3: Bottom-Left (Companion)
      { type: 'stack', x: 64, badgeY: 112, textY: 162 }  // 4: Top-Left (Output)
    ];

    const axisLabelsHtml = axesOrder.map((key, i) => {
      const s = data.structures[key];
      const cfg = labelConfigs[i];
      const parts = splitNameEn(s.nameEn);
      const badgeW = 86;
      const badgeH = 24;

      if (cfg.type === 'top') {
        return `
          <g class="bazi-radar-axis-label">
            <rect x="${cfg.x - badgeW / 2}" y="${cfg.badgeY}" width="${badgeW}" height="${badgeH}" rx="1.5" fill="#7d0a0a" />
            <text x="${cfg.x}" y="${cfg.badgeY + 16.5}" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700" letter-spacing="0.4">
              ${s.elementZh} ${s.elementEn}
            </text>
            <text x="${cfg.x}" y="${cfg.textY}" text-anchor="middle" font-size="15">
              <tspan fill="#6b7280" font-weight="600">${s.nameZh} </tspan><tspan fill="#111827" font-weight="800">${parts.title} </tspan><tspan fill="#6b7280" font-size="13" font-weight="600">${parts.sub}</tspan>
            </text>
          </g>
        `;
      }

      return `
        <g class="bazi-radar-axis-label">
          <rect x="${cfg.x - badgeW / 2}" y="${cfg.badgeY}" width="${badgeW}" height="${badgeH}" rx="1.5" fill="#7d0a0a" />
          <text x="${cfg.x}" y="${cfg.badgeY + 16.5}" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700" letter-spacing="0.4">
            ${s.elementZh} ${s.elementEn}
          </text>
          <text x="${cfg.x}" y="${cfg.textY}" text-anchor="middle" fill="#6b7280" font-size="14.5" font-weight="600">
            ${s.nameZh}
          </text>
          <text x="${cfg.x}" y="${cfg.textY + 20}" text-anchor="middle" fill="#111827" font-size="15.5" font-weight="800">
            ${parts.title}
          </text>
          <text x="${cfg.x}" y="${cfg.textY + 37}" text-anchor="middle" fill="#6b7280" font-size="12.5" font-weight="600">
            ${parts.sub}
          </text>
        </g>
      `;
    }).join('');

    // HTML Output
    const html = `
      <div class="bazi-profiling-dual-card">
        <!-- LEFT COLUMN: 5 STRUCTURES -->
        <div class="bazi-profiling-col bazi-struct-col">
          <div class="bazi-profiling-header-bar">
            <span class="prof-hdr-title">5 STRUCTURES 五型格</span>
          </div>

          <div class="bazi-struct-content-wrap">
            <!-- Legend (Vertical stack at top-left, matching reference) -->
            <div class="bazi-struct-legend-row">
              <div class="prof-legend-item">
                <span class="prof-legend-box box-natal"></span>
                <span class="prof-legend-text legend-natal-txt">Natal</span>
              </div>
              <div class="prof-legend-item">
                <span class="prof-legend-box box-annual"></span>
                <span class="prof-legend-text legend-annual-txt">Annual ${yr}</span>
              </div>
            </div>

            <!-- SVG Radar / Pentagon Chart -->
            <div class="bazi-struct-radar-wrap">
              <svg class="bazi-struct-radar-svg" viewBox="0 0 500 385" preserveAspectRatio="xMidYMid meet">
                <!-- Outer Pentagon Frame Only (clean Joey Yap style) -->
                <polygon points="${getPentagonPoints(maxR)}" fill="none" stroke="#e5dec8" stroke-width="1.6" />

                <!-- 5 Spokes -->
                ${angles.map(a => `
                  <line x1="${cx}" y1="${cy}" x2="${(cx + maxR * Math.cos(a)).toFixed(1)}" y2="${(cy + maxR * Math.sin(a)).toFixed(1)}" stroke="#e5dec8" stroke-width="1.3" />
                `).join('')}

                <!-- Tick Marks & Scale Numbers (20, 40, 60, 80, 100) along all 5 spokes -->
                ${ticksAndNumbersHtml}

                <!-- Data Polygon 1: Natal (Soft Gold-Beige with Dark Dots) -->
                <polygon points="${natalPolyStr}" fill="rgba(222, 212, 178, 0.48)" stroke="#9a8652" stroke-width="1.5" />
                ${natalPoints.map(p => `
                  <circle cx="${p.x}" cy="${p.y}" r="4.3" fill="#111827" />
                `).join('')}

                <!-- Data Polygon 2: Annual (Soft Translucent Plum-Purple with Plum Dots) -->
                <polygon points="${annualPolyStr}" fill="rgba(176, 134, 168, 0.48)" stroke="#8c5f82" stroke-width="1.6" />
                ${annualPoints.map(p => `
                  <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#654560" />
                `).join('')}

                <!-- Axis Labels & Red Element Badges -->
                ${axisLabelsHtml}
              </svg>
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="bazi-profiling-footer-bar">
            <span>Main Structure : ${mainStruct.mainNameEn} ${mainStruct.nameZh}</span>
          </div>
        </div>

        <!-- RIGHT COLUMN: 10 PROFILES STRENGTH CHART -->
        <div class="bazi-profiling-col bazi-prof-col">
          <div class="bazi-profiling-header-bar">
            <span class="prof-hdr-title">10 PROFILES STRENGTH CHART 十神格</span>
          </div>

          <div class="bazi-prof-content-wrap">
            <!-- Table Header Sub-row -->
            <div class="bazi-prof-tbl-header">
              <div class="th-profile-name"></div>
              <div class="th-score-col">Natal</div>
              <div class="th-score-col">Annual ${yr}</div>
            </div>

            <!-- 10 Profile Rows -->
            <div class="bazi-prof-rows-list">
              ${data.profiles.map(p => `
                <div class="bazi-prof-row-item">
                  <div class="prof-name-cell">
                    <div class="prof-stem-badge">
                      <span class="stem-zh">${p.stemZh}</span>
                      <span class="stem-py">${p.stemPinyin}</span>
                    </div>
                    <div class="prof-title-text" title="${p.descTh}">
                      <span class="prof-en-archetype">${p.enName}</span>
                      <span class="prof-god-detail">(${p.godEn}) ${p.patternZh}</span>
                      ${p.isDM ? '<span class="prof-dm-pill" title="ดิถีธาตุประจำตัว (Day Master)">DM</span>' : ''}
                    </div>
                  </div>

                  <!-- Natal Progress Bar -->
                  <div class="prof-bar-cell">
                    <div class="prof-bar-track">
                      <div class="prof-bar-fill bar-natal" style="width: ${p.natalPct}%;">
                        ${p.natalPct > 15 ? `<span class="prof-bar-pct in-bar">${p.natalPct}%</span>` : ''}
                      </div>
                      ${p.natalPct <= 15 ? `<span class="prof-bar-pct out-bar">${p.natalPct}%</span>` : ''}
                    </div>
                  </div>

                  <!-- Annual Progress Bar -->
                  <div class="prof-bar-cell">
                    <div class="prof-bar-track">
                      <div class="prof-bar-fill bar-annual" style="width: ${p.annualPct}%;">
                        ${p.annualPct > 15 ? `<span class="prof-bar-pct in-bar in-annual">${p.annualPct}%</span>` : ''}
                      </div>
                      ${p.annualPct <= 15 ? `<span class="prof-bar-pct out-bar out-annual">${p.annualPct}%</span>` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="bazi-profiling-footer-bar">
            <span>Main Profile : ${mainProf.enName} (${mainProf.godEn}) ${mainProf.patternZh}</span>
          </div>
        </div>
      </div>
    `;

    el.innerHTML = html;
  }

  return {
    TEN_PROFILES,
    FIVE_STRUCTURES,
    calculateProfilesAndStructures,
    calculateProfilesStrength: calculateProfilesAndStructures,
    renderStructuresAndProfilesCard
  };
})();

if (typeof window !== 'undefined') window.BaziProfilesDB = BaziProfilesDB;
if (typeof globalThis !== 'undefined') globalThis.BaziProfilesDB = BaziProfilesDB;
if (typeof module !== 'undefined' && module.exports) module.exports = BaziProfilesDB;
