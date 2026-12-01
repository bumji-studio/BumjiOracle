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
    '子': [{ stem: '癸', weight: 1.0 }],
    '丑': [{ stem: '己', weight: 0.60 }, { stem: '癸', weight: 0.30 }, { stem: '辛', weight: 0.10 }],
    '寅': [{ stem: '甲', weight: 0.60 }, { stem: '丙', weight: 0.30 }, { stem: '戊', weight: 0.10 }],
    '卯': [{ stem: '乙', weight: 1.0 }],
    '辰': [{ stem: '戊', weight: 0.60 }, { stem: '乙', weight: 0.30 }, { stem: '癸', weight: 0.10 }],
    '巳': [{ stem: '丙', weight: 0.60 }, { stem: '庚', weight: 0.30 }, { stem: '戊', weight: 0.10 }],
    '午': [{ stem: '丁', weight: 0.70 }, { stem: '己', weight: 0.30 }],
    '未': [{ stem: '己', weight: 0.60 }, { stem: '丁', weight: 0.30 }, { stem: '乙', weight: 0.10 }],
    '申': [{ stem: '庚', weight: 0.60 }, { stem: '壬', weight: 0.30 }, { stem: '戊', weight: 0.10 }],
    '酉': [{ stem: '辛', weight: 1.0 }],
    '戌': [{ stem: '戊', weight: 0.60 }, { stem: '辛', weight: 0.30 }, { stem: '丁', weight: 0.10 }],
    '亥': [{ stem: '壬', weight: 0.70 }, { stem: '甲', weight: 0.30 }]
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

  // Seasonal Strength Multipliers (旺相休囚死) by Month Branch (月令)
  const MONTH_SEASON_MULT = {
    '寅': { wood: 1.36, fire: 1.18, water: 1.08, earth: 0.84, metal: 0.72 },
    '卯': { wood: 1.38, fire: 1.16, water: 1.08, earth: 0.82, metal: 0.70 },
    '辰': { earth: 1.30, wood: 1.12, metal: 1.14, fire: 0.98, water: 0.90 },
    '巳': { fire: 1.36, earth: 1.18, wood: 1.08, metal: 0.84, water: 0.72 },
    '午': { fire: 1.38, earth: 1.16, wood: 1.08, metal: 0.82, water: 0.70 },
    '未': { earth: 1.30, fire: 1.16, metal: 1.10, wood: 0.92, water: 0.80 },
    '申': { metal: 1.36, water: 1.18, earth: 1.08, wood: 0.84, fire: 0.72 },
    '酉': { metal: 1.38, water: 1.16, earth: 1.08, wood: 0.82, fire: 0.70 },
    '戌': { earth: 1.30, metal: 1.16, water: 1.08, fire: 0.94, wood: 0.82 },
    '亥': { water: 1.36, wood: 1.18, metal: 1.08, fire: 0.84, earth: 0.72 },
    '子': { water: 1.38, wood: 1.16, metal: 1.08, fire: 0.82, earth: 0.70 },
    '丑': { earth: 1.30, water: 1.14, metal: 1.14, wood: 0.88, fire: 0.80 }
  };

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
    { pair: ['午', '未'], elements: ['earth', 'fire'], stems: ['己', '戊', '丁', '丙'] },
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
   * Evaluate Five-Element & Heavenly-Stem Qi Environment
   * Incorporating:
   * - Pillar & Hidden Stem Weights (天干 + 藏干)
   * - Seasonal Strength (旺相休囚死)
   * - Combinations & Interactions (三合 / 三会 / 六合 / 六冲 / 六破)
   * - Five-Element Flow & Classical Mediation (生克制化 + 通关)
   */
  function evaluateQiEnvironment(pillarsList, monthBranchZh, isAnnualMode) {
    const stemRaw = {};
    const stemRevealed = {};
    const stemExtRevealed = {};
    const stemMainQiCount = {};
    const elemRaw = {};

    STEM_LIST.forEach(s => {
      stemRaw[s] = 0;
      stemRevealed[s] = 0;
      stemExtRevealed[s] = 0;
      stemMainQiCount[s] = 0;
    });
    ELEMENTS.forEach(e => { elemRaw[e] = 0; });

    const branches = [];

    pillarsList.forEach(p => {
      if (!p) return;
      const sChar = p.stem;
      const bChar = p.branch;
      const sW = p.stemWeight || 12;
      const bW = p.branchWeight || 14;
      const isExt = p.role === 'luck' || p.role === 'annual';

      if (sChar && STEM_META[sChar]) {
        stemRaw[sChar] += sW;
        stemRevealed[sChar] += sW;
        if (isExt) stemExtRevealed[sChar] += sW;
        elemRaw[STEM_META[sChar].element] += sW;
      }
      if (bChar && BRANCH_HIDDEN_STEMS[bChar]) {
        branches.push({ branch: bChar, role: p.role, weight: bW });
        BRANCH_HIDDEN_STEMS[bChar].forEach((h, idx) => {
          const val = bW * h.weight;
          stemRaw[h.stem] += val;
          if (idx === 0) stemMainQiCount[h.stem] += 1;
          elemRaw[STEM_META[h.stem].element] += val;
        });
      }
    });

    const branchSet = new Set(branches.map(b => b.branch));
    const branchCount = {};
    branches.forEach(b => { branchCount[b.branch] = (branchCount[b.branch] || 0) + 1; });

    const elemComboBonus = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    const stemComboBonus = {};
    const stemPenalty = {};
    STEM_LIST.forEach(s => {
      stemComboBonus[s] = 0;
      stemPenalty[s] = 1.0;
    });

    // External Six Harmonies & Destructions (Luck/Annual interacting with Natal)
    const distractedBranches = new Set();
    if (isAnnualMode) {
      const extBranches = branches.filter(b => b.role === 'luck' || b.role === 'annual').map(b => b.branch);
      const natBranches = branches.filter(b => b.role !== 'luck' && b.role !== 'annual').map(b => b.branch);

      SIX_HARMONY.forEach(h => {
        const [a, b] = h.pair;
        if ((extBranches.includes(a) && natBranches.includes(b)) || (extBranches.includes(b) && natBranches.includes(a))) {
          const extCount = extBranches.filter(x => x === a || x === b).length;
          const mult = 1 + (extCount - 1) * 0.65;
          h.elements.forEach((el, idx) => {
            elemComboBonus[el] += (idx === 0 ? 20 : 18) * mult;
          });
          h.stems.forEach((st, idx) => {
            stemComboBonus[st] += (idx < 2 ? 9 : 6) * mult;
          });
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
            stemPenalty[hitHidden[0].stem] *= Math.pow(0.84, extHits);
          }
        }
      });
    }

    // Three Harmony (三合)
    THREE_HARMONY.forEach(th => {
      const present = th.branches.filter(b => branchSet.has(b));
      if (present.length === 3) {
        const pulled = present.some(b => distractedBranches.has(b));
        const bonus = pulled ? 10 : 22;
        elemComboBonus[th.element] += bonus;
        stemComboBonus[th.stems[0]] += bonus * 0.45;
        stemComboBonus[th.stems[1]] += bonus * 0.42;
      } else if (present.length === 2 && present.includes(th.branches[1])) {
        elemComboBonus[th.element] += 9;
        stemComboBonus[th.stems[0]] += 4;
        stemComboBonus[th.stems[1]] += 4;
      }
    });

    // Three Meetings / Directional (三会)
    THREE_MEETINGS.forEach(tm => {
      const present = tm.branches.filter(b => branchSet.has(b));
      if (present.length === 3) {
        elemComboBonus[tm.element] += 26;
        stemComboBonus[tm.stems[0]] += 12;
        stemComboBonus[tm.stems[1]] += 12;
      }
    });

    // Six Harmony (六合) inside chart
    SIX_HARMONY.forEach(h => {
      const [a, b] = h.pair;
      if (branchSet.has(a) && branchSet.has(b)) {
        const pairs = Math.min(branchCount[a] || 0, branchCount[b] || 0);
        h.elements.forEach((el, idx) => {
          elemComboBonus[el] += (idx === 0 ? 10 : 6) * pairs;
        });
        h.stems.forEach((st, idx) => {
          stemComboBonus[st] += (idx < 2 ? 5 : 3) * pairs;
        });
      }
    });

    // Six Clashes (六冲)
    const elemClashFactor = { wood: 1, fire: 1, earth: 1, metal: 1, water: 1 };
    SIX_CLASHES.forEach(([a, b]) => {
      if (branchSet.has(a) && branchSet.has(b)) {
        const elA = BRANCH_ELEMENT[a];
        const elB = BRANCH_ELEMENT[b];
        if (ELEMENT_CTRL[elA] === elB) {
          elemClashFactor[elB] *= 0.76;
          elemClashFactor[elA] *= 0.92;
        } else if (ELEMENT_CTRL[elB] === elA) {
          elemClashFactor[elA] *= 0.76;
          elemClashFactor[elB] *= 0.92;
        } else {
          elemClashFactor[elA] *= 0.88;
          elemClashFactor[elB] *= 0.88;
        }
      }
    });

    // Seasonal Strength (旺相休囚死)
    const seasonMult = MONTH_SEASON_MULT[monthBranchZh] || { wood: 1, fire: 1, earth: 1, metal: 1, water: 1 };
    const elemAfterSeason = {};
    ELEMENTS.forEach(el => {
      const base = elemRaw[el] + elemComboBonus[el];
      if (base <= 0) {
        elemAfterSeason[el] = 0;
      } else {
        const mult = isAnnualMode ? (1 + (seasonMult[el] - 1) * 0.40) : seasonMult[el];
        elemAfterSeason[el] = base * mult * elemClashFactor[el];
      }
    });

    // Multiplicative Five-Element Flow & Classical Mediation (生克制化 + 通关)
    const totalQi = ELEMENTS.reduce((acc, el) => acc + elemAfterSeason[el], 0) || 1;
    const elemFinal = {};
    ELEMENTS.forEach(el => {
      const self = elemAfterSeason[el];
      if (self <= 0) {
        elemFinal[el] = 0;
        return;
      }
      const motherShare = (elemAfterSeason[ELEMENT_MOTHER[el]] || 0) / totalQi;
      const childShare = (elemAfterSeason[ELEMENT_GEN[el]] || 0) / totalQi;
      const ctrlShare = (elemAfterSeason[ELEMENT_CTRL_BY[el]] || 0) / totalQi;
      const targetShare = (elemAfterSeason[ELEMENT_CTRL[el]] || 0) / totalQi;

      // Classical Mediation (通关): Strong Mother bridges Controller's attack into Generation
      const mediationRatio = Math.min(0.85, motherShare * 2.4);
      const effectiveCtrlShare = ctrlShare * (1 - mediationRatio);

      const genBoost = 1 + motherShare * (isAnnualMode ? 0.95 : 0.30);
      const drainFactor = Math.max(0.58, 1 - childShare * (isAnnualMode ? 0.62 : 0.14));
      const ctrlFactor = Math.max(0.24, 1 - effectiveCtrlShare * (isAnnualMode ? 1.65 : 0.25));
      const exhaustFactor = Math.max(0.75, 1 - targetShare * (isAnnualMode ? 0.38 : 0.10));

      elemFinal[el] = self * genBoost * drainFactor * ctrlFactor * exhaustFactor;
    });

    // Stem final scores: Element Qi + Individual Stem Prominence (主气 + 透干)
    const stemFinal = {};
    STEM_LIST.forEach(s => {
      const el = STEM_META[s].element;
      const rawS = stemRaw[s] + stemComboBonus[s];
      const siblingStem = STEM_LIST.find(x => x !== s && STEM_META[x].element === el);
      const rawSib = (stemRaw[siblingStem] || 0) + (stemComboBonus[siblingStem] || 0);
      const pairTotal = Math.max(rawS + rawSib, 1);
      const shareOfPair = rawS / pairTotal;

      const mainQiBoost = stemMainQiCount[s] > 0 ? 0.16 : 0;
      const revealedBonus = stemRevealed[s] > 0 ? 0.08 : 0;
      const extRevealBoost = (isAnnualMode && stemExtRevealed[s] > 0) ? 0.14 : 0;
      const prominenceFactor = (0.76 + shareOfPair * 0.15 + mainQiBoost + revealedBonus + extRevealBoost) * stemPenalty[s];
      stemFinal[s] = elemFinal[el] * prominenceFactor;
    });

    return { stemRaw, stemFinal, elemRaw, elemFinal };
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
      extractPillar('year', chart.pillars.year, 10, 16),
      extractPillar('month', chart.pillars.month, 14, 26),
      extractPillar('day', chart.pillars.day, 12, 18),
      extractPillar('hour', chart.pillars.hour, 10, 18)
    ].filter(Boolean);

    const natEval = evaluateQiEnvironment(natalList, monthBranchZh, false);

    // 2. Evaluate Annual Qi Environment = Natal + Current 10-Year Luck Pillar (大运) + Annual Pillar (流年)
    const annualList = [
      extractPillar('year', chart.pillars.year, 9, 14),
      extractPillar('month', chart.pillars.month, 13, 23),
      extractPillar('day', chart.pillars.day, 11, 16),
      extractPillar('hour', chart.pillars.hour, 9, 14),
      activeLuck ? { role: 'luck', stem: activeLuck.stemZh, branch: activeLuck.branchZh, stemWeight: 20, branchWeight: 24 } : null,
      annualPillar ? { role: 'annual', stem: annualPillar.stemZh, branch: annualPillar.branchZh, stemWeight: 20, branchWeight: 24 } : null
    ].filter(Boolean);

    const annEval = evaluateQiEnvironment(annualList, monthBranchZh, true);

    // 3. Normalize 10 Profiles (Joey Yap Rule: Stems absent in Natal stay strictly 0% in both Natal & Annual)
    const presentStems = STEM_LIST.filter(s => natEval.stemRaw[s] > 0);
    const maxNatStem = Math.max(...presentStems.map(s => natEval.stemFinal[s]), 1);
    const maxAnnStem = Math.max(...presentStems.map(s => annEval.stemFinal[s]), 1);

    const scaleProfilePct = (val, maxVal, isAnnual) => {
      if (val <= 0) return 0;
      const r = Math.min(1, val / maxVal);
      const pct = Math.round(Math.pow(r, isAnnual ? 0.44 : 0.40) * 100);
      return Math.max(0, Math.min(100, pct));
    };

    const natalPcts = {};
    const annualPcts = {};
    STEM_LIST.forEach(s => {
      const existsInNatal = natEval.stemRaw[s] > 0;
      natalPcts[s] = existsInNatal ? scaleProfilePct(natEval.stemFinal[s], maxNatStem, false) : 0;
      annualPcts[s] = existsInNatal ? scaleProfilePct(annEval.stemFinal[s], maxAnnStem, true) : 0;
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

    // Sort profiles descending by Natal percentage, breaking ties by raw Natal Qi
    profileResults.sort((a, b) => {
      if (b.natalPct !== a.natalPct) return b.natalPct - a.natalPct;
      return b.rawNatalScore - a.rawNatalScore;
    });

    // 5. Calculate 5 Structures Radar Scores directly from 5-Element Qi Environment
    const presentEls = ELEMENTS.filter(e => natEval.elemRaw[e] > 0);
    const maxNatEl = Math.max(...presentEls.map(e => natEval.elemFinal[e]), 1);
    const maxAnnEl = Math.max(...presentEls.map(e => annEval.elemFinal[e]), 1);

    const structures = {};
    const rel = ELEMENT_RELATIONS[dmMeta.element];

    Object.keys(FIVE_STRUCTURES).forEach(key => {
      const struct = FIVE_STRUCTURES[key];
      const elemKey = rel[key] || 'earth';
      const elemLabel = ELEMENT_LABELS[elemKey] || { zh: '土', en: 'EARTH' };
      const existsInNatal = natEval.elemRaw[elemKey] > 0;

      const natalScore = existsInNatal
        ? Math.max(0, Math.min(100, Math.round(Math.pow(Math.min(1, natEval.elemFinal[elemKey] / maxNatEl), 0.54) * 100)))
        : 0;
      const annualScore = existsInNatal
        ? Math.max(0, Math.min(100, Math.round(Math.pow(Math.min(1, annEval.elemFinal[elemKey] / maxAnnEl), 0.62) * 100)))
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

    // Determine Main Structure & Main Profile
    let mainStructureKey = 'wealth';
    let maxStructNatal = -1;
    Object.keys(structures).forEach(k => {
      if (structures[k].natalPct > maxStructNatal) {
        maxStructNatal = structures[k].natalPct;
        mainStructureKey = k;
      }
    });

    const mainStructure = structures[mainStructureKey];
    const mainProfile = profileResults[0] || TEN_PROFILES[0];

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

    // SVG Pentagon Radar Calculations (cx: 190, cy: 175, r: 95)
    const cx = 190;
    const cy = 175;
    const maxR = 95;
    const axesOrder = data.axesOrder; // ['wealth', 'influence', 'resource', 'companion', 'output']

    // Coordinates of 5 axes: Top (-90°), Right (-18°), Bottom-Right (54°), Bottom-Left (126°), Top-Left (198°)
    const angles = [-90, -18, 54, 126, 198].map(deg => (deg * Math.PI) / 180);

    // Compute polygon points for a given radius or percentages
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

    // Axis label positions (offset slightly further than maxR)
    const labelOffsets = [
      { x: 0, y: -24 },   // 0: Top (Wealth)
      { x: 26, y: -4 },   // 1: Right (Influence)
      { x: 20, y: 22 },   // 2: Bottom-Right (Resource)
      { x: -20, y: 22 },  // 3: Bottom-Left (Companion)
      { x: -26, y: -4 }   // 4: Top-Left (Output)
    ];

    const axisLabelsHtml = axesOrder.map((key, i) => {
      const s = data.structures[key];
      const a = angles[i];
      const labelR = maxR + 24;
      const lx = cx + labelR * Math.cos(a) + labelOffsets[i].x;
      const ly = cy + labelR * Math.sin(a) + labelOffsets[i].y;

      let textAnchor = 'middle';
      if (i === 1 || i === 2) textAnchor = 'start';
      if (i === 3 || i === 4) textAnchor = 'end';

      return `
        <g class="bazi-radar-axis-label" transform="translate(${lx}, ${ly})">
          <!-- Red Element Badge -->
          <rect x="${textAnchor === 'middle' ? -34 : (textAnchor === 'end' ? -68 : 0)}" y="-26" width="68" height="18" rx="3" fill="#881c24" />
          <text x="${textAnchor === 'middle' ? 0 : (textAnchor === 'end' ? -34 : 34)}" y="-13" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" letter-spacing="0.5">
            ${s.elementZh} ${s.elementEn}
          </text>
          <!-- Structure Name -->
          <text x="${textAnchor === 'middle' ? 0 : (textAnchor === 'end' ? 0 : 0)}" y="-1" text-anchor="${textAnchor}" fill="#0f172a" font-size="12" font-weight="800">
            ${s.nameZh}
          </text>
          <text x="${textAnchor === 'middle' ? 0 : (textAnchor === 'end' ? 0 : 0)}" y="13" text-anchor="${textAnchor}" fill="#334155" font-size="10.5" font-weight="700">
            ${s.nameEn}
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
            <!-- Legend -->
            <div class="bazi-struct-legend-row">
              <div class="prof-legend-item">
                <span class="prof-legend-box box-natal"></span>
                <span class="prof-legend-text">Natal</span>
              </div>
              <div class="prof-legend-item">
                <span class="prof-legend-box box-annual"></span>
                <span class="prof-legend-text">Annual ${yr}</span>
              </div>
            </div>

            <!-- SVG Radar / Pentagon Chart -->
            <div class="bazi-struct-radar-wrap">
              <svg class="bazi-struct-radar-svg" viewBox="0 0 380 340" preserveAspectRatio="xMidYMid meet">
                <!-- Background Grid Rings (20, 40, 60, 80, 100) -->
                ${[0.2, 0.4, 0.6, 0.8, 1.0].map(ratio => `
                  <polygon points="${getPentagonPoints(maxR * ratio)}" fill="none" stroke="#e2e8f0" stroke-width="1.2" />
                `).join('')}

                <!-- Spokes -->
                ${angles.map(a => `
                  <line x1="${cx}" y1="${cy}" x2="${(cx + maxR * Math.cos(a)).toFixed(1)}" y2="${(cy + maxR * Math.sin(a)).toFixed(1)}" stroke="#e2e8f0" stroke-width="1.2" />
                `).join('')}

                <!-- Grid Value Markers (20, 40, 60, 80, 100) -->
                ${[20, 40, 60, 80, 100].map(v => {
                  const yPos = cy - (v / 100) * maxR;
                  return `<text x="${cx + 4}" y="${yPos - 2}" fill="#94a3b8" font-size="8.5" font-weight="600">${v}</text>`;
                }).join('')}

                <!-- Data Polygon 1: Natal (Goldish Beige) -->
                <polygon points="${natalPolyStr}" fill="rgba(202, 166, 98, 0.42)" stroke="#b59344" stroke-width="2.4" />
                ${natalPoints.map(p => `
                  <circle cx="${p.x}" cy="${p.y}" r="4" fill="#b59344" stroke="#ffffff" stroke-width="1.5" />
                `).join('')}

                <!-- Data Polygon 2: Annual (Deep Maroon) -->
                <polygon points="${annualPolyStr}" fill="rgba(136, 28, 36, 0.48)" stroke="#881c24" stroke-width="2.4" />
                ${annualPoints.map(p => `
                  <circle cx="${p.x}" cy="${p.y}" r="4" fill="#881c24" stroke="#ffffff" stroke-width="1.5" />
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
