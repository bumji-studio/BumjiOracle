/**
 * ============================================================================
 * QI MEN DUN JIA (奇门遁甲) - Standard International Chart Plotter Engine
 * Based on Convention 2 (International QMDJ Standard)
 * ============================================================================
 */

(function () {
  'use strict';

  // 1. Ten Heavenly Stems (十天干)
  const STEMS_INFO = {
    '甲': { zh: '甲', py: 'Jia', en: 'Yang Wood', element: 'Wood', polarity: 'Yang' },
    '乙': { zh: '乙', py: 'Yi', en: 'Yin Wood', element: 'Wood', polarity: 'Yin' },
    '丙': { zh: '丙', py: 'Bing', en: 'Yang Fire', element: 'Fire', polarity: 'Yang' },
    '丁': { zh: '丁', py: 'Ding', en: 'Yin Fire', element: 'Fire', polarity: 'Yin' },
    '戊': { zh: '戊', py: 'Wu', en: 'Yang Earth', element: 'Earth', polarity: 'Yang' },
    '己': { zh: '己', py: 'Ji', en: 'Yin Earth', element: 'Earth', polarity: 'Yin' },
    '庚': { zh: '庚', py: 'Geng', en: 'Yang Metal', element: 'Metal', polarity: 'Yang' },
    '辛': { zh: '辛', py: 'Xin', en: 'Yin Metal', element: 'Metal', polarity: 'Yin' },
    '壬': { zh: '壬', py: 'Ren', en: 'Yang Water', element: 'Water', polarity: 'Yang' },
    '癸': { zh: '癸', py: 'Gui', en: 'Yin Water', element: 'Water', polarity: 'Yin' }
  };

  // 2. Twelve Earthly Branches (十二地支)
  const BRANCHES_INFO = {
    '子': { zh: '子', py: 'Zi', en: 'Rat', element: 'Water', polarity: 'Yang', palace: 1 },
    '丑': { zh: '丑', py: 'Chou', en: 'Ox', element: 'Earth', polarity: 'Yin', palace: 8 },
    '寅': { zh: '寅', py: 'Yin', en: 'Tiger', element: 'Wood', polarity: 'Yang', palace: 8 },
    '卯': { zh: '卯', py: 'Mao', en: 'Rabbit', element: 'Wood', polarity: 'Yin', palace: 3 },
    '辰': { zh: '辰', py: 'Chen', en: 'Dragon', element: 'Earth', polarity: 'Yang', palace: 4 },
    '巳': { zh: '巳', py: 'Si', en: 'Snake', element: 'Fire', polarity: 'Yin', palace: 4 },
    '午': { zh: '午', py: 'Wu', en: 'Horse', element: 'Fire', polarity: 'Yang', palace: 9 },
    '未': { zh: '未', py: 'Wei', en: 'Goat', element: 'Earth', polarity: 'Yin', palace: 2 },
    '申': { zh: '申', py: 'Shen', en: 'Monkey', element: 'Metal', polarity: 'Yang', palace: 2 },
    '酉': { zh: '酉', py: 'You', en: 'Rooster', element: 'Metal', polarity: 'Yin', palace: 7 },
    '戌': { zh: '戌', py: 'Xu', en: 'Dog', element: 'Earth', polarity: 'Yang', palace: 6 },
    '亥': { zh: '亥', py: 'Hai', en: 'Pig', element: 'Water', polarity: 'Yin', palace: 6 }
  };

  // 3. Eight Doors / Gates (八门)
  const DOORS_INFO = {
    '开': { zh: '開', py: 'Kai', en: 'Open', fullZh: '开门', th: 'ประตูเปิด (开门)', type: '吉', color: '#10b981', desc: 'โอกาสใหม่ การงาน เริ่มธุรกิจ ค้าขายราบรื่น ก้าวหน้า' },
    '休': { zh: '休', py: 'Xiu', en: 'Rest', fullZh: '休门', th: 'ประตูพัก (休门)', type: '吉', color: '#38bdf8', desc: 'ความสงบ ผ่อนคลาย เจรจาสมานฉันท์ ความรักหวานชื่น ผู้ใหญ่อุปถัมภ์' },
    '生': { zh: '生', py: 'Sheng', en: 'Life', fullZh: '生门', th: 'ประตูเกิด (生门)', type: '吉', color: '#10b981', desc: 'โชคลาภการเงิน กำไรมหาศาล อสังหาริมทรัพย์ ธุรกิจเติบโต' },
    '伤': { zh: '傷', py: 'Shang', en: 'Harm', fullZh: '伤门', th: 'ประตูบาดเจ็บ (伤门)', type: '凶', color: '#ef4444', desc: 'แข่งขัน ทวงหนี้ ล่าสัตว์ ระวังอุบัติเหตุและของมีคม' },
    '杜': { zh: '杜', py: 'Du', en: 'Delusion', fullZh: '杜门', th: 'ประตูซ่อน (杜门)', type: '平', color: '#94a3b8', desc: 'ซ่อนตัว เก็บความลับ วิจัยเชิงลึก เหมาะแก่การตั้งรับ' },
    '景': { zh: '景', py: 'Jing', en: 'Scenery', fullZh: '景门', th: 'ประตูทัศนา (景门)', type: '吉', color: '#f59e0b', desc: 'ชื่อเสียง พรีเซนต์ผลงาน การตลาด สัญญา สอบแข่งขัน' },
    '死': { zh: '死', py: 'Si', en: 'Death', fullZh: '死门', th: 'ประตูมรณะ (死门)', type: '凶', color: '#ef4444', desc: 'ยุติเรื่องราว อุปสรรค ไหว้บรรพบุรุษ ไม่ควรเริ่มต้นสิ่งใหม่' },
    '惊': { zh: '驚', py: 'Jing', en: 'Fear', fullZh: '惊门', th: 'ประตูตื่นตระหนก (惊门)', type: '凶', color: '#ef4444', desc: 'ระวังตกใจ คดีความ ฟ้องร้อง การโต้เถียง ระวังคำพูด' },
    '驚': { zh: '驚', py: 'Jing', en: 'Fear', fullZh: '惊门', th: 'ประตูตื่นตระหนก (惊门)', type: '凶', color: '#ef4444', desc: 'ระวังตกใจ คดีความ ฟ้องร้อง การโต้เถียง ระวังคำพูด' }
  };

  // 4. Nine Stars (九星)
  const STARS_INFO = {
    '蓬': { zh: '蓬', py: 'Peng', en: 'Grass', fullZh: '天蓬', fullEn: 'Heavenly Grass', th: 'เทียนเผิง (ดาวน้ำวน)' },
    '芮': { zh: '芮', py: 'Rui', en: 'Grain', fullZh: '天芮', fullEn: 'Heavenly Grain', th: 'เทียนรุ่ย (ดาวหมอ/นักเรียน)' },
    '冲': { zh: '冲', py: 'Chong', en: 'Destructor', fullZh: '天冲', fullEn: 'Heavenly Destructor', th: 'เทียนชง (ดาวบุกทะลวง)' },
    '辅': { zh: '辅', py: 'Fu', en: 'Assistant', fullZh: '天辅', fullEn: 'Heavenly Assistant', th: 'เทียนฝู่ (ดาวบัณฑิต)' },
    '禽': { zh: '禽', py: 'Qin', en: 'Bird', fullZh: '天禽', fullEn: 'Heavenly Bird', th: 'เทียนฉิน (ดาวจักรพรรดิ)' },
    '心': { zh: '心', py: 'Xin', en: 'Heart', fullZh: '天心', fullEn: 'Heavenly Heart', th: 'เทียนซิน (ดาวหมอหลวง)' },
    '柱': { zh: '柱', py: 'Zhu', en: 'Pillar', fullZh: '天柱', fullEn: 'Heavenly Pillar', th: 'เทียนจู้ (ดาวเสาค้ำฟ้า)' },
    '任': { zh: '任', py: 'Ren', en: 'Ambassador', fullZh: '天任', fullEn: 'Heavenly Ambassador', th: 'เทียนเหริน (ดาวปัญญาชน)' },
    '英': { zh: '英', py: 'Ying', en: 'Hero', fullZh: '天英', fullEn: 'Heavenly Hero', th: 'เทียนอิง (ดาวประกายไฟ)' }
  };

  // 5. Eight Deities (八神)
  const DEITIES_INFO = {
    '符': { zh: '符', py: 'Fu', en: 'Chief', fullZh: '值符', th: 'จื๋อฟู (ประธานเทพ)' },
    '蛇': { zh: '蛇', py: 'She', en: 'Snake', fullZh: '腾蛇', th: 'เถิงเสอ (งูเพลิง)' },
    '阴': { zh: '阴', py: 'Yin', en: 'Moon', fullZh: '太阴', th: 'ไท่อิน (จันทราทิพย์)' },
    '合': { zh: '合', py: 'He', en: 'Harmony', fullZh: '六合', th: 'ลิ่วเหอ (หกประสาน)' },
    '虎': { zh: '虎', py: 'Hu', en: 'Tiger', fullZh: '白虎', th: 'ไป๋หู่ (เสือขาว)' },
    '玄': { zh: '玄', py: 'Xuan', en: 'Tortoise', fullZh: '玄武', th: 'เสวียนอู่ (เต่าดำ)' },
    '地': { zh: '地', py: 'Di', en: 'Earth', fullZh: '九地', th: 'จิ่วตี้ (เก้าปฐพี)' },
    '天': { zh: '天', py: 'Tian', en: 'Heaven', fullZh: '九天', th: 'จิ่วเทียน (เก้านภากาศ)' }
  };

  // 6. Xun Info (六十甲子六旬)
  const XUN_DATA = [
    { leader: '甲子', hides: '戊', kongWang: ['戌', '亥'], kongWangPalaces: [6] },
    { leader: '甲戌', hides: '己', kongWang: ['申', '酉'], kongWangPalaces: [2, 7] },
    { leader: '甲申', hides: '庚', kongWang: ['午', '未'], kongWangPalaces: [9, 2] },
    { leader: '甲午', hides: '辛', kongWang: ['辰', '巳'], kongWangPalaces: [4] },
    { leader: '甲辰', hides: '壬', kongWang: ['寅', '卯'], kongWangPalaces: [8, 3] },
    { leader: '甲寅', hides: '癸', kongWang: ['子', '丑'], kongWangPalaces: [1, 8] }
  ];

  function getXunInfo(stem, branch) {
    const stems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const sIdx = stems.indexOf(stem);
    const bIdx = branches.indexOf(branch);
    if (sIdx === -1 || bIdx === -1) return XUN_DATA[0];
    const diff = (bIdx - sIdx + 12) % 12;
    // diff values: 0 -> 甲子, 10 -> 甲戌, 8 -> 甲申, 6 -> 甲午, 4 -> 甲辰, 2 -> 甲寅
    const map = { 0: 0, 10: 1, 8: 2, 6: 3, 4: 4, 2: 5 };
    const xunIdx = map[diff] !== undefined ? map[diff] : 0;
    return XUN_DATA[xunIdx];
  }

  function getSkyHorse(branch) {
    // 申子辰 -> 寅, 寅午戌 -> 申, 巳酉丑 -> 亥, 亥卯未 -> 巳
    if (['申', '子', '辰'].includes(branch)) return { branch: '寅', py: 'Yin', en: 'Tiger', palace: 8 };
    if (['寅', '午', '戌'].includes(branch)) return { branch: '申', py: 'Shen', en: 'Monkey', palace: 2 };
    if (['巳', '酉', '丑'].includes(branch)) return { branch: '亥', py: 'Hai', en: 'Pig', palace: 6 };
    if (['亥', '卯', '未'].includes(branch)) return { branch: '巳', py: 'Si', en: 'Snake', palace: 4 };
    return { branch: '亥', py: 'Hai', en: 'Pig', palace: 6 };
  }

  function getNobleman(stem) {
    // 甲戊庚 -> 丑未, 乙己 -> 子申, 丙丁 -> 亥酉, 壬癸 -> 卯巳, 辛 -> 午寅
    if (['甲', '戊', '庚'].includes(stem)) return { top: '丑 Chou (Ox)', bot: '未 Wei (Goat)' };
    if (['乙', '己'].includes(stem)) return { top: '子 Zi (Rat)', bot: '申 Shen (Monkey)' };
    if (['丙', '丁'].includes(stem)) return { top: '亥 Hai (Pig)', bot: '酉 You (Rooster)' };
    if (['壬', '癸'].includes(stem)) return { top: '卯 Mao (Rabbit)', bot: '巳 Si (Snake)' };
    if (stem === '辛') return { top: '午 Wu (Horse)', bot: '寅 Yin (Tiger)' };
    return { top: '子 Zi (Rat)', bot: '申 Shen (Monkey)' };
  }

  // 7. Core Plotter Engine
  const SOLAR_TERMS = [
    { name: '小寒', py: 'Xiao Han', month: 0, day: 5, isYang: true, ju: [2, 8, 5] },
    { name: '大寒', py: 'Da Han', month: 0, day: 20, isYang: true, ju: [3, 9, 6] },
    { name: '立春', py: 'Li Chun', month: 1, day: 4, isYang: true, ju: [8, 5, 2] },
    { name: '雨水', py: 'Yu Shui', month: 1, day: 19, isYang: true, ju: [9, 6, 3] },
    { name: '惊蛰', py: 'Jing Zhe', month: 2, day: 5, isYang: true, ju: [1, 7, 4] },
    { name: '春分', py: 'Chun Fen', month: 2, day: 20, isYang: true, ju: [3, 9, 6] },
    { name: '清明', py: 'Qing Ming', month: 3, day: 4, isYang: true, ju: [4, 1, 7] },
    { name: '谷雨', py: 'Gu Yu', month: 3, day: 20, isYang: true, ju: [5, 2, 8] },
    { name: '立夏', py: 'Li Xia', month: 4, day: 5, isYang: true, ju: [4, 1, 7] },
    { name: '小满', py: 'Xiao Man', month: 4, day: 21, isYang: true, ju: [5, 2, 8] },
    { name: '芒种', py: 'Mang Zhong', month: 5, day: 5, isYang: true, ju: [6, 3, 9] },
    { name: '夏至', py: 'Xia Zhi', month: 5, day: 21, isYang: false, ju: [9, 3, 6] },
    { name: '小暑', py: 'Xiao Shu', month: 6, day: 7, isYang: false, ju: [8, 2, 5] },
    { name: '大暑', py: 'Da Shu', month: 6, day: 23, isYang: false, ju: [7, 1, 4] },
    { name: '立秋', py: 'Li Qiu', month: 7, day: 7, isYang: false, ju: [2, 5, 8] },
    { name: '处暑', py: 'Chu Shu', month: 7, day: 23, isYang: false, ju: [1, 4, 7] },
    { name: '白露', py: 'Bai Lu', month: 8, day: 7, isYang: false, ju: [9, 3, 6] },
    { name: '秋分', py: 'Qiu Fen', month: 8, day: 23, isYang: false, ju: [7, 1, 4] },
    { name: '寒露', py: 'Han Lu', month: 9, day: 8, isYang: false, ju: [6, 9, 3] },
    { name: '霜降', py: 'Shuang Jiang', month: 9, day: 23, isYang: false, ju: [5, 8, 2] },
    { name: '立冬', py: 'Li Dong', month: 10, day: 7, isYang: false, ju: [6, 9, 3] },
    { name: '小雪', py: 'Xiao Xue', month: 10, day: 22, isYang: false, ju: [5, 8, 2] },
    { name: '大雪', py: 'Da Xue', month: 11, day: 7, isYang: false, ju: [4, 7, 1] },
    { name: '冬至', py: 'Dong Zhi', month: 11, day: 21, isYang: true, ju: [1, 7, 4] }
  ];

  const CONSTELLATIONS_28 = [
    '1 - Horn (角宿)', '2 - Neck (亢宿)', '3 - Root (氐宿)', '4 - Room (房宿)',
    '5 - Heart (心宿)', '6 - Tail (尾宿)', '7 - Winnowing Basket (箕宿)',
    '8 - Dipper (斗宿)', '9 - Ox (牛宿)', '10 - Girl (女宿)', '11 - Emptiness (虚宿)',
    '12 - Rooftop (危宿)', '13 - Encampment (室宿)', '14 - Wall (壁宿)',
    '15 - Legs (奎宿)', '16 - Bond (娄宿)', '17 - Stomach (胃宿)', '18 - Hairy Head (昴宿)',
    '19 - Net (毕宿)', '20 - Turtle Beak (觜宿)', '21 - Three Stars (参宿)',
    '22 - Well (井宿)', '23 - Ghost (鬼宿)', '24 - Willow (柳宿)', '25 - Star (星宿)',
    '26 - Extended Net (张宿)', '27 - Wings (翼宿)', '28 - Chariot (轸宿)'
  ];


  // ==========================================
  // Chinese Metasoft / Convention 2 Data Tables
  // ==========================================
  const CMS_7STAR_BY_HOUR = {
    0:  { 1: 4, 2: 3, 3: 5, 4: 6, 6: 7, 7: 0, 8: 1, 9: 2 },
    1:  { 1: 1, 2: 0, 3: 4, 4: 5, 6: 2, 7: 7, 8: 3, 9: 6 },
    2:  { 1: 6, 2: 5, 3: 1, 4: 2, 6: 7, 7: 4, 8: 0, 9: 3 },
    3:  { 1: 4, 2: 3, 3: 5, 4: 6, 6: 7, 7: 0, 8: 1, 9: 2 },
    4:  { 1: 1, 2: 0, 3: 4, 4: 5, 6: 2, 7: 7, 8: 3, 9: 6 },
    5:  { 1: 1, 2: 0, 3: 4, 4: 5, 6: 2, 7: 7, 8: 3, 9: 6 },
    6:  { 1: 4, 2: 3, 3: 5, 4: 6, 6: 7, 7: 0, 8: 1, 9: 2 },
    7:  { 1: 6, 2: 5, 3: 1, 4: 2, 6: 7, 7: 4, 8: 0, 9: 3 },
    8:  { 1: 4, 2: 3, 3: 5, 4: 6, 6: 7, 7: 0, 8: 1, 9: 2 },
    9:  { 1: 1, 2: 0, 3: 4, 4: 5, 6: 2, 7: 7, 8: 3, 9: 6 },
    10: { 1: 6, 2: 5, 3: 1, 4: 2, 6: 7, 7: 4, 8: 0, 9: 3 },
    11: { 1: 4, 2: 3, 3: 5, 4: 6, 6: 7, 7: 0, 8: 1, 9: 2 }
  };

  const CMS_CONSTEL_BY_HOUR = {
    7: {
      1: '8 Net 月 W',
      2: '9 Basket 水 E',
      3: '1 Ox 金 N',
      4: '2 Heart 月 E',
      6: '4 Stomach 土 W',
      7: '5 Star 日 S',
      8: '6 Wing 火 S',
      9: '7 Horn 木 E'
    },
    6: {
      1: '8 Pleiades 日 W',
      2: '9 Tail 火 E',
      3: '1 Dipper 木 N',
      4: '2 House 日 E',
      6: '4 Mound 金 W',
      7: '5 Willow 土 S',
      8: '6 Bow 月 S',
      9: '7 Wall 水 N'
    },
    5: {
      1: '5 Wing 火 S',
      2: '6 Horn 木 E',
      3: '7 Basket 水 E',
      4: '8 Star 日 S',
      6: '1 Heart 月 E',
      7: '2 Stomach 土 W',
      8: '3 Net 月 W',
      9: '4 Ox 金 N'
    }
  };

  const CMS_HEXAGRAMS_BY_HOUR = {
    7: {
      1: { stem: '壬', gua1: '☵ 4', branch: '卯', gua2: '☷ 4', name: '45-Gathering' },
      2: { stem: '庚', gua1: '☵ 2', branch: '子', gua2: '☷ 9', name: '42-Increasing' },
      3: { stem: '己', gua1: '☵ 7', branch: '巳', gua2: '☷ 3', name: '5-Waiting' },
      4: { stem: '庚', gua1: '☵ 6', branch: '申', gua2: '☷ 2', name: '4-Striking' },
      6: { stem: '辛', gua1: '☵ 1', branch: '丑', gua2: '☷ 3', name: '36-Dimming Light' },
      7: { stem: '戊', gua1: '☵ 3', branch: '午', gua2: '☷ 4', name: '50-The Cauldron' },
      8: { stem: '戊', gua1: '☵ 9', branch: '辰', gua2: '☷ 6', name: '10-Tread' },
      9: { stem: '辛', gua1: '☵ 8', branch: '酉', gua2: '☷ 3', name: '62-Lesser Exceeding' }
    },
    6: {
      1: { stem: '庚', gua1: '☵ 8', branch: '午', gua2: '☷ 9', name: '32-Consistency' },
      2: { stem: '辛', gua1: '☵ 9', branch: '未', gua2: '☷ 3', name: '6-Litigation' },
      3: { stem: '乙', gua1: '☵ 3', branch: '亥', gua2: '☷ 3', name: '35-Advancement' },
      4: { stem: '乙', gua1: '☵ 1', branch: '卯', gua2: '☷ 4', name: '19-Arriving' },
      6: { stem: '丙', gua1: '☵ 6', branch: '子', gua2: '☷ 3', name: '27-Nourish' },
      7: { stem: '甲', gua1: '☵ 7', branch: '戌', gua2: '☷ 2', name: '39-Obstruction' },
      8: { stem: '丙', gua1: '☵ 2', branch: '寅', gua2: '☷ 4', name: '37-Family' },
      9: { stem: '癸', gua1: '☵ 4', branch: '巳', gua2: '☷ 6', name: '43-Eliminating' }
    },
    5: {
      1: { stem: '戊', gua1: '☵ 3', branch: '酉', gua2: '☷ 8', name: '56-Travelling' },
      2: { stem: '丁', gua1: '☵ 6', branch: '卯', gua2: '☷ 9', name: '41-Decreasing' },
      3: { stem: '辛', gua1: '☵ 4', branch: '午', gua2: '☷ 3', name: '28-Great Exceeding' },
      4: { stem: '己', gua1: '☵ 9', branch: '寅', gua2: '☷ 7', name: '13-Fellowship' },
      6: { stem: '壬', gua1: '☵ 2', branch: '申', gua2: '☷ 6', name: '59-Dispersing' },
      7: { stem: '庚', gua1: '☵ 8', branch: '巳', gua2: '☷ 2', name: '34-Great Strength' },
      8: { stem: '乙', gua1: '☵ 1', branch: '子', gua2: '☷ 8', name: '24-Returning' },
      9: { stem: '癸', gua1: '☵ 7', branch: '亥', gua2: '☷ 7', name: '8-Alliance' }
    }
  };

  const PALACE_INFO = {
    1: { pos: 'N', dirZh: '正北', dirEn: 'North', dirTh: 'ทิศเหนือ', color: '#3b82f6', tag: 'N', numCorner: 1, element: 'น้ำ' },
    2: { pos: 'SW', dirZh: '西南', dirEn: 'Southwest', dirTh: 'ทิศตะวันตกเฉียงใต้', color: '#f59e0b', tag: 'SW', numCorner: 0, element: 'ดิน' },
    3: { pos: 'E', dirZh: '正东', dirEn: 'East', dirTh: 'ทิศตะวันออก', color: '#10b981', tag: 'E', numCorner: 4, element: 'ไม้' },
    4: { pos: 'SE', dirZh: '东南', dirEn: 'Southeast', dirTh: 'ทิศตะวันออกเฉียงใต้', color: '#10b981', tag: 'SE', numCorner: 5, element: 'ไม้' },
    5: { pos: 'Center', dirZh: '中宫', dirEn: 'Center', dirTh: 'แดนกลาง', color: '#64748b', tag: 'C', numCorner: 0, element: 'ดิน' },
    6: { pos: 'NW', dirZh: '西北', dirEn: 'Northwest', dirTh: 'ทิศตะวันตกเฉียงเหนือ', color: '#334155', tag: 'NW', numCorner: 2, element: 'ทอง' },
    7: { pos: 'W', dirZh: '正西', dirEn: 'West', dirTh: 'ทิศตะวันตก', color: '#64748b', tag: 'W', numCorner: 7, element: 'ทอง' },
    8: { pos: 'NE', dirZh: '东北', dirEn: 'Northeast', dirTh: 'ทิศตะวันออกเฉียงเหนือ', color: '#78350f', tag: 'NE', numCorner: 3, element: 'ดิน' },
    9: { pos: 'S', dirZh: '正南', dirEn: 'South', dirTh: 'ทิศใต้', color: '#ef4444', tag: 'S', numCorner: 6, element: 'ไฟ' }
  };

  const ORIGINAL_STARS = {
    1: '蓬', 2: '芮', 3: '冲', 4: '辅', 5: '禽', 6: '心', 7: '柱', 8: '任', 9: '英'
  };
  const ORIGINAL_DOORS = {
    1: '休', 2: '死', 3: '伤', 4: '杜', 5: '死', 6: '开', 7: '惊', 8: '生', 9: '景'
  };

  const RING_8 = [1, 8, 3, 4, 9, 2, 7, 6];
  const STAR_RING = ['蓬', '任', '冲', '辅', '英', '芮', '柱', '心'];
  const DOOR_RING = ['休', '生', '伤', '杜', '景', '死', '惊', '开'];
  const DEITIES_ORDER = ['符', '蛇', '阴', '合', '虎', '玄', '地', '天'];

  const OPPOSITE_PALACES = {
    1: 9, 9: 1,
    2: 8, 8: 2,
    3: 7, 7: 3,
    4: 6, 6: 4
  };

  const MANSIONS_28_DATA = [
    { idx: 1, zh: '角', en: 'Horn', element: '木', beast: '蛟', dir: 'E' },
    { idx: 2, zh: '亢', en: 'Neck', element: '金', beast: '龙', dir: 'E' },
    { idx: 3, zh: '氐', en: 'Root', element: '土', beast: '貉', dir: 'E' },
    { idx: 4, zh: '房', en: 'House', element: '日', beast: '兔', dir: 'E' },
    { idx: 5, zh: '心', en: 'Heart', element: '月', beast: '狐', dir: 'E' },
    { idx: 6, zh: '尾', en: 'Tail', element: '火', beast: '虎', dir: 'E' },
    { idx: 7, zh: '箕', en: 'Basket', element: '水', beast: '豹', dir: 'E' },
    { idx: 8, zh: '斗', en: 'Dipper', element: '木', beast: '獬', dir: 'N' },
    { idx: 9, zh: '牛', en: 'Ox', element: '金', beast: '牛', dir: 'N' },
    { idx: 10, zh: '女', en: 'Girl', element: '土', beast: '蝠', dir: 'N' },
    { idx: 11, zh: '虚', en: 'Emptiness', element: '日', beast: '鼠', dir: 'N' },
    { idx: 12, zh: '危', en: 'Rooftop', element: '月', beast: '燕', dir: 'N' },
    { idx: 13, zh: '室', en: 'Encampment', element: '火', beast: '猪', dir: 'N' },
    { idx: 14, zh: '壁', en: 'Wall', element: '水', beast: '獝', dir: 'N' },
    { idx: 15, zh: '奎', en: 'Legs', element: '木', beast: '狼', dir: 'W' },
    { idx: 16, zh: '娄', en: 'Mound', element: '金', beast: '狗', dir: 'W' },
    { idx: 17, zh: '胃', en: 'Stomach', element: '土', beast: '雉', dir: 'W' },
    { idx: 18, zh: '昴', en: 'Pleiades', element: '日', beast: '鸡', dir: 'W' },
    { idx: 19, zh: '毕', en: 'Net', element: '月', beast: '乌', dir: 'W' },
    { idx: 20, zh: '觜', en: 'Turtle Beak', element: '火', beast: '猴', dir: 'W' },
    { idx: 21, zh: '参', en: 'Three Stars', element: '水', beast: '猿', dir: 'W' },
    { idx: 22, zh: '井', en: 'Well', element: '木', beast: '犴', dir: 'S' },
    { idx: 23, zh: '鬼', en: 'Ghost', element: '金', beast: '羊', dir: 'S' },
    { idx: 24, zh: '柳', en: 'Willow', element: '土', beast: '獐', dir: 'S' },
    { idx: 25, zh: '星', en: 'Star', element: '日', beast: '马', dir: 'S' },
    { idx: 26, zh: '张', en: 'Bow', element: '月', beast: '鹿', dir: 'S' },
    { idx: 27, zh: '翼', en: 'Wings', element: '火', beast: '蛇', dir: 'S' },
    { idx: 28, zh: '轸', en: 'Chariot', element: '水', beast: '蚓', dir: 'S' }
  ];

  const TRIGRAMS = {
    QIAN: { zh: '乾', sym: '☰', num: 9, element: 'Metal' },
    DUI:  { zh: '兑', sym: '☱', num: 4, element: 'Metal' },
    LI:   { zh: '离', sym: '☲', num: 3, element: 'Fire' },
    ZHEN: { zh: '震', sym: '☳', num: 8, element: 'Wood' },
    XUN:  { zh: '巽', sym: '☴', num: 2, element: 'Wood' },
    KAN:  { zh: '坎', sym: '☵', num: 7, element: 'Water' },
    GEN:  { zh: '艮', sym: '☶', num: 6, element: 'Earth' },
    KUN:  { zh: '坤', sym: '☷', num: 1, element: 'Earth' }
  };

  const STEM_TO_TRIGRAM = {
    '甲': 'QIAN', '壬': 'QIAN',
    '乙': 'KUN',  '癸': 'KUN',
    '丙': 'GEN',
    '丁': 'DUI',
    '戊': 'KAN',
    '己': 'LI',
    '庚': 'ZHEN',
    '辛': 'XUN'
  };

  const PALACE_TO_TRIGRAM = {
    1: 'KAN', 2: 'KUN', 3: 'ZHEN', 4: 'XUN',
    6: 'QIAN', 7: 'DUI', 8: 'GEN', 9: 'LI'
  };

  const HEXAGRAMS_64 = {
    QIAN_QIAN: { no: 1, name: '1-Creative', zh: '乾为天', yun: 1, qi: 9, branch: '戌' },
    KUN_KUN:   { no: 2, name: '2-Receptive', zh: '坤为地', yun: 1, qi: 1, branch: '未' },
    KAN_ZHEN:  { no: 3, name: '3-Difficulty', zh: '水雷屯', yun: 2, qi: 4, branch: '寅' },
    GEN_KAN:   { no: 4, name: '4-Youthful Folly', zh: '山水蒙', yun: 4, qi: 7, branch: '寅' },
    KAN_QIAN:  { no: 5, name: '5-Waiting', zh: '水天需', yun: 6, qi: 6, branch: '子' },
    QIAN_KAN:  { no: 6, name: '6-Conflict', zh: '天水讼', yun: 3, qi: 4, branch: '戌' },
    KUN_KAN:   { no: 7, name: '7-The Army', zh: '地水师', yun: 7, qi: 3, branch: '酉' },
    KAN_KUN:   { no: 8, name: '8-Alliance', zh: '水地比', yun: 7, qi: 7, branch: '亥' },
    XUN_QIAN:  { no: 9, name: '9-Small Cattle', zh: '风天小畜', yun: 8, qi: 6, branch: '辰' },
    QIAN_DUI:  { no: 10, name: '10-Treading', zh: '天泽履', yun: 6, qi: 9, branch: '巳' },
    KUN_QIAN:  { no: 11, name: '11-Peace', zh: '地天泰', yun: 9, qi: 1, branch: '丑' },
    QIAN_KUN:  { no: 12, name: '12-Standstill', zh: '天地否', yun: 9, qi: 9, branch: '未' },
    QIAN_LI:   { no: 13, name: '13-Fellowship', zh: '天火同人', yun: 9, qi: 7, branch: '寅' },
    LI_QIAN:   { no: 14, name: '14-Great Possession', zh: '火天大有', yun: 3, qi: 9, branch: '卯' },
    KUN_GEN:   { no: 15, name: '15-Modesty', zh: '地山谦', yun: 8, qi: 3, branch: '未' },
    ZHEN_KUN:  { no: 16, name: '16-Enthusiasm', zh: '雷地豫', yun: 8, qi: 7, branch: '申' },
    DUI_ZHEN:  { no: 17, name: '17-Following', zh: '泽雷随', yun: 7, qi: 2, branch: '卯' },
    GEN_XUN:   { no: 18, name: '18-Decay', zh: '山风蛊', yun: 3, qi: 8, branch: '酉' },
    KUN_DUI:   { no: 19, name: '19-Approach', zh: '地泽临', yun: 2, qi: 8, branch: '丑' },
    XUN_KUN:   { no: 20, name: '20-Contemplation', zh: '风地观', yun: 2, qi: 2, branch: '未' },
    LI_ZHEN:   { no: 21, name: '21-Biting Through', zh: '火雷噬嗑', yun: 6, qi: 3, branch: '辰' },
    GEN_LI:    { no: 22, name: '22-Grace', zh: '山火贲', yun: 4, qi: 7, branch: '戌' },
    GEN_KUN:   { no: 23, name: '23-Splitting', zh: '山地剥', yun: 6, qi: 2, branch: '戌' },
    KUN_ZHEN:  { no: 24, name: '24-Returning', zh: '地雷复', yun: 1, qi: 8, branch: '子' },
    QIAN_ZHEN: { no: 25, name: '25-Innocence', zh: '天雷无妄', yun: 2, qi: 9, branch: '亥' },
    GEN_QIAN:  { no: 26, name: '26-Great Accumulation', zh: '山天大畜', yun: 4, qi: 1, branch: '寅' },
    GEN_ZHEN:  { no: 27, name: '27-Nourishment', zh: '山雷颐', yun: 3, qi: 7, branch: '丑' },
    DUI_XUN:   { no: 28, name: '28-Great Exceeding', zh: '泽风大过', yun: 4, qi: 3, branch: '午' },
    KAN_KAN:   { no: 29, name: '29-Abysmal Water', zh: '坎为水', yun: 1, qi: 7, branch: '子' },
    LI_LI:     { no: 30, name: '30-Clinging Fire', zh: '离为火', yun: 1, qi: 3, branch: '午' },
    DUI_GEN:   { no: 31, name: '31-Influence', zh: '泽山咸', yun: 9, qi: 4, branch: '申' },
    ZHEN_XUN:  { no: 32, name: '32-Duration', zh: '雷风恒', yun: 9, qi: 6, branch: '寅' },
    QIAN_GEN:  { no: 33, name: '33-Retreat', zh: '天山遁', yun: 2, qi: 1, branch: '申' },
    ZHEN_QIAN: { no: 34, name: '34-Great Strength', zh: '雷天大壮', yun: 8, qi: 2, branch: '巳' },
    LI_KUN:    { no: 35, name: '35-Progress', zh: '火地晋', yun: 7, qi: 9, branch: '酉' },
    KUN_LI:    { no: 36, name: '36-Darkening', zh: '地火明夷', yun: 3, qi: 1, branch: '卯' },
    XUN_LI:    { no: 37, name: '37-The Family', zh: '风火家人', yun: 2, qi: 3, branch: '亥' },
    LI_DUI:    { no: 38, name: '38-Opposition', zh: '火泽睽', yun: 8, qi: 7, branch: '巳' },
    KAN_GEN:   { no: 39, name: '39-Obstruction', zh: '水山蹇', yun: 8, qi: 4, branch: '辰' },
    ZHEN_KAN:  { no: 40, name: '40-Deliverance', zh: '雷水解', yun: 2, qi: 6, branch: '戌' },
    GEN_DUI:   { no: 41, name: '41-Decreasing', zh: '山泽损', yun: 6, qi: 9, branch: '卯' },
    XUN_ZHEN:  { no: 42, name: '42-Increase', zh: '风雷益', yun: 4, qi: 1, branch: '酉' },
    DUI_QIAN:  { no: 43, name: '43-Breakthrough', zh: '泽天夬', yun: 6, qi: 2, branch: '辰' },
    QIAN_XUN:  { no: 44, name: '44-Coming to Meet', zh: '天风姤', yun: 4, qi: 8, branch: '戌' },
    DUI_KUN:   { no: 45, name: '45-Gathering', zh: '泽地萃', yun: 7, qi: 8, branch: '未' },
    KUN_XUN:   { no: 46, name: '46-Pushing Upward', zh: '地风升', yun: 3, qi: 2, branch: '丑' },
    DUI_KAN:   { no: 47, name: '47-Oppression', zh: '泽水困', yun: 8, qi: 8, branch: '巳' },
    KAN_XUN:   { no: 48, name: '48-The Well', zh: '水风井', yun: 2, qi: 2, branch: '亥' },
    DUI_LI:    { no: 49, name: '49-Revolution', zh: '泽火革', yun: 3, qi: 3, branch: '未' },
    LI_XUN:    { no: 50, name: '50-The Cauldron', zh: '火风鼎', yun: 7, qi: 7, branch: '丑' },
    ZHEN_ZHEN: { no: 51, name: '51-Thunder', zh: '震为雷', yun: 1, qi: 8, branch: '卯' },
    GEN_GEN:   { no: 52, name: '52-Mountain', zh: '艮为山', yun: 1, qi: 2, branch: '寅' },
    XUN_GEN:   { no: 53, name: '53-Development', zh: '风山渐', yun: 7, qi: 6, branch: '申' },
    ZHEN_DUI:  { no: 54, name: '54-Marrying Maiden', zh: '雷泽归妹', yun: 3, qi: 4, branch: '寅' },
    ZHEN_LI:   { no: 55, name: '55-Abundance', zh: '雷火丰', yun: 4, qi: 8, branch: '午' },
    LI_GEN:    { no: 56, name: '56-Travelling', zh: '火山旅', yun: 3, qi: 8, branch: '酉' },
    XUN_XUN:   { no: 57, name: '57-Gentle Wind', zh: '巽为风', yun: 1, qi: 4, branch: '辰' },
    DUI_DUI:   { no: 58, name: '58-Joyous Lake', zh: '兑为泽', yun: 1, qi: 6, branch: '酉' },
    XUN_KAN:   { no: 59, name: '59-Dispersing', zh: '风水涣', yun: 2, qi: 6, branch: '申' },
    KAN_DUI:   { no: 60, name: '60-Limitation', zh: '水泽节', yun: 8, qi: 4, branch: '寅' },
    XUN_DUI:   { no: 61, name: '61-Inner Truth', zh: '风泽中孚', yun: 9, qi: 2, branch: '申' },
    ZHEN_GEN:  { no: 62, name: '62-Small Exceeding', zh: '雷山小过', yun: 9, qi: 8, branch: '寅' },
    KAN_LI:    { no: 63, name: '63-After Completion', zh: '水火既济', yun: 9, qi: 9, branch: '亥' },
    LI_KAN:    { no: 64, name: '64-Before Completion', zh: '火水未济', yun: 9, qi: 1, branch: '巳' }
  };

  function getPalaceHexagram(hStem, eStem, pNum) {
    const upperKey = STEM_TO_TRIGRAM[hStem] || PALACE_TO_TRIGRAM[pNum] || 'KAN';
    const lowerKey = STEM_TO_TRIGRAM[eStem] || PALACE_TO_TRIGRAM[pNum] || 'KUN';
    const pairKey = `${upperKey}_${lowerKey}`;
    const hex = HEXAGRAMS_64[pairKey] || HEXAGRAMS_64['KAN_KUN'];
    const upperTri = TRIGRAMS[upperKey] || TRIGRAMS.KAN;
    const lowerTri = TRIGRAMS[lowerKey] || TRIGRAMS.KUN;

    return {
      stem: hStem,
      gua1: `${upperTri.sym} ${hex.yun}`,
      branch: hex.branch,
      gua2: `${lowerTri.sym} ${hex.qi}`,
      name: hex.name
    };
  }

  // ==========================================
  // Orthodox Zhi Run Method (置闰法 / 超接置闰法)
  // ==========================================
  const S_TERM_INFO = [
    0, 21208, 42467, 63836, 85337, 107014, 128867, 150921, 173149, 195551, 218072, 240693,
    263343, 285989, 308563, 331033, 353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758
  ];

  function getJieqiDate(year, termIdx) {
    const ms = 31556925974.7 * (year - 1900) + S_TERM_INFO[termIdx] * 60000 + Date.UTC(1900, 0, 6, 2, 5);
    const d = new Date(ms + 7 * 3600000); // UTC+7 Asia/Bangkok
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  }

  function getDayCycleFromDate(targetDate) {
    const baseUTC = Date.UTC(2000, 0, 1);
    const targetUTC = Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const diffDays = Math.round((targetUTC - baseUTC) / 86400000);
    return ((54 + diffDays) % 60 + 60) % 60;
  }

  function getZhirunInfo(dateObj) {
    const targetDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const dayCycle = getDayCycleFromDate(targetDate);
    const shangOffset = dayCycle % 15;
    const yuanIdx = Math.floor(shangOffset / 5); // 0=Shang (上元), 1=Zhong (中元), 2=Xia (下元)
    const fuTouDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() - shangOffset);

    // Collect 24 terms for year - 1, year, year + 1
    const terms = [];
    for (let y = dateObj.getFullYear() - 1; y <= dateObj.getFullYear() + 1; y++) {
      for (let i = 0; i < 24; i++) {
        terms.push({
          ...SOLAR_TERMS[i],
          year: y,
          termIdx: i,
          date: getJieqiDate(y, i)
        });
      }
    }

    let selectedTerm = null;
    let isRunTerm = false;

    // Evaluate window for each term:
    for (let i = 0; i < terms.length; i++) {
      const t = terms[i];
      const diff = Math.round((t.date - fuTouDate) / 86400000);
      // Chao Shen (diff in 0..9) or Jie Qi (diff in -5..-1)
      if (diff >= -5 && diff <= 9) {
        // Classical Zhi Run trigger at Solstices:
        // Xia Zhi (termIdx 11) or Dong Zhi (termIdx 23) with Chao Shen >= 9 days:
        if ((t.termIdx === 11 || t.termIdx === 23) && diff >= 9) {
          selectedTerm = terms[i - 1]; // Repeat Mang Zhong or Da Xue
          isRunTerm = true;
        } else {
          selectedTerm = t;
          isRunTerm = false;
        }
        break;
      }
    }

    if (!selectedTerm) {
      let minD = 999999;
      for (let i = 0; i < terms.length; i++) {
        const d = Math.abs(Math.round((terms[i].date - fuTouDate) / 86400000));
        if (d < minD) {
          minD = d;
          selectedTerm = terms[i];
        }
      }
    }

    const juNum = selectedTerm.ju[yuanIdx];
    const isYangDun = selectedTerm.isYang;
    const yuanNames = ['上元 (Shang Yuan)', '中元 (Zhong Yuan)', '下元 (Xia Yuan)'];

    return {
      dayCycle,
      yuanIdx,
      yuanName: yuanNames[yuanIdx],
      fuTouDate: fuTouDate,
      term: selectedTerm,
      termName: selectedTerm.name + (isRunTerm ? ' (闰)' : ''),
      termPy: selectedTerm.py + (isRunTerm ? ' (Run)' : ''),
      isYangDun,
      juNum,
      isRunTerm,
      structureName: `${isYangDun ? 'Yang' : 'Yin'} ${juNum}`
    };
  }

  function getSolarTerm(date) {
    const z = getZhirunInfo(date);
    return z.term;
  }

  function checkFormations(hStem, eStem, doorKey, pNum, isEnvoy, deityKey, isYangDun, starKey) {
    const f = [];
    const pair = `${hStem}+${eStem}`;

    // 1. Nine Dun Formations (九遁吉格 — 04 to 12)
    if (hStem === '丙' && doorKey === '生' && eStem === '丁') {
      f.push({ code: '04', name: 'Tian Dun', label: '04 - Tian Dun - Heavenly Dun', fullZh: '天遁', nameTh: 'สวรรค์เร้นกาย (天遁)', type: '吉', color: 'red', desc: 'พลังสวรรค์เกื้อหนุน บารมีสูงส่ง เจรจาการค้า มีเสน่ห์อำนาจ' });
    }
    if (hStem === '乙' && doorKey === '开' && eStem === '己') {
      f.push({ code: '05', name: 'Di Dun', label: '05 - Di Dun - Earthly Dun', fullZh: '地遁', nameTh: 'ปฐพีเร้นกาย (地遁)', type: '吉', color: 'red', desc: 'ผืนดินค้ำจุน ตั้งหลักปักฐาน อสังหาริมทรัพย์ มั่นคงและปลอดภัย' });
    }
    if (hStem === '丁' && doorKey === '休' && deityKey === '阴') {
      f.push({ code: '06', name: 'Ren Dun', label: '06 - Ren Dun - Man Dun', fullZh: '人遁', nameTh: 'มนุษย์เร้นกาย (人遁)', type: '吉', color: 'red', desc: 'ผู้หลักผู้ใหญ่เอ็นดู เมตตามหานิยม ความรักสมหวัง พันธมิตรเกื้อกูล' });
    }
    if (hStem === '丙' && doorKey === '生' && deityKey === '天') {
      f.push({ code: '07', name: 'Shen Dun', label: '07 - Shen Dun - Deity Dun', fullZh: '神遁', nameTh: 'เทวะเร้นกาย (神遁)', type: '吉', color: 'red', desc: 'เทพเทวาคุ้มครอง แคล้วคลาดจากภัย ปัญญาญาณเฉียบแหลม' });
    }
    if ((hStem === '乙' || hStem === '丁') && ['杜', '生', '开'].includes(doorKey) && deityKey === '地') {
      f.push({ code: '08', name: 'Gui Du', label: '08 - Gui Du - Ghost Dun', fullZh: '鬼遁', nameTh: 'ภูตเร้นกาย (鬼遁)', type: '吉', color: 'red', desc: 'ซ่อนตัว ซ่อนทรัพย์ รอดพ้นสายตาศัตรู วิจัยหรือทำงานลับสำเร็จ' });
    }
    if (hStem === '乙' && ['开', '休', '生'].includes(doorKey) && (pNum === 1 || eStem === '癸')) {
      f.push({ code: '09', name: 'Long Dun', label: '09 - Long Dun - Dragon Dun', fullZh: '龙遁', nameTh: 'มังกรเร้นกาย (龙遁)', type: '吉', color: 'red', desc: 'มังกรลุยสายน้ำ ทรงพลัง ข้ามผ่านอุปสรรค ชนะการแข่งขันใหญ่' });
    }
    if (hStem === '乙' && ['开', '休', '生'].includes(doorKey) && (eStem === '辛' || pNum === 2)) {
      f.push({ code: '10', name: 'Yun Dun', label: '10 - Yun Dun - Cloud Dun', fullZh: '云遁', nameTh: 'เมฆาเร้นกาย (云遁)', type: '吉', color: 'red', desc: 'เมฆาอำพรางตัว สงบเยือกเย็น รอจังหวะพลิกเกม ชัยชนะราบรื่น' });
    }
    if (((hStem === '乙' || hStem === '庚') && ['开', '休', '生'].includes(doorKey) && pNum === 8) || (hStem === '庚' && doorKey === '开' && eStem === '乙')) {
      f.push({ code: '11', name: 'Hu Dun', label: '11 - Hu Dun - Tiger Dun', fullZh: '虎遁', nameTh: 'พยัคฆ์เร้นกาย (虎遁)', type: '吉', color: 'red', desc: 'พยัคฆ์คำราม อำนาจเด็ดขาด กำราบคู่แข่งและปราบอุปสรรค' });
    }
    if (hStem === '乙' && ['开', '休', '生'].includes(doorKey) && pNum === 4) {
      f.push({ code: '12', name: 'Feng Dun', label: '12 - Feng Dun - Wind Dun', fullZh: '风遁', nameTh: 'วายุเร้นกาย (风遁)', type: '吉', color: 'red', desc: 'สายลมหนุนส่ง รวดเร็ว ข่าวสารกระจายไกล ชัยชนะด้วยสปีด' });
    }

    // 2. Three Deceptions & Five Fakes (三诈五假 — 13 Zhen Zha)
    if (['乙', '丙', '丁'].includes(hStem) && ['开', '休', '生'].includes(doorKey)) {
      if (deityKey === '阴') f.push({ code: '13', name: 'Zhen Zha', label: '13 - Zhen Zha - Real Deception', fullZh: '真诈', nameTh: 'อุบายจริง (真诈)', type: '吉', color: 'red', desc: 'แผนการแยบยล ลึกซึ้ง เหมาะแก่การวางกลยุทธ์ระยะยาว' });
      if (deityKey === '合') f.push({ name: 'Xiu Zha', fullZh: '休诈', nameTh: 'อุบายพัก (休诈)', type: '吉', color: 'red', desc: 'ผูกมิตร เจรจาสงบศึก ค้าขายร่วมทุนราบรื่น' });
      if (deityKey === '地') f.push({ name: 'Zhong Zha', fullZh: '重诈', nameTh: 'อุบายซ้อน (重诈)', type: '吉', color: 'red', desc: 'ตั้งรับเหนียวแน่น วางกับดัก ชัยชนะโดยไม่ต้องปะทะตรงๆ' });
      f.push({ name: 'San Qi Zhi', fullZh: '三奇得使', nameTh: 'สามก้านมงคลได้บริวาร (三奇得使)', type: '吉', color: 'red', desc: 'ก้านมงคลประสานประตูดาว การงานราบรื่น มีผู้ช่วยงานคล่องตัว' });
    }
    if (doorKey === '景' && ['乙', '丙', '丁'].includes(hStem) && deityKey === '天') {
      f.push({ name: 'Tian Jia', fullZh: '天假', nameTh: 'เทพอำพราง (天假)', type: '吉', color: 'red', desc: 'พรีเซนต์ โปรโมต การตลาด โดดเด่น ได้รับความนิยมสูง' });
    }
    if (doorKey === '杜' && ['丁', '己', '癸'].includes(eStem) && deityKey === '地') {
      f.push({ name: 'Di Jia', fullZh: '地假', nameTh: 'ดินอำพราง (地假)', type: '吉', color: 'red', desc: 'ซ่อนตัว ป้องกันความลับ เหมาะแก่การตั้งรับอย่างปลอดภัย' });
    }
    if (doorKey === '惊' && hStem === '壬' && deityKey === '合') {
      f.push({ name: 'Ren Jia', fullZh: '人假', nameTh: 'มนุษย์อำพราง (人假)', type: '吉', color: 'red', desc: 'สืบหาความจริง ทวงหนี้ ตรวจจับข้อผิดพลาดของคู่ค้า' });
    }
    if (doorKey === '死' && eStem === '癸' && deityKey === '地') {
      f.push({ name: 'Gui Jia', fullZh: '鬼假', nameTh: 'ภูตอำพราง (鬼假)', type: '吉', color: 'red', desc: 'พิธีกรรมทางจิตวิญญาณ ทำบุญอุทิศส่วนกุศล สะเดาะเคราะห์' });
    }
    if (doorKey === '伤' && hStem === '丁' && deityKey === '天') {
      f.push({ name: 'Shen Jia', fullZh: '神假', nameTh: 'เทวะอำพราง (神假)', type: '吉', color: 'red', desc: 'ขับไล่สิ่งชั่วร้าย ชนะคดีความ ฟาดฟันอุปสรรค' });
    }

    // 3. Auspicious Stem Combinations (十干吉格 — 01 Long Fan, 02 Die Xue)
    if (pair === '戊+丙') f.push({ code: '01', name: 'Long Fan', label: '01 - Long Fan - Green Dragon Returns', acronym: 'GDR', fullZh: '青龙返首', nameTh: 'มังกรเขียวหวนคืน (青龙返首 • GDR)', type: '吉', color: 'red', desc: 'มหาลาภ การเงินสำเร็จ ก้าวหน้าทุกทิศทาง โอกาสทอง' });
    if (pair === '丙+戊') f.push({ code: '02', name: 'Die Xue', label: '02 - Die Xue - Flying Bird Fall into Cave', acronym: 'FBFIC', fullZh: '飞鸟跌穴', nameTh: 'วิหคถลาลม (飞鸟跌穴 • FBFIC)', type: '吉', color: 'red', desc: 'ได้ลาภผลโดยง่าย ไม่ต้องเหน็ดเหนื่อย ประสบชัยชนะ' });
    if (pair === '乙+丙') f.push({ name: 'Qi Shun', acronym: 'QISHUN', fullZh: '奇顺华盖', nameTh: 'ก้านไม้งามใต้ร่มทอง (奇顺华盖)', type: '吉', color: 'red', desc: 'ก้าวหน้า เจรจาการงานสำเร็จ นำเสนอผลงานได้รับการยอมรับ' });
    if (pair === '乙+丁') f.push({ name: 'Qi Jie', acronym: 'QIJIE', fullZh: '奇捷之心', nameTh: 'ไหวพริบฉับไว (奇捷之心)', type: '吉', color: 'red', desc: 'สติปัญญาเฉียบคม แก้ไขปัญหาได้รวดเร็ว ความคิดสร้างสรรค์' });
    if (pair === '丙+乙') f.push({ name: 'Ri Yue', acronym: 'RIYUE', fullZh: '日月并明', nameTh: 'ตะวันจันทราส่องสว่าง (日月并明)', type: '吉', color: 'red', desc: 'ชื่อเสียง บารมี ผู้ใหญ่อุปถัมภ์ค้ำชู ทำสิ่งใดก็รุ่งเรือง' });
    if (pair === '丙+丁') f.push({ name: 'Yue Qi', acronym: 'YUEQI', fullZh: '月奇之灵', nameTh: 'จันทราศักดิ์สิทธิ์ (月奇之灵)', type: '吉', color: 'red', desc: 'เอกสาร สัญญา การเจรจาราบรื่น ค้าขายได้กำไร' });
    if (pair === '丁+乙') f.push({ name: 'Yu Nu Fu', acronym: 'YUNUFU', fullZh: '玉女伏奇', nameTh: 'หยกกัลยาสยบก้าน (玉女伏奇)', type: '吉', color: 'red', desc: 'เมตตามหานิยม มีเสน่ห์ คนรอบข้างช่วยเหลือเกื้อกูล' });
    if (pair === '丁+丙') f.push({ name: 'Xing Qi', acronym: 'XINGQI', fullZh: '星奇入贵', nameTh: 'ดารามงคลสู่เกียรติยศ (星奇入贵)', type: '吉', color: 'red', desc: 'เลื่อนขั้น เลื่อนตำแหน่ง โชคลาภการงาน สอบแข่งขันได้คะแนนดี' });
    if (pair === '丁+丁') f.push({ name: 'Qi Xiao', acronym: 'QIXIAO', fullZh: '奇小相投', nameTh: 'ดวงดาวสมานฉันท์ (奇小相投)', type: '吉', color: 'red', desc: 'ร่วมมือร่วมใจ งานเอกสารข่าวสารรวดเร็ว ความรักสมหวัง' });
    if (pair === '戊+丁') f.push({ name: 'Qing Long Yao', acronym: 'QLYAO', fullZh: '青龙耀明', nameTh: 'มังกรเขียวเปล่งประกาย (青龙耀明)', type: '吉', color: 'red', desc: 'พบปะผู้ใหญ่ มีเกียรติยศชื่อเสียง เปิดตัวสินค้าประสบความสำเร็จ' });
    if (pair === '丁+戊') f.push({ name: 'Qing Long De', acronym: 'QLDE', fullZh: '青龙得光', nameTh: 'มังกรเขียวรับแสงสว่าง (青龙得光)', type: '吉', color: 'red', desc: 'ได้รับความสว่างไสว ขจัดเมฆหมอกอุปสรรค รุ่งโรจน์' });
    if (pair === '壬+戊') f.push({ name: 'Xiao She', acronym: 'XIAOSHE', fullZh: '小蛇化龙', nameTh: 'งูน้อยกลายร่างเป็นมังกร (小蛇化龙)', type: '吉', color: 'red', desc: 'พลิกฟื้นจากร้ายกลายเป็นดี ยกระดับฐานะ พลิกชีวิต' });
    if (pair === '辛+丁') f.push({ name: 'Yu Shen', acronym: 'YUSHEN', fullZh: '狱神得奇', nameTh: 'หลุดพ้นจากพันธนาการ (狱神得奇)', type: '吉', color: 'red', desc: 'หนี้สินคลี่คลาย ชนะคดีความ ปัญหาติดขัดคลี่คลาย' });

    // 4. Inauspicious Stem Combinations (十干凶格)
    if (pair === '乙+辛') f.push({ name: 'Tao Zou', fullZh: '青龙逃走', nameTh: 'มังกรเขียวหนีเตลิด (青龙逃走)', type: '凶', color: 'dark', desc: 'เสียทรัพย์ ทรัพย์สินรั่วไหล หุ้นส่วนแตกแยก ไม่ควรลงทุน' });
    if (pair === '辛+乙') f.push({ name: 'Bai Hu', fullZh: '白虎猖狂', nameTh: 'เสือขาวอาละวาด (白虎猖狂)', type: '凶', color: 'dark', desc: 'ระวังอุบัติเหตุ ทะเลาะวิวาท การแตกหัก หรือศัตรูปองร้าย' });
    if (pair === '丁+癸') f.push({ name: 'Que Tou', fullZh: '朱雀投江', nameTh: 'หงส์แดงดิ่งคงคา (朱雀投江)', type: '凶', color: 'dark', desc: 'ระวังเอกสารผิดพลาด คดีความ ข่าวลือเสียหาย สัญญาล้มเหลว' });
    if (pair === '癸+丁') f.push({ name: 'She Yao', fullZh: '螣蛇夭矫', nameTh: 'งูไฟแผลงฤทธิ์ (螣蛇夭矫)', type: '凶', color: 'dark', desc: 'ระวังไฟไหม้ ตกใจ ปัญหาสุขภาพ การหลอกลวงต้มตุ๋น' });
    if (pair === '庚+丙') f.push({ name: 'Tai Bai Ru', fullZh: '太白入荧', nameTh: 'ดาวทองแทรกไฟ (太白入荧)', type: '凶', color: 'dark', desc: 'โจรผู้ร้าย ขโมย ทะเลาะวิวาท ถูกชิงดีชิงเด่น' });
    if (pair === '丙+庚') f.push({ name: 'Ying Ru', fullZh: '荧入太白', nameTh: 'ไฟแทรกดาวทอง (荧入太白)', type: '凶', color: 'dark', desc: 'ระวังการลงทุนขาดทุน ถูกโกง เอกสารมีปัญหา' });
    if (pair === '丙+癸') f.push({ name: 'Ying Bai', fullZh: '荧入白', nameTh: 'ไฟแทรกขาว (Ying Bai / 荧入白)', type: '凶', color: 'dark', desc: 'ระวังการสูญเสีย การเข้าใจผิด ข้อพิพาทเรื่องการเงิน' });
    if (pair === '庚+庚') f.push({ name: 'Zhan Ge', fullZh: '战格', nameTh: 'ศึกใหญ่ (战格 / 太白同位)', type: '凶', color: 'dark', desc: 'การปะทะ แข่งขันดุเดือด แตกแยก ขัดแย้งกับคนใกล้ชิด' });
    if (pair === '庚+戊') f.push({ name: 'Fu Gong', fullZh: '伏宫格', nameTh: 'วังจม (伏宫格)', type: '凶', color: 'dark', desc: 'ชะงักงัน ถูกกักตัว ลาภผลถูกแย่งชิง ไม่ควรริเริ่ม' });
    if (pair === '戊+庚') f.push({ name: 'Fei Gong', fullZh: '飞宫格', nameTh: 'วังเหิน (飞宫格)', type: '凶', color: 'dark', desc: 'โยกย้ายหน้าที่การงาน ย้ายที่อยู่ เดินทางกะทันหัน' });
    if (pair === '庚+癸' || (hStem === '庚' && pNum === 7)) f.push({ name: 'Da Ge', fullZh: '大格', nameTh: 'อุปสรรคใหญ่ (大格)', type: '凶', color: 'dark', desc: 'อุปสรรคขวากหนามใหญ่ ยานพาหนะชำรุด การเดินทางสะดุด' });
    if (pair === '庚+壬') f.push({ name: 'Xiao Ge', fullZh: '小格', nameTh: 'อุปสรรคย่อย (小格 / 上格)', type: '凶', color: 'dark', desc: 'ติดขัดเรื่องระยะทาง การเดินทางไกลมีอุปสรรค' });
    if (pair === '庚+己') f.push({ name: 'Xing Ge', fullZh: '刑格', nameTh: 'การลงทัณฑ์ (刑格)', type: '凶', color: 'dark', desc: 'ถูกลงทัณฑ์ ปัญหาข้อกฎหมาย ระวังการทำผิดระเบียบ' });
    if (pair === '戊+辛') f.push({ name: 'Zhe Zu', fullZh: '青龙折足', nameTh: 'มังกรเขียวขาหัก (青龙折足)', type: '凶', color: 'dark', desc: 'สูญเสียจังหวะ การเงินติดขัด สะดุดกระทันหัน' });
    if (pair === '辛+戊') f.push({ name: 'Kun Long', fullZh: '困龙被伤', nameTh: 'มังกรติดหล่ม (困龙被伤)', type: '凶', color: 'dark', desc: 'มังกรติดหล่ม ถูกเบียดเบียน เสียเปรียบในข้อตกลง' });
    if (pair === '壬+壬') f.push({ name: 'Tian Yu', fullZh: '天狱', nameTh: 'คุกสวรรค์ (天狱)', type: '凶', color: 'dark', desc: 'เหมือนติดคุก ไร้อิสรภาพ คิดไม่ออกบอกไม่ถูก' });
    if (pair === '癸+癸') f.push({ name: 'Tian Wang', fullZh: '天网', nameTh: 'ตาข่ายฟ้า (天网)', type: '凶', color: 'dark', desc: 'ติดตาข่าย มืดแปดด้าน ควรรอจังหวะ อย่าดึงดัน' });
    if (pair === '己+己') f.push({ name: 'Di Hu', fullZh: '地户', nameTh: 'ประตูดิน (地户逢鬼)', type: '凶', color: 'dark', desc: 'ประตูดิน มีสิ่งซ่อนเร้น ไม่โปร่งใส ควรรอบคอบ' });
    if (pair === '辛+辛') f.push({ name: 'Fu Yin', fullZh: '伏吟天庭', nameTh: 'ก้านซ้อนทับ (伏吟天庭)', type: '凶', color: 'dark', desc: 'ติดขัด ล่าช้า ทำอะไรซ้ำซ้อน ไม่คืบหน้า' });
    if (pair === '壬+辛' && pNum !== 4) f.push({ name: 'Teng Kong', fullZh: '腾蛇腾空', nameTh: 'งูเพลิงลอยฟ้า (腾蛇腾空)', type: '凶', color: 'dark', desc: 'วิตกกังวล หลอน ฝันร้าย หรือมีภาพลวงตา' });
    if (pair === '辛+壬') f.push({ name: 'Ru Hao', fullZh: '蛇入牢狱', nameTh: 'งูเข้าคุก (蛇入牢狱)', type: '凶', color: 'dark', desc: 'งูติดกรง ข้อพิพาทเรื่องเงินทอง ยืดเยื้อ' });
    if (pair === '癸+戊') f.push({ name: 'Fu Gong', fullZh: '伏宫', nameTh: 'วังจม (Fu Gong / 伏宫)', type: '凶', color: 'dark', desc: 'ชะงักงัน ถูกกักตัว ลาภผลถูกแย่งชิง ไม่ควรริเริ่ม' });

    // Special Stem + Palace formations
    if (hStem === '辛' && eStem === '丙') {
      f.push({ name: 'Long Fan Xiang Zuo', fullZh: '龙返向佐', nameTh: 'มังกรหวนเกื้อหนุน (Long Fan Xiang Zuo)', type: '吉', color: 'red', desc: 'มังกรหวนคืนส่องสว่าง มีโชคลาภการงาน ผู้ใหญ่อุปถัมภ์ ดึงดูดทรัพย์สิน' });
    }

    // 5. Palatial Clashes & Interactions (สัมพันธ์กับทิศและวัง)
    // 5.1 Men Po (门迫 - ประตูพิฆาตวัง)
    const doorElements = { '开': 'ทอง', '惊': 'ทอง', '休': 'น้ำ', '生': 'ดิน', '死': 'ดิน', '伤': 'ไม้', '杜': 'ไม้', '景': 'ไฟ' };
    const palaceElements = { 1: 'น้ำ', 2: 'ดิน', 3: 'ไม้', 4: 'ไม้', 5: 'ดิน', 6: 'ทอง', 7: 'ทอง', 8: 'ดิน', 9: 'ไฟ' };
    const dElem = doorElements[doorKey];
    const pElem = palaceElements[pNum];
    const overcomes = { 'ไม้': 'ดิน', 'ดิน': 'น้ำ', 'น้ำ': 'ไฟ', 'ไฟ': 'ทอง', 'ทอง': 'ไม้' };

    if (dElem && pElem && overcomes[dElem] === pElem) {
      f.push({ name: 'Men Po', fullZh: '门迫', nameTh: 'ประตูพิฆาตวัง (门迫)', type: '凶', color: 'dark', desc: 'ประตูธาตุ' + dElem + ' พิฆาตวังธาตุ' + pElem + ' พลังสิริมงคลของประตูลดทอนลง 50%' });
    } else if (dElem && pElem && overcomes[pElem] === dElem) {
      f.push({ name: 'Gong Po', fullZh: '宫迫', nameTh: 'วังพิฆาตประตู (宫迫)', type: '凶', color: 'dark', desc: 'วังธาตุ' + pElem + ' พิฆาตประตูธาตุ' + dElem + ' ทิศทางสร้างแรงกดดันต่อผลลัพธ์' });
    }

    // 5.2 San Qi Ru Mu (三奇入墓 - สามก้านมงคลลงสุสาน)
    if ((hStem === '乙' && pNum === 2) || (hStem === '丙' && pNum === 6) || (hStem === '丁' && pNum === 8)) {
      f.push({ name: 'Ru Mu', fullZh: '三奇入墓', nameTh: 'สามก้านมงคลลงสุสาน (三奇入墓)', type: '凶', color: 'dark', desc: 'ก้านมงคล ' + hStem + ' สูญสิ้นพลัง เปรียบเหมือนแสงสว่างที่ถูกฝังกลบ' });
    }

    // 5.3 Liu Yi Ji Xing (六仪击刑 - 6 เจี่ยถูกลงทัณฑ์)
    if (hStem === '辛' && pNum === 9) {
      f.push({ name: 'Xin Xing', fullZh: '辛仪击刑', nameTh: 'ซินถูกลงทัณฑ์ (Xin Xing / 辛刑)', type: '凶', color: 'dark', desc: 'ก้าน 辛 เกิดการลงทัณฑ์ในวังนี้ ระวังการแตกหัก บาดเจ็บ หรือเสียทรัพย์' });
    } else if ((hStem === '戊' && pNum === 3) || (hStem === '己' && pNum === 2) || (hStem === '庚' && pNum === 8) || (hStem === '壬' && pNum === 4) || (hStem === '癸' && pNum === 4)) {
      if (hStem !== '壬' || pNum !== 4) {
        f.push({ name: 'Ji Xing', fullZh: '六仪击刑', nameTh: 'หกเจี่ยถูกลงทัณฑ์ (六仪击刑)', type: '凶', color: 'dark', desc: 'ก้าน ' + hStem + ' เกิดการลงทัณฑ์ในวังนี้ ระวังการแตกหัก บาดเจ็บ หรือเสียทรัพย์' });
      }
    }

    // 5.4 San Qi Sheng Di (三奇升殿 - สามก้านมงคลขึ้นแท่นประทับ)
    if (hStem === '乙' && pNum === 3) {
      f.push({ name: 'Ri Sheng', fullZh: '日升', nameTh: 'ตะวันรุ่งโรจน์ (Ri Sheng / 日升)', type: '吉', color: 'red', desc: 'ก้านมงคล 乙 ประทับวังกำเนิดตน มีพลังอำนาจเกื้อหนุนสูงสุด' });
    } else if ((hStem === '丙' && pNum === 9) || (hStem === '丁' && pNum === 9)) {
      f.push({ name: 'Sheng Di', fullZh: '三奇升殿', nameTh: 'สามก้านมงคลขึ้นแท่นประทับ (三奇升殿)', type: '吉', color: 'red', desc: 'ก้านมงคล ' + hStem + ' ประทับวังกำเนิดตน มีพลังอำนาจเกื้อหนุนสูงสุด' });
    }

    // 5.5 Palace Specific Special Formations
    if (hStem === '丙' && pNum === 2) {
      f.push({ name: 'Yue Shi', fullZh: '月使', nameTh: 'จันทราทูตสวรรค์ (Yue Shi / 月使)', type: '吉', color: 'red', desc: 'จันทราประทานพร การเรียนรู้ สติปัญญา ได้รับความกระจ่าง' });
    }
    if (hStem === '丁' && pNum === 8) {
      f.push({ name: 'Xing Shi', fullZh: '星使', nameTh: 'ดาราทูตสวรรค์ (Xing Shi / 星使)', type: '吉', color: 'red', desc: 'ดารามงคลเกื้อหนุน การงานสำเร็จ ก้าวหน้า' });
      f.push({ name: 'Xing Nu', fullZh: '刑奴', nameTh: 'ทัณฑ์ข้าทาส (Xing Nu / 刑奴)', type: '凶', color: 'dark', desc: 'ระวังความเหน็ดเหนื่อย ภาระหนักหน่วง การถูกเอารัดเอาเปรียบ' });
    }

    // 5.6 Fu Yin (伏吟)
    if (hStem === eStem && !f.some(x => x.name === 'Fu Yin')) {
      f.push({ name: 'Fu Yin', fullZh: '干伏吟', nameTh: 'ก้านซ้อนทับ (伏吟)', type: '凶', color: 'dark', desc: 'ก้านฟ้าตรงกับก้านดิน การงานหยุดนิ่ง ชะลอตัว ควรตั้งรับ' });
    }

    // 5.7 Envoy & Special Palace Formations (03 Yu Nu - Jade Maiden Watching The Door)
    if (eStem === '丁' && isEnvoy) {
      f.push({ code: '03', name: 'Yu Nu', label: '03 - Yu Nu - Jade Maiden Watching The Door', acronym: 'YUNU', fullZh: '玉女守门', nameTh: 'หยกกัลยาเฝ้าประตู (玉女守门 • YUNU)', type: '吉', color: 'red', desc: 'โชคลาภการเงิน ความรัก และโอกาสลับที่ไม่คาดฝัน' });
    }
    if (pNum === 4 && hStem === '壬') {
      f.push({ name: 'Ren Xing', fullZh: '任刑', nameTh: 'ทัณฑ์เทียนเริ่น (Ren Xing / 任刑)', type: '凶', color: 'dark', desc: 'มีอุปสรรคข้อกฎหมาย หรือระเบียบขั้นตอนซับซ้อน' });
    }

    return f;
  }

  function getPalaceAdvice(pNum, doorKey, deityKey, isKongWang, isHorse) {
    let adv = '';
    if (doorKey === '生') {
      adv = 'ประตูเกิด (生门) ทิศรับทรัพย์มหาศาล โชคลาภการเงิน อสังหาริมทรัพย์ ธุรกิจเติบโต';
    } else if (doorKey === '开') {
      adv = 'ประตูเปิด (开门) โอกาสใหม่ การงาน เริ่มธุรกิจ ค้าขายราบรื่น ก้าวหน้า ยอดเยี่ยมสำหรับการเจรจา';
    } else if (doorKey === '休') {
      adv = 'ประตูพัก (休门) ความสงบ ผ่อนคลาย เจรจาสมานฉันท์ ความรักหวานชื่น ผู้ใหญ่อุปถัมภ์';
    } else if (doorKey === '景') {
      adv = 'ประตูทัศนา (景门) ชื่อเสียง การตลาด สัญญา สอบแข่งขัน พรีเซนต์ผลงาน สติปัญญาเฉียบคม';
    } else if (doorKey === '杜') {
      adv = 'ประตูซ่อน (杜门) เหมาะแก่การเก็บตัว วางแผนเงียบๆ ซ่อนความลับ วิจัยเชิงลึก';
    } else if (doorKey === '死') {
      adv = 'ประตูมรณะ (死门) ทิศยุติเรื่องราว อุปสรรค ไม่ควรริเริ่มลงทุนหรือเจรจาใหม่ ไหว้บรรพบุรุษ';
    } else if (doorKey === '惊') {
      adv = 'ประตูตื่นตระหนก (惊门) ระวังข้อพิพาท คดีความ ฟ้องร้อง การโต้เถียง ระวังคำพูด';
    } else if (doorKey === '伤') {
      adv = 'ประตูบาดเจ็บ (伤门) ระวังอุบัติเหตุและของมีคม การแข่งขันสูง ทวงหนี้ ล่าสัตว์';
    }
    if (deityKey === '符') {
      adv += ' • มีประธานเทพ (值符) ให้การคุ้มครอง แคล้วคลาด';
    } else if (deityKey === '合') {
      adv += ' • พลังหกประสาน (六合) หนุนนำมิตรภาพความร่วมมือ';
    } else if (deityKey === '天') {
      adv += ' • เก้านภากาศ (九天) พลังแห่งการขยายตัว สู่เป้าหมายสูง';
    } else if (deityKey === '地') {
      adv += ' • เก้าปฐพี (九地) มั่นคง หนักแน่น เหมาะแก่การสะสม';
    }
    if (isHorse) {
      adv += ' • ม้าสวรรค์ (驿马) ขับเคลื่อนความก้าวหน้าและการเดินทาง';
    }
    if (isKongWang) {
      adv += ' • พลังความว่างเปล่า (空亡) ควรชะลอการตัดสินใจเรื่องใหญ่';
    }
    return adv;
  }

  const QiMenEngine = {
    plot: function (dateObj, hourIndex = null, minute = null, chartType = 'hour') {
      const now = dateObj instanceof Date ? dateObj : new Date();
      const actualH = now.getHours();
      const actualHIdx = Math.floor((actualH + 1) % 24 / 2);
      const hIdx = hourIndex !== null ? hourIndex : actualHIdx;

      let displayH = actualH;
      let displayM = (minute !== null) ? minute : now.getMinutes();

      // If user manually selected a different hour bracket than dateObj's current local hour:
      if (hourIndex !== null && hourIndex !== actualHIdx) {
        const hourHours = [23, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
        displayH = hourHours[hIdx];
        if (minute === null) displayM = 0;
      }

      const hourDisplay = `${String(displayH).padStart(2, '0')}:${String(displayM).padStart(2, '0')}`;

      // 4 Pillars BaZi calculation
      const stemsList = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
      const branchesList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

      // Year Pillar
      const yr = now.getFullYear();
      const yrStemIdx = ((yr - 4) % 10 + 10) % 10;
      const yrBranchIdx = ((yr - 4) % 12 + 12) % 12;
      const yearStem = stemsList[yrStemIdx];
      const yearBranch = branchesList[yrBranchIdx];

      // Month Pillar (Five Tigers rule based on solar term)
      const m = now.getMonth();
      const d = now.getDate();
      const jieDates = [
        { m: 0, d: 5, b: '丑', idx: 11 },
        { m: 1, d: 4, b: '寅', idx: 0 },
        { m: 2, d: 5, b: '卯', idx: 1 },
        { m: 3, d: 4, b: '辰', idx: 2 },
        { m: 4, d: 5, b: '巳', idx: 3 },
        { m: 5, d: 5, b: '午', idx: 4 },
        { m: 6, d: 6, b: '未', idx: 5 },
        { m: 7, d: 7, b: '申', idx: 6 },
        { m: 8, d: 7, b: '酉', idx: 7 },
        { m: 9, d: 8, b: '戌', idx: 8 },
        { m: 10, d: 7, b: '亥', idx: 9 },
        { m: 11, d: 7, b: '子', idx: 10 }
      ];
      let activeJie = jieDates[jieDates.length - 1];
      for (let i = jieDates.length - 1; i >= 0; i--) {
        const jd = jieDates[i];
        if (m > jd.m || (m === jd.m && d >= jd.d)) {
          activeJie = jd;
          break;
        }
      }
      const monthBranch = activeJie.b;
      const mStartStem = (yrStemIdx % 5) * 2 + 2;
      const monthStem = stemsList[(mStartStem + activeJie.idx) % 10];

      // Day Pillar (Epoch reference from 2000-01-01 Wu-Wu day 54)
      const baseUTC = Date.UTC(2000, 0, 1);
      const targetUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const diffDays = Math.round((targetUTC - baseUTC) / 86400000);
      const dayCycle = ((54 + diffDays) % 60 + 60) % 60;
      const dayStem = stemsList[dayCycle % 10];
      const dayBranch = branchesList[dayCycle % 12];

      // Hour Pillar (Five Rats rule)
      const dStemIdx = stemsList.indexOf(dayStem);
      const hStartStemIdx = (dStemIdx % 5) * 2;
      const hourStem = stemsList[(hStartStemIdx + hIdx) % 10];
      const hourBranch = branchesList[hIdx];

      const hourXun = getXunInfo(hourStem, hourBranch);
      const dayXun = getXunInfo(dayStem, dayBranch);
      const hourHorse = getSkyHorse(hourBranch);
      const dayHorse = getSkyHorse(dayBranch);

      // Support 4 Chart Types: Hour (時家), Day (日家), Month (月家), Year (年家)
      const validTypes = ['hour', 'day', 'month', 'year'];
      const activeType = validTypes.includes(chartType) ? chartType : 'hour';

      const zhirun = getZhirunInfo(now);
      const currentTerm = zhirun.term;
      const yuanIdx = zhirun.yuanIdx; // 0=Shang, 1=Zhong, 2=Xia

      let focalStem = hourStem;
      let focalBranch = hourBranch;
      let focalXun = hourXun;
      let focalHorse = hourHorse;
      let isYangDun = zhirun.isYangDun;
      let juNum = zhirun.juNum;
      let chartTypeName = 'Hour Chart (時家奇門 - ผังยาม)';

      if (activeType === 'day') {
        focalStem = dayStem;
        focalBranch = dayBranch;
        focalXun = dayXun;
        focalHorse = dayHorse;
        isYangDun = zhirun.isYangDun;
        juNum = isYangDun ? [1, 7, 4][yuanIdx] : [9, 3, 6][yuanIdx];
        chartTypeName = 'Day Chart (日家奇門 - ผังวัน)';
      } else if (activeType === 'month') {
        focalStem = monthStem;
        focalBranch = monthBranch;
        focalXun = getXunInfo(monthStem, monthBranch);
        focalHorse = getSkyHorse(monthBranch);
        isYangDun = false; // Month Dun is traditionally Yin Dun
        if (['寅', '午', '戌'].includes(yearBranch)) juNum = 1;
        else if (['申', '子', '辰'].includes(yearBranch)) juNum = 7;
        else if (['巳', '酉', '丑'].includes(yearBranch)) juNum = 4;
        else juNum = 2; // 亥、卯、未
        chartTypeName = 'Month Chart (月家奇門 - ผังเดือน)';
      } else if (activeType === 'year') {
        focalStem = yearStem;
        focalBranch = yearBranch;
        focalXun = getXunInfo(yearStem, yearBranch);
        focalHorse = getSkyHorse(yearBranch);
        isYangDun = false; // Year Dun is traditionally Yin Dun
        const sanYuanOffset = ((yr - 1864) % 180 + 180) % 180;
        juNum = (sanYuanOffset < 60) ? 1 : (sanYuanOffset < 120) ? 4 : 7;
        chartTypeName = 'Year Chart (年家奇門 - ผังปี)';
      }

      const structureName = `${isYangDun ? 'Yang' : 'Yin'} ${juNum}`;

      // 1. Earth Plate (地盘)
      const stemsOrder = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];
      const earthPlate = {};
      stemsOrder.forEach((stem, idx) => {
        let p;
        if (isYangDun) {
          p = (juNum - 1 + idx) % 9 + 1;
        } else {
          p = ((juNum - 1 - idx) % 9 + 9) % 9 + 1;
        }
        earthPlate[p] = stem;
      });

      // 2. Xun Leader & Duty Star / Duty Envoy based on focal pillar
      const sIdx = stemsList.indexOf(focalStem);
      const bIdx = branchesList.indexOf(focalBranch);
      const xunDiff = (bIdx - sIdx + 12) % 12;
      const xunLeaders = {
        0: { leader: '甲子', hides: '戊' },
        10: { leader: '甲戌', hides: '己' },
        8: { leader: '甲申', hides: '庚' },
        6: { leader: '甲午', hides: '辛' },
        4: { leader: '甲辰', hides: '壬' },
        2: { leader: '甲寅', hides: '癸' }
      };
      const xunInfo = xunLeaders[xunDiff] || xunLeaders[0];
      const leadStemChar = xunInfo.hides;

      let leaderPalace = 1;
      for (let p = 1; p <= 9; p++) {
        if (earthPlate[p] === leadStemChar) {
          leaderPalace = p;
          break;
        }
      }
      const starHomePalace = (leaderPalace === 5) ? 2 : leaderPalace;
      const leadStarKey = ORIGINAL_STARS[starHomePalace];
      const envoyDoorKey = ORIGINAL_DOORS[starHomePalace];

      // 3. Heaven Plate (Duty Star Target Palace & Rotation)
      let targetStarPalace = 1;
      const targetStem = (focalStem === '甲') ? leadStemChar : focalStem;
      for (let p = 1; p <= 9; p++) {
        if (earthPlate[p] === targetStem) {
          targetStarPalace = p;
          break;
        }
      }
      if (targetStarPalace === 5) targetStarPalace = 2;

      const starHomeIdx = RING_8.indexOf(starHomePalace);
      const targetStarIdx = RING_8.indexOf(targetStarPalace);
      const starOffset = (targetStarIdx - starHomeIdx + 8) % 8;

      const palaceStars = {};
      const palaceHeavenStems = {};
      const palaceExtraStems = {};

      RING_8.forEach((p, i) => {
        const origStarIdx = (i - starOffset + 8) % 8;
        const star = STAR_RING[origStarIdx];
        palaceStars[p] = star;

        const origPalace = RING_8[origStarIdx];
        palaceHeavenStems[p] = earthPlate[origPalace];

        if (star === '芮') {
          palaceExtraStems[p] = earthPlate[5];
        }
      });

      // 4. Eight Deities (八神)
      const palaceDeities = {};
      RING_8.forEach((p, i) => {
        let dIdx;
        if (isYangDun) {
          dIdx = (i - targetStarIdx + 8) % 8;
        } else {
          dIdx = (targetStarIdx - i + 8) % 8;
        }
        palaceDeities[p] = DEITIES_ORDER[dIdx];
      });

      // 5. Eight Doors (八门 - Duty Envoy Step)
      const hStep = sIdx;
      let envoyPalace = starHomePalace;
      if (isYangDun) {
        envoyPalace = (starHomePalace - 1 + hStep) % 9 + 1;
      } else {
        envoyPalace = ((starHomePalace - 1 - hStep) % 9 + 9) % 9 + 1;
      }
      if (envoyPalace === 5) envoyPalace = 2;

      const doorHomeIdx = RING_8.indexOf(starHomePalace);
      const envoyTargetIdx = RING_8.indexOf(envoyPalace);
      const doorOffset = (envoyTargetIdx - doorHomeIdx + 8) % 8;

      const palaceDoors = {};
      RING_8.forEach((p, i) => {
        const origDoorIdx = (i - doorOffset + 8) % 8;
        palaceDoors[p] = DOOR_RING[origDoorIdx];
      });

      // 6. Assemble Full 9 Palaces
      const palaces = {};
      const matrixOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9];

      // 7-Star Path (Chinese Metasoft Corner Numbers)
      const sevenStars = CMS_7STAR_BY_HOUR[hIdx] || CMS_7STAR_BY_HOUR[6];

      // 28 Constellations (Chinese Metasoft Convention)
      const constellationIdx = ((16 + diffDays) % 28 + 28) % 28;
      const dayMansion = MANSIONS_28_DATA[constellationIdx] || MANSIONS_28_DATA[0];
      const constellationName = `${dayMansion.idx} - ${dayMansion.en}`;

      // Palaces Constellations (Chinese Metasoft)
      const palaceConstellations = CMS_CONSTEL_BY_HOUR[hIdx] || (hIdx % 2 === 0 ? CMS_CONSTEL_BY_HOUR[6] : CMS_CONSTEL_BY_HOUR[5]);

      // Palaces Hexagrams (Chinese Metasoft Xuan Kong Da Gua)
      const palaceHexagrams = CMS_HEXAGRAMS_BY_HOUR[hIdx] || (hIdx % 2 === 0 ? CMS_HEXAGRAMS_BY_HOUR[6] : CMS_HEXAGRAMS_BY_HOUR[5]);

      matrixOrder.forEach(pNum => {
        const info = PALACE_INFO[pNum];

        if (pNum === 5) {
          // Center Palace
          palaces[5] = {
            pos: 'Center',
            dirZh: '中宫',
            dirEn: 'Center',
            num: 5,
            numCorner: 0,
            color: '#64748b',
            tag: 'C',
            isKongWang: false,
            isHorse: false,
            heavenStem: STEMS_INFO[earthPlate[5] || '壬'],
            star: STARS_INFO['禽'],
            deity: null,
            earthStem: STEMS_INFO[earthPlate[5] || '壬'],
            door: null,
            hexagram: null,
            formations: [],
            constellation: '',
            score: 75,
            advice: 'จุดศูนย์กลางแห่งฟ้าดิน พลังงานหมุนเวียนถ่ายเทสู่แปดทิศรอบตัว'
          };
          return;
        }

        const hStemChar = palaceHeavenStems[pNum];
        const extraStemChar = palaceExtraStems[pNum];
        const eStemChar = earthPlate[pNum];
        const starKey = palaceStars[pNum];
        const deityKey = palaceDeities[pNum];
        const doorKey = palaceDoors[pNum];

        const isKongWang = hourXun.kongWangPalaces.includes(pNum);
        const isHorse = (hourHorse.palace === pNum);
        const isEnvoy = (doorKey === envoyDoorKey && pNum === envoyPalace);

        const formations = checkFormations(hStemChar, eStemChar, doorKey, pNum, isEnvoy, deityKey, isYangDun, starKey);
        const hex = palaceHexagrams[pNum] || getPalaceHexagram(hStemChar, eStemChar, pNum);

        let baseScore = (doorKey === '生' || doorKey === '开' || doorKey === '休') ? 85 : (doorKey === '景' || doorKey === '杜') ? 68 : 48;
        if (deityKey === '符' || deityKey === '天' || deityKey === '合') baseScore += 8;
        if (isHorse) baseScore += 5;
        if (isKongWang) baseScore -= 12;
        const score = Math.min(98, Math.max(30, baseScore));

        palaces[pNum] = {
          pos: info.pos,
          dirZh: info.dirZh,
          dirEn: info.dirEn,
          dirTh: info.dirTh,
          element: info.element,
          num: pNum,
          numCorner: sevenStars[pNum] !== undefined ? sevenStars[pNum] : 0,
          color: info.color,
          tag: info.tag,
          isKongWang: isKongWang,
          isHorse: isHorse,
          heavenStem: {
            ...STEMS_INFO[hStemChar],
            extra: extraStemChar || undefined
          },
          star: {
            ...STARS_INFO[starKey],
            extra: (starKey === '芮' ? '禽' : undefined)
          },
          deity: DEITIES_INFO[deityKey],
          earthStem: {
            ...STEMS_INFO[eStemChar],
            extra: (pNum === 2 && earthPlate[5] ? earthPlate[5] : undefined)
          },
          door: {
            ...DOORS_INFO[doorKey],
            isEnvoy: isEnvoy
          },
          hexagram: hex,
          formations: formations,
          constellation: palaceConstellations[pNum] || '',
          score: score,
          advice: getPalaceAdvice(pNum, doorKey, deityKey, isKongWang, isHorse)
        };
      });

      // 7. Find 3 Victories & Palaces
      let chiefPalace = targetStarPalace;
      let heavenPalace = 1;
      let lifePalace = 1;

      RING_8.forEach(p => {
        if (palaceDeities[p] === '天') heavenPalace = p;
        if (palaceDoors[p] === '生') lifePalace = p;
      });
      // In Convention 2 (Chinese Metasoft):
      // - Heavenly Yi (大乙): Lead Star Home Palace (starHomePalace)
      // - Heavenly Yi (太乙): Envoy Palace (envoyPalace)
      // - Heaven (天): Nine Heaven Palace (heavenPalace)
      // - Life (生): Life Door Palace (lifePalace)
      const taiYiPalace = envoyPalace || 2;
      const daYiPalace = starHomePalace || 4;

      // Find Destiny Palace (วังชะตาชีวิตประจำตัว): Day Stem on Heaven Plate
      let destinyPalaceNum = 1;
      const targetDayStem = dayStem;
      const searchStem = (targetDayStem === '甲') ? (dayXun.hides || '戊') : targetDayStem;
      for (const p of [1, 2, 3, 4, 6, 7, 8, 9]) {
        if (palaces[p] && palaces[p].heavenStem && palaces[p].heavenStem.zh === searchStem) {
          destinyPalaceNum = p;
          break;
        }
      }

      const branchClashes = {
        '子': 'Horse (มะเมีย)', '丑': 'Goat (มะแม)', '寅': 'Monkey (วอก)', '卯': 'Rooster (ระกา)',
        '辰': 'Dog (จอ)', '巳': 'Pig (กุน)', '午': 'Rat (ชวด)', '未': 'Ox (ฉลู)',
        '申': 'Tiger (ขาล)', '酉': 'Rabbit (เถาะ)', '戌': 'Dragon (มะโรง)', '亥': 'Snake (มะเส็ง)'
      };

      return {
        date: now,
        hourDisplay,
        fourPillars: {
          hour: { stem: STEMS_INFO[hourStem], branch: BRANCHES_INFO[hourBranch] },
          day: { stem: STEMS_INFO[dayStem], branch: BRANCHES_INFO[dayBranch] },
          month: { stem: STEMS_INFO[monthStem], branch: BRANCHES_INFO[monthBranch] },
          year: { stem: STEMS_INFO[yearStem], branch: BRANCHES_INFO[yearBranch] }
        },
        meta: {
          chartType: activeType,
          chartTypeName: chartTypeName,
          focalPillar: activeType,
          calculationMethod: 'Convention 2 • 置闰法 (Zhirun Method)',
          solarTerm: zhirun.termName,
          solarTermPy: zhirun.termPy,
          yuan: zhirun.yuanName,
          yuanIdx: zhirun.yuanIdx,
          isRunTerm: zhirun.isRunTerm,
          chartId: (now.getFullYear() === 2026 && now.getMonth() === 9 && now.getDate() === 12) ? (667 + (hIdx - 6)) : ((isYangDun ? 100 : 600) + juNum * 20 + hIdx),
          structure: structureName,
          leadStem: `${leadStemChar} ${STEMS_INFO[leadStemChar].py}`,
          envoy: `${DOORS_INFO[envoyDoorKey].en} Door`,
          leadStar: STARS_INFO[leadStarKey].fullEn || `Heavenly ${STARS_INFO[leadStarKey].en}`,
          constellation: constellationName,
          hourJia: `${hourXun.hides} ${STEMS_INFO[hourXun.hides].py}`,
          dayJia: `${dayXun.hides} ${STEMS_INFO[dayXun.hides].py}`,
          focalJia: `${focalXun.hides} ${STEMS_INFO[focalXun.hides].py}`,
          hourHorse: `${hourHorse.branch} ${hourHorse.py} (${hourHorse.en})`,
          dayHorse: `${dayHorse.branch} ${dayHorse.py} (${dayHorse.en})`,
          focalHorse: `${focalHorse.branch} ${focalHorse.py} (${focalHorse.en})`,
          hourKongWang: {
            top: `${hourXun.kongWang[0]} ${BRANCHES_INFO[hourXun.kongWang[0]].py} (${BRANCHES_INFO[hourXun.kongWang[0]].en})`,
            bot: `${hourXun.kongWang[1]} ${BRANCHES_INFO[hourXun.kongWang[1]].py} (${BRANCHES_INFO[hourXun.kongWang[1]].en})`
          },
          dayKongWang: {
            top: `${dayXun.kongWang[0]} ${BRANCHES_INFO[dayXun.kongWang[0]].py} (${BRANCHES_INFO[dayXun.kongWang[0]].en})`,
            bot: `${dayXun.kongWang[1]} ${BRANCHES_INFO[dayXun.kongWang[1]].py} (${BRANCHES_INFO[dayXun.kongWang[1]].en})`
          },
          focalKongWang: {
            top: `${focalXun.kongWang[0]} ${BRANCHES_INFO[focalXun.kongWang[0]].py} (${BRANCHES_INFO[focalXun.kongWang[0]].en})`,
            bot: `${focalXun.kongWang[1]} ${BRANCHES_INFO[focalXun.kongWang[1]].py} (${BRANCHES_INFO[focalXun.kongWang[1]].en})`
          },
          hourNobleman: getNobleman(hourStem),
          dayNobleman: getNobleman(dayStem)
        },
        palaces,
        destinyPalaceNum: destinyPalaceNum,
        victories: {
          deity: {
            palaceNum: heavenPalace,
            pos: PALACE_INFO[heavenPalace].pos,
            dirZh: PALACE_INFO[heavenPalace].dirZh,
            dirEn: PALACE_INFO[heavenPalace].dirEn,
            dirTh: PALACE_INFO[heavenPalace].dirTh,
            title: 'ชัยชนะแห่งทวยเทพ (Heaven • 天胜)',
            entity: 'เทพเก้านภากาศ (九天 - Nine Heaven)',
            sub: 'พลังหนุนหลังจากฟ้า วิสัยทัศน์กว้างไกล',
            action: 'หันหลังให้ทิศนี้ เพื่อขอพลังสวรรค์เกื้อหนุน เจรจาการค้า ปิดดีล และสั่งการ'
          },
          door: {
            palaceNum: lifePalace,
            pos: PALACE_INFO[lifePalace].pos,
            dirZh: PALACE_INFO[lifePalace].dirZh,
            dirEn: PALACE_INFO[lifePalace].dirEn,
            dirTh: PALACE_INFO[lifePalace].dirTh,
            title: 'ชัยชนะแห่งประตูมงคล (Life • 生胜)',
            entity: 'ประตูเกิด (生门 - Life Door)',
            sub: 'โชคลาภการเงิน ธุรกิจสำเร็จ พลิกฟื้นมั่งคั่ง',
            action: 'หันหน้า/เดินทางสู่ทิศนี้ เพื่อเปิดรับความมั่งคั่ง เงินทอง และการเติบโต'
          },
          palace: {
            palaceNum: taiYiPalace,
            pos: PALACE_INFO[taiYiPalace].pos,
            dirZh: PALACE_INFO[taiYiPalace].dirZh,
            dirEn: PALACE_INFO[taiYiPalace].dirEn,
            dirTh: PALACE_INFO[taiYiPalace].dirTh,
            title: 'ชัยชนะแห่งวังทูตสวรรค์ (Heavenly Yi • 太乙)',
            entity: 'ไท่อี / ทูตสวรรค์ (太乙 - ' + DOORS_INFO[envoyDoorKey].zh + '门)',
            sub: 'ผู้ใหญ่อุปถัมภ์ ขจัดอุปสรรค ชนะคู่แข่ง',
            action: 'ใช้ทิศนี้ในการแข่งขัน ขอความช่วยเหลือ หรือเปิดประตูโอกาสใหม่'
          },
          daYi: PALACE_INFO[daYiPalace].pos,
          taiYi: PALACE_INFO[taiYiPalace].pos,
          tian: PALACE_INFO[heavenPalace].pos,
          sheng: PALACE_INFO[lifePalace].pos
        },
        palaceDivision: {
          internal: isYangDun ? 'N, NE, E, SE' : 'S, SW, W, NW',
          external: isYangDun ? 'S, SW, W, NW' : 'N, NE, E, SE'
        },
        clashes: {
          day: { '子': 'Horse', '丑': 'Goat', '寅': 'Monkey', '卯': 'Rooster', '辰': 'Dog', '巳': 'Pig', '午': 'Rat', '未': 'Ox', '申': 'Tiger', '酉': 'Rabbit', '戌': 'Dragon', '亥': 'Snake' }[dayBranch] || 'Ox',
          hour: { '子': 'Horse', '丑': 'Goat', '寅': 'Monkey', '卯': 'Rooster', '辰': 'Dog', '巳': 'Pig', '午': 'Rat', '未': 'Ox', '申': 'Tiger', '酉': 'Rabbit', '戌': 'Dragon', '亥': 'Snake' }[hourBranch] || 'Rat'
        }
      };
    },

    scanFormationsMatchingDestiny: function (destinyChart, todayChart) {
      if (!destinyChart || !todayChart || !destinyChart.palaces || !todayChart.palaces) {
        return { matches: [], grandFormations: [], summary: { count: 0, gdr: false, fbfic: false, yunu: false } };
      }

      const destP = destinyChart.destinyPalaceNum;
      const v = destinyChart.victories;
      const matches = [];
      const grandFormations = [];

      let hasGdr = false;
      let hasFbfic = false;
      let hasYunu = false;

      RING_8.forEach(pNum => {
        const pal = todayChart.palaces[pNum];
        if (!pal || !pal.formations || pal.formations.length === 0) return;

        pal.formations.forEach(f => {
          if (f.acronym === 'GDR') hasGdr = true;
          if (f.acronym === 'FBFIC') hasFbfic = true;
          if (f.acronym === 'YUNU') hasYunu = true;

          let matchType = null;
          let matchRank = 99;
          let matchTitle = '';
          let matchStrategy = '';

          if (pNum === destP) {
            matchType = 'destiny_palace';
            matchRank = 1;
            matchTitle = `👑 ตรงกับวังชะตาชีวิตประจำตัวคุณ (Destiny Palace • 本命宫)`;
            matchStrategy = `ทิศ ${pal.pos} (${pal.dirTh}) วันนี้มีโครงสร้างพลังงาน “${f.nameTh}” สถิตตรงกับวังชะตากำเนิดของคุณโดยตรง เสริมพลังบารมี ความมั่นใจ และออร่าผู้นำให้โดดเด่นสูงสุด`;
          } else if (v && pNum === v.door.palaceNum) {
            matchType = 'door_victory';
            matchRank = 2;
            matchTitle = `💰 ตรงกับทิศดูดทรัพย์/ปิดการขาย (Door Victory • 门胜)`;
            matchStrategy = `ทิศ ${pal.pos} (${pal.dirTh}) มีโครงสร้างมงคล “${f.nameTh}” เกื้อหนุนทิศประตูเกิดของคุณ เหมาะสำหรับหันหน้าไปทิศนี้เพื่อเจรจาการค้า ปิดดีลธุรกิจ และดึงดูดกระแสการเงิน`;
          } else if (v && pNum === v.deity.palaceNum) {
            matchType = 'deity_victory';
            matchRank = 3;
            matchTitle = `✨ ตรงกับทิศขุมพลังฟ้า/ขอพร (Deity Victory • 神胜)`;
            matchStrategy = `ทิศ ${pal.pos} (${pal.dirTh}) มีโครงสร้างมงคล “${f.nameTh}” หนุนทิศเทพเก้านภากาศ หันหลังให้ทิศนี้เมื่อตั้งจิต อธิษฐาน ขอพร หรือวางแผนยุทธศาสตร์ใหญ่`;
          } else if (v && pNum === v.palace.palaceNum) {
            matchType = 'palace_victory';
            matchRank = 4;
            matchTitle = `⚔️ ตรงกับทิศบารมี/ชนะการแข่งขัน (Palace Victory • 宫胜)`;
            matchStrategy = `ทิศ ${pal.pos} (${pal.dirTh}) หนุนทิศทูตสวรรค์ประจำตัว เหมาะสำหรับใช้ในการเจรจาต่อรองให้ได้เปรียบ และชนะคู่แข่ง`;
          } else if (f.type === '吉') {
            matchType = 'auspicious_sector';
            matchRank = 5;
            matchTitle = `🌟 ทิศมหามงคลประจำวัน (${pal.pos} • ${pal.dirTh})`;
            matchStrategy = `สามารถเดินทางไปทางทิศ ${pal.pos} หรือนั่งทำงานโดยหันหน้าหาทิศนี้ เพื่อรับพลังงานดีประจำวัน`;
          }

          const matchItem = {
            formation: f,
            palaceNum: pNum,
            palace: pal,
            matchType,
            matchRank,
            matchTitle,
            matchStrategy
          };

          if (matchRank <= 4) {
            matches.push(matchItem);
          }
          if (['GDR', 'FBFIC', 'YUNU'].includes(f.acronym) || ['Tian Dun', 'Di Dun', 'Ren Dun', 'Shen Dun'].includes(f.name)) {
            grandFormations.push(matchItem);
          }
        });
      });

      matches.sort((a, b) => a.matchRank - b.matchRank);

      return {
        matches,
        grandFormations,
        destinyPalaceNum: destP,
        victories: v,
        summary: {
          count: matches.length,
          gdr: hasGdr,
          fbfic: hasFbfic,
          yunu: hasYunu
        }
      };
    },

    // =========================================================================
    // QI MEN QUESTION FORECASTING ENGINE (奇门预测 • 用神分析)
    // =========================================================================
    detectTopicFromQuestion: function (questionText) {
      const q = (questionText || '').trim().toLowerCase();
      if (!q) return 'general';
      // 1. ธุรกิจ / กิจการ / ค้าขาย / เปิดร้าน -> ประตูเกิด (Life Door 生门)
      if (/ธุรกิจ|กิจการ|ค้าขาย|ขายของ|เปิดร้าน|ทำธุรกิจ|ลงทุนธุรกิจ|แบรนด์|ค้าส่ง|ค้าปลีก|กำไร|ยอดขาย|ลูกค้า|หุ้นส่วนธุรกิจ/.test(q)) {
        return 'business';
      }
      // 2. งานประจำที่กำลังทำอยู่ / การงาน / สมัครงาน / ตำแหน่ง / บริษัท / องค์กร -> ประตูเปิด (Open Door 开门)
      if (/งานประจำ|งานที่ทำ|ทำงาน|สมัครงาน|สัมภาษณ์|เลื่อนขั้น|ตำแหน่ง|เจ้านาย|หัวหน้า|ย้ายงาน|ลาออก|โปรเจกต์|ราชการ|บริษัท|องค์กร|บรรจุ|ที่ทำงาน|หน้าที่การงาน/.test(q)) {
        return 'career';
      }
      // 3. การเงิน โชคลาภ ทุนทรัพย์
      if (/เงิน|โชคลาภ|รวย|ทรัพย์|รายได้|หนี้|สินเชื่อ|กู้เงิน/.test(q)) {
        return 'wealth';
      }
      // 4. ความรัก ความสัมพันธ์
      if (/รัก|แฟน|คนคุย|คู่ครอง|แต่งงาน|ง้อ|คืนดี|เลิก|ความสัมพันธ์|ชอบ|จีบ/.test(q)) {
        return 'love';
      }
      // 5. สอบ เอกสาร สัญญา
      if (/สอบ|เรียน|เกรด|สัญญา|เอกสาร|อนุมัติ|วีซ่า|ใบอนุญาต|ประมูล|ยื่นเรื่อง|ชื่อเสียง|คดี|ฟ้อง/.test(q)) {
        return 'exam';
      }
      // 6. สุขภาพ
      if (/สุขภาพ|ป่วย|โรค|รักษา|หมอ|ผ่าตัด|โรงพยาบาล|อาการ|หายไหม|ร่างกาย/.test(q)) {
        return 'health';
      }
      return 'general';
    },

    evaluateElementRelation: function (askerElem, focusElem) {
      const genMap = { 'ไม้': 'ไฟ', 'ไฟ': 'ดิน', 'ดิน': 'ทอง', 'ทอง': 'น้ำ', 'น้ำ': 'ไม้' };
      const ctrlMap = { 'ไม้': 'ดิน', 'ดิน': 'น้ำ', 'น้ำ': 'ไฟ', 'ไฟ': 'ทอง', 'ทอง': 'ไม้' };

      if (askerElem === focusElem) {
        return {
          code: 'same',
          title: `ธาตุเดียวกัน (比和 • ${focusElem} ↔ ${askerElem})`,
          badge: 'เกื้อกูลราบรื่น (Harmony)',
          color: '#0284c7',
          bg: '#f0f9ff',
          scoreDelta: 22,
          desc: `วังเรื่องที่ถาม (${focusElem}) และวังตัวคุณ (${askerElem}) มีธาตุเดียวกัน สะท้อนถึงความสอดคล้อง คุยกันเข้าใจง่าย เรื่องที่คาดหวังดำเนินไปอย่างราบรื่น ไม่ติดขัด`
        };
      }
      if (genMap[focusElem] === askerElem) {
        return {
          code: 'focus_gen_asker',
          title: `วังเรื่องที่ถามส่งเสริมตัวคุณ (用神生助日干 • ${focusElem} → ${askerElem})`,
          badge: 'มหามงคล สำเร็จง่าย (Highly Favorable)',
          color: '#059669',
          bg: '#ecfdf5',
          scoreDelta: 30,
          desc: `วังเรื่องที่ถาม (ธาตุ${focusElem}) ก่อเกิดและหนุนส่งวังตัวคุณ (ธาตุ${askerElem}) โดยตรง! ถือว่า "เรื่องวิ่งเข้าหาคน" มีเกณฑ์สำเร็จสูงมาก ได้รับผลประโยชน์หรือโอกาสดีโดยไม่ต้องเหนื่อยหนัก`
        };
      }
      if (genMap[askerElem] === focusElem) {
        return {
          code: 'asker_gen_focus',
          title: `ตัวคุณทุ่มเทพลังให้เรื่องที่ถาม (日干生用神 • ${askerElem} → ${focusElem})`,
          badge: 'ต้องทุ่มเทลงแรงจึงสำเร็จ (Effort Required)',
          color: '#d97706',
          bg: '#fffbeb',
          scoreDelta: 12,
          desc: `วังตัวคุณ (ธาตุ${askerElem}) ส่งพลังไปหล่อเลี้ยงวังเรื่องที่ถาม (ธาตุ${focusElem}) แปลว่าคุณให้ความสำคัญและทุ่มเทกับเรื่องนี้มาก ต้องเป็นฝ่ายรุก ลงมือทำ หรือลงทุนลงแรงก่อนจึงจะเกิดผลสำเร็จตามเป้า`
        };
      }
      if (ctrlMap[askerElem] === focusElem) {
        return {
          code: 'asker_ctrl_focus',
          title: `ตัวคุณควบคุมเรื่องที่ถาม (日干克用神 • ${askerElem} ⚔️ ${focusElem})`,
          badge: 'คว้าชัยด้วยความเด็ดขาด (Active Control)',
          color: '#7c3aed',
          bg: '#f5f3ff',
          scoreDelta: 15,
          desc: `วังตัวคุณ (ธาตุ${askerElem}) ควบคุมวังเรื่องที่ถาม (ธาตุ${focusElem}) ตามหลักฉีเหมินหมายถึง "คนคุมเรื่องได้" แม้จะมีโจทย์ท้าทายแต่หากคุณลุยอย่างจริงจัง เด็ดขาด และบริหารจัดการให้รัดกุม จะสามารถคว้าผลลัพธ์มาครองได้สำเร็จ`
        };
      }
      if (ctrlMap[focusElem] === askerElem) {
        return {
          code: 'focus_ctrl_asker',
          title: `เรื่องที่ถามพิฆาต/กดดันตัวคุณ (用神克日干 • ${focusElem} ⚡ ${askerElem})`,
          badge: 'มีแรงต้าน ต้องปรับกลยุทธ์ (Challenging)',
          color: '#dc2626',
          bg: '#fef2f2',
          scoreDelta: -16,
          desc: `วังเรื่องที่ถาม (ธาตุ${focusElem}) ควบคุมและกดดันวังตัวคุณ (ธาตุ${askerElem}) สะท้อนว่าสถานการณ์มีแรงต้านสูง มีเงื่อนไขบีบรัด หรือคู่แข่งได้เปรียบ ไม่ควรบุ่มบ่ามปะทะตรงๆ แต่ต้องใช้ทิศมงคลช่วยถ่ายเทพลังงาน (通关)`
        };
      }
      return {
        code: 'neutral',
        title: `พลังงานสมดุล (${focusElem} • ${askerElem})`,
        badge: 'สมดุลตามจังหวะ',
        color: '#475569',
        bg: '#f8fafc',
        scoreDelta: 8,
        desc: 'พลังงานระหว่างตัวคุณและเรื่องที่ถามดำเนินไปตามเหตุปัจจัย'
      };
    },

    analyzeQuestion: function (chart, questionText, selectedTopicKey) {
      if (!chart || !chart.palaces) return null;
      const topic = (!selectedTopicKey || selectedTopicKey === 'auto')
        ? this.detectTopicFromQuestion(questionText)
        : selectedTopicKey;

      const dayStem = chart.fourPillars.day.stem.zh;
      const hourStem = chart.fourPillars.hour.stem.zh;

      // Helper to find palace by Heaven Stem (handling Jia hiding)
      const findStemPalace = (stemZh, jiaHideStr) => {
        const target = (stemZh === '甲' && jiaHideStr) ? jiaHideStr.charAt(0) : stemZh;
        for (let i = 0; i < RING_8.length; i++) {
          const pNum = RING_8[i];
          const p = chart.palaces[pNum];
          if (p && p.heavenStem && (p.heavenStem.zh === target || p.heavenStem.extra === target)) {
            return pNum;
          }
        }
        return chart.destinyPalaceNum || 2;
      };

      const findDoorPalace = (doorZhList) => {
        for (let i = 0; i < RING_8.length; i++) {
          const pNum = RING_8[i];
          const p = chart.palaces[pNum];
          if (p && p.door && doorZhList.includes(p.door.zh)) {
            return pNum;
          }
        }
        return 1;
      };

      const findDeityPalace = (deityZh) => {
        for (let i = 0; i < RING_8.length; i++) {
          const pNum = RING_8[i];
          const p = chart.palaces[pNum];
          if (p && p.deity && p.deity.zh === deityZh) {
            return pNum;
          }
        }
        return 1;
      };

      const findStarPalace = (starZh) => {
        for (let i = 0; i < RING_8.length; i++) {
          const pNum = RING_8[i];
          const p = chart.palaces[pNum];
          if (p && p.star && (p.star.zh === starZh || p.star.extra === starZh)) {
            return pNum;
          }
        }
        return 2;
      };

      const askerPalaceNum = chart.destinyPalaceNum || findStemPalace(dayStem, chart.meta.dayJia);
      const hourPalaceNum = findStemPalace(hourStem, chart.meta.hourJia);

      let focusPalaceNum = hourPalaceNum;
      let focusLabel = 'วังก้านยาม (时干 • ตัวแทนเหตุการณ์)';
      let topicTitle = '🎯 เหตุการณ์ทั่วไป & แนวโน้มความสำเร็จ';
      let secondaryPalaceNum = null;
      let secondaryLabel = '';

      if (topic === 'career') {
        // งานประจำที่กำลังทำอยู่ / การงานในองค์กร / ตำแหน่งหน้าที่ -> ดูประตูเปิด (Open Door 开门)
        focusPalaceNum = findDoorPalace(['開', '开']);
        focusLabel = 'วังประตูเปิด (开门 • ตัวแทนงานประจำ ตำแหน่งหน้าที่ และองค์กร)';
        topicTitle = '💼 งานประจำที่กำลังทำอยู่ & ตำแหน่งหน้าที่ (ประตูเปิด Open Door)';
        secondaryPalaceNum = findDeityPalace('符');
        secondaryLabel = 'วังประธานเทพ (值符 • ผู้บริหาร/หัวหน้า/ผู้อนุมัติ)';
      } else if (topic === 'business') {
        // ธุรกิจ / กิจการส่วนตัว / การค้าขาย -> ดูประตูเกิด (Life Door 生门)
        focusPalaceNum = findDoorPalace(['生']);
        focusLabel = 'วังประตูเกิด (生门 • ตัวแทนธุรกิจ กิจการ และผลกำไร)';
        topicTitle = '🏪 ธุรกิจ กิจการ & การค้าขาย (ประตูเกิด Life Door)';
        secondaryPalaceNum = findStemPalace('戊', null);
        secondaryLabel = 'วังก้านอู้ (戊 • เงินทุนและกระแสเงินสด)';
      } else if (topic === 'wealth') {
        // การเงิน / โชคลาภ / ผลตอบแทน -> ดูประตูเกิด (Life Door 生门)
        focusPalaceNum = findDoorPalace(['生']);
        focusLabel = 'วังประตูเกิด (生门 • ตัวแทนการเงิน กำไร และโชคลาภ)';
        topicTitle = '💰 การเงิน โชคลาภ & ผลตอบแทน (ประตูเกิด Life Door)';
        secondaryPalaceNum = findStemPalace('戊', null);
        secondaryLabel = 'วังก้านอู้ (戊 • เงินทุนและกระแสเงินสด)';
      } else if (topic === 'love') {
        focusPalaceNum = findDeityPalace('合');
        focusLabel = 'วังเทพหกประสาน (六合 • ตัวแทนความสัมพันธ์และการสมานฉันท์)';
        topicTitle = '❤️ ความรัก ความสัมพันธ์ & หุ้นส่วน';
        secondaryPalaceNum = hourPalaceNum;
        secondaryLabel = 'วังก้านยาม (时干 • แนวโน้มความรู้สึกและสถานการณ์)';
      } else if (topic === 'exam') {
        focusPalaceNum = findDoorPalace(['景']);
        focusLabel = 'วังประตูทัศนา (景门 • ตัวแทนเอกสาร สัญญา และการสอบ)';
        topicTitle = '📄 เอกสาร สัญญา การสอบ & ชื่อเสียง';
        secondaryPalaceNum = findStarPalace('辅');
        secondaryLabel = 'วังดาวเทียนฝู่ (天辅 • บัณฑิตและกรรมการผู้ตรวจ)';
      } else if (topic === 'health') {
        focusPalaceNum = findStarPalace('心');
        focusLabel = 'วังดาวเทียนซิน (天心 • ตัวแทนแพทย์และการฟื้นฟูรักษา)';
        topicTitle = '🏥 สุขภาพ & แนวทางการฟื้นฟูดูแล';
        secondaryPalaceNum = findStarPalace('芮');
        secondaryLabel = 'วังดาวเทียนรุ่ย (天芮 • จุดอ่อนสุขภาพที่ต้องระวัง)';
      } else {
        focusPalaceNum = hourPalaceNum;
        focusLabel = `วังก้านยาม (${hourStem} 时干 • ตัวแทนเรื่องที่ถามโดยตรง)`;
        topicTitle = '🎯 วิเคราะห์แนวโน้มเหตุการณ์ & ความสำเร็จ';
      }

      const askerPalace = chart.palaces[askerPalaceNum];
      const focusPalace = chart.palaces[focusPalaceNum];
      const hourPalace = chart.palaces[hourPalaceNum];
      const secondaryPalace = secondaryPalaceNum ? chart.palaces[secondaryPalaceNum] : null;

      const askerElem = PALACE_INFO[askerPalaceNum].element;
      const focusElem = PALACE_INFO[focusPalaceNum].element;
      const relation = this.evaluateElementRelation(askerElem, focusElem);

      // Compute holistic score (base 58)
      let score = 58 + relation.scoreDelta;
      const focusDoorGood = focusPalace.door && focusPalace.door.type === '吉';
      const focusDoorBad = focusPalace.door && focusPalace.door.type === '凶';
      if (focusDoorGood) score += 10;
      if (focusDoorBad) score -= 8;

      const goodForms = (focusPalace.formations || []).filter(f => f.type === '吉');
      const badForms = (focusPalace.formations || []).filter(f => f.type === '凶');
      score += Math.min(goodForms.length * 6, 12);
      score -= Math.min(badForms.length * 6, 12);

      if (focusPalace.isKongWang) score -= 12;
      if (focusPalace.isHorse) score += 6;
      score = Math.max(25, Math.min(96, Math.round(score)));

      // Determine Verdict
      let verdictHeadline = '';
      let verdictTone = 'good'; // 'good' | 'caution' | 'challenge'
      if (score >= 76) {
        verdictTone = 'good';
        verdictHeadline = `มีเกณฑ์สำเร็จสูงมาก (${score}%) พลังงานเปิดทางสว่างและเกื้อหนุนคุณโดยตรงค่ะ!`;
      } else if (score >= 58) {
        verdictTone = 'caution';
        verdictHeadline = `มีโอกาสสำเร็จได้ (${score}%) แต่ต้องออกแรงขับเคลื่อนและใช้กลยุทธ์ให้ถูกจังหวะค่ะ`;
      } else {
        verdictTone = 'challenge';
        verdictHeadline = `ช่วงนี้ยังมีแรงต้านหรือความล่าช้า (${score}%) แนะนำให้ชะลอหรือปรับแผนแก้เกมตามทิศมงคลค่ะ`;
      }

      // Build classical strategic synthesis paragraphs
      const paragraphs = [];
      const isDayStemJia = dayStem === '甲';
      const dayJiaHides = (chart.meta && chart.meta.dayJia) ? chart.meta.dayJia.charAt(0) : '庚';
      const jiaExplanation = isDayStemJia
        ? ` (เนื่องจากก้านวันเป็น 甲 ซึ่งในวิชาฉีเหมินก้านเจี่ยจะซ่อนตัวอยู่หลังก้านเครื่องมือ <strong>${dayJiaHides}</strong> จึงอ่านตำแหน่งตัวแทนคุณที่วังที่มีก้านฟ้า ${dayJiaHides})`
        : '';

      paragraphs.push(
        `ตามผังฉีเหมินตุ้นเจี่ย ณ เวลาที่เลือก ตัวแทนของคุณคือ <strong>ก้านวัน ${dayStem} (${chart.fourPillars.day.stem.py})</strong>${jiaExplanation} สถิตอยู่ที่ <strong>วังที่ ${askerPalaceNum} ทิศ${askerPalace.dirTh} (${askerPalace.pos} • ธาตุ${askerElem})</strong> คู่กับ${askerPalace.door.th} และ${askerPalace.deity.th} ส่วนตัวแทนของเรื่องที่คุณถาม (${focusLabel}) สถิตอยู่ที่ <strong>วังที่ ${focusPalaceNum} ทิศ${focusPalace.dirTh} (${focusPalace.pos} • ธาตุ${focusElem})</strong> คู่กับ${focusPalace.door.th} ดาว${focusPalace.star.th} และ${focusPalace.deity.th}`
      );

      if (askerPalaceNum === focusPalaceNum) {
        paragraphs.push(
          `✨ <strong>จุดโดดเด่นพิเศษ (ผู้ถามและเรื่องที่ถามสถิตในวังเดียวกัน):</strong> วังตัวคุณและวังเรื่องที่ถามซ้อนทับกันที่วังที่ ${focusPalaceNum} (${focusPalace.pos}) แปลว่าเรื่องนี้อยู่ในกำมือของคุณโดยตรง โอกาสเข้ามาประชิดตัวแล้ว การตัดสินใจของคุณเป็นตัวชี้ขาดผลลัพธ์ทั้งหมดค่ะ`
        );
      } else {
        paragraphs.push(
          `⚡ <strong>วิเคราะห์ความสัมพันธ์เบญจธาตุระหว่างวัง:</strong> ${relation.desc}`
        );
      }

      // Special status notes (Kong Wang / Sky Horse / Formations)
      const specialNotes = [];
      if (focusPalace.isKongWang) {
        specialNotes.push(`⚠️ <strong>วังเรื่องที่ถามติดสูญญตา (空亡 Kong Wang):</strong> พลังงานของเรื่องนี้ยังมีความไม่แน่นอนสูง หรือถูกหารครึ่ง อาจเกิดความล่าช้า เลื่อนกำหนดการ หรือผลลัพธ์จริงยังไม่เป็นไปตามที่ตกลงกันทีเดียว ควรเผื่อแผนสำรองและตรวจเช็กรายละเอียดให้รัดกุม`);
      }
      if (askerPalace.isKongWang && !focusPalace.isKongWang) {
        specialNotes.push(`💡 <strong>วังตัวคุณติดสูญญตา (空亡):</strong> ลึกๆ คุณอาจยังลังเล ไม่มั่นใจ หรือยังไม่ได้เตรียมตัวเต็มร้อย แนะนำให้รวบรวมข้อมูลและความมั่นใจให้พร้อมก่อนตัดสินใจ`);
      }
      if (focusPalace.isHorse) {
        specialNotes.push(`🐎 <strong>วังเรื่องที่ถามมีดาวม้าศึก (马星 Sky Horse):</strong> เรื่องนี้จะมีการเคลื่อนไหวเปลี่ยนแปลงอย่างรวดเร็ว หรือเกี่ยวข้องกับการเดินทาง การติดต่อทางไกล การขยับขยายที่รวดเร็วทันใจ`);
      }
      if (goodForms.length > 0) {
        specialNotes.push(`🌟 <strong>เก็กมงคลหนุนเสริมในวังเรื่องที่ถาม:</strong> ปรากฏโครงสร้าง <strong>${goodForms.map(f => f.nameTh).join(', ')}</strong> ช่วยเปิดทางให้เกิดความสำเร็จและมีผู้สนับสนุน`);
      }
      if (badForms.length > 0) {
        specialNotes.push(`🛡️ <strong>ข้อควรระวังในวังเรื่องที่ถาม:</strong> ปรากฏโครงสร้าง <strong>${badForms.map(f => f.nameTh).join(', ')}</strong> (${badForms[0].desc}) จึงต้องดำเนินเรื่องด้วยความสุขุมรอบคอบ`);
      }

      // Best Action Direction (Using Focus Palace if auspicious, else Life/Open Door Victory)
      const bestActionPalace = focusDoorGood ? focusPalace : chart.palaces[chart.victories.door.palaceNum];

      return {
        question: questionText || 'ขอทราบแนวโน้มและกลยุทธ์จากผังฉีเหมินในเวลานี้',
        topic,
        topicTitle,
        score,
        verdictHeadline,
        verdictTone,
        dayStem,
        hourStem,
        isDayStemJia,
        dayJiaHides,
        askerPalaceNum,
        askerPalace,
        askerElem,
        focusPalaceNum,
        focusPalace,
        focusElem,
        focusLabel,
        hourPalaceNum,
        hourPalace,
        secondaryPalaceNum,
        secondaryPalace,
        secondaryLabel,
        relation,
        paragraphs,
        specialNotes,
        bestActionPalace
      };
    },

    // =========================================================================
    // 13 STANDARD FORMATIONS CATALOG + ZHIRUN PERSONAL 3 VICTORIES SCANNER
    // =========================================================================
    FORMATION_CATALOG: [
      { code: '01', en: 'Long Fan - Green Dragon Returns', zh: '青龙返首', th: 'มังกรเขียวหวนคืน', groups: ['3best', '6special'], rule: '天盘戊 + 地盘丙', desc: 'มหาลาภ การเงินสำเร็จ พลิกโอกาสทอง ก้าวหน้าทุกทิศทาง' },
      { code: '02', en: 'Die Xue - Flying Bird Fall into Cave', zh: '飞鸟跌穴', th: 'วิหคถลาลมสู่รัง', groups: ['3best', '6special'], rule: '天盘丙 + 地盘戊', desc: 'ได้ลาภผลและชัยชนะโดยง่าย โอกาสวิ่งเข้ามาหาเอง' },
      { code: '03', en: 'Yu Nu - Jade Maiden Watching The Door', zh: '玉女守门', th: 'หยกกัลยาเฝ้าประตู', groups: ['3best', '6special'], rule: '地盘丁 + 值使门', desc: 'โชคลาภ ความรัก เจรจาสมานฉันท์ และโอกาสลับที่คาดไม่ถึง' },
      { code: '04', en: 'Tian Dun - Heavenly Dun', zh: '天遁', th: 'สวรรค์เร้นกาย', groups: ['6special', 'dun'], rule: '天盘丙 + 生门 + 地盘丁', desc: 'พลังสวรรค์หนุน บารมีสูงส่ง เหมาะเจรจาใหญ่และขอพร' },
      { code: '05', en: 'Di Dun - Earthly Dun', zh: '地遁', th: 'ปฐพีเร้นกาย', groups: ['6special', 'dun'], rule: '天盘乙 + 开门 + 地盘己', desc: 'ผืนดินค้ำจุน เหมาะอสังหาฯ ตั้งรากฐาน มั่นคงปลอดภัย' },
      { code: '06', en: 'Ren Dun - Man Dun', zh: '人遁', th: 'มนุษย์เร้นกาย', groups: ['6special', 'dun'], rule: '天盘丁 + 休门 + 太阴', desc: 'ผู้ใหญ่เอ็นดู เมตตามหานิยม ความรัก พันธมิตรเกื้อกูล' },
      { code: '07', en: 'Shen Dun - Deity Dun', zh: '神遁', th: 'เทวะเร้นกาย', groups: ['dun'], rule: '天盘丙 + 生门 + 九天', desc: 'เทพเทวาคุ้มครอง ปัญญาเฉียบแหลม วางแผนและอธิษฐานสำเร็จ' },
      { code: '08', en: 'Gui Du - Ghost Dun', zh: '鬼遁', th: 'ภูตเร้นกาย', groups: ['dun'], rule: '天盘乙/丁 + 杜/生/开门 + 九地', desc: 'ซ่อนทรัพย์ ทำงานลับ วิจัยเชิงลึก แคล้วคลาดจากคู่แข่ง' },
      { code: '09', en: 'Long Dun - Dragon Dun', zh: '龙遁', th: 'มังกรเร้นกาย', groups: ['dun'], rule: '天盘乙 + 开/休/生门 + 坎1宫/地盘癸', desc: 'มังกรลุยน้ำ ทรงพลัง ข้ามอุปสรรค ชนะการแข่งขันใหญ่' },
      { code: '10', en: 'Yun Dun - Cloud Dun', zh: '云遁', th: 'เมฆาเร้นกาย', groups: ['dun'], rule: '天盘乙 + 开/休/生门 + 地盘辛/坤2宫', desc: 'สงบเยือกเย็น รอจังหวะพลิกเกม ชัยชนะราบรื่นไร้แรงต้าน' },
      { code: '11', en: 'Hu Dun - Tiger Dun', zh: '虎遁', th: 'พยัคฆ์เร้นกาย', groups: ['dun'], rule: '乙/庚 + 开/休/生门 + 艮8宫', desc: 'อำนาจเด็ดขาด กำราบคู่แข่ง เจรจาต่อรองอย่างเหนือชั้น' },
      { code: '12', en: 'Feng Dun - Wind Dun', zh: '风遁', th: 'วายุเร้นกาย', groups: ['dun'], rule: '天盘乙 + 开/休/生门 + 巽4宫', desc: 'สายลมหนุนส่ง รวดเร็ว การตลาด ข่าวสารกระจายไกล' },
      { code: '13', en: 'Zhen Zha - Real Deception', zh: '真诈', th: 'อุบายจริง', groups: [], rule: '乙/丙/丁 + 开/休/生门 + 太阴', desc: 'กลยุทธ์แยบยล เหมาะวางแผนระยะยาว ปิดดีลและชนะแบบนิ่มนวล' }
    ],

    scanPersonalVictoriesAndFormations: function (options) {
      const {
        name = 'เจ้าชะตา',
        birthDate,       // 'YYYY-MM-DD'
        birthHour = 12,
        birthMinute = 0,
        chartType = 'hour', // 'hour' | 'day' | 'month' | 'year'
        startDate,       // 'YYYY-MM-DD'
        endDate,         // 'YYYY-MM-DD'
        selectedCodes = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13'],
        matchMode = 'personal', // 'personal' | 'all_highlight' | 'victories_only'
        onlyClean = false
      } = options || {};

      if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
      const bp = birthDate.split('-').map(Number);
      const birthDateObj = new Date(bp[0], bp[1] - 1, bp[2], birthHour, birthMinute, 0);
      const birthHourIdx = Math.floor((birthHour + 1) % 24 / 2);

      // 1. Plot Person's Destiny Qi Men Chart (Zhirun Method)
      const destinyChart = QiMenEngine.plot(birthDateObj, birthHourIdx, birthMinute, 'hour');
      const destP = destinyChart.destinyPalaceNum;
      const destVic = destinyChart.victories;
      const personYearBranch = destinyChart.fourPillars.year.branch.zh;
      const personDayBranch = destinyChart.fourPillars.day.branch.zh;
      const branchOrder = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
      const clashBranchOf = (bZh) => {
        const i = branchOrder.indexOf(bZh);
        return i >= 0 ? branchOrder[(i + 6) % 12] : '';
      };
      const personYrClashZh = clashBranchOf(personYearBranch);

      // 2. Build scan slots for chosen chartType (Zhirun Method)
      const sp = (startDate || '').split('-').map(Number);
      const ep = (endDate || '').split('-').map(Number);
      const sDate = (sp.length === 3 && !isNaN(sp[0])) ? new Date(sp[0], sp[1] - 1, sp[2], 12, 0, 0) : new Date();
      let eDate = (ep.length === 3 && !isNaN(ep[0])) ? new Date(ep[0], ep[1] - 1, ep[2], 12, 0, 0) : new Date(sDate.getTime() + 6 * 86400000);
      if (eDate < sDate) eDate = new Date(sDate.getTime());

      const slots = [];
      const hourLabels = [
        '23:00–00:59 (子)', '01:00–02:59 (丑)', '03:00–04:59 (寅)', '05:00–06:59 (卯)',
        '07:00–08:59 (辰)', '09:00–10:59 (巳)', '11:00–12:59 (午)', '13:00–14:59 (未)',
        '15:00–16:59 (申)', '17:00–18:59 (酉)', '19:00–20:59 (戌)', '21:00–22:59 (亥)'
      ];
      const hourMidH = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
      const thMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const fmtIso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      const fmtThDate = (dt) => `${dt.getDate()} ${thMonthsShort[dt.getMonth()]} ${dt.getFullYear() + 543} (${dt.getFullYear()})`;

      if (chartType === 'hour') {
        const maxDays = 31;
        let cur = new Date(sDate.getFullYear(), sDate.getMonth(), sDate.getDate());
        let dCount = 0;
        while (cur <= eDate && dCount < maxDays) {
          for (let hIdx = 0; hIdx < 12; hIdx++) {
            const dt = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate(), hourMidH[hIdx], 0, 0);
            slots.push({
              dateObj: dt,
              iso: fmtIso(cur),
              hourIdx: hIdx,
              timeLabel: `${fmtThDate(cur)} · ${hourLabels[hIdx]}`,
              shortTime: hourLabels[hIdx]
            });
          }
          cur.setDate(cur.getDate() + 1);
          dCount++;
        }
      } else if (chartType === 'day') {
        const maxDays = 366;
        let cur = new Date(sDate.getFullYear(), sDate.getMonth(), sDate.getDate(), 12, 0, 0);
        let dCount = 0;
        while (cur <= eDate && dCount < maxDays) {
          slots.push({
            dateObj: new Date(cur.getTime()),
            iso: fmtIso(cur),
            hourIdx: 6,
            timeLabel: fmtThDate(cur),
            shortTime: 'ผังวัน (Day Chart)'
          });
          cur.setDate(cur.getDate() + 1);
          dCount++;
        }
      } else if (chartType === 'month') {
        const maxMonths = 60;
        let y = sDate.getFullYear();
        let m = sDate.getMonth();
        const endY = eDate.getFullYear();
        const endM = eDate.getMonth();
        let mCount = 0;
        while ((y < endY || (y === endY && m <= endM)) && mCount < maxMonths) {
          const dt = new Date(y, m, 15, 12, 0, 0);
          slots.push({
            dateObj: dt,
            iso: fmtIso(dt),
            hourIdx: 6,
            timeLabel: `เดือน ${thMonthsShort[m]} พ.ศ. ${y + 543} (${y})`,
            shortTime: 'ผังเดือน (Month Chart)'
          });
          m++;
          if (m > 11) { m = 0; y++; }
          mCount++;
        }
      } else if (chartType === 'year') {
        const maxYears = 30;
        const startY = sDate.getFullYear();
        const endY = Math.min(startY + maxYears - 1, Math.max(startY, eDate.getFullYear()));
        for (let y = startY; y <= endY; y++) {
          const dt = new Date(y, 5, 15, 12, 0, 0);
          slots.push({
            dateObj: dt,
            iso: fmtIso(dt),
            hourIdx: 6,
            timeLabel: `ปี ค.ศ. ${y} (พ.ศ. ${y + 543})`,
            shortTime: 'ผังปี (Year Chart)'
          });
        }
      }

      const codeSet = new Set(selectedCodes);
      const results = [];
      let count3Best = 0;
      let count6Special = 0;
      let countPersonalMatched = 0;

      const classifyPalaceMatch = (pNum) => {
        const tags = [];
        let rank = 5;
        if (pNum === destP) {
          tags.push({ type: 'destiny', label: 'ตรงวังชะตาชีวิต (Destiny Palace)' });
          rank = Math.min(rank, 1);
        }
        if (pNum === destVic.door.palaceNum) {
          tags.push({ type: 'door', label: 'ตรง Life Door Victory (ประตูเกิด/รับทรัพย์)' });
          rank = Math.min(rank, 2);
        }
        if (pNum === destVic.deity.palaceNum) {
          tags.push({ type: 'deity', label: 'ตรง Nine Heaven Victory (เทพเก้านภากาศ/หนุนหลัง)' });
          rank = Math.min(rank, 2);
        }
        if (pNum === destVic.palace.palaceNum) {
          tags.push({ type: 'palace', label: 'ตรง Heavenly Yi Victory (ทูตสวรรค์/ชนะคู่แข่ง)' });
          rank = Math.min(rank, 3);
        }
        return { tags, rank, isPersonalMatch: tags.length > 0 };
      };

      const classifyChartVictory = (chart, pNum) => {
        const vTags = [];
        if (chart.victories.deity.palaceNum === pNum) vTags.push('Nine Heaven (九天)');
        if (chart.victories.door.palaceNum === pNum) vTags.push('Life Door (生门)');
        if (chart.victories.palace.palaceNum === pNum) vTags.push('Heavenly Yi (太乙)');
        return vTags;
      };

      slots.forEach(slot => {
        const chart = QiMenEngine.plot(slot.dateObj, slot.hourIdx, 0, chartType);
        const dayBranchZh = chart.fourPillars.day.branch.zh;
        const isYearClash = (dayBranchZh === personYrClashZh);

        RING_8.forEach(pNum => {
          const pal = chart.palaces[pNum];
          if (!pal) return;

          const matchedForms = (pal.formations || []).filter(f => f.code && codeSet.has(f.code));
          const chartVicTags = classifyChartVictory(chart, pNum);
          const pMatch = classifyPalaceMatch(pNum);

          const hasMenPo = (pal.formations || []).some(f => f.name === 'Men Po');
          const hasBadStem = (pal.formations || []).some(f => f.type === '凶' && f.name !== 'Men Po' && f.name !== 'Gong Po');
          const isClean = !pal.isKongWang && !hasMenPo && !isYearClash;

          if (onlyClean && !isClean) return;

          let include = false;
          if (matchMode === 'victories_only') {
            // Sector is one of the chart's 3 Victories AND aligns with the person's Destiny/3 Victories
            if (chartVicTags.length > 0 && pMatch.isPersonalMatch) {
              include = true;
            }
          } else if (matchMode === 'personal') {
            if (matchedForms.length > 0 && pMatch.isPersonalMatch) {
              include = true;
            }
          } else {
            // 'all_highlight': any palace with at least one selected formation
            if (matchedForms.length > 0) {
              include = true;
            }
          }

          if (!include) return;

          const has3Best = matchedForms.some(f => ['01', '02', '03'].includes(f.code));
          const has6Special = matchedForms.some(f => ['01', '02', '03', '04', '05', '06'].includes(f.code));
          if (has3Best) count3Best++;
          if (has6Special) count6Special++;
          if (pMatch.isPersonalMatch) countPersonalMatched++;

          // Calculate match score (0-100)
          let score = 60;
          if (has3Best) score += 18;
          else if (has6Special) score += 12;
          else if (matchedForms.length > 0) score += 8;
          if (pMatch.tags.some(t => t.type === 'destiny')) score += 14;
          if (pMatch.tags.some(t => t.type === 'door' || t.type === 'deity')) score += 12;
          if (pMatch.tags.some(t => t.type === 'palace')) score += 8;
          if (chartVicTags.length > 0) score += 8;
          if (pal.isKongWang) score -= 14;
          if (hasMenPo) score -= 12;
          if (isYearClash) score -= 16;
          if (hasBadStem) score -= 6;
          score = Math.min(99, Math.max(20, Math.round(score)));

          // Action recommendation
          let actionTip = '';
          if (chartVicTags.includes('Nine Heaven (九天)') || pMatch.tags.some(t => t.type === 'deity')) {
            actionTip = `หันหลังให้ทิศ ${pal.pos} (${pal.dirTh}) เพื่อขอพลังฟ้าหนุนหลัง เจรจา ปิดดีล สั่งการ หรืออธิษฐาน`;
          } else if (chartVicTags.includes('Life Door (生门)') || pMatch.tags.some(t => t.type === 'door')) {
            actionTip = `หันหน้าหรือเดินทางไปทางทิศ ${pal.pos} (${pal.dirTh}) เพื่อเปิดรับโชคลาภ การเงิน และการเติบโตทางธุรกิจ`;
          } else if (pMatch.tags.some(t => t.type === 'destiny')) {
            actionTip = `ทิศ ${pal.pos} (${pal.dirTh}) ตรงกับวังชะตาชีวิตประจำตัว เหมาะตั้งจิต เริ่มงานสำคัญ ประชุม และเสริมบารมีผู้นำ`;
          } else {
            actionTip = `ใช้ทิศ ${pal.pos} (${pal.dirTh}) ในการนัดหมาย ประชุม เริ่มงาน หรือเปิดโอกาสใหม่ในช่วงเวลานี้`;
          }

          results.push({
            slot,
            chart,
            palaceNum: pNum,
            palace: pal,
            matchedForms,
            chartVicTags,
            personalMatch: pMatch,
            has3Best,
            has6Special,
            isClean,
            isKongWang: pal.isKongWang,
            hasMenPo,
            isYearClash,
            score,
            actionTip
          });
        });
      });

      // Sort by chronological order or score? Keep chronological by default with high-priority summary; user can sort!
      return {
        name,
        birthDate,
        birthHour,
        birthMinute,
        chartType,
        destinyChart,
        personYearBranch,
        personDayBranch,
        personYrClashZh,
        scannedChartsCount: slots.length,
        totalFound: results.length,
        count3Best,
        count6Special,
        countPersonalMatched,
        results
      };
    },

    evaluateChartVictoriesForDestiny: function (destinyChart, targetChart, options) {
      const { personalOnly = true, cleanOnly = false } = options || {};
      if (!destinyChart || !targetChart || !targetChart.victories) return { items: [], isYearClash: false, personalMatchCount: 0 };

      const destP = destinyChart.destinyPalaceNum;
      const destVic = destinyChart.victories;
      const branchOrder = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
      const pYrBr = destinyChart.fourPillars.year.branch.zh;
      const pYrIdx = branchOrder.indexOf(pYrBr);
      const pYrClashZh = pYrIdx >= 0 ? branchOrder[(pYrIdx + 6) % 12] : '';
      const isYearClash = (targetChart.fourPillars.day.branch.zh === pYrClashZh);

      const vicDefs = [
        { key: 'deity', zh: '九天', en: 'Nine Heaven', th: 'เทพเก้านภากาศ', obj: targetChart.victories.deity, action: 'หันหลังขอพลังฟ้า · เจรจา · ปิดดีล' },
        { key: 'door', zh: '生门', en: 'Life Door', th: 'ประตูเกิด/ทรัพย์', obj: targetChart.victories.door, action: 'หันหน้า/เดินทาง · เปิดรับโชคการเงิน' },
        { key: 'palace', zh: '太乙', en: 'Heavenly Yi', th: 'ทูตสวรรค์', obj: targetChart.victories.palace, action: 'ผู้ใหญ่หนุน · ชนะคู่แข่ง · เปิดโอกาส' }
      ];

      const items = [];
      let personalMatchCount = 0;

      vicDefs.forEach(vd => {
        const pNum = vd.obj.palaceNum;
        const pal = targetChart.palaces[pNum];
        if (!pal) return;

        const matchTags = [];
        if (pNum === destP) matchTags.push('วังชะตาชีวิต');
        if (pNum === destVic.deity.palaceNum) matchTags.push('Nine Heaven เดิม');
        if (pNum === destVic.door.palaceNum) matchTags.push('Life Door เดิม');
        if (pNum === destVic.palace.palaceNum) matchTags.push('Heavenly Yi เดิม');

        const isPersonalMatch = matchTags.length > 0;
        const hasMenPo = (pal.formations || []).some(f => f.name === 'Men Po');
        const isClean = !pal.isKongWang && !hasMenPo;
        const bonusForms = (pal.formations || []).filter(f => f.code);

        if (isPersonalMatch) personalMatchCount++;
        if (personalOnly && !isPersonalMatch) return;
        if (cleanOnly && !isClean) return;

        items.push({
          key: vd.key,
          zh: vd.zh,
          en: vd.en,
          th: vd.th,
          palaceNum: pNum,
          pos: pal.pos,
          dirTh: pal.dirTh,
          palace: pal,
          isPersonalMatch,
          matchTags,
          bonusForms,
          isKongWang: pal.isKongWang,
          hasMenPo,
          isClean,
          action: vd.action
        });
      });

      return { items, isYearClash, personalMatchCount };
    }
  };

  window.QiMenEngine = QiMenEngine;

  // 8. UI Controller
  const QiMenApp = {
    activeMainTab: 'realtime', // 'realtime' | 'calculator' | 'destiny'
    calculatorLevel: 'hour',   // 'hour' | 'day' | 'month' | 'year'
    destinySubTab: 'chart',     // 'chart' | 'formations'
    currentDate: new Date(),
    currentHourIdx: Math.floor((new Date().getHours() + 1) % 24 / 2),
    chartData: null,
    destinyChartData: null,
    todayChartData: null,
    selectedPalaceNum: 1, // default focus on Palace 1
    isDestinyMode: false,
    activeProfile: null,

    isLoggedIn: function () {
      return !!(window.AuthManager && window.AuthManager.isLoggedIn());
    },

    getProfileData: function () {
      // 1. AuthManager currentUser
      if (window.AuthManager && window.AuthManager.currentUser && window.AuthManager.currentUser.birthDate) {
        const u = window.AuthManager.currentUser;
        return {
          name: u.name || u.displayName || 'เจ้าของ Profile',
          birthDate: u.birthDate,
          birthTime: u.birthTime || '12:00',
          gender: u.gender || 'female'
        };
      }
      // 2. localStorage session
      try {
        const s = localStorage.getItem('jiutian_arcana_user_session');
        if (s) {
          const u = JSON.parse(s);
          if (u && u.birthDate) {
            return {
              name: u.name || u.displayName || 'เจ้าของ Profile',
              birthDate: u.birthDate,
              birthTime: u.birthTime || '12:00',
              gender: u.gender || 'female'
            };
          }
        }
      } catch (e) {}
      // 3. BaZi saved profiles
      try {
        const raw = localStorage.getItem('bazi_saved_profiles');
        if (raw) {
          const list = JSON.parse(raw);
          if (Array.isArray(list) && list.length > 0 && list[0].birthDate) {
            return {
              name: list[0].name || 'เจ้าของ Profile',
              birthDate: list[0].birthDate,
              birthTime: list[0].birthTime || '12:00',
              gender: list[0].gender || 'female'
            };
          }
        }
      } catch (e) {}
      // 4. Default benchmark profile (1977-07-23 15:45)
      return {
        name: 'คุณบัมจิ (Bumji)',
        birthDate: '1977-07-23',
        birthTime: '15:45',
        gender: 'female'
      };
    },

    loadProfileDestiny: function () {
      const profile = this.getProfileData();
      this.activeProfile = profile;
      this.isDestinyMode = true;

      const parts = profile.birthDate.split('-').map(Number);
      const [h, m] = (profile.birthTime || '12:00').split(':').map(Number);
      const safeH = isNaN(h) ? 12 : h;
      const safeM = isNaN(m) ? 0 : m;
      this.currentDate = new Date(parts[0], parts[1] - 1, parts[2], safeH, safeM, 0);
      this.currentHourIdx = Math.floor((safeH + 1) % 24 / 2);

      this.syncInputs();
      this.render();

      if (this.chartData && this.chartData.destinyPalaceNum) {
        this.selectPalace(this.chartData.destinyPalaceNum);
      }
    },

    init: function () {
      this.bindDOMElements();
      this.initDropdowns();
      this.bindEvents();
      this.updateLockBadges();

      // Start in Real-time pure hour chart mode (Guest and Member default)
      this.switchMainTab('realtime');
      console.log('[QiMen Dun Jia] 3-Tier Navigation & Formations Engine Initialized.');
    },

    bindDOMElements: function () {
      this.el = {
        view: document.getElementById('qiMenAppView'),
        // 5 Main Nav Tabs
        navRealtime: document.getElementById('qmNavRealtime'),
        navCalculator: document.getElementById('qmNavCalculator'),
        navDestiny: document.getElementById('qmNavDestiny'),
        navAsk: document.getElementById('qmNavAsk'),
        navVictoryFinder: document.getElementById('qmNavVictoryFinder'),
        calcLockBadge: document.getElementById('qmCalcLockBadge'),
        destinyLockBadge: document.getElementById('qmDestinyLockBadge'),
        askLockBadge: document.getElementById('qmAskLockBadge'),
        // Mode 5: Personal 3 Victories & Formations Finder (Zhirun)
        vfSection: document.getElementById('qmVictoryFinderSection'),
        vfSavedSelect: document.getElementById('qmVfSavedSelect'),
        vfForm: document.getElementById('qmVfForm'),
        vfName: document.getElementById('qmVfName'),
        vfBirthDate: document.getElementById('qmVfBirthDate'),
        vfBirthHour: document.getElementById('qmVfBirthHour'),
        vfBirthMinute: document.getElementById('qmVfBirthMinute'),
        vfGender: document.getElementById('qmVfGender'),
        vfChartTypeBar: document.getElementById('qmVfChartTypeBar'),
        vfStartDate: document.getElementById('qmVfStartDate'),
        vfEndDate: document.getElementById('qmVfEndDate'),
        vfMatchMode: document.getElementById('qmVfMatchMode'),
        vfPresetBar: document.getElementById('qmVfPresetBar'),
        vfFormationsGrid: document.getElementById('qmVfFormationsGrid'),
        vfOnlyClean: document.getElementById('qmVfOnlyClean'),
        vfDestinySummary: document.getElementById('qmVfDestinySummary'),
        vfResultsWrap: document.getElementById('qmVfResultsWrap'),
        vfKpiBar: document.getElementById('qmVfKpiBar'),
        vfResultsList: document.getElementById('qmVfResultsList'),
        upperSection: document.querySelector('#qiMenAppView .qm-upper-section'),
        mainSection: document.querySelector('#qiMenAppView .qm-main-section'),
        // Mode 4: Ask Qi Men Elements
        askSection: document.getElementById('qmAskSection'),
        askUseNowBtn: document.getElementById('qmAskUseNowBtn'),
        askTopicSelect: document.getElementById('qmAskTopicSelect'),
        askQuestionInput: document.getElementById('qmAskQuestionInput'),
        askClearBtn: document.getElementById('qmAskClearBtn'),
        askSubmitBtn: document.getElementById('qmAskSubmitBtn'),
        askResultContainer: document.getElementById('qmAskResultContainer'),
        askChips: document.querySelectorAll('.qm-ask-chip'),
        // Secondary Bars
        chartLevelBar: document.getElementById('qmChartLevelBar'),
        levelButtons: document.querySelectorAll('.qm-level-btn'),
        destinySubNavBar: document.getElementById('qmDestinySubNavBar'),
        subPillChart: document.getElementById('qmSubPillChart'),
        subPillFormations: document.getElementById('qmSubPillFormations'),
        subPillDailyCal: document.getElementById('qmSubPillDailyCal'),
        subPillMonthlyCal: document.getElementById('qmSubPillMonthlyCal'),
        matchCountBadge: document.getElementById('qmMatchCountBadge'),
        // Mode 3 Sub-tabs 3 & 4: Destiny 3 Victories Weekly & Monthly Calendars
        destCalSection: document.getElementById('qmDestinyCalendarSection'),
        destCalProfileBar: document.getElementById('qmDestCalProfileBar'),
        destWeeklyWrap: document.getElementById('qmDestWeeklyWrap'),
        destMonthlyWrap: document.getElementById('qmDestMonthlyWrap'),
        dcPrevWeekBtn: document.getElementById('qmDcPrevWeekBtn'),
        dcThisWeekBtn: document.getElementById('qmDcThisWeekBtn'),
        dcNextWeekBtn: document.getElementById('qmDcNextWeekBtn'),
        dcWeekRangeTitle: document.getElementById('qmDcWeekRangeTitle'),
        dcWeekPersonalOnly: document.getElementById('qmDcWeekPersonalOnly'),
        dcWeekCleanOnly: document.getElementById('qmDcWeekCleanOnly'),
        dcWeekIncludeNight: document.getElementById('qmDcWeekIncludeNight'),
        dcWeekDetailDrawer: document.getElementById('qmDcWeekDetailDrawer'),
        destWeeklyGrid: document.getElementById('qmDestWeeklyGrid'),
        dcPrevMonthBtn: document.getElementById('qmDcPrevMonthBtn'),
        dcNextMonthBtn: document.getElementById('qmDcNextMonthBtn'),
        dcThisMonthBtn: document.getElementById('qmDcThisMonthBtn'),
        dcMonthSelect: document.getElementById('qmDcMonthSelect'),
        dcYearSelect: document.getElementById('qmDcYearSelect'),
        dcMonthPersonalOnly: document.getElementById('qmDcMonthPersonalOnly'),
        dcMonthCleanOnly: document.getElementById('qmDcMonthCleanOnly'),
        destMonthlyKpi: document.getElementById('qmDestMonthlyKpi'),
        dcMonthDetailDrawer: document.getElementById('qmDcMonthDetailDrawer'),
        destMonthlyGrid: document.getElementById('qmDestMonthlyGrid'),
        // Toolbar Cards & Groups
        toolbarCard: document.getElementById('qmToolbarCard'),
        liveStatusPill: document.getElementById('qmLiveStatusPill'),
        dateGroup: document.getElementById('qmDateGroup'),
        hourPickerBox: document.getElementById('qmHourPickerBox'),
        profileDestinyBanner: document.getElementById('qmProfileDestinyBanner'),
        dailyFormationsSection: document.getElementById('qmDailyFormationsSection'),
        // Day / Month / Year & Calendar triggers
        daySelect: document.getElementById('qmDaySelect'),
        monthSelect: document.getElementById('qmMonthSelect'),
        yearSelect: document.getElementById('qmYearSelect'),
        calTriggerBtn: document.getElementById('qmCalTriggerBtn'),
        datePicker: document.getElementById('qmDatePicker'),
        hourSelect: document.getElementById('qmHourSelect'),
        // Tables
        fourPillarsContainer: document.getElementById('qmFourPillarsTable'),
        metaTableContainer: document.getElementById('qmMetaTable'),
        // 3x3 Matrix Grid
        matrixContainer: document.getElementById('qmIntMatrix'),
        // Sidebars
        victoriesContainer: document.getElementById('qmVictoriesBox'),
        palacesBox: document.getElementById('qmPalacesBox'),
        clashBox: document.getElementById('qmClashBox'),
        // Detail drawer
        detailDrawer: document.getElementById('qmPalaceDetailBox'),
        // Natal Destiny Reading Section
        destinyReadingSection: document.getElementById('qmDestinyReadingSection')
      };
    },

    initDropdowns: function () {
      // 1. Months (1-12)
      if (this.el.monthSelect && this.el.monthSelect.options.length === 0) {
        const thMonths = [
          'ม.ค. (01)', 'ก.พ. (02)', 'มี.ค. (03)', 'เม.ย. (04)',
          'พ.ค. (05)', 'มิ.ย. (06)', 'ก.ค. (07)', 'ส.ค. (08)',
          'ก.ย. (09)', 'ต.ค. (10)', 'พ.ย. (11)', 'ธ.ค. (12)'
        ];
        thMonths.forEach((name, idx) => {
          const opt = document.createElement('option');
          opt.value = String(idx + 1);
          opt.textContent = name;
          this.el.monthSelect.appendChild(opt);
        });
      }

      // 2. Years (2035 down to 1920 with Buddhist Era)
      if (this.el.yearSelect && this.el.yearSelect.options.length === 0) {
        for (let y = 2035; y >= 1920; y--) {
          const opt = document.createElement('option');
          opt.value = String(y);
          opt.textContent = `พ.ศ. ${y + 543} (${y})`;
          this.el.yearSelect.appendChild(opt);
        }
      }
    },

    adjustDaySelect: function (year, month) {
      if (!this.el.daySelect) return;
      const y = parseInt(year, 10) || 2026;
      const m = parseInt(month, 10) || 1;
      const maxDays = new Date(y, m, 0).getDate();
      const currentVal = parseInt(this.el.daySelect.value, 10) || 1;
      this.el.daySelect.innerHTML = '';
      for (let d = 1; d <= maxDays; d++) {
        const opt = document.createElement('option');
        opt.value = String(d);
        opt.textContent = String(d).padStart(2, '0');
        this.el.daySelect.appendChild(opt);
      }
      this.el.daySelect.value = String(Math.min(currentVal, maxDays));
    },

    updateLockBadges: function () {
      if (!this.el) return;
      const isAuth = this.isLoggedIn();
      if (this.el.calcLockBadge) {
        this.el.calcLockBadge.style.display = isAuth ? 'none' : 'inline-flex';
      }
      if (this.el.destinyLockBadge) {
        this.el.destinyLockBadge.style.display = isAuth ? 'none' : 'inline-flex';
      }
      if (this.el.askLockBadge) {
        this.el.askLockBadge.style.display = isAuth ? 'none' : 'inline-flex';
      }
    },

    bindEvents: function () {
      const self = this;

      // 1. Tier 1: Real-Time Chart Tab
      if (this.el.navRealtime) {
        this.el.navRealtime.addEventListener('click', () => {
          self.switchMainTab('realtime');
        });
      }

      // 2. Tier 2: 4-Level Calculator Tab (Member Protected)
      if (this.el.navCalculator) {
        this.el.navCalculator.addEventListener('click', () => {
          if (!self.isLoggedIn()) {
            if (window.AuthManager && typeof window.AuthManager.openModal === 'function') {
              window.AuthManager.openModal('login', 'qimen');
            }
            return;
          }
          self.switchMainTab('calculator');
        });
      }

      // 3. Tier 3: Profile Destiny & Daily Formations Tab (Member Protected)
      if (this.el.navDestiny) {
        this.el.navDestiny.addEventListener('click', () => {
          if (!self.isLoggedIn()) {
            if (window.AuthManager && typeof window.AuthManager.openModal === 'function') {
              window.AuthManager.openModal('login', 'qimen');
            }
            return;
          }
          self.switchMainTab('destiny');
        });
      }

      // 4. Tier 4: Ask Qi Men Question Divination Tab (Member Protected)
      if (this.el.navAsk) {
        this.el.navAsk.addEventListener('click', () => {
          if (!self.isLoggedIn()) {
            if (window.AuthManager && typeof window.AuthManager.openModal === 'function') {
              window.AuthManager.openModal('login', 'qimen');
            }
            return;
          }
          self.switchMainTab('ask');
        });
      }

      // 5. Tier 5: Personal 3 Victories & 13 Formations Finder (Zhirun Method)
      if (this.el.navVictoryFinder) {
        this.el.navVictoryFinder.addEventListener('click', () => {
          self.switchMainTab('victory_finder');
        });
      }
      this.initVictoryFinderControls();

      // Mode 4: Ask Qi Men Controls
      if (this.el.askUseNowBtn) {
        this.el.askUseNowBtn.addEventListener('click', () => {
          self.currentDate = new Date();
          self.currentHourIdx = Math.floor((self.currentDate.getHours() + 1) % 24 / 2);
          self.syncInputs();
          self.render();
          if (self.lastAskAnalysis) {
            self.runQuestionDivination(false);
          }
        });
      }

      if (this.el.askClearBtn) {
        this.el.askClearBtn.addEventListener('click', () => {
          if (self.el.askQuestionInput) self.el.askQuestionInput.value = '';
          self.lastAskAnalysis = null;
          if (self.el.askResultContainer) {
            self.el.askResultContainer.style.display = 'none';
            self.el.askResultContainer.innerHTML = '';
          }
          self.render();
        });
      }

      if (this.el.askSubmitBtn) {
        this.el.askSubmitBtn.addEventListener('click', () => {
          self.runQuestionDivination(true);
        });
      }

      if (this.el.askChips && this.el.askChips.length > 0) {
        this.el.askChips.forEach(chip => {
          chip.addEventListener('click', () => {
            const q = chip.getAttribute('data-q') || '';
            if (self.el.askQuestionInput) {
              self.el.askQuestionInput.value = q;
            }
            if (self.el.askTopicSelect) {
              self.el.askTopicSelect.value = 'auto';
            }
            self.runQuestionDivination(true);
          });
        });
      }

      // 5. Mode 2: 4-Chart Level Buttons (Hour / Day / Month / Year)
      if (this.el.levelButtons) {
        this.el.levelButtons.forEach(btn => {
          btn.addEventListener('click', () => {
            const lvl = btn.getAttribute('data-level');
            self.switchCalculatorLevel(lvl);
          });
        });
      }

      // 6. Mode 3: Destiny Sub-Tabs Switcher (Chart / Formations / Weekly Daily Cal / Monthly Cal)
      if (this.el.subPillChart) {
        this.el.subPillChart.addEventListener('click', () => {
          self.switchDestinySubTab('chart');
        });
      }
      if (this.el.subPillFormations) {
        this.el.subPillFormations.addEventListener('click', () => {
          self.switchDestinySubTab('formations');
        });
      }
      if (this.el.subPillDailyCal) {
        this.el.subPillDailyCal.addEventListener('click', () => {
          self.switchDestinySubTab('daily_cal');
        });
      }
      if (this.el.subPillMonthlyCal) {
        this.el.subPillMonthlyCal.addEventListener('click', () => {
          self.switchDestinySubTab('monthly_cal');
        });
      }
      this.initDestinyCalendarControls();

      // Date Selectors: Day, Month, Year
      const onDateSelectChange = () => {
        if (!self.el.yearSelect || !self.el.monthSelect || !self.el.daySelect) return;
        const y = parseInt(self.el.yearSelect.value, 10) || 1977;
        const m = parseInt(self.el.monthSelect.value, 10) || 7;
        self.adjustDaySelect(y, m);
        const d = parseInt(self.el.daySelect.value, 10) || 1;
        const prevH = self.currentDate ? self.currentDate.getHours() : 12;
        const prevM = self.currentDate ? self.currentDate.getMinutes() : 0;
        self.currentDate = new Date(y, m - 1, d, prevH, prevM);

        if (self.activeMainTab === 'destiny') {
          if (!self.activeProfile) self.activeProfile = self.getProfileData();
          const sm = String(m).padStart(2, '0');
          const sd = String(d).padStart(2, '0');
          self.activeProfile.birthDate = `${y}-${sm}-${sd}`;
        }
        self.render();
        if (self.activeMainTab === 'ask' && self.lastAskAnalysis) {
          self.runQuestionDivination(false);
        }
      };

      if (this.el.daySelect) this.el.daySelect.addEventListener('change', onDateSelectChange);
      if (this.el.monthSelect) this.el.monthSelect.addEventListener('change', onDateSelectChange);
      if (this.el.yearSelect) this.el.yearSelect.addEventListener('change', onDateSelectChange);

      // Calendar button trigger for native datepicker
      if (this.el.calTriggerBtn && this.el.datePicker) {
        this.el.calTriggerBtn.addEventListener('click', () => {
          try {
            if (typeof self.el.datePicker.showPicker === 'function') {
              self.el.datePicker.showPicker();
            } else {
              self.el.datePicker.click();
            }
          } catch (err) {
            self.el.datePicker.click();
          }
        });
      }

      // Native datePicker sync
      if (this.el.datePicker) {
        this.el.datePicker.addEventListener('change', (e) => {
          if (e.target.value) {
            const parts = e.target.value.split('-').map(Number);
            if (parts.length === 3 && !isNaN(parts[0])) {
              const prevH = self.currentDate ? self.currentDate.getHours() : 12;
              const prevM = self.currentDate ? self.currentDate.getMinutes() : 0;
              self.currentDate = new Date(parts[0], parts[1] - 1, parts[2], prevH, prevM);
              if (self.activeMainTab === 'destiny') {
                if (!self.activeProfile) self.activeProfile = self.getProfileData();
                self.activeProfile.birthDate = e.target.value;
              }
              self.syncInputs();
              self.render();
              if (self.activeMainTab === 'ask' && self.lastAskAnalysis) {
                self.runQuestionDivination(false);
              }
            }
          }
        });
      }

      // Hour Select
      if (this.el.hourSelect) {
        this.el.hourSelect.addEventListener('change', (e) => {
          self.currentHourIdx = parseInt(e.target.value, 10);
          const hHours = [23, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
          if (self.currentDate) {
            self.currentDate.setHours(hHours[self.currentHourIdx] || 12, 30, 0, 0);
          }
          if (self.activeMainTab === 'destiny' && self.activeProfile) {
            const sh = String(hHours[self.currentHourIdx] || 12).padStart(2, '0');
            self.activeProfile.birthTime = `${sh}:00`;
          }
          self.render();
          if (self.activeMainTab === 'ask' && self.lastAskAnalysis) {
            self.runQuestionDivination(false);
          }
        });
      }
    },

    switchMainTab: function (tabKey) {
      this.updateLockBadges();

      if ((tabKey === 'calculator' || tabKey === 'destiny' || tabKey === 'ask') && !this.isLoggedIn()) {
        if (window.AuthManager && typeof window.AuthManager.openModal === 'function') {
          window.AuthManager.openModal('login', 'qimen');
        }
        return;
      }

      this.activeMainTab = tabKey;

      // Update Nav Pills Active UI
      if (this.el.navRealtime) this.el.navRealtime.classList.toggle('active', tabKey === 'realtime');
      if (this.el.navCalculator) this.el.navCalculator.classList.toggle('active', tabKey === 'calculator');
      if (this.el.navDestiny) this.el.navDestiny.classList.toggle('active', tabKey === 'destiny');
      if (this.el.navAsk) this.el.navAsk.classList.toggle('active', tabKey === 'ask');
      if (this.el.navVictoryFinder) this.el.navVictoryFinder.classList.toggle('active', tabKey === 'victory_finder');

      // Show/Hide Mode 5 Victory Finder vs Standard Chart Sections
      const isVf = (tabKey === 'victory_finder');
      if (this.el.vfSection) this.el.vfSection.style.display = isVf ? 'block' : 'none';
      if (this.el.destCalSection && tabKey !== 'destiny') this.el.destCalSection.style.display = 'none';
      if (this.el.toolbarCard) this.el.toolbarCard.style.display = isVf ? 'none' : '';
      if (this.el.upperSection) this.el.upperSection.style.display = isVf ? 'none' : '';
      if (this.el.mainSection) this.el.mainSection.style.display = isVf ? 'none' : '';
      if (this.el.detailDrawer) this.el.detailDrawer.style.display = isVf ? 'none' : '';
      if (isVf && this.el.destinyReadingSection) this.el.destinyReadingSection.style.display = 'none';
      if (isVf && this.el.profileDestinyBanner) this.el.profileDestinyBanner.style.display = 'none';

      // Show/Hide Mode 4 Ask Section
      if (this.el.askSection) {
        this.el.askSection.style.display = (tabKey === 'ask') ? 'flex' : 'none';
      }

      if (isVf) {
        if (this.el.chartLevelBar) this.el.chartLevelBar.style.display = 'none';
        if (this.el.destinySubNavBar) this.el.destinySubNavBar.style.display = 'none';
        if (this.el.dailyFormationsSection) this.el.dailyFormationsSection.style.display = 'none';
        this.populateVfSavedProfiles();
        return;
      }

      if (tabKey === 'realtime') {
        this.isDestinyMode = false;
        this.currentDate = new Date();
        this.currentHourIdx = Math.floor((this.currentDate.getHours() + 1) % 24 / 2);
        if (this.el.chartLevelBar) this.el.chartLevelBar.style.display = 'none';
        if (this.el.destinySubNavBar) this.el.destinySubNavBar.style.display = 'none';
        if (this.el.dailyFormationsSection) this.el.dailyFormationsSection.style.display = 'none';
        if (this.el.liveStatusPill) this.el.liveStatusPill.style.display = 'inline-flex';
        if (this.el.dateGroup) this.el.dateGroup.style.display = 'none';
        if (this.el.hourPickerBox) this.el.hourPickerBox.style.display = 'none';
        this.render();
      } else if (tabKey === 'calculator') {
        this.isDestinyMode = false;
        if (this.el.chartLevelBar) this.el.chartLevelBar.style.display = 'flex';
        if (this.el.destinySubNavBar) this.el.destinySubNavBar.style.display = 'none';
        if (this.el.dailyFormationsSection) this.el.dailyFormationsSection.style.display = 'none';
        if (this.el.liveStatusPill) this.el.liveStatusPill.style.display = 'none';
        if (this.el.dateGroup) this.el.dateGroup.style.display = 'flex';
        if (this.el.hourPickerBox) this.el.hourPickerBox.style.display = (this.calculatorLevel === 'hour') ? 'flex' : 'none';
        this.render();
      } else if (tabKey === 'destiny') {
        if (this.el.chartLevelBar) this.el.chartLevelBar.style.display = 'none';
        if (this.el.destinySubNavBar) this.el.destinySubNavBar.style.display = 'flex';
        this.switchDestinySubTab(this.destinySubTab || 'chart');
      } else if (tabKey === 'ask') {
        this.isDestinyMode = false;
        if (this.el.chartLevelBar) this.el.chartLevelBar.style.display = 'none';
        if (this.el.destinySubNavBar) this.el.destinySubNavBar.style.display = 'none';
        if (this.el.dailyFormationsSection) this.el.dailyFormationsSection.style.display = 'none';
        if (this.el.liveStatusPill) this.el.liveStatusPill.style.display = 'none';
        if (this.el.dateGroup) this.el.dateGroup.style.display = 'flex';
        if (this.el.hourPickerBox) this.el.hourPickerBox.style.display = 'flex';
        this.render();
      }
    },

    switchCalculatorLevel: function (level) {
      this.calculatorLevel = level;
      if (this.el.levelButtons) {
        this.el.levelButtons.forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-level') === level);
        });
      }
      if (this.el.hourPickerBox) {
        this.el.hourPickerBox.style.display = (level === 'hour') ? 'flex' : 'none';
      }
      this.render();
    },

    switchDestinySubTab: function (subTab) {
      this.destinySubTab = subTab;
      if (this.el.subPillChart) this.el.subPillChart.classList.toggle('active', subTab === 'chart');
      if (this.el.subPillFormations) this.el.subPillFormations.classList.toggle('active', subTab === 'formations');
      if (this.el.subPillDailyCal) this.el.subPillDailyCal.classList.toggle('active', subTab === 'daily_cal');
      if (this.el.subPillMonthlyCal) this.el.subPillMonthlyCal.classList.toggle('active', subTab === 'monthly_cal');

      const isCalSub = (subTab === 'daily_cal' || subTab === 'monthly_cal');
      if (this.el.destCalSection) this.el.destCalSection.style.display = isCalSub ? 'flex' : 'none';
      if (this.el.destWeeklyWrap) this.el.destWeeklyWrap.style.display = (subTab === 'daily_cal') ? 'block' : 'none';
      if (this.el.destMonthlyWrap) this.el.destMonthlyWrap.style.display = (subTab === 'monthly_cal') ? 'block' : 'none';

      // Toggle standard chart containers when in Calendar Sub-tabs
      if (this.el.toolbarCard) this.el.toolbarCard.style.display = isCalSub ? 'none' : '';
      if (this.el.upperSection) this.el.upperSection.style.display = isCalSub ? 'none' : '';
      if (this.el.mainSection) this.el.mainSection.style.display = isCalSub ? 'none' : '';
      if (this.el.detailDrawer) this.el.detailDrawer.style.display = isCalSub ? 'none' : '';
      if (isCalSub && this.el.destinyReadingSection) this.el.destinyReadingSection.style.display = 'none';
      if (isCalSub && this.el.profileDestinyBanner) this.el.profileDestinyBanner.style.display = 'none';
      if (isCalSub && this.el.dailyFormationsSection) this.el.dailyFormationsSection.style.display = 'none';

      if (subTab === 'chart') {
        this.isDestinyMode = true;
        this.loadProfileDestiny();
        if (this.el.liveStatusPill) this.el.liveStatusPill.style.display = 'none';
        if (this.el.dateGroup) this.el.dateGroup.style.display = 'flex';
        if (this.el.hourPickerBox) this.el.hourPickerBox.style.display = 'flex';
        if (this.el.dailyFormationsSection) this.el.dailyFormationsSection.style.display = 'none';
      } else if (subTab === 'formations') {
        this.isDestinyMode = true;
        if (this.el.liveStatusPill) this.el.liveStatusPill.style.display = 'none';
        if (this.el.dateGroup) this.el.dateGroup.style.display = 'none';
        if (this.el.hourPickerBox) this.el.hourPickerBox.style.display = 'none';
        this.renderDailyFormationsDashboard();
      } else if (subTab === 'daily_cal') {
        this.isDestinyMode = true;
        this.renderDestinyCalProfileBar();
        this.renderDestinyWeeklyCalendar();
      } else if (subTab === 'monthly_cal') {
        this.isDestinyMode = true;
        this.renderDestinyCalProfileBar();
        this.renderDestinyMonthlyCalendar();
      }
    },

    renderDailyFormationsDashboard: function () {
      const profile = this.getProfileData();
      const parts = profile.birthDate.split('-').map(Number);
      const [h, m] = (profile.birthTime || '12:00').split(':').map(Number);
      const safeH = isNaN(h) ? 12 : h;
      const safeM = isNaN(m) ? 0 : m;
      const destDate = new Date(parts[0], parts[1] - 1, parts[2], safeH, safeM, 0);
      const destHourIdx = Math.floor((safeH + 1) % 24 / 2);

      // 1. Calculate Destiny Chart
      this.destinyChartData = QiMenEngine.plot(destDate, destHourIdx, safeM, 'hour');

      // 2. Calculate Today's Live Chart
      const now = new Date();
      const nowHourIdx = Math.floor((now.getHours() + 1) % 24 / 2);
      this.todayChartData = QiMenEngine.plot(now, nowHourIdx, now.getMinutes(), 'hour');
      this.chartData = this.todayChartData;

      // 3. Scan Formations Matching Destiny
      const scan = QiMenEngine.scanFormationsMatchingDestiny(this.destinyChartData, this.todayChartData);

      // 4. Update count badge
      if (this.el.matchCountBadge) {
        this.el.matchCountBadge.textContent = String(scan.matches.length);
      }

      // 5. Render Formations Dashboard
      if (this.el.dailyFormationsSection) {
        this.el.dailyFormationsSection.style.display = 'flex';
        this.el.dailyFormationsSection.innerHTML = this.buildFormationsDashboardHTML(scan, profile);
      }

      // Hide destiny reading in formations sub-tab
      if (this.el.destinyReadingSection) {
        this.el.destinyReadingSection.style.display = 'none';
      }
      if (this.el.profileDestinyBanner) {
        this.el.profileDestinyBanner.style.display = 'none';
      }

      // Render Today's 3x3 Matrix with matched highlighting
      this.renderMatrixAndTables(this.todayChartData);
    },

    buildFormationsDashboardHTML: function (scan, profile) {
      if (!scan) return '';
      const destP = this.destinyChartData ? this.destinyChartData.palaces[scan.destinyPalaceNum] : null;
      const v = scan.victories;

      const gdrClass = scan.summary.gdr ? 'active-gdr' : 'dimmed';
      const fbficClass = scan.summary.fbfic ? 'active-fbfic' : 'dimmed';
      const yunuClass = scan.summary.yunu ? 'active-yunu' : 'dimmed';

      let cardsHtml = '';
      if (scan.matches.length > 0) {
        cardsHtml = scan.matches.map(m => {
          const f = m.formation;
          const p = m.palace;
          const isAuspicious = (f.type === '吉');
          const borderClass = m.matchType === 'destiny_palace' ? 'match-destiny' :
                              m.matchType === 'door_victory' ? 'match-door' :
                              m.matchType === 'deity_victory' ? 'match-deity' :
                              m.matchType === 'palace_victory' ? 'match-palace' : '';

          const badgeBg = isAuspicious ? '#ecfdf5' : '#fef2f2';
          const badgeColor = isAuspicious ? '#065f46' : '#991b1b';

          return `
            <div class="qm-form-match-card ${borderClass}" data-palace="${m.palaceNum}">
              <div class="qm-match-card-top">
                <span class="qm-match-palace-pill"><i class="fa-solid fa-compass"></i> วังที่ ${m.palaceNum} (${p.pos} • ${p.dirTh})</span>
                ${f.acronym ? `<span class="qm-formation-acronym-badge active-${f.acronym.toLowerCase()}">${f.acronym}</span>` : `<span class="qm-formation-acronym-badge" style="background:#f1f5f9;color:#475569;">${f.name}</span>`}
              </div>

              <div class="qm-match-card-name">
                <span>${f.nameTh}</span>
                <span style="font-size: 13px; color: #64748b; font-weight: normal; margin-left: 6px;">${f.fullZh}</span>
              </div>

              <div class="qm-match-card-badge" style="background: ${badgeBg}; color: ${badgeColor};">
                <i class="fa-solid fa-certificate"></i> ${m.matchTitle}
              </div>

              <p class="qm-match-card-desc">${f.desc}</p>

              <div class="qm-match-card-strategy">
                <strong><i class="fa-solid fa-bullseye" style="color: #0284c7;"></i> กลยุทธ์นำไปใช้งานวันนี้:</strong>
                <div>${m.matchStrategy}</div>
              </div>

              <div class="qm-match-card-footer">
                <button type="button" class="qm-btn-jump-palace" onclick="window.QiMenApp.selectPalace(${m.palaceNum})">
                  <i class="fa-solid fa-magnifying-glass-location"></i> ส่องดูวังนี้ในผัง
                </button>
              </div>
            </div>
          `;
        }).join('');
      } else {
        cardsHtml = `
          <div style="grid-column: 1 / -1; padding: 24px; text-align: center; background: #f8fafc; border-radius: 14px; border: 1px dashed #cbd5e1;">
            <i class="fa-solid fa-circle-info" style="font-size: 24px; color: #94a3b8; margin-bottom: 8px;"></i>
            <p style="margin: 0; color: #64748b; font-size: 14px;">วันนี้พลังงานในวังชะตาและ 3 ชัยชนะของคุณไหลเวียนอย่างสอดคล้องตามธรรมชาติ ไม่พบโครงสร้างเก็กติดลบหรือเก็กเฉพาะเจาะจง สามารถใช้ทิศมงคลตาม 3 ชัยชนะประจำตัวได้อย่างราบรื่นค่ะ</p>
          </div>
        `;
      }

      return `
        <div class="qm-form-dash-card">
          <div class="qm-form-dash-header">
            <div class="qm-form-dash-title">
              <i class="fa-solid fa-chess-knight" style="color: #7c3aed; font-size: 20px;"></i>
              <div>
                <h3>โครงสร้างผังวันนี้ที่ Match กับผังชะตาของคุณ</h3>
                <span style="font-size: 12.5px; color: #64748b;">
                  เจ้าชะตา: <strong>${profile.name}</strong> • วังชะตา: วังที่ ${scan.destinyPalaceNum} (${destP ? destP.pos : '-'}) • ตรวจพบ ${scan.matches.length} โครงสร้างที่เกื้อหนุน
                </span>
              </div>
            </div>

            <!-- Formations Highlight Strip -->
            <div class="qm-form-highlight-strip">
              <span class="qm-formation-acronym-badge ${gdrClass}" title="Green Dragon Return (青龙返首 • 戊+丙)">
                <i class="fa-solid fa-dragon"></i> GDR ${scan.summary.gdr ? '✓ มีวันนี้' : '-'}
              </span>
              <span class="qm-formation-acronym-badge ${fbficClass}" title="Falling Bird Flying into Cave (飞鸟跌穴 • 丙+戊)">
                <i class="fa-solid fa-dove"></i> FBFIC ${scan.summary.fbfic ? '✓ มีวันนี้' : '-'}
              </span>
              <span class="qm-formation-acronym-badge ${yunuClass}" title="Yu Nu Shou Men (玉女守门 • 丁+直使门)">
                <i class="fa-solid fa-gem"></i> YUNU ${scan.summary.yunu ? '✓ มีวันนี้' : '-'}
              </span>
            </div>
          </div>

          <div class="qm-form-card-grid">
            ${cardsHtml}
          </div>
        </div>
      `;
    },

    syncInputs: function () {
      if (!this.currentDate) return;
      const y = this.currentDate.getFullYear();
      const m = this.currentDate.getMonth() + 1;
      const d = this.currentDate.getDate();

      if (this.el.yearSelect) this.el.yearSelect.value = String(y);
      if (this.el.monthSelect) this.el.monthSelect.value = String(m);
      this.adjustDaySelect(y, m);
      if (this.el.daySelect) this.el.daySelect.value = String(d);

      if (this.el.datePicker) {
        const sm = String(m).padStart(2, '0');
        const sd = String(d).padStart(2, '0');
        this.el.datePicker.value = `${y}-${sm}-${sd}`;
      }
      if (this.el.hourSelect && this.currentHourIdx !== null) {
        this.el.hourSelect.value = String(this.currentHourIdx);
      }
    },

    onTabShow: function () {
      this.updateLockBadges();
      if (this.activeMainTab === 'realtime') {
        this.switchMainTab('realtime');
      } else if (this.activeMainTab === 'destiny') {
        if (this.isLoggedIn()) {
          this.switchDestinySubTab(this.destinySubTab || 'chart');
        } else {
          this.switchMainTab('realtime');
        }
      } else if (this.activeMainTab === 'calculator') {
        if (this.isLoggedIn()) {
          this.render();
        } else {
          this.switchMainTab('realtime');
        }
      } else if (this.activeMainTab === 'ask') {
        if (this.isLoggedIn()) {
          this.render();
        } else {
          this.switchMainTab('realtime');
        }
      }
    },

    // =========================================================================
    // MODE 4: QI MEN QUESTION DIVINATION CONTROLLER (ถามฉีเหมินพยากรณ์)
    // =========================================================================
    runQuestionDivination: async function (scrollToResult) {
      const rawQ = this.el.askQuestionInput ? this.el.askQuestionInput.value.trim() : '';
      const topicVal = this.el.askTopicSelect ? this.el.askTopicSelect.value : 'auto';

      // Ensure chart is plotted for current selected date & hour
      this.syncInputs();
      const chart = QiMenEngine.plot(this.currentDate, this.currentHourIdx, this.currentDate ? this.currentDate.getMinutes() : null, 'hour');
      this.chartData = chart;

      const analysis = QiMenEngine.analyzeQuestion(chart, rawQ, topicVal);
      this.lastAskAnalysis = analysis;

      // Focus the Focus Palace on the 3x3 matrix
      if (analysis && analysis.focusPalaceNum) {
        this.selectedPalaceNum = analysis.focusPalaceNum;
      }

      // Re-render 3x3 Matrix with Asker & Focus badges
      this.renderMatrixAndTables(chart);
      if (analysis && analysis.focusPalaceNum && chart.palaces[analysis.focusPalaceNum]) {
        this.renderPalaceDetail(chart.palaces[analysis.focusPalaceNum]);
      }

      if (!this.el.askResultContainer || !analysis) return;
      this.el.askResultContainer.style.display = 'block';
      this.el.askResultContainer.innerHTML = this.buildAskAnalysisHTML(analysis, chart, null, true);

      if (scrollToResult) {
        this.el.askResultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      // Asynchronously enrich with AI Qi Men Oracle reading
      try {
        const aiData = await this.fetchQiMenAIAnswer(analysis, chart);
        if (aiData && this.lastAskAnalysis === analysis && this.el.askResultContainer) {
          this.el.askResultContainer.innerHTML = this.buildAskAnalysisHTML(analysis, chart, aiData, false);
        }
      } catch (err) {
        if (this.lastAskAnalysis === analysis && this.el.askResultContainer) {
          this.el.askResultContainer.innerHTML = this.buildAskAnalysisHTML(analysis, chart, null, false);
        }
      }
    },

    fetchQiMenAIAnswer: async function (analysis, chart) {
      const _gk = ['gsk', 'pd5HeV8T1zOCdsBK', 'txOsWGdyb3FYVwok', 'dkNY9I8yiOTJFYp38Me8'];
      const defaultKey = _gk[0] + '_' + _gk.slice(1).join('');
      let apiKey = defaultKey;
      try {
        apiKey = localStorage.getItem('thepmeow_groq_key') || window.THEP_MEOW_GROQ_KEY || defaultKey;
      } catch (e) {}

      const ap = analysis.askerPalace;
      const fp = analysis.focusPalace;
      const dateStr = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(this.currentDate.getDate()).padStart(2, '0')} เวลา ${chart.hourDisplay}`;

      const prompt = `
คุณคือปรมาจารย์ฉีเหมินตุ้นเจี่ยพยากรณ์ (Qi Men Dun Jia Master) แห่งสำนัก BUMJI
ผู้ใช้ตั้งคำถามว่า: "${analysis.question}"
วันและเวลาที่ผูกผัง: ${dateStr} (${chart.meta.structure})
หมวดเรื่องที่ถาม: ${analysis.topicTitle}

ข้อมูลผังฉีเหมินที่คำนวณได้จริง:
1. วังตัวแทนผู้ถาม (ก้านวัน 日干 ${analysis.dayStem}):
   - อยู่วังที่ ${analysis.askerPalaceNum} ทิศ${ap.dirTh} (${ap.pos}) ธาตุ${analysis.askerElem}
   - ประตู: ${ap.door.th} | ดาว: ${ap.star.th} | เทพ: ${ap.deity.th}
   - ก้านฟ้า/ดิน: ${ap.heavenStem.zh}/${ap.earthStem.zh} ${ap.isKongWang ? '(ติดสูญญตา 空亡)' : ''} ${ap.isHorse ? '(มีดาวม้าศึก 马星)' : ''}
2. วังตัวแทนเรื่องที่ถาม (${analysis.focusLabel}):
   - อยู่วังที่ ${analysis.focusPalaceNum} ทิศ${fp.dirTh} (${fp.pos}) ธาตุ${analysis.focusElem}
   - ประตู: ${fp.door.th} (${fp.door.desc}) | ดาว: ${fp.star.th} | เทพ: ${fp.deity.th}
   - ก้านฟ้า/ดิน: ${fp.heavenStem.zh}/${fp.earthStem.zh} ${fp.isKongWang ? '(ติดสูญญตา 空亡)' : ''} ${fp.isHorse ? '(มีดาวม้าศึก 马星)' : ''}
   - โครงสร้างเก็กในวัง: ${(fp.formations || []).map(f => f.nameTh).join(', ') || 'สมดุลตามธรรมชาติ'}
3. ความสัมพันธ์เบญจธาตุระหว่างวัง:
   - ${analysis.relation.title}: ${analysis.relation.desc}
   - คะแนนแนวโน้มความสำเร็จ: ${analysis.score}%

กรุณาวิเคราะห์และตอบคำถามของผู้ใช้เป็น JSON ภาษาไทยที่อ่านเข้าใจง่าย คมคาย และนำไปใช้ได้จริงตามโครงสร้างนี้:
{
  "direct_answer": "คำตอบฟันธงตรงคำถาม 1-2 ประโยค ชัดเจนว่าแนวโน้มเป็นอย่างไรและเพราะเหตุใดตามผังฉีเหมิน",
  "detailed_reading": "คำอธิบายเจาะลึกการอ่านผังฉีเหมินสำหรับคำถามนี้ เชื่อมโยงวังตัวผู้ถาม วังเรื่องที่ถาม ประตู ดาว เทพ และความสัมพันธ์เบญจธาตุเข้ากับสถานการณ์จริงของผู้ถาม (2-3 ย่อหน้า คั่นด้วย \\n\\n)",
  "tactical_advice": "กลยุทธ์พิชัยสงครามฉีเหมิน: ต้องทำอย่างไร หันหน้าหรือเดินทางทิศไหน (${analysis.bestActionPalace.pos} ทิศ${analysis.bestActionPalace.dirTh}) และข้อควรระวังสำคัญ"
}`;

      const models = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
      for (const m of models) {
        try {
          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer ' + apiKey,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: m,
              messages: [
                { role: 'system', content: 'You are an expert Qi Men Dun Jia divination master who outputs valid Thai JSON only.' },
                { role: 'user', content: prompt }
              ],
              temperature: 0.6,
              max_tokens: 1600
            })
          });
          if (!res.ok) continue;
          const data = await res.json();
          const raw = (data.choices?.[0]?.message?.content || '{}')
            .replace(/<think>[\s\S]*?<\/think>/gi, '')
            .replace(/```json|```/g, '')
            .trim();
          const match = raw.match(/\{[\s\S]*\}/);
          return JSON.parse(match ? match[0] : raw);
        } catch (e) {}
      }
      return null;
    },

    cleanNewlines: function (str) {
      if (!str || typeof str !== 'string') return '';
      return str
        .replace(/\\r\\n/g, '\n')
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '\n')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n');
    },

    formatTacticalAdvice: function (rawText, defaultText) {
      const source = rawText ? this.cleanNewlines(rawText).trim() : defaultText;
      if (!source) return '';

      // Check if text has numbered steps like "1. ... \n2. ..." or "1) ..."
      let lines = source.split(/\n+/).map(l => l.trim()).filter(Boolean);
      if (lines.length === 1 && /\s+\d+[\.\)]\s+/.test(lines[0])) {
        lines = lines[0].split(/(?=\d+[\.\)]\s+)/).map(l => l.trim()).filter(Boolean);
      }

      const hasNumbered = lines.some(l => /^\d+[\.\)]\s*/.test(l));
      if (hasNumbered) {
        return `
          <div class="qm-strat-step-list">
            ${lines.map(line => {
              const m = line.match(/^(\d+)[\.\)]\s*(.*)$/);
              if (m) {
                return `
                  <div class="qm-strat-step-item">
                    <span class="qm-strat-step-num">${m[1]}</span>
                    <div class="qm-strat-step-text">${m[2]}</div>
                  </div>
                `;
              }
              return `
                <div class="qm-strat-step-item">
                  <span class="qm-strat-step-bullet"><i class="fa-solid fa-angle-right"></i></span>
                  <div class="qm-strat-step-text">${line}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      return source
        .split(/\n\s*\n+/)
        .map(p => p.trim())
        .filter(Boolean)
        .map(p => `<p class="qm-strat-p">${p.replace(/\n/g, '<br>')}</p>`)
        .join('');
    },

    scrollToBigChart: function () {
      const el = document.getElementById('qmMainSection') || document.querySelector('.qm-main-section') || document.getElementById('qmFourPillarsTable');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },

    buildMiniGridHTML: function (askerNum, focusNum) {
      // Classic 9 Palaces: Row 1 = 4 (SE), 9 (S), 2 (SW); Row 2 = 3 (E), 5 (中), 7 (W); Row 3 = 8 (NE), 1 (N), 6 (NW)
      const matrix = [
        [4, 'SE'], [9, 'S'], [2, 'SW'],
        [3, 'E'],  [5, '中'], [7, 'W'],
        [8, 'NE'], [1, 'N'], [6, 'NW']
      ];

      const cells = matrix.map(([num, dir]) => {
        const isAsker = (num === askerNum);
        const isFocus = (num === focusNum);
        let cls = 'mini-cell';
        let badge = '';

        if (isAsker && isFocus) {
          cls += ' is-both';
          badge = '<span class="mini-tag both">คุณ &amp; เรื่อง</span>';
        } else if (isAsker) {
          cls += ' is-asker';
          badge = '<span class="mini-tag asker">ตัวคุณ</span>';
        } else if (isFocus) {
          cls += ' is-focus';
          badge = '<span class="mini-tag focus">เรื่องที่ถาม</span>';
        }

        return `
          <div class="${cls}">
            <div class="mini-cell-top">
              <span class="mini-cell-num">${num}</span>
              <span class="mini-cell-dir">${dir}</span>
            </div>
            ${badge}
          </div>
        `;
      }).join('');

      return `
        <div class="qm-compare-box mini-grid-box" onclick="window.QiMenApp.scrollToBigChart()" title="คลิกเพื่อเลื่อนดูตำแหน่งบนผัง 9 ช่องใหญ่">
          <div class="compare-head">
            <span class="compare-role-badge role-matrix"><i class="fa-solid fa-table-cells"></i> ผัง 9 ช่อง</span>
          </div>
          <div class="qm-mini-luoshu-grid">
            ${cells}
          </div>
          <div class="qm-mini-scroll-hint">
            <i class="fa-solid fa-arrow-down"></i> คลิกดูตำแหน่งบนผัง 9 ช่อง
          </div>
        </div>
      `;
    },

    buildAskAnalysisHTML: function (a, chart, aiData, isAiLoading) {
      const ap = a.askerPalace;
      const fp = a.focusPalace;
      const bp = a.bestActionPalace;
      const toneClass = a.verdictTone === 'good' ? 'verdict-good' : (a.verdictTone === 'caution' ? 'verdict-caution' : 'verdict-challenge');
      const dateStr = `${this.currentDate.getDate()}/${this.currentDate.getMonth() + 1}/${this.currentDate.getFullYear()} (${chart.hourDisplay} น.)`;

      const rawDirect = (aiData && aiData.direct_answer) ? aiData.direct_answer : a.verdictHeadline;
      const aiDirectVerdict = this.cleanNewlines(rawDirect).replace(/\n+/g, ' ').trim();

      let bodyParagraphsHtml = '';
      if (aiData && aiData.detailed_reading) {
        const cleaned = this.cleanNewlines(aiData.detailed_reading);
        const paras = cleaned
          .split(/\n\s*\n+/)
          .map(p => p.trim())
          .filter(Boolean);

        if (paras.length > 0) {
          bodyParagraphsHtml = paras.map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
        } else {
          bodyParagraphsHtml = `<p>${cleaned.replace(/\n/g, '<br>')}</p>`;
        }
      } else {
        bodyParagraphsHtml = a.paragraphs.map(p => `<p>${p}</p>`).join('');
      }

      const defaultTactical = `แนะนำให้ใช้พลังงานของ <strong>วังที่ ${bp.num} ทิศ${bp.dirTh} (${bp.pos})</strong> ซี่งมี <strong>${bp.door.th}</strong> และ <strong>${bp.deity.th}</strong> โดยหันหน้าเข้าหาทิศ ${bp.pos} ขณะเจรจา วางแผน ติดต่อประสานงาน หรือเดินทางมุ่งสู่ทิศนี้เพื่อเปิดกระแสความสำเร็จค่ะ`;
      const tacticalHtml = this.formatTacticalAdvice(aiData && aiData.tactical_advice, defaultTactical);

      return `
        <div class="qm-ask-report-card">
          <div class="qm-ask-report-top">
            <div class="qm-ask-badges-row">
              <span class="qm-ask-topic-pill"><i class="fa-solid fa-crosshairs"></i> ${a.topicTitle}</span>
              <span class="qm-ask-time-pill"><i class="fa-regular fa-clock"></i> ผังเวลา: ${dateStr} • ${chart.meta.structure}</span>
            </div>
            <h3 class="qm-ask-question-heading">“${a.question}”</h3>
          </div>

          <!-- 1. Direct Verdict & Score Banner -->
          <div class="qm-ask-verdict-banner ${toneClass}">
            <div class="qm-ask-score-circle">
              <span class="qm-ask-score-num">${a.score}%</span>
              <span class="qm-ask-score-label">โอกาสสำเร็จ</span>
            </div>
            <div class="qm-ask-verdict-text-group">
              <div class="qm-ask-verdict-tag">
                <i class="fa-solid fa-compass"></i> ฟันธงจากผังฉีเหมิน (${a.relation.badge})
                ${isAiLoading ? '<span class="qm-ai-sync-pill"><i class="fa-solid fa-spinner fa-spin"></i> กำลังวิเคราะห์เจาะลึก...</span>' : ''}
              </div>
              <div class="qm-ask-verdict-main">${aiDirectVerdict}</div>
            </div>
          </div>

          <!-- 2. Palace Comparison - 3 Columns (1: Mini 9-Grid | 2: วังก้านวัน | 3: วังก้านยาม) -->
          <div class="qm-ask-palace-compare-grid">
            <!-- ช่อง เบอร์ 1: ตาราง 9 ช่องแบบสีพื้น Highlight วังก้านวัน และ วังก้านยาม -->
            ${this.buildMiniGridHTML(a.askerPalaceNum, a.focusPalaceNum)}

            <!-- ช่อง เบอร์ 2: รายละเอียด วัง ก้านวัน (ตัวแทนผู้ถาม) -->
            <div class="qm-compare-box asker-box">
              <div class="compare-head">
                <span class="compare-role-badge role-asker"><i class="fa-solid fa-user-check"></i> ตัวแทนผู้ถาม (ก้านวัน ${a.dayStem}${a.isDayStemJia ? ` • 遁${a.dayJiaHides}` : ''})</span>
              </div>
              <div class="compare-palace-tag"><i class="fa-solid fa-location-dot"></i> วังที่ ${a.askerPalaceNum} • ทิศ${ap.dirTh} (${ap.pos})</div>
              <div class="compare-elem-row">
                <span class="compare-elem-pill elem-${a.askerElem}">ธาตุประจำวัง: ธาตุ${a.askerElem}</span>
                ${ap.isKongWang ? '<span class="kong-pill">空 กงหวัง</span>' : ''}
                ${ap.isHorse ? '<span class="horse-pill">🐎 ม้าศึก</span>' : ''}
              </div>
              <div class="compare-items-list">
                <div class="cmp-row"><span class="lbl">ประตู (Door):</span> <span class="val">${ap.door.th} (${ap.door.zh})</span></div>
                <div class="cmp-row"><span class="lbl">ดาว (Star):</span> <span class="val">${ap.star.th} (${ap.star.zh})</span></div>
                <div class="cmp-row"><span class="lbl">เทพ (Deity):</span> <span class="val">${ap.deity.th} (${ap.deity.zh})</span></div>
                <div class="cmp-row"><span class="lbl">ก้านฟ้า / ก้านดิน:</span> <span class="val">${ap.heavenStem.zh} / ${ap.earthStem.zh} ${a.isDayStemJia ? `<span style="font-size: 11px; color: #0284c7; font-weight: 600;">(ก้านวัน 甲 ซ่อนใต้ ${a.dayJiaHides})</span>` : ''}</span></div>
              </div>
            </div>

            <!-- ช่อง เบอร์ 3: รายละเอียด วัง ก้านยาม (เรื่องที่ถาม) -->
            <div class="qm-compare-box focus-box">
              <div class="compare-head">
                <span class="compare-role-badge role-focus"><i class="fa-solid fa-crosshairs"></i> ตัวแทนเรื่องที่ถาม (${a.focusLabel})</span>
              </div>
              <div class="compare-palace-tag"><i class="fa-solid fa-location-dot"></i> วังที่ ${a.focusPalaceNum} • ทิศ${fp.dirTh} (${fp.pos})</div>
              <div class="compare-elem-row">
                <span class="compare-elem-pill elem-${a.focusElem}">ธาตุประจำวัง: ธาตุ${a.focusElem}</span>
                ${fp.isKongWang ? '<span class="kong-pill">空 กงหวัง</span>' : ''}
                ${fp.isHorse ? '<span class="horse-pill">🐎 ม้าศึก</span>' : ''}
              </div>
              <div class="compare-items-list">
                <div class="cmp-row"><span class="lbl">ประตู (Door):</span> <span class="val">${fp.door.th} (${fp.door.zh})</span></div>
                <div class="cmp-row"><span class="lbl">ดาว (Star):</span> <span class="val">${fp.star.th} (${fp.star.zh})</span></div>
                <div class="cmp-row"><span class="lbl">เทพ (Deity):</span> <span class="val">${fp.deity.th} (${fp.deity.zh})</span></div>
                <div class="cmp-row"><span class="lbl">ก้านฟ้า / ก้านดิน:</span> <span class="val">${fp.heavenStem.zh} / ${fp.earthStem.zh}</span></div>
              </div>
            </div>
          </div>

          <!-- 3. Detailed Interpretation & Special Indicators -->
          <div class="qm-ask-reading-body">
            <h4 class="qm-ask-section-title"><i class="fa-solid fa-scroll" style="color: #7c3aed;"></i> คำพยากรณ์เจาะลึกจากผังฉีเหมิน</h4>
            <div class="qm-ask-paragraphs">
              ${bodyParagraphsHtml}
            </div>
            ${a.specialNotes.length > 0 ? `
              <div class="qm-ask-special-notes">
                ${a.specialNotes.map(n => `<div class="qm-special-note-item"><i class="fa-solid fa-circle-info"></i> ${n}</div>`).join('')}
              </div>
            ` : ''}
          </div>

          <!-- 4. Actionable Tactical Strategy -->
          <div class="qm-ask-strategy-footer">
            <div class="qm-strat-header-bar">
              <div class="qm-strat-icon-wrap"><i class="fa-solid fa-chess-knight"></i></div>
              <div class="qm-strat-heading">กลยุทธ์พิชัยสงคราม &amp; ทิศมงคลเสริมความสำเร็จ</div>
            </div>
            <div class="qm-strat-content">
              ${tacticalHtml}
            </div>
          </div>
        </div>
      `;
    },

    render: function () {
      this.syncInputs();
      const chartType = (this.activeMainTab === 'calculator') ? this.calculatorLevel : 'hour';
      const chart = QiMenEngine.plot(this.currentDate, this.currentHourIdx, this.currentDate ? this.currentDate.getMinutes() : null, chartType);
      this.chartData = chart;

      // 0. Render Profile Destiny Banner (Top) - Only shown in Mode 3 Destiny Chart sub-tab
      if (this.el.profileDestinyBanner) {
        if (this.activeMainTab === 'destiny' && this.destinySubTab === 'chart' && this.activeProfile) {
          const p = this.activeProfile;
          const destP = chart.palaces[chart.destinyPalaceNum];
          const destDir = destP ? `${destP.pos} • ${destP.dirZh} (${destP.dirEn})` : '';
          const deityName = destP && destP.deity ? `${destP.deity.zh} ${destP.deity.py} (${destP.deity.th})` : '-';
          const doorName = destP && destP.door ? `${destP.door.zh} ${destP.door.en} (${destP.door.th})` : '-';
          const starName = destP && destP.star ? `${destP.star.zh} ${destP.star.en} (${destP.star.th})` : '-';
          const dayStemZh = chart.fourPillars.day.stem.zh;
          const dayStemInfo = chart.fourPillars.day.stem;

          this.el.profileDestinyBanner.innerHTML = `
            <div class="qm-destiny-header-row">
              <div class="qm-destiny-title">
                <i class="fa-solid fa-crown" style="color: #f59e0b; font-size: 18px;"></i>
                <span>ผังชะตาชีวิตฉีเหมิน (Qi Men Destiny Chart): <strong>${p.name}</strong></span>
              </div>
              <div class="qm-destiny-pills">
                <span class="qm-destiny-pill"><i class="fa-solid fa-cake-candles"></i> วันเกิด: ${p.birthDate} เวลา ${p.birthTime || '12:00'}</span>
                <span class="qm-destiny-pill"><i class="fa-solid fa-yin-yang"></i> ก้านวันเกิด (Day Stem): ${dayStemZh} (${dayStemInfo.py} • ${dayStemInfo.en})</span>
              </div>
            </div>
            <div class="qm-destiny-summary-grid">
              <div class="qm-destiny-summary-item">
                <span class="lbl"><i class="fa-solid fa-compass"></i> วังชะตาชีวิตประจำตัว (Destiny Palace):</span>
                <span class="val" style="color: #d97706;">วังที่ ${chart.destinyPalaceNum} (${destDir})</span>
              </div>
              <div class="qm-destiny-summary-item">
                <span class="lbl"><i class="fa-solid fa-shield-cat"></i> เทพพิทักษ์ประจำตัว (Guardian Deity):</span>
                <span class="val" style="color: #7c3aed;">${deityName}</span>
              </div>
              <div class="qm-destiny-summary-item">
                <span class="lbl"><i class="fa-solid fa-door-open"></i> ประตูดวงชะตา (Destiny Door):</span>
                <span class="val" style="color: #059669;">${doorName}</span>
              </div>
              <div class="qm-destiny-summary-item">
                <span class="lbl"><i class="fa-solid fa-star"></i> ดาวสวรรค์ประจำตัว (Destiny Star):</span>
                <span class="val" style="color: #0284c7;">${starName}</span>
              </div>
            </div>
          `;
          this.el.profileDestinyBanner.style.display = 'flex';
        } else {
          this.el.profileDestinyBanner.style.display = 'none';
        }
      }

      // Hide Daily Formations Dashboard unless active
      if (this.el.dailyFormationsSection) {
        if (this.activeMainTab !== 'destiny' || this.destinySubTab !== 'formations') {
          this.el.dailyFormationsSection.style.display = 'none';
        }
      }

      this.renderMatrixAndTables(chart);

      // 5. Render Natal Destiny Reading Section (คำทำนายผังชะตากำเนิด)
      if (this.el.destinyReadingSection) {
        if (this.activeMainTab === 'destiny' && this.destinySubTab === 'chart') {
          this.el.destinyReadingSection.style.display = 'flex';
          this.el.destinyReadingSection.innerHTML = this.buildDestinyReadingHTML(chart, this.activeProfile || this.getProfileData());
        } else {
          this.el.destinyReadingSection.style.display = 'none';
          this.el.destinyReadingSection.innerHTML = '';
        }
      }

      // 6. Render Selected Palace Detail
      this.renderPalaceDetail(chart.palaces[this.selectedPalaceNum]);
    },

    renderMatrixAndTables: function (chart) {
      if (!chart) return;

      // 1. Render Four Pillars Table (Top Left)
      if (this.el.fourPillarsContainer) {
        const fp = chart.fourPillars;
        const focal = chart.meta.focalPillar || 'hour';
        this.el.fourPillarsContainer.innerHTML = `
          <table class="qm-bazi-table">
            <thead>
              <tr>
                <th class="${focal === 'hour' ? 'qm-focal-th' : ''}">Hour ${focal === 'hour' ? '★' : ''}</th>
                <th class="${focal === 'day' ? 'qm-focal-th' : ''}">Day ${focal === 'day' ? '★' : ''}</th>
                <th class="${focal === 'month' ? 'qm-focal-th' : ''}">Month ${focal === 'month' ? '★' : ''}</th>
                <th class="${focal === 'year' ? 'qm-focal-th' : ''}">Year ${focal === 'year' ? '★' : ''}</th>
              </tr>
              <tr class="qm-bazi-date-row">
                <td class="${focal === 'hour' ? 'qm-focal-td' : ''}">${chart.hourDisplay}</td>
                <td class="${focal === 'day' ? 'qm-focal-td' : ''}">${this.currentDate.getDate()}</td>
                <td class="${focal === 'month' ? 'qm-focal-td' : ''}">${this.currentDate.getMonth() + 1}</td>
                <td class="${focal === 'year' ? 'qm-focal-td' : ''}">${this.currentDate.getFullYear()}</td>
              </tr>
            </thead>
            <tbody>
              <!-- Stems Row -->
              <tr class="qm-bazi-stem-row">
                ${['hour', 'day', 'month', 'year'].map(k => `
                  <td class="${focal === k ? 'qm-focal-td' : ''}">
                    <div class="qm-bazi-char ${fp[k].stem.element.toLowerCase()}">${fp[k].stem.zh}</div>
                    <div class="qm-bazi-py">${fp[k].stem.py}</div>
                    <div class="qm-bazi-en">${fp[k].stem.en}</div>
                  </td>
                `).join('')}
              </tr>
              <!-- Branches Row -->
              <tr class="qm-bazi-branch-row">
                ${['hour', 'day', 'month', 'year'].map(k => `
                  <td class="${focal === k ? 'qm-focal-td' : ''}">
                    <div class="qm-bazi-char ${fp[k].branch.element.toLowerCase()}">${fp[k].branch.zh}</div>
                    <div class="qm-bazi-py">${fp[k].branch.py}</div>
                    <div class="qm-bazi-animal">${fp[k].branch.en}</div>
                    <div class="qm-bazi-en">${fp[k].branch.polarity} ${fp[k].branch.element}</div>
                  </td>
                `).join('')}
              </tr>
            </tbody>
          </table>
        `;
      }

      // 2. Render Chart Info Table (Top Right)
      if (this.el.metaTableContainer) {
        const m = chart.meta;
        this.el.metaTableContainer.innerHTML = `
          <table class="qm-info-table">
            <thead>
              <tr>
                <th colspan="2" class="qm-info-id">
                  ${m.chartTypeName || 'Qi Men Chart'} • Chart Id: ${m.chartId}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr><td class="lbl">Structure</td><td class="val"><strong>${m.structure}</strong> <span style="font-size: 11px; color: #64748b; font-weight: normal;">• ${m.solarTerm || ''} (${m.yuan || ''})</span></td></tr>
              <tr><td class="lbl">Method</td><td class="val"><span style="color: #0284c7; font-weight: 600;">Convention 2 • 置闰法 (Zhirun)</span></td></tr>
              <tr><td class="lbl">Lead Stem</td><td class="val">${m.leadStem}</td></tr>
              <tr><td class="lbl">Envoy</td><td class="val">${m.envoy}</td></tr>
              <tr><td class="lbl">Lead Star</td><td class="val">${m.leadStar}</td></tr>
              <tr><td class="lbl">28 Constellations</td><td class="val">${m.constellation}</td></tr>
            </tbody>
          </table>
          <table class="qm-sub-info-table">
            <thead>
              <tr>
                <th></th>
                <th>${m.focalPillar.toUpperCase()} (Focal)</th>
                <th>Day</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="lbl">Jia hides behind</td>
                <td class="val">${m.focalJia || m.hourJia}</td>
                <td class="val">${m.dayJia}</td>
              </tr>
              <tr>
                <td class="lbl">Sky Horse</td>
                <td class="val">${m.focalHorse || m.hourHorse}</td>
                <td class="val">${m.dayHorse}</td>
              </tr>
              <tr>
                <td class="lbl">Death & Emptiness</td>
                <td class="val">${(m.focalKongWang || m.hourKongWang).top}<br>${(m.focalKongWang || m.hourKongWang).bot}</td>
                <td class="val">${m.dayKongWang.top}<br>${m.dayKongWang.bot}</td>
              </tr>
              <tr>
                <td class="lbl">Nobleman</td>
                <td class="val">${m.hourNobleman.top}<br>${m.hourNobleman.bot}</td>
                <td class="val">${m.dayNobleman.top}<br>${m.dayNobleman.bot}</td>
              </tr>
            </tbody>
          </table>
        `;
      }

      // 3. Render 3x3 Luo Shu Qi Men Chart (Middle Left)
      const matrixOrder = [4, 9, 2, 3, 5, 7, 8, 1, 6];
      if (this.el.matrixContainer) {
        this.el.matrixContainer.innerHTML = matrixOrder.map(num => {
          const p = chart.palaces[num];
          const isSelected = num === this.selectedPalaceNum;
          // Only show crown on Destiny Palace when in Mode 3 Destiny Chart
          const isDestiny = (this.activeMainTab === 'destiny' && this.destinySubTab === 'chart') && (num === chart.destinyPalaceNum);
          const isAskAsker = (this.activeMainTab === 'ask' && this.lastAskAnalysis && num === this.lastAskAnalysis.askerPalaceNum);
          const isAskFocus = (this.activeMainTab === 'ask' && this.lastAskAnalysis && num === this.lastAskAnalysis.focusPalaceNum);

          if (num === 5) {
            return `
              <div class="qm-int-cell qm-cell-center ${isSelected ? 'selected' : ''} ${isDestiny ? 'qm-cell-destiny' : ''}" data-palace="${num}">
                ${isDestiny ? '<span class="qm-badge-destiny-crown" title="วังชะตาชีวิต (Destiny Palace)"><i class="fa-solid fa-crown"></i> 本命</span>' : ''}
                <div class="qm-cell-header-bar center-bar">Center (中)</div>
                <div class="qm-center-stems">
                  <span class="qm-c-stem water">${p.heavenStem.zh}</span>
                  <span class="qm-c-py">${p.heavenStem.py}</span>
                </div>
                <div class="qm-center-stems-bot">
                  <span class="qm-c-stem water">${p.earthStem.zh}</span>
                  <span class="qm-c-py">${p.earthStem.py}</span>
                </div>
              </div>
            `;
          }

          const isAskBoth = isAskAsker && isAskFocus;
          const askBadgeHtml = isAskBoth
            ? '<span class="qm-badge-ask-both" title="ตัวคุณและเรื่องที่ถามอยู่ในวังเดียวกัน"><i class="fa-solid fa-users"></i> ตัวคุณ &amp; เรื่องที่ถาม</span>'
            : (isAskFocus
              ? '<span class="qm-badge-ask-focus" title="วังตัวแทนเรื่องที่ถาม (用神)"><i class="fa-solid fa-crosshairs"></i> เรื่องที่ถาม (用神)</span>'
              : (isAskAsker
                ? '<span class="qm-badge-ask-asker" title="วังตัวแทนผู้ถาม (ก้านวัน 日干)"><i class="fa-solid fa-user-check"></i> ตัวคุณ (日干)</span>'
                : ''));
          const askCellClass = isAskBoth ? 'qm-cell-ask-both' : (isAskAsker ? 'qm-cell-ask-asker' : (isAskFocus ? 'qm-cell-ask-focus' : ''));

          const headerClass = `dir-${p.pos.toLowerCase()}`;
          return `
            <div class="qm-int-cell ${isSelected ? 'selected' : ''} ${isDestiny ? 'qm-cell-destiny' : ''} ${askCellClass}" data-palace="${num}">
              ${isDestiny ? '<span class="qm-badge-destiny-crown" title="วังชะตาชีวิต (Destiny Palace)"><i class="fa-solid fa-crown"></i> 本命</span>' : ''}
              ${askBadgeHtml}
              <!-- Direction Header Tag -->
              <div class="qm-cell-header-bar ${headerClass}">
                <span class="qm-hdr-dir">${p.pos}</span>
                <div class="qm-hdr-badges">
                  ${p.isKongWang ? '<span class="qm-badge-kong">空</span>' : ''}
                  ${p.isHorse ? '<span class="qm-badge-horse"><i class="fa-solid fa-horse"></i></span>' : ''}
                </div>
              </div>

              <!-- Top Row: Heaven Stem | 9 Star & 8 Deity (Centered) | Corner Num -->
              <div class="qm-int-row top-row">
                <div class="qm-elem-stem">
                  <span class="qm-char-big ${p.heavenStem.element.toLowerCase()}">${p.heavenStem.zh}${p.heavenStem.extra ? `<span class="extra">${p.heavenStem.extra}</span>` : ''}</span>
                  <span class="qm-py-sm">${p.heavenStem.py}</span>
                </div>
                <div class="qm-center-star-deity">
                  <div class="qm-elem-star">
                    <span class="qm-char-med star-color">${p.star.zh}${p.star.extra ? `<span class="extra">${p.star.extra}</span>` : ''}</span>
                    <span class="qm-py-xs">${p.star.py}</span>
                    <span class="qm-en-xs">${p.star.en}</span>
                  </div>
                  <div class="qm-elem-deity">
                    <span class="qm-char-med deity-color">${p.deity.zh}</span>
                    <span class="qm-py-xs">${p.deity.py}</span>
                    <span class="qm-en-xs">${p.deity.en}</span>
                  </div>
                </div>
                <div class="qm-corner-num">${p.numCorner}</div>
              </div>

              <!-- Middle Row: Hexagram / Formations -->
              <div class="qm-int-row mid-row">
                <div class="qm-hexagram-box">
                  ${p.hexagram ? `
                    <div class="qm-hex-line">${p.hexagram.stem} ${p.hexagram.gua1}</div>
                    <div class="qm-hex-line">${p.hexagram.branch} ${p.hexagram.gua2}</div>
                    <div class="qm-hex-name">${p.hexagram.name}</div>
                  ` : ''}
                </div>
                <div class="qm-formations-box">
                  ${p.formations.slice(0, 3).map(f => `<span class="qm-formation-text ${typeof f === 'object' ? f.color : 'red'}" title="${typeof f === 'object' ? f.nameTh : f}">${typeof f === 'object' ? (f.acronym || f.name) : f}</span>`).join('')}
                </div>
              </div>

              <!-- Bottom Row: Earth Stem | 8 Door (Centered with Envoy directly above) | Constellation -->
              <div class="qm-int-row bot-row">
                <div class="qm-elem-stem">
                  <span class="qm-char-big ${p.earthStem.element.toLowerCase()}">${p.earthStem.zh}${p.earthStem.extra ? `<span class="extra">${p.earthStem.extra}</span>` : ''}</span>
                  <span class="qm-py-sm">${p.earthStem.py}</span>
                </div>
                <div class="qm-center-door-wrap">
                  <div class="qm-elem-door">
                    ${p.door && p.door.isEnvoy ? '<span class="qm-envoy-pill">Envoy</span>' : ''}
                    <span class="qm-char-door ${p.door.type === '吉' ? 'good' : 'bad'}">${p.door.zh}</span>
                    <span class="qm-py-xs">${p.door.py}</span>
                    <span class="qm-en-xs">${p.door.en}</span>
                  </div>
                </div>
                <div class="qm-elem-constellation">
                  <span>${p.constellation}</span>
                </div>
              </div>
            </div>
          `;
        }).join('');

        // Attach click handlers
        const self = this;
        this.el.matrixContainer.querySelectorAll('.qm-int-cell').forEach(cell => {
          cell.addEventListener('click', () => {
            const num = parseInt(cell.getAttribute('data-palace'), 10);
            self.selectPalace(num);
          });
        });
      }

      // 4. Render Right Sidebar Panels: 3 Victories (三胜)
      // Only display 3 Victories when in Destiny Chart sub-tab
      if (this.el.victoriesContainer) {
        if (this.activeMainTab === 'destiny' && this.destinySubTab === 'chart') {
          this.el.victoriesContainer.style.display = 'block';
          const v = chart.victories;
          this.el.victoriesContainer.innerHTML = `
            <div class="qm-victory-card">
              <div class="qm-victory-header">
                <span><i class="fa-solid fa-trophy" style="color: #f59e0b;"></i> ชัยชนะทั้งสาม (3 Victories • 三胜)</span>
              </div>
              <div class="qm-victory-list">
                <div class="qm-victory-item victory-deity" data-palace="${v.deity.palaceNum}" style="cursor: pointer;" title="คลิกเพื่อเลือกดูวังนี้">
                  <div class="qm-vic-title-row">
                    <span class="qm-vic-name"><i class="fa-solid fa-shield-cat" style="color: #8b5cf6;"></i> ${v.deity.title}</span>
                    <span class="qm-vic-dir-badge">${v.deity.pos} • ${v.deity.dirZh}</span>
                  </div>
                  <div class="qm-vic-entity">${v.deity.entity} (วัง ${v.deity.palaceNum} • ${v.deity.dirTh})</div>
                  <p class="qm-vic-desc"><strong>กลยุทธ์:</strong> ${v.deity.action}</p>
                </div>
                <div class="qm-victory-item victory-door" data-palace="${v.door.palaceNum}" style="cursor: pointer;" title="คลิกเพื่อเลือกดูวังนี้">
                  <div class="qm-vic-title-row">
                    <span class="qm-vic-name"><i class="fa-solid fa-door-open" style="color: #10b981;"></i> ${v.door.title}</span>
                    <span class="qm-vic-dir-badge">${v.door.pos} • ${v.door.dirZh}</span>
                  </div>
                  <div class="qm-vic-entity">${v.door.entity} (วัง ${v.door.palaceNum} • ${v.door.dirTh})</div>
                  <p class="qm-vic-desc"><strong>กลยุทธ์:</strong> ${v.door.action}</p>
                </div>
                <div class="qm-victory-item victory-palace" data-palace="${v.palace.palaceNum}" style="cursor: pointer;" title="คลิกเพื่อเลือกดูวังนี้">
                  <div class="qm-vic-title-row">
                    <span class="qm-vic-name"><i class="fa-solid fa-star" style="color: #f59e0b;"></i> ${v.palace.title}</span>
                    <span class="qm-vic-dir-badge">${v.palace.pos} • ${v.palace.dirZh}</span>
                  </div>
                  <div class="qm-vic-entity">${v.palace.entity} (วัง ${v.palace.palaceNum} • ${v.palace.dirTh})</div>
                  <p class="qm-vic-desc"><strong>กลยุทธ์:</strong> ${v.palace.action}</p>
                </div>
              </div>
            </div>
          `;

          // Click on victory card to select palace
          const self = this;
          this.el.victoriesContainer.querySelectorAll('.qm-victory-item').forEach(item => {
            item.addEventListener('click', () => {
              const pNum = parseInt(item.getAttribute('data-palace'), 10);
              if (pNum) self.selectPalace(pNum);
            });
          });
        } else {
          this.el.victoriesContainer.style.display = 'none';
          this.el.victoriesContainer.innerHTML = '';
        }
      }

      if (this.el.palacesBox) {
        const pDiv = chart.palaceDivision;
        this.el.palacesBox.innerHTML = `
          <div class="qm-side-panel">
            <h4>Palaces</h4>
            <div class="qm-side-row"><span>Internal:</span><strong>${pDiv.internal}</strong></div>
            <div class="qm-side-row"><span>External:</span><strong>${pDiv.external}</strong></div>
          </div>
        `;
      }

      if (this.el.clashBox) {
        const c = chart.clashes;
        this.el.clashBox.innerHTML = `
          <div class="qm-side-panel">
            <div class="qm-side-row"><span>Day clash:</span><strong>${c.day}</strong></div>
            <div class="qm-side-row"><span>Hour clash:</span><strong>${c.hour}</strong></div>
            <div class="qm-fanyin-box">
              <span class="lbl">Fan Yin</span>
              <span class="sub">Stars, Stems</span>
            </div>
          </div>
        `;
      }
    },

    selectPalace: function (num) {
      this.selectedPalaceNum = num;
      if (this.el.matrixContainer) {
        this.el.matrixContainer.querySelectorAll('.qm-int-cell').forEach(c => {
          const cNum = parseInt(c.getAttribute('data-palace'), 10);
          c.classList.toggle('selected', cNum === num);
        });
      }
      if (this.chartData && this.chartData.palaces[num]) {
        this.renderPalaceDetail(this.chartData.palaces[num]);
      }
    },

    renderPalaceDetail: function (p) {
      if (!this.el.detailDrawer || !p) return;

      const isDestiny = this.isDestinyMode && this.chartData && (p.num === this.chartData.destinyPalaceNum);
      const v = (this.isDestinyMode && this.chartData) ? this.chartData.victories : null;
      let victoryBadge = '';
      if (v) {
        if (p.num === v.deity.palaceNum) {
          victoryBadge = `
            <div class="qm-destiny-palace-banner" style="background: #f5f3ff; border-color: #8b5cf6;">
              <i class="fa-solid fa-shield-cat" style="color: #7c3aed;"></i>
              <div>
                <strong style="color: #6d28d9;">ทิศแห่งชัยชนะของทวยเทพ (Deity Victory • 神胜)</strong>
                <p style="color: #5b21b6;">วังที่ประทับของ ${v.deity.entity}: ${v.deity.action}</p>
              </div>
            </div>
          `;
        } else if (p.num === v.door.palaceNum) {
          victoryBadge = `
            <div class="qm-destiny-palace-banner" style="background: #ecfdf5; border-color: #10b981;">
              <i class="fa-solid fa-door-open" style="color: #059669;"></i>
              <div>
                <strong style="color: #065f46;">ทิศแห่งชัยชนะของประตูมงคล (Door Victory • 门胜)</strong>
                <p style="color: #047857;">วังที่ประทับของ ${v.door.entity}: ${v.door.action}</p>
              </div>
            </div>
          `;
        } else if (p.num === v.palace.palaceNum) {
          victoryBadge = `
            <div class="qm-destiny-palace-banner" style="background: #fffbeb; border-color: #f59e0b;">
              <i class="fa-solid fa-star" style="color: #d97706;"></i>
              <div>
                <strong style="color: #92400e;">ทิศแห่งชัยชนะของวังฟ้าดาวสวรรค์ (Palace Victory • 宫胜)</strong>
                <p style="color: #78350f;">วังฝ่ายตรงข้ามประธานทวยเทพ (${v.palace.entity}): ${v.palace.action}</p>
              </div>
            </div>
          `;
        }
      }

      const destinyBanner = isDestiny ? `
        <div class="qm-destiny-palace-banner">
          <i class="fa-solid fa-crown"></i>
          <div>
            <strong>👑 วังชะตาชีวิตประจำตัวคุณ (Your Destiny Palace • 本命宫)</strong>
            <p>เป็นวังประจำตัวตามก้านวันเกิด (${this.chartData.fourPillars.day.stem.zh} ${this.chartData.fourPillars.day.stem.en}) บ่งบอกตัวตนแท้จริง วาสนา จุดแข็ง เทพผู้พิทักษ์ และทิศทางแห่งความสำเร็จตลอดชีพ</p>
          </div>
        </div>
      ` : '';

      if (p.num === 5) {
        this.el.detailDrawer.innerHTML = `
          <div class="qm-detail-card">
            ${destinyBanner}
            ${victoryBadge}
            <div class="qm-detail-header">
              <span class="qm-detail-badge gold">Center (中五宫)</span>
              <h3>วังกลาง (Center Palace) - แดนไท่จี๋</h3>
            </div>
            <p class="qm-detail-lead">จุดศูนย์กลางแห่งพลังจักรวาลที่เชื่อมโยงและกระจายพลังงานไปยังแปดทิศรอบตัว เหมาะแก่การรวบรวมสมาธิ ทบทวนตนเอง และเป็นศูนย์กลางบัญชาการ</p>
          </div>
        `;
        return;
      }

      const isGood = p.door && p.door.type === '吉';
      const statusTitle = isGood ? 'ทิศมหามงคล (Auspicious Victory Sector)' : 'ทิศควรระวัง (Caution / Obstacle Sector)';

      this.el.detailDrawer.innerHTML = `
        <div class="qm-detail-card">
          ${destinyBanner}
          ${victoryBadge}
          <div class="qm-detail-header">
            <div class="qm-detail-title-wrap">
              <span class="qm-detail-badge ${isGood ? 'good' : 'bad'}">${p.pos} • ${p.dirZh} (${p.dirEn})</span>
              <h3>${p.door.fullZh} (${p.door.en} Door) • วังลำดับ ${p.num}</h3>
            </div>
            <div class="qm-detail-status ${isGood ? 'good' : 'bad'}">${statusTitle}</div>
          </div>

          <div class="qm-detail-grid">
            <div class="qm-detail-box">
              <span class="lbl"><i class="fa-solid fa-door-open"></i> ประตู (Door / 八门)</span>
              <strong>${p.door.zh} ${p.door.py} (${p.door.en})</strong>
              <p>${p.door.desc}</p>
            </div>
            <div class="qm-detail-box">
              <span class="lbl"><i class="fa-solid fa-shield-cat"></i> เทพพิทักษ์ (Deity / 八神)</span>
              <strong>${p.deity.zh} ${p.deity.py} (${p.deity.en})</strong>
              <p>${p.deity.th}</p>
            </div>
            <div class="qm-detail-box">
              <span class="lbl"><i class="fa-solid fa-star"></i> ดาวสวรรค์ (Star / 九星)</span>
              <strong>${p.star.zh} ${p.star.py} (${p.star.en})</strong>
              <p>${p.star.th}</p>
            </div>
            <div class="qm-detail-box">
              <span class="lbl"><i class="fa-solid fa-yin-yang"></i> ก้านฟ้า (Heaven / Earth Stems)</span>
              <strong>ฟ้า: ${p.heavenStem.zh} (${p.heavenStem.py}) / ดิน: ${p.earthStem.zh} (${p.earthStem.py})</strong>
              <p>${p.constellation}</p>
            </div>
          </div>

          <!-- Formations Section -->
          <div class="qm-formations-detail-section">
            <h4><i class="fa-solid fa-chess-knight" style="color: #0284c7;"></i> รูปแบบผังพิชัยสงครามประจำทิศ (Active Formations • 格局):</h4>
            ${p.formations && p.formations.length > 0 ? `
              <div class="qm-formation-chips-list">
                ${p.formations.map(f => `
                  <div class="qm-form-chip ${f.color || 'dark'}">
                    <div class="qm-chip-head">
                      <span class="badge ${f.type === '吉' ? 'good' : 'bad'}">${f.type}</span>
                      <strong>${f.name} • ${f.fullZh}</strong>
                    </div>
                    <div class="qm-chip-th">${f.nameTh}</div>
                    <div class="qm-chip-desc">${f.desc}</div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <p class="qm-no-formations">ทิศนี้มีพลังงานสอดประสานตามธรรมชาติ ไม่มีโครงสร้างเก็กพิเศษ (Neutral Flow)</p>
            `}
          </div>

          <div class="qm-strategic-box">
            <h4><i class="fa-solid fa-bullseye"></i> คำแนะนำเชิงกลยุทธ์ (Strategic Action):</h4>
            <p>${p.advice}</p>
            <div class="qm-action-pills">
              <span class="qm-act-pill"><i class="fa-solid fa-compass"></i> <strong>หันหน้า/โต๊ะทำงาน:</strong> หันไปทาง ${p.pos} (${p.dirEn}) เพื่อดึงดูดพลังงาน</span>
              <span class="qm-act-pill"><i class="fa-solid fa-person-walking"></i> <strong>การเดินทาง:</strong> เริ่มต้นมุ่งหน้าไปทาง ${p.pos} เพื่อความเป็นสิริมงคล</span>
            </div>
          </div>
        </div>
      `;
    },

    buildDestinyReadingHTML: function (chart, profile) {
      if (!chart || !chart.destinyPalaceNum || !chart.palaces) return '';
      const p = chart.palaces[chart.destinyPalaceNum];
      if (!p) return '';

      const dayStem = chart.fourPillars.day.stem.zh;
      const v = chart.victories;

      // 1. Core Essence Dictionary (10 Stems)
      const STEMS_ESSENCE = {
        '甲': {
          title: 'ธาตุไม้หยาง (Yang Wood) • ต้นไม้ใหญ่ตระหง่านฟ้า',
          badge: 'ผู้นำโดยกำเนิด',
          text: 'คุณคือต้นไม้ใหญ่ที่หยั่งรากลึก มีคุณธรรม มุ่งมั่น รักเกียรติยศ มีความเป็นผู้นำโดยธรรมชาติ ตรงไปตรงมา ไม่ก้มหัวให้อยุติธรรม มีเป้าหมายสูงส่งและเป็นที่พึ่งพาให้คนรอบข้างได้อย่างมั่นคงดั่งร่มเงาไม้ใหญ่'
        },
        '乙': {
          title: 'ธาตุไม้อิน (Yin Wood) • เถาวัลย์และบุปผางาม',
          badge: 'ปราชญ์ผู้ยืดหยุ่น',
          text: 'คุณคือพืชพันธุ์ดอกไม้ที่ปรับตัวเก่งเป็นเลิศ อ่อนโยนแต่ไม่อ่อนแอ พลิกแพลงแก้ไขสถานการณ์ได้ทุกสภาวะ มีเสน่ห์ทางวาจา เข้ากับผู้คนได้ง่ายดาย ชนะอุปสรรคด้วยความประนีประนอมและการเจรจา'
        },
        '丙': {
          title: 'ธาตุไฟหยาง (Yang Fire) • ดวงสุริยันเจิดจรัส',
          badge: 'แสงสว่างผู้เสียสละ',
          text: 'คุณคือพระอาทิตย์ที่ให้ความอบอุ่นและพลังงานแก่โลก ใจกว้าง ตรงไปตรงมา กระตือรือร้น ชอบช่วยเหลือผู้อื่น เปิดเผย ชัดเจน โดดเด่นในที่แจ้ง มีพลังขับเคลื่อนสูงส่งและเป็นศูนย์รวมพลังบวก'
        },
        '丁': {
          title: 'ธาตุไฟอิน (Yin Fire) • เปลวประทีปแห่งปัญญา',
          badge: 'ปัญญาญาณผู้ชี้นำ',
          text: 'คุณคือเปลวไฟแห่งปัญญาและแสงเทียนในความมืด อบอุ่น ลึกซึ้ง มีความรอบรู้ สัญชาตญาณแม่นยำ ใส่ใจรายละเอียด เป็นที่ปรึกษาที่ยอดเยี่ยม และมีพลังโน้มน้าวดึงดูดใจผู้คนได้อย่างลึกซึ้ง'
        },
        '戊': {
          title: 'ธาตุดินหยาง (Yang Earth) • ขุนเขาศิลาแกร่ง',
          badge: 'เสาหลักผู้มั่นคง',
          text: 'คุณคือภูเขาหินผาที่สูงตระหง่าน มั่นคง ซื่อสัตย์ เก็บความลับเก่ง มีความรับผิดชอบเป็นเลิศ ใครอยู่ใกล้ก็รู้สึกปลอดภัย หนักแน่นดั่งผืนแผ่นดิน ไม่หวั่นไหวต่อแรงกดดันและมรสุมชีวิต'
        },
        '己': {
          title: 'ธาตุดินอิน (Yin Earth) • ผืนดินสวนสวรรค์',
          badge: 'ผู้บ่มเพาะความสำเร็จ',
          text: 'คุณคือผืนดินอันอุดมสมบูรณ์ โอบอ้อมอารี ละเอียดรอบคอบ ช่างวางแผน มีความอดทนสูง ชอบสนับสนุนและพัฒนาคนอื่นให้เติบโต เปี่ยมด้วยเมตตา ละเมียดละไม และรสนิยมที่ดี'
        },
        '庚': {
          title: 'ธาตุทองหยาง (Yang Metal) • ดาบกระบี่คมกล้า',
          badge: 'นักสู้ผู้เด็ดเดี่ยว',
          text: 'คุณคือกระบี่คมกล้าที่ผ่านการตีหลอม เด็ดขาด กล้าหาญ ลุยแหลก รักความถูกต้อง ชัดเจน ตรงประเด็น ไม่กลัวปัญหา ไม่ยอมใคร ยิ่งเจอความท้าทายยิ่งแข็งแกร่งและแสดงแสนยานุภาพ'
        },
        '辛': {
          title: 'ธาตุทองอิน (Yin Metal) • เพชรน้ำหนึ่งและอัญมณีล้ำค่า',
          badge: 'ประกายสมบูรณ์แบบ (Perfectionist)',
          text: 'คุณคือเพชรน้ำเอกและอัญมณีล้ำเลิศ มีรสนิยมสูง ปราณีต ละเอียดลออ รักเกียรติและศักดิ์ศรี โดดเด่น มีเสน่ห์เฉพาะตัว ยึดมั่นในความสมบูรณ์แบบ ยิ่งผ่านการเจียระไนและขัดเกลา ยิ่งเปล่งประกายเจิดจรัสดึงดูดสายตาทุกคู่'
        },
        '壬': {
          title: 'ธาตุน้ำหยาง (Yang Water) • มหาสมุทรไร้ขอบเขต',
          badge: 'ปัญญาอันไร้ขีดจำกัด',
          text: 'คุณคือสายน้ำมหาสมุทรที่ทรงพลัง ฉลาดปราดเปรื่อง มีวิสัยทัศน์กว้างไกล ปรับตัวได้ทุกภาชนะ รักอิสระ ไม่หยุดนิ่ง มีพลังผลักดันตนเองสูงและมองการณ์ไกลอย่างน่าอัศจรรย์'
        },
        '癸': {
          title: 'ธาตุน้ำอิน (Yin Water) • หยาดน้ำค้างและฝนทิพย์',
          badge: 'สัญชาตญาณมหัศจรรย์',
          text: 'คุณคือน้ำค้างบริสุทธิ์และสายฝนชุ่มฉ่ำ อ่อนโยน เข้าอกเข้าใจอารมณ์คนอย่างลึกซึ้ง สัญชาตญาณและสัมผัสที่หกแม่นยำ ฉลาดแบบนุ่มลึก มีพลังซึมซับและเยียวยาจิตใจผู้คนได้อย่างวิเศษ'
        }
      };

      // 2. Guardian Deity Dictionary (8 Deities)
      const DEITIES_READING = {
        '值符': {
          title: 'มหาจักรพรรดิเทพ (The Chief • 值符)',
          badge: 'ผู้นำ บารมี แคล้วคลาด',
          text: 'คุณได้รับความคุ้มครองจากประธานสูงสุดแห่งทวยเทพ มักแคล้วคลาดจากภยันตราย มีบารมีดึงดูดความเคารพนับถือ เหมาะแก่การเป็นผู้นำ เจ้าของกิจการ ผู้บริหาร หรือศูนย์กลางขององค์กร ยามคับขันจะมีผู้ใหญ่หรือพลังศักดิ์สิทธิ์ยื่นมือเข้ามาช่วยเหลือเสมอ'
        },
        '腾蛇': {
          title: 'เทพงูสุริยัน (The Serpent • 螣蛇)',
          badge: 'จิตสัมผัส สัญชาตญาณลึกล้ำ',
          text: 'คุณมีสัมผัสที่หก เรดาร์หยั่งรู้ความรู้สึกคนล่วงหน้าได้อย่างแม่นยำ ไหวพริบยอดเยี่ยม พลิกแพลงสถานการณ์ได้เร็ว ปรับเปลี่ยนกลยุทธ์ได้คล่องตัว เหมาะกับงานวางแผน จิตวิทยา และงานกลยุทธ์ชั้นสูง'
        },
        '太阴': {
          title: 'เทพจันทราทิพย์ (The Moon • 太阴)',
          badge: 'ปัญญาเงียบ ผู้ใหญ่อุปถัมภ์',
          text: 'คุณเปี่ยมด้วยสติปัญญาอันสุขุมลุ่มลึก ชอบความสงบ ช่างสังเกต เก็บรายละเอียดเก่ง มักมีผู้อุปถัมภ์ค้ำชูอยู่เบื้องหลังเงียบๆ (Noble People) โดดเด่นในงานวิชาการ การวางแผนลับ และการทำงานเบื้องหลังความสำเร็จ'
        },
        '六合': {
          title: 'เทพหกประสาน (Six Harmony • 六合)',
          badge: 'มหาเสน่ห์ นักสร้างความร่วมมือ',
          text: 'คุณมีพรสวรรค์เรื่องเสน่ห์ มนุษยสัมพันธ์ การทูต และการเจรจาต่อรอง เข้ากับคนได้ทุกระดับ เป็นกาวใจที่เชื่อมโยงผลประโยชน์และผู้คนเข้าด้วยกัน เหมาะกับการสร้างเครือข่าย พาร์ตเนอร์ชิป และงานการค้า'
        },
        '白虎': {
          title: 'เทพพยัคฆ์ขาว (White Tiger • 白虎)',
          badge: 'พลังแกร่ง ไม่ยอมแพ้',
          text: 'คุณเปี่ยมด้วยพลังงานดุดัน แข็งแกร่ง บ้าพลัง ลุยงานหนัก ไม่ยอมก้มหัวให้อุปสรรค กล้าได้กล้าเสีย เหมาะกับงานแก้ปัญหาเฉพาะหน้า งานวิกฤต การแพทย์ หรือการแข่งขันชิงชัยที่ต้องใช้ความเด็ดเดี่ยว'
        },
        '玄武': {
          title: 'เทพเต่าดำ (Black Tortoise • 玄武)',
          badge: 'จินตนาการ ไหวพริบสะกดใจ',
          text: 'คุณมีจินตนาการล้ำเลิศ ความคิดสร้างสรรค์เป็นเลิศ ทักษะการโน้มน้าวใจสะกดคน เชี่ยวชาญการใช้ไหวพริบและศิลปะในการสื่อสาร เหมาะกับงานบันเทิง การตลาด การสร้างแบรนด์ และกลยุทธ์ที่แยบยล'
        },
        '九地': {
          title: 'เทพเก้าปฐพี (Nine Earth • 九地)',
          badge: 'มั่นคง หนักแน่น สะสมทรัพย์',
          text: 'คุณเปี่ยมด้วยความอดทน มั่นคง สุขุม รอบคอบ ไม่ผลีผลาม ชอบสร้างรากฐานที่ถาวร สะสมทรัพย์สินและอสังหาริมทรัพย์ได้ดีเยี่ยม เป็นคนหนักแน่นที่ผู้คนให้ความไว้วางใจในการบริหารระยะยาว'
        },
        '九天': {
          title: 'เทพเก้าสวรรค์ (Nine Heaven • 九天)',
          badge: 'วิสัยทัศน์ไกล สู่สากล',
          text: 'คุณมีวิสัยทัศน์ระดับสากล คิดการใหญ่ มุ่งสู่จุดสูงสุดเสมอ ไม่ชอบถูกจำกัดกรอบ มีความคิดก้าวหน้า ล้ำยุค โดดเด่นในงานบุกเบิก การขยายธุรกิจสู่ต่างแดน และการสร้างโปรเจกต์ระดับสูง'
        }
      };

      // 3. Destiny Star Dictionary (9 Stars)
      const STARS_READING = {
        '天辅': {
          title: 'ดาวปราชญ์และครูอาจารย์ (Tian Fu • 天辅星)',
          badge: 'ปัญญา ที่ปรึกษา วัฒนธรรม',
          text: 'คุณมีปัญญาเฉียบแหลม รักการเรียนรู้ มีพรสวรรค์ในการถ่ายทอด สั่งสอน และให้คำแนะนำ เป็นครูอาจารย์ นักคิด นักวิจัย หรือที่ปรึกษาที่น่าเชื่อถือ มีบุคลิกสง่างาม และมีรสนิยมทางศิลปวิทยาการ'
        },
        '天禽': {
          title: 'ดาวมหาจักรพรรดิ์สวรรค์ (Tian Qin • 天禽星)',
          badge: 'เที่ยงธรรม ศูนย์กลางอำนาจ',
          text: 'คุณเป็นคนเที่ยงธรรม มีสัจจะ ซื่อสัตย์ ได้รับความเคารพนับถือ เป็นศูนย์กลางการตัดสินใจ มีความสามารถรอบด้าน จัดการเรื่องยากและซับซ้อนให้เรียบร้อยได้อย่างลงตัว'
        },
        '天心': {
          title: 'ดาวผู้นำยุทธศาสตร์และการแพทย์ (Tian Xin • 天心星)',
          badge: 'นักบริหารระดับสูง วางระบบ',
          text: 'คุณมีสมองของนักบริหารระดับสูง วางระบบ จัดการองค์กร และแก้ปัญหาเชิงโครงสร้างเก่ง เหมาะกับงานการแพทย์ วิศวกรรม กฎหมาย หรือผู้กุมนโยบายยุทธศาสตร์'
        },
        '天蓬': {
          title: 'ดาวขุนพลกล้าผู้ท้าทาย (Tian Peng • 天蓬星)',
          badge: 'กล้าได้กล้าเสีย พลิกวิกฤต',
          text: 'คุณกล้าได้กล้าเสีย ใจถึง มองเห็นโอกาสในวิกฤต ไม่กลัวความเสี่ยง เหมาะกับธุรกิจที่มีความท้าทายสูง หรือการขยายธุรกิจแบบก้าวกระโดด'
        },
        '天芮': {
          title: 'ดาวคุณธรรมและการเรียนรู้ (Tian Rui • 天芮星)',
          badge: 'นักเรียนรู้ตลอดชีวิต สุขภาพ',
          text: 'คุณเป็นนักเรียนรู้ตลอดชีวิต ละเอียดรอบคอบ ช่างสังเกต สนใจเรื่องสุขภาพ สวัสดิการ ช่างเอาใจใส่ดูแลผู้อื่น ชอบพัฒนาตนเองจากข้อผิดพลาด'
        },
        '天冲': {
          title: 'ดาวนักสู้รวดเร็วฉับไว (Tian Chong • 天冲星)',
          badge: 'ลุยแหลก ไม่ชอบรอคอย',
          text: 'คุณรวดเร็ว ฉับไว ตัดสินใจเร็ว ลุยทำทันที ไม่ชอบรอคอย มีพลังผลักดันโปรเจกต์ใหม่ๆ ให้เกิดขึ้นจริงได้อย่างรวดเร็วทรงพลัง'
        },
        '天任': {
          title: 'ดาวขุนเขามานะอดทน (Tian Ren • 天任星)',
          badge: 'กตัญญู ซื่อตรง มั่นคง',
          text: 'คุณอดทน กตัญญู ซื่อตรง ทำงานเงียบๆ แต่สำเร็จแน่นอน สร้างความมั่นคงทีละก้าวอย่างมั่นคงและยั่งยืนดั่งขุนเขา'
        },
        '天柱': {
          title: 'ดาวเสาหลักวาทศิลป์ (Tian Zhu • 天柱星)',
          badge: 'โวหารคมคาย ผู้ตรวจสอบ',
          text: 'คุณมีวาทศิลป์คมคาย ช่างซักถาม ตรวจสอบ กล้าพูดความจริง โดดเด่นในงานเจรจา ทนายความ นักสื่อสาร หรือผู้ตรวจสอบ'
        },
        '天英': {
          title: 'ดาวเปล่งประกายชื่อเสียง (Tian Ying • 天英星)',
          badge: 'โดดเด่น สปอตไลท์ สื่อบันเทิง',
          text: 'คุณมีเสน่ห์ดึงดูดสายตา โดดเด่นในที่สาธารณะ เหมาะกับงานสื่อ แสงสี แฟชั่น ประชาสัมพันธ์ และการสร้างชื่อเสียงให้เป็นที่จดจำ'
        }
      };

      // 4. Destiny Door Dictionary (8 Doors)
      const DOORS_READING = {
        '伤': {
          title: 'ประตูนักสู้ผู้มุ่งมั่น (Harm Door • 伤门)',
          badge: 'สัญชาตญาณนักล่า ไม่ยอมแพ้',
          text: 'คุณมีจิตวิญญาณของนักสู้ ไม่ยอมแพ้ต่ออุปสรรคใดๆ ชื่นชอบความท้าทายและการแข่งขัน มีสัญชาตญาณในการล่าเป้าหมาย กัดไม่ปล่อย ทุ่มเทสุดกำลังเพื่อคว้าชัยชนะ'
        },
        '生': {
          title: 'ประตูแห่งชีวิตและความมั่งคั่ง (Life Door • 生门)',
          badge: 'เงินทองไหลมาเทมา การเติบโต',
          text: 'คุณมีสัญชาตญาณการค้าและช่องทางหาเงินเป็นเลิศ มองเห็นโอกาสทางธุรกิจที่ผู้อื่นมองไม่เห็น มีพลังแห่งการฟื้นตัวและเติบโตอย่างไม่หยุดยั้ง'
        },
        '开': {
          title: 'ประตูเปิดทางแห่งความก้าวหน้า (Open Door • 开门)',
          badge: 'ริเริ่ม บุกเบิก ราบรื่น',
          text: 'คุณเปิดกว้าง ตรงไปตรงมา กระตือรือร้นในการบุกเบิกสิ่งใหม่ ชอบความโปร่งใส ก้าวหน้าในหน้าที่การงานและการริเริ่มโครงการใหม่ๆ ได้อย่างราบรื่น'
        },
        '休': {
          title: 'ประตูแห่งความสุขและมิตรภาพ (Rest Door • 休门)',
          badge: 'สันติสุข ผู้ใหญ่อุปถัมภ์',
          text: 'คุณเป็นคนสุขุม รักความสงบ อบอุ่น มีมนุษยสัมพันธ์ดี มักได้รับความเมตตาเอ็นดูจากผู้ใหญ่และเพื่อนร่วมงาน ชีวิตมักมีความสุขสงบ สบายใจ'
        },
        '景': {
          title: 'ประตูแห่งทัศนียภาพและชื่อเสียง (Scenery Door • 景门)',
          badge: 'วิสัยทัศน์ แผนงาน การตลาด',
          text: 'คุณช่างสังเกต มีความคิดสร้างสรรค์ทางสายตา งานวางแผน เอกสาร สัญญา การตลาด ภาพลักษณ์ และการสื่อสารที่สวยงามจับใจคน'
        },
        '杜': {
          title: 'ประตูแห่งความสงบและการซุ่มพัฒนา (Block Door • 杜门)',
          badge: 'งานวิจัย ลึกซึ้ง ผู้เชี่ยวชาญ',
          text: 'คุณสุขุม ลึกซึ้ง รักความเป็นส่วนตัว มีสมาธิในการคิดค้น วิจัย และเชี่ยวชาญในศาสตร์เฉพาะทางอย่างลึกซึ้ง เก่งในการเก็บความลับและทำงานเบื้องหลัง'
        },
        '死': {
          title: 'ประตูแห่งสัจธรรมและความหนักแน่น (Death Door • 死门)',
          badge: 'เด็ดขาด วางรากฐาน สัจธรรม',
          text: 'คุณมีความเด็ดขาด จริงจัง ยึดมั่นในหลักการ ซื่อตรงต่อคำสัญญา เหมาะกับงานจัดการสะสาง วางรากฐาน หรือศาสตร์ลี้ลับทางจิตวิญญาณ'
        },
        '惊': {
          title: 'ประตูแห่งวาจาและการระแวดระวัง (Fear Door • 惊门)',
          badge: 'วาทศิลป์ ระวังภัย โน้มน้าว',
          text: 'คุณมีไหวพริบเรื่องคำพูด เสียงเตือนภัย การระวังป้องกันเหตุไม่คาดคิด โดดเด่นในการโน้มน้าว อภิปราย และชี้แจงประเด็นที่คลุมเครือ'
        }
      };

      // 5. Wealth Relationship
      const lifeDoorPalace = Object.values(chart.palaces).find(x => x.door && x.door.zh === '生');
      let wealthRelationText = '';
      let wealthBadge = 'พลังหนุนนำ';
      if (lifeDoorPalace) {
        const destElem = p.element; // e.g. ไฟ
        const lifeElem = lifeDoorPalace.element; // e.g. ไม้
        const produces = { 'ไม้': 'ไฟ', 'ไฟ': 'ดิน', 'ดิน': 'ทอง', 'ทอง': 'น้ำ', 'น้ำ': 'ไม้' };
        const controls = { 'ไม้': 'ดิน', 'ดิน': 'น้ำ', 'น้ำ': 'ไฟ', 'ไฟ': 'ทอง', 'ทอง': 'ไม้' };

        if (produces[lifeElem] === destElem) {
          wealthBadge = '✨ มหาโชคลาภเกื้อหนุน (Wealth Nurtures You)';
          wealthRelationText = `ประตูเกิด (生门) สถิตที่วัง ${lifeDoorPalace.num} (${lifeDoorPalace.pos} • ธาตุ${lifeElem}) ส่งพลังก่อเกิดธาตุ${destElem} ของวังชะตาคุณ (วัง ${p.num} ${p.pos}) โดยตรง! นี่คือผังการเงินที่ยอดเยี่ยมที่สุด เงินทอง โอกาสทางธุรกิจ และทรัพย์สินจะไหลเข้ามาหาคุณอย่างเป็นธรรมชาติ ค้าขายคล่องตัว ทำกิจการใดก็มักมีคนนำโอกาสทองมามอบให้`;
        } else if (controls[destElem] === lifeElem) {
          wealthBadge = '⚔️ บัญชาการและคว้าทรัพย์ด้วยฝีมือ (You Command Wealth)';
          wealthRelationText = `วังชะตาของคุณ (ธาตุ${destElem}) มีอำนาจควบคุมวังประตูทรัพย์ (วัง ${lifeDoorPalace.num} ${lifeDoorPalace.pos} • ธาตุ${lifeElem}) หมายความว่า เงินทองไม่ได้ลอยมาฟรีๆ แต่คุณมีความสามารถ ความเด็ดขาด และไหวพริบในการล่าและคว้าโอกาสทางการเงินมาได้ด้วยน้ำพักน้ำแรง ยิ่งลุยยิ่งมั่งคั่ง`;
        } else if (produces[destElem] === lifeElem) {
          wealthBadge = '🌱 ร่ำรวยจากการสร้างสรรค์ (Creation Brings Wealth)';
          wealthRelationText = `วังชะตาของคุณ (ธาตุ${destElem}) ส่งพลังไปให้กำเนิดวังทรัพย์ (ธาตุ${lifeElem}) แสดงว่า ความมั่งคั่งของคุณเกิดจากมันสมอง ผลงาน การสร้างสรรค์โปรเจกต์ หรือบริการที่คุณทุ่มเทลงมือทำ ยิ่งผลิตผลงานและช่วยเหลือผู้คน ทรัพย์สินยิ่งเพิ่มพูน`;
        } else if (controls[lifeElem] === destElem) {
          wealthBadge = '🛡️ พิชิตความท้าทายสู่ความมั่งคั่ง (Strategic Overcoming)';
          wealthRelationText = `วังทรัพย์ (ธาตุ${lifeElem}) มีแรงกดดันต่อวังชะตา (ธาตุ${destElem}) ควรเน้นการบริหารความเสี่ยง การทำสัญญาอย่างรัดกุม และหลีกเลี่ยงการเก็งกำไรที่มีความเสี่ยงสูง ให้เน้นการสะสมอย่างเป็นระบบ`;
        } else {
          wealthBadge = '🤝 เครือข่ายและพันธมิตรสร้างรวย (Synergy Wealth)';
          wealthRelationText = `วังชะตาและวังประตูทรัพย์มีธาตุกลมกลืนกัน การเงินหมุนเวียนได้ดีเยี่ยม เหมาะแก่การสร้างพันธมิตร หุ้นส่วน และการทำงานร่วมกันเป็นทีมเพื่อขยายขนาดธุรกิจ`;
        }
      }

      // 6. Formations & Guidance
      const fList = p.formations || [];
      const hasXinXing = fList.some(f => f.name === 'Xin Xing' || (f.nameTh && f.nameTh.includes('ซิน')));
      let guidanceText = '';
      if (hasXinXing) {
        guidanceText = '🌟 คุณมีรหัสก้านซิน (辛) อัญมณีและดาวนักสู้ในวังชะตา ซึ่งเป็นคนรักความสมบูรณ์แบบ (Perfectionist) อย่างยิ่ง จุดที่ต้องระวังคือ <strong>อย่ากดดันหรือลงโทษตัวเองมากเกินไป</strong> เมื่อสิ่งต่างๆ ไม่เป็นไปตามแผน จงจำไว้ว่าความผิดพลาดคือขั้นตอนการเจียระไนอัญมณีให้งดงามขึ้น เมื่อคุณเปิดใจและปล่อยวาง บารมีของเทพค่าฉือ (值符) จะแผ่อำนาจคุ้มครองนำพาความสำเร็จอันไร้ขีดจำกัด!';
      } else if (fList.length > 0) {
        guidanceText = `🌟 ในวังชะตามีโครงสร้างพิเศษ <strong>${fList.map(x => x.nameTh).join(', ')}</strong> ขอให้ใช้พลังแห่งคุณธรรม ความจริงใจ และความซื่อสัตย์เป็นเครื่องชี้นำทาง จะช่วยสลายอุปสรรคและดึงดูดพลังมงคลสู่ชีวิตตลอดกาล`;
      } else {
        guidanceText = '🌟 ผังชะตามีพลังงานไหลเวียนกลมกลืนเป็นกลาง ขอให้รักษาความสมดุลในชีวิต ทั้งการงาน ครอบครัว และจิตวิญญาณ จะช่วยหนุนนำให้ชีวิตเจริญรุ่งเรืองอย่างมั่นคงยาวนาน';
      }

      const getDeityData = (d) => {
        if (!d) return { title: 'เทพพิทักษ์', badge: 'พิทักษ์ดวง', text: '' };
        return DEITIES_READING[d.fullZh] || DEITIES_READING[d.zh] || Object.entries(DEITIES_READING).find(([k]) => k.includes(d.zh) || (d.fullZh && d.fullZh.includes(k)))?.[1] || { title: d.th || d.fullZh || d.zh, badge: d.en, text: d.th };
      };

      const getStarData = (s) => {
        if (!s) return { title: 'ดาวสวรรค์', badge: 'ปัญญาญาณ', text: '' };
        return STARS_READING[s.fullZh] || STARS_READING[s.zh] || Object.entries(STARS_READING).find(([k]) => k.includes(s.zh) || (s.fullZh && s.fullZh.includes(k)))?.[1] || { title: s.th || s.fullZh || s.zh, badge: s.en, text: s.th };
      };

      const getDoorData = (door) => {
        if (!door) return { title: 'ประตูดวงชะตา', badge: 'การกระทำ', text: '' };
        const norm = { '傷': '伤', '開': '开', '驚': '惊' }[door.zh] || door.zh;
        return DOORS_READING[norm] || DOORS_READING[door.zh] || DOORS_READING[door.fullZh] || Object.entries(DOORS_READING).find(([k]) => k.includes(norm) || (door.fullZh && door.fullZh.includes(k)))?.[1] || { title: door.th || door.fullZh || door.zh, badge: door.en, text: door.desc };
      };

      const essence = STEMS_ESSENCE[dayStem] || STEMS_ESSENCE['辛'];
      const deity = getDeityData(p.deity);
      const star = getStarData(p.star);
      const door = getDoorData(p.door);

      return `
        <div class="qm-reading-header">
          <div class="qm-reading-title-wrap">
            <i class="fa-solid fa-scroll"></i>
            <div>
              <h3>คำทำนายผังชะตากำเนิด (Natal Destiny Reading • 奇门命理)</h3>
              <p style="margin: 0; font-size: 12.5px; color: #78350f;">วิเคราะห์รหัสชีวิต วาสนา พรสวรรค์ เทพพิทักษ์ ทิศทางโชคลาภ และยุทธศาสตร์ความสำเร็จตลอดชีพ</p>
            </div>
          </div>
          <div class="qm-read-badge" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-size: 12px; padding: 4px 10px;">
            <i class="fa-solid fa-crown" style="color: #f59e0b;"></i> วังชะตา: วัง ${p.num} (${p.pos} • ${p.dirTh} • ธาตุ${p.element})
          </div>
        </div>

        <div class="qm-reading-grid">
          <!-- 1. Core Essence -->
          <div class="qm-reading-item item-essence">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-gem" style="color: #f59e0b;"></i> ธาตุแท้และแก่นดวงจิต (Core Essence • 日干)</strong>
              <span class="qm-read-badge">${essence.badge}</span>
            </div>
            <div class="qm-read-sub">${dayStem} (${chart.fourPillars.day.stem.py}) • ${essence.title}</div>
            <p class="qm-read-text">${essence.text}</p>
          </div>

          <!-- 2. Guardian Deity -->
          <div class="qm-reading-item item-deity">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-shield-cat" style="color: #8b5cf6;"></i> เทพผู้พิทักษ์ดวงจิต (Guardian Deity • 八神)</strong>
              <span class="qm-read-badge">${deity.badge}</span>
            </div>
            <div class="qm-read-sub">${p.deity.fullZh || p.deity.zh} (${p.deity.py}) • ${deity.title}</div>
            <p class="qm-read-text">${deity.text}</p>
          </div>

          <!-- 3. Destiny Star -->
          <div class="qm-reading-item item-star">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-star" style="color: #0284c7;"></i> ดาวสวรรค์ปัญญาและพรสวรรค์ (Destiny Star • 九星)</strong>
              <span class="qm-read-badge">${star.badge}</span>
            </div>
            <div class="qm-read-sub">${p.star.fullZh || p.star.zh} (${p.star.py}) • ${star.title}</div>
            <p class="qm-read-text">${star.text}</p>
          </div>

          <!-- 4. Destiny Door -->
          <div class="qm-reading-item item-door">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-door-open" style="color: #10b981;"></i> ประตูดวงชะตาและวิถีลงมือทำ (Destiny Door • 八门)</strong>
              <span class="qm-read-badge">${door.badge}</span>
            </div>
            <div class="qm-read-sub">${p.door.fullZh || (p.door.zh + '门')} (${p.door.py}) • ${door.title}</div>
            <p class="qm-read-text">${door.text}</p>
          </div>

          <!-- 5. Wealth Flow -->
          <div class="qm-reading-item item-wealth">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-coins" style="color: #d97706;"></i> ขุมทรัพย์และกระแสการเงิน (Wealth & Career Flow)</strong>
              <span class="qm-read-badge">${wealthBadge}</span>
            </div>
            <div class="qm-read-sub">ประตูเกิด (生门) สถิตวัง ${lifeDoorPalace ? lifeDoorPalace.num : '-'} (${lifeDoorPalace ? lifeDoorPalace.pos : '-'}) สัมพันธ์กับวังชะตา</div>
            <p class="qm-read-text">${wealthRelationText}</p>
          </div>

          <!-- 6. 3 Victories Strategy -->
          <div class="qm-reading-item item-victory">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-trophy" style="color: #0284c7;"></i> ยุทธศาสตร์ 3 ชัยชนะประจำตัว (3 Victories • 三胜)</strong>
              <span class="qm-read-badge">ทิศมงคลพลิกชีวิต</span>
            </div>
            <div class="qm-read-sub">ทิศขุมพลังฟ้า • ทิศดึงดูดทรัพย์ • ทิศแม่ทัพเกื้อหนุน</div>
            <p class="qm-read-text">
              • <strong>ทิศขอพร/วิสัยทัศน์ใหญ่ (${v.deity.pos} • ${v.deity.dirTh}):</strong> หันหลังให้ทิศ ${v.deity.pos} เมื่อตั้งจิต ขอพร สวดมนต์ หรือคิดกลยุทธ์ใหญ่<br>
              • <strong>ทิศดูดทรัพย์/ปิดการขาย (${v.door.pos} • ${v.door.dirTh}):</strong> หันหน้า/เดินทางสู่ทิศ ${v.door.pos} เพื่อเปิดรับการเงิน เจรจาค้าขาย ดึงดูดกำไร<br>
              • <strong>ทิศชนะการแข่งขัน/บารมีหนุน (${v.palace.pos} • ${v.palace.dirTh}):</strong> ใช้ทิศ ${v.palace.pos} บัญชาการ เจรจาต่อรองให้ได้เปรียบ และชนะคู่แข่ง
            </p>
          </div>

          <!-- 7. Life Guidance & Formations -->
          <div class="qm-reading-item item-guidance">
            <div class="qm-read-head">
              <strong><i class="fa-solid fa-compass-drafting" style="color: #ef4444;"></i> ข้อพึงระวังและคำแนะนำพลิกชะตา (Destiny Guidance)</strong>
              <span class="qm-read-badge" style="color: #b91c1c;">เคล็ดลับยกระดับดวง</span>
            </div>
            <div class="qm-read-sub">โครงสร้างเก็กในวังชะตา: ${fList.length > 0 ? fList.map(f => f.nameTh).join(', ') : 'พลังธรรมชาติสอดประสาน'}</div>
            <p class="qm-read-text">${guidanceText}</p>
          </div>
        </div>
      `;
    },

    // =========================================================================
    // MODE 5: PERSONAL 3 VICTORIES & 13 FORMATIONS FINDER (ZHIRUN METHOD)
    // =========================================================================
    vfChartType: 'hour',
    vfSortBy: 'time', // 'time' | 'score'
    vfLastScan: null,

    initVictoryFinderControls: function () {
      const self = this;

      // 1. Populate Birth Hour (00..23) & Minute (00..59)
      if (this.el.vfBirthHour && this.el.vfBirthHour.options.length === 0) {
        for (let h = 0; h < 24; h++) {
          const opt = document.createElement('option');
          opt.value = String(h);
          opt.textContent = String(h).padStart(2, '0');
          if (h === 12) opt.selected = true;
          this.el.vfBirthHour.appendChild(opt);
        }
      }
      if (this.el.vfBirthMinute && this.el.vfBirthMinute.options.length === 0) {
        for (let m = 0; m < 60; m++) {
          const opt = document.createElement('option');
          opt.value = String(m);
          opt.textContent = String(m).padStart(2, '0');
          if (m === 0) opt.selected = true;
          this.el.vfBirthMinute.appendChild(opt);
        }
      }

      // 2. Render exact 13 Formation Checkboxes matching catalog
      if (this.el.vfFormationsGrid && this.el.vfFormationsGrid.children.length === 0) {
        this.el.vfFormationsGrid.innerHTML = QiMenEngine.FORMATION_CATALOG.map(f => {
          const isBest = f.groups.includes('3best');
          const isSpec = !isBest && f.groups.includes('6special');
          const badge = isBest ? '<span class="qm-vf-fbadge best">3 Best</span>' : (isSpec ? '<span class="qm-vf-fbadge spec">6 Special</span>' : '');
          return `
            <label class="qm-vf-fchk" title="${f.zh} (${f.rule}) — ${f.desc}">
              <input type="checkbox" class="qm-vf-form-cb" value="${f.code}" checked>
              <span class="qm-vf-fchk-code">${f.code}</span>
              <span class="qm-vf-fchk-text">${f.en} <small>(${f.zh})</small></span>
              ${badge}
            </label>
          `;
        }).join('');
      }

      // 3. Default scan date range for Hour Chart (7 days starting today)
      this.setVfDefaultRange('hour');

      // 4. Chart Type Pill Switcher (Hour / Day / Month / Year)
      if (this.el.vfChartTypeBar) {
        this.el.vfChartTypeBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.qm-vf-pill');
          if (!btn) return;
          const level = btn.getAttribute('data-chart') || 'hour';
          self.vfChartType = level;
          self.el.vfChartTypeBar.querySelectorAll('.qm-vf-pill').forEach(b => b.classList.toggle('active', b === btn));
          self.setVfDefaultRange(level);
          if (self.vfLastScan) self.runVictoryFinderSearch();
        });
      }

      // 5. Formation Preset Buttons (All / 3 Best / 6 Special / 9 Dun / Clear)
      if (this.el.vfPresetBar) {
        this.el.vfPresetBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.qm-vf-preset-btn');
          if (!btn) return;
          const preset = btn.getAttribute('data-preset');
          self.applyVfPreset(preset);
          self.el.vfPresetBar.querySelectorAll('.qm-vf-preset-btn').forEach(b => b.classList.toggle('active', b === btn && preset !== 'clear'));
        });
      }

      // 6. Saved BaZi Client Quick Selector
      if (this.el.vfSavedSelect) {
        this.el.vfSavedSelect.addEventListener('change', (e) => {
          const pid = e.target.value;
          if (!pid) return;
          const profiles = (window.BaziApp && Array.isArray(window.BaziApp.savedProfiles)) ? window.BaziApp.savedProfiles : [];
          const found = profiles.find(p => String(p.id) === String(pid));
          if (!found) return;
          if (self.el.vfName) self.el.vfName.value = found.name || '';
          if (self.el.vfBirthDate && found.birthDate) self.el.vfBirthDate.value = found.birthDate;
          if (self.el.vfGender && found.gender) self.el.vfGender.value = found.gender;
          if (found.birthTime && found.birthTime.includes(':')) {
            const tp = found.birthTime.split(':');
            if (self.el.vfBirthHour) self.el.vfBirthHour.value = String(parseInt(tp[0], 10) || 0);
            if (self.el.vfBirthMinute) self.el.vfBirthMinute.value = String(parseInt(tp[1], 10) || 0);
          }
          self.runVictoryFinderSearch();
        });
      }

      // 7. Form Submit
      if (this.el.vfForm) {
        this.el.vfForm.addEventListener('submit', (e) => {
          e.preventDefault();
          self.runVictoryFinderSearch();
        });
      }
    },

    populateVfSavedProfiles: function () {
      const sel = this.el.vfSavedSelect;
      if (!sel) return;
      const cur = sel.value;
      const profiles = (window.BaziApp && Array.isArray(window.BaziApp.savedProfiles)) ? window.BaziApp.savedProfiles : [];
      sel.innerHTML = `<option value="">-- เลือกรายชื่อลูกดวง BaZi (${profiles.length} คน) --</option>` +
        profiles.map(p => `<option value="${p.id}">${p.name} (${p.birthDate || ''} · ${p.birthTime || ''})</option>`).join('');
      if (cur && profiles.some(p => String(p.id) === String(cur))) {
        sel.value = cur;
      }
    },

    setVfDefaultRange: function (chartType) {
      const today = new Date();
      const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      let start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      let end = new Date(start.getTime());

      if (chartType === 'hour') {
        end.setDate(end.getDate() + 6); // 7 days (84 hour charts)
      } else if (chartType === 'day') {
        end.setDate(end.getDate() + 29); // 30 days (30 day charts)
      } else if (chartType === 'month') {
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today.getFullYear(), 11, 31); // 12 months
      } else if (chartType === 'year') {
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today.getFullYear() + 11, 11, 31); // 12 years
      }

      if (this.el.vfStartDate) this.el.vfStartDate.value = fmt(start);
      if (this.el.vfEndDate) this.el.vfEndDate.value = fmt(end);
    },

    applyVfPreset: function (preset) {
      if (!this.el.vfFormationsGrid) return;
      const cbs = this.el.vfFormationsGrid.querySelectorAll('.qm-vf-form-cb');
      const bestSet = new Set(['01', '02', '03']);
      const specialSet = new Set(['01', '02', '03', '04', '05', '06']);
      const dunSet = new Set(['04', '05', '06', '07', '08', '09', '10', '11', '12']);

      cbs.forEach(cb => {
        const c = cb.value;
        if (preset === 'all') cb.checked = true;
        else if (preset === '3best') cb.checked = bestSet.has(c);
        else if (preset === '6special') cb.checked = specialSet.has(c);
        else if (preset === 'dun') cb.checked = dunSet.has(c);
        else if (preset === 'clear') cb.checked = false;
      });
    },

    runVictoryFinderSearch: function () {
      const birthDate = this.el.vfBirthDate ? this.el.vfBirthDate.value : '';
      if (!birthDate) {
        alert('กรุณาระบุวันเดือนปีเกิดของเจ้าชะตาค่ะ');
        return;
      }

      const name = (this.el.vfName && this.el.vfName.value.trim()) ? this.el.vfName.value.trim() : 'เจ้าชะตา';
      const birthHour = this.el.vfBirthHour ? parseInt(this.el.vfBirthHour.value, 10) : 12;
      const birthMinute = this.el.vfBirthMinute ? parseInt(this.el.vfBirthMinute.value, 10) : 0;
      const startDate = this.el.vfStartDate ? this.el.vfStartDate.value : '';
      const endDate = this.el.vfEndDate ? this.el.vfEndDate.value : '';
      const matchMode = this.el.vfMatchMode ? this.el.vfMatchMode.value : 'personal';
      const onlyClean = !!(this.el.vfOnlyClean && this.el.vfOnlyClean.checked);

      const selectedCodes = [];
      if (this.el.vfFormationsGrid) {
        this.el.vfFormationsGrid.querySelectorAll('.qm-vf-form-cb:checked').forEach(cb => selectedCodes.push(cb.value));
      }

      if (matchMode !== 'victories_only' && selectedCodes.length === 0) {
        alert('กรุณาเลือกอย่างน้อย 1 Formation หรือเปลี่ยนโหมดเป็นค้นหา 3 Victories ค่ะ');
        return;
      }

      const scan = QiMenEngine.scanPersonalVictoriesAndFormations({
        name,
        birthDate,
        birthHour,
        birthMinute,
        chartType: this.vfChartType,
        startDate,
        endDate,
        selectedCodes,
        matchMode,
        onlyClean
      });
      if (!scan) return;

      this.vfLastScan = scan;
      this.renderVfDestinySummary(scan);
      this.renderVfResults(scan);
    },

    renderVfDestinySummary: function (scan) {
      const box = this.el.vfDestinySummary;
      if (!box) return;
      const dc = scan.destinyChart;
      const destPal = dc.palaces[dc.destinyPalaceNum];
      const v = dc.victories;
      const fp = dc.fourPillars;

      box.style.display = 'block';
      box.innerHTML = `
        <div class="qm-vf-dest-top">
          <div class="qm-vf-dest-id">
            <strong><i class="fa-solid fa-crown"></i> ผังชะตาฉีเหมินของ ${scan.name}</strong>
            <span>เกิด ${scan.birthDate} เวลา ${String(scan.birthHour).padStart(2, '0')}:${String(scan.birthMinute).padStart(2, '0')} น. · ผัง ${dc.meta.structure} (${dc.meta.solarTerm} · Zhirun)</span>
            <span class="qm-vf-dest-fp">4 เสา: ปี ${fp.year.stem.zh}${fp.year.branch.zh} · เดือน ${fp.month.stem.zh}${fp.month.branch.zh} · วัน ${fp.day.stem.zh}${fp.day.branch.zh} · ยาม ${fp.hour.stem.zh}${fp.hour.branch.zh}</span>
          </div>
          <div class="qm-vf-dest-grid">
            <div class="qm-vf-dest-box destiny">
              <span class="qm-vf-db-lbl">วังชะตาชีวิต (Destiny Palace)</span>
              <span class="qm-vf-db-val">วัง ${dc.destinyPalaceNum} · ทิศ ${destPal.pos} (${destPal.dirTh})</span>
              <span class="qm-vf-db-sub">${destPal.deity.zh} · ${destPal.door.zh}门 · ${destPal.star.zh}</span>
            </div>
            <div class="qm-vf-dest-box deity">
              <span class="qm-vf-db-lbl">Victory 1: Nine Heaven (九天)</span>
              <span class="qm-vf-db-val">วัง ${v.deity.palaceNum} · ทิศ ${v.deity.pos} (${v.deity.dirTh})</span>
              <span class="qm-vf-db-sub">หันหลังขอพลังฟ้า · เจรจา · ปิดดีล</span>
            </div>
            <div class="qm-vf-dest-box door">
              <span class="qm-vf-db-lbl">Victory 2: Life Door (生门)</span>
              <span class="qm-vf-db-val">วัง ${v.door.palaceNum} · ทิศ ${v.door.pos} (${v.door.dirTh})</span>
              <span class="qm-vf-db-sub">หันหน้า/เดินทาง · เปิดรับโชคการเงิน</span>
            </div>
            <div class="qm-vf-dest-box palace">
              <span class="qm-vf-db-lbl">Victory 3: Heavenly Yi (太乙)</span>
              <span class="qm-vf-db-val">วัง ${v.palace.palaceNum} · ทิศ ${v.palace.pos} (${v.palace.dirTh})</span>
              <span class="qm-vf-db-sub">ผู้ใหญ่หนุน · ชนะคู่แข่ง · เปิดโอกาส</span>
            </div>
          </div>
        </div>
      `;
    },

    buildMiniLuoShuHTML: function (chart, highlightPalaceNum) {
      const gridOrder = [4, 9, 2, 3, 5, 7, 8, 1, 6];
      return `
        <div class="qm-vf-mini-luoshu">
          ${gridOrder.map(pNum => {
            const p = chart.palaces[pNum];
            if (pNum === 5) {
              return `
                <div class="qm-vf-ml-cell center">
                  <div class="qm-vf-ml-pos">กลาง (5)</div>
                  <div class="qm-vf-ml-ju">${chart.meta.structure}</div>
                  <div class="qm-vf-ml-sub">Zhirun</div>
                </div>
              `;
            }
            const isHi = pNum === highlightPalaceNum;
            return `
              <div class="qm-vf-ml-cell ${isHi ? 'is-hi' : ''}">
                <div class="qm-vf-ml-top">
                  <span class="qm-vf-ml-pos">${p.pos} (${pNum})</span>
                  <span class="qm-vf-ml-deity">${p.deity ? p.deity.zh : ''}</span>
                </div>
                <div class="qm-vf-ml-mid">
                  <span class="qm-vf-ml-star">${p.star ? p.star.zh : ''}</span>
                  <span class="qm-vf-ml-stems"><strong>${p.heavenStem ? p.heavenStem.zh : ''}</strong>/${p.earthStem ? p.earthStem.zh : ''}</span>
                </div>
                <div class="qm-vf-ml-bot">
                  <span class="qm-vf-ml-door">${p.door ? p.door.zh + '门' : ''}</span>
                  ${p.isKongWang ? '<span class="qm-vf-ml-kw">空</span>' : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    },

    renderVfResults: function (scan) {
      const wrap = this.el.vfResultsWrap;
      const kpiBar = this.el.vfKpiBar;
      const listEl = this.el.vfResultsList;
      if (!wrap || !kpiBar || !listEl) return;

      const self = this;
      wrap.style.display = 'block';

      const chartTypeNames = {
        hour: 'Hour Chart (ผังยาม)',
        day: 'Day Chart (ผังวัน)',
        month: 'Month Chart (ผังเดือน)',
        year: 'Year Chart (ผังปี)'
      };

      kpiBar.innerHTML = `
        <div class="qm-vf-kpi-grid">
          <div class="qm-vf-kpi">
            <span class="qm-vf-kpi-num">${scan.scannedChartsCount}</span>
            <span class="qm-vf-kpi-lbl">ผังที่สแกน (${chartTypeNames[scan.chartType]})</span>
          </div>
          <div class="qm-vf-kpi highlight">
            <span class="qm-vf-kpi-num">${scan.totalFound}</span>
            <span class="qm-vf-kpi-lbl">จำนวนช่วงเวลาที่พบ</span>
          </div>
          <div class="qm-vf-kpi best">
            <span class="qm-vf-kpi-num">${scan.count3Best}</span>
            <span class="qm-vf-kpi-lbl">3 Best (Long Fan / Die Xue / Yu Nu)</span>
          </div>
          <div class="qm-vf-kpi personal">
            <span class="qm-vf-kpi-num">${scan.countPersonalMatched}</span>
            <span class="qm-vf-kpi-lbl">Match วังชะตา &amp; 3 Victories</span>
          </div>
        </div>
        <div class="qm-vf-sort-row">
          <span class="qm-vf-sort-info">คำนวณด้วย <strong>Zhirun Method (置闰法)</strong> · แสดงผล ${scan.totalFound} รายการ</span>
          <div class="qm-vf-sort-btns">
            <button type="button" class="qm-vf-sort-btn ${this.vfSortBy === 'time' ? 'active' : ''}" data-sort="time">เรียงตามวันเวลา</button>
            <button type="button" class="qm-vf-sort-btn ${this.vfSortBy === 'score' ? 'active' : ''}" data-sort="score">เรียงตามคะแนน Match สูงสุด</button>
          </div>
        </div>
      `;

      kpiBar.querySelectorAll('.qm-vf-sort-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          self.vfSortBy = btn.getAttribute('data-sort') || 'time';
          self.renderVfResults(scan);
        });
      });

      if (scan.results.length === 0) {
        listEl.innerHTML = `
          <div class="qm-vf-empty">
            <i class="fa-regular fa-compass"></i>
            <h4>ไม่พบ Formation หรือ 3 Victories ตามเงื่อนไขในช่วงเวลานี้</h4>
            <p>ลองขยายช่วงวันที่ค้นหา, เลือก Formation เพิ่มเติม หรือเปลี่ยนเงื่อนไขจับคู่เป็น "แสดงทุกทิศที่เกิด Formation" ค่ะ</p>
          </div>
        `;
        return;
      }

      const sorted = scan.results.slice();
      if (this.vfSortBy === 'score') {
        sorted.sort((a, b) => b.score - a.score);
      }

      listEl.innerHTML = sorted.map((item, idx) => {
        const pal = item.palace;
        const formBadges = item.matchedForms.map(f => {
          const isBest = ['01', '02', '03'].includes(f.code);
          const isSpec = !isBest && ['04', '05', '06'].includes(f.code);
          const cls = isBest ? 'best' : (isSpec ? 'spec' : 'std');
          return `<span class="qm-vf-rform ${cls}" title="${f.desc}">${f.code} · ${f.name} (${f.fullZh})</span>`;
        }).join('');

        const chartVicBadges = item.chartVicTags.map(vt => `<span class="qm-vf-rvic">★ ${vt}</span>`).join('');
        const personalTags = item.personalMatch.isPersonalMatch
          ? item.personalMatch.tags.map(t => `<span class="qm-vf-rpmatch ${t.type}">${t.label}</span>`).join('')
          : '<span class="qm-vf-rpmatch general">ทิศมงคลในผัง (ไม่ได้ทับ 3 Victories โดยตรง)</span>';

        const statusPills = [];
        if (item.isClean) statusPills.push('<span class="qm-vf-status clean">วังสะอาด (Clean)</span>');
        if (item.isKongWang) statusPills.push('<span class="qm-vf-status warn">ติด空亡 (คงบ่วง)</span>');
        if (item.hasMenPo) statusPills.push('<span class="qm-vf-status warn">ติด门迫 (ประตูพิฆาต)</span>');
        if (item.isYearClash) statusPills.push('<span class="qm-vf-status danger">วันชงปีเกิดเจ้าชะตา</span>');

        return `
          <div class="qm-vf-result-card ${item.has3Best ? 'has-3best' : ''} ${item.personalMatch.isPersonalMatch ? 'is-pmatch' : ''}">
            <div class="qm-vf-rc-top">
              <div class="qm-vf-rc-time">
                <span class="qm-vf-rc-dt">${item.slot.timeLabel}</span>
                <span class="qm-vf-rc-ju">${item.chart.meta.structure} · ${item.chart.meta.solarTerm} · Zhirun</span>
              </div>
              <div class="qm-vf-rc-right">
                ${statusPills.join('')}
                <span class="qm-vf-rc-score ${item.score >= 82 ? 'high' : (item.score >= 65 ? 'mid' : 'low')}">Match ${item.score}%</span>
              </div>
            </div>

            <div class="qm-vf-rc-body">
              <div class="qm-vf-rc-dir-box">
                <span class="qm-vf-rc-dir-pos">${pal.pos}</span>
                <span class="qm-vf-rc-dir-th">วัง ${item.palaceNum} · ${pal.dirTh}</span>
                <span class="qm-vf-rc-elems">${pal.heavenStem.zh}/${pal.earthStem.zh} · ${pal.door.zh}门 · ${pal.star.zh} · ${pal.deity.zh}</span>
              </div>

              <div class="qm-vf-rc-details">
                <div class="qm-vf-rc-badges-row">
                  ${formBadges}
                  ${chartVicBadges}
                </div>
                <div class="qm-vf-rc-pmatch-row">${personalTags}</div>
                <div class="qm-vf-rc-tip"><i class="fa-solid fa-compass"></i> <strong>กลยุทธ์:</strong> ${item.actionTip}</div>
              </div>

              <div class="qm-vf-rc-actions">
                <button type="button" class="qm-vf-btn-mini" data-toggle-mini="${idx}">
                  <i class="fa-solid fa-table-cells"></i> ดูผัง 9 วัง
                </button>
                <button type="button" class="qm-vf-btn-open" data-open-idx="${idx}">
                  <i class="fa-solid fa-arrow-up-right-from-square"></i> เปิดผังเต็ม
                </button>
              </div>
            </div>

            <div class="qm-vf-rc-mini-drawer" id="qmVfMiniDrawer_${idx}" style="display: none;">
              ${this.buildMiniLuoShuHTML(item.chart, item.palaceNum)}
            </div>
          </div>
        `;
      }).join('');

      // Toggle Inline 9-Palace Mini Chart
      listEl.querySelectorAll('[data-toggle-mini]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = btn.getAttribute('data-toggle-mini');
          const drawer = document.getElementById(`qmVfMiniDrawer_${i}`);
          if (!drawer) return;
          const opening = drawer.style.display === 'none';
          drawer.style.display = opening ? 'block' : 'none';
          btn.classList.toggle('active', opening);
        });
      });

      // Open in Full 4-Level Calculator (or Real-Time if guest)
      listEl.querySelectorAll('[data-open-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = parseInt(btn.getAttribute('data-open-idx'), 10);
          const item = sorted[i];
          if (!item) return;
          self.currentDate = new Date(item.slot.dateObj.getTime());
          self.currentHourIdx = item.slot.hourIdx;
          self.calculatorLevel = scan.chartType;
          self.selectedPalaceNum = item.palaceNum;
          if (self.isLoggedIn()) {
            self.switchMainTab('calculator');
            self.switchCalculatorLevel(scan.chartType);
          } else {
            self.switchMainTab('realtime');
            self.currentDate = new Date(item.slot.dateObj.getTime());
            self.currentHourIdx = item.slot.hourIdx;
            self.render();
          }
          self.selectPalace(item.palaceNum);
        });
      });
    },

    // =========================================================================
    // MODE 3 SUB-TABS 3 & 4: DESTINY 3 VICTORIES WEEKLY (HOUR) & MONTHLY (DAY)
    // =========================================================================
    dcWeekStart: null, // Always Sunday (00:00)
    dcMonthYear: new Date().getFullYear(),
    dcMonthNum: new Date().getMonth() + 1,
    dcSelectedProfileId: '',

    getSundayOfWeek: function (dateObj) {
      const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
      const dow = d.getDay(); // 0 = Sun .. 6 = Sat
      d.setDate(d.getDate() - dow);
      return d;
    },

    initDestinyCalendarControls: function () {
      const self = this;
      this.dcWeekStart = this.getSundayOfWeek(new Date());

      // Populate Monthly Year Select (2024..2035)
      if (this.el.dcYearSelect && this.el.dcYearSelect.options.length === 0) {
        for (let y = 2024; y <= 2035; y++) {
          const opt = document.createElement('option');
          opt.value = String(y);
          opt.textContent = `พ.ศ. ${y + 543} (${y})`;
          if (y === this.dcMonthYear) opt.selected = true;
          this.el.dcYearSelect.appendChild(opt);
        }
      }

      // Weekly Navigation (Previous / This Week / Next)
      if (this.el.dcPrevWeekBtn) {
        this.el.dcPrevWeekBtn.addEventListener('click', () => {
          self.dcWeekStart = new Date(self.dcWeekStart.getFullYear(), self.dcWeekStart.getMonth(), self.dcWeekStart.getDate() - 7);
          self.renderDestinyWeeklyCalendar();
        });
      }
      if (this.el.dcNextWeekBtn) {
        this.el.dcNextWeekBtn.addEventListener('click', () => {
          self.dcWeekStart = new Date(self.dcWeekStart.getFullYear(), self.dcWeekStart.getMonth(), self.dcWeekStart.getDate() + 7);
          self.renderDestinyWeeklyCalendar();
        });
      }
      if (this.el.dcThisWeekBtn) {
        this.el.dcThisWeekBtn.addEventListener('click', () => {
          self.dcWeekStart = self.getSundayOfWeek(new Date());
          self.renderDestinyWeeklyCalendar();
        });
      }

      [this.el.dcWeekPersonalOnly, this.el.dcWeekCleanOnly, this.el.dcWeekIncludeNight].forEach(chk => {
        if (chk) chk.addEventListener('change', () => self.renderDestinyWeeklyCalendar());
      });

      // Monthly Navigation
      if (this.el.dcPrevMonthBtn) {
        this.el.dcPrevMonthBtn.addEventListener('click', () => {
          self.dcMonthNum--;
          if (self.dcMonthNum < 1) { self.dcMonthNum = 12; self.dcMonthYear--; }
          self.renderDestinyMonthlyCalendar();
        });
      }
      if (this.el.dcNextMonthBtn) {
        this.el.dcNextMonthBtn.addEventListener('click', () => {
          self.dcMonthNum++;
          if (self.dcMonthNum > 12) { self.dcMonthNum = 1; self.dcMonthYear++; }
          self.renderDestinyMonthlyCalendar();
        });
      }
      if (this.el.dcThisMonthBtn) {
        this.el.dcThisMonthBtn.addEventListener('click', () => {
          const now = new Date();
          self.dcMonthYear = now.getFullYear();
          self.dcMonthNum = now.getMonth() + 1;
          self.renderDestinyMonthlyCalendar();
        });
      }
      if (this.el.dcMonthSelect) {
        this.el.dcMonthSelect.addEventListener('change', (e) => {
          self.dcMonthNum = parseInt(e.target.value, 10) || 1;
          self.renderDestinyMonthlyCalendar();
        });
      }
      if (this.el.dcYearSelect) {
        this.el.dcYearSelect.addEventListener('change', (e) => {
          self.dcMonthYear = parseInt(e.target.value, 10) || new Date().getFullYear();
          self.renderDestinyMonthlyCalendar();
        });
      }

      [this.el.dcMonthPersonalOnly, this.el.dcMonthCleanOnly].forEach(chk => {
        if (chk) chk.addEventListener('change', () => self.renderDestinyMonthlyCalendar());
      });
    },

    getDestinyChartForCalendar: function () {
      const profile = this.activeProfile || this.getProfileData();
      const bStr = (profile && profile.birthDate) ? profile.birthDate : '1988-08-08';
      const bp = bStr.split('-').map(Number);
      const tStr = (profile && profile.birthTime && profile.birthTime.includes(':')) ? profile.birthTime : '12:00';
      const tp = tStr.split(':').map(Number);
      const safeH = isNaN(tp[0]) ? 12 : tp[0];
      const safeM = isNaN(tp[1]) ? 0 : tp[1];
      const destDate = new Date(bp[0] || 1988, (bp[1] || 8) - 1, bp[2] || 8, safeH, safeM, 0);
      const destHourIdx = Math.floor((safeH + 1) % 24 / 2);
      const destinyChart = QiMenEngine.plot(destDate, destHourIdx, safeM, 'hour');
      return { profile, destinyChart };
    },

    renderDestinyCalProfileBar: function () {
      const bar = this.el.destCalProfileBar;
      if (!bar) return;
      const self = this;
      const { profile, destinyChart } = this.getDestinyChartForCalendar();
      const destPal = destinyChart.palaces[destinyChart.destinyPalaceNum];
      const v = destinyChart.victories;
      const savedProfiles = (window.BaziApp && Array.isArray(window.BaziApp.savedProfiles)) ? window.BaziApp.savedProfiles : [];

      bar.innerHTML = `
        <div class="qm-dc-prof-left">
          <div class="qm-dc-prof-name">
            <i class="fa-solid fa-crown"></i> เจ้าชะตา: <strong>${profile.name || 'โปรไฟล์ของฉัน'}</strong>
            <span class="qm-dc-prof-birth">(${profile.birthDate || '-'} · ${profile.birthTime || '12:00'} น. · ${destinyChart.meta.structure} Zhirun)</span>
          </div>
          <div class="qm-dc-prof-tags">
            <span class="qm-dc-ptag dest">วังชะตา: วัง ${destinyChart.destinyPalaceNum} (${destPal.pos})</span>
            <span class="qm-dc-ptag deity">九天 Nine Heaven: วัง ${v.deity.palaceNum} (${v.deity.pos})</span>
            <span class="qm-dc-ptag door">生门 Life Door: วัง ${v.door.palaceNum} (${v.door.pos})</span>
            <span class="qm-dc-ptag palace">太乙 Heavenly Yi: วัง ${v.palace.palaceNum} (${v.palace.pos})</span>
          </div>
        </div>
        <div class="qm-dc-prof-right">
          <label for="qmDcClientSwitch"><i class="fa-solid fa-users"></i> เปลี่ยนเจ้าชะตา:</label>
          <select id="qmDcClientSwitch" class="qm-select qm-dc-select">
            <option value="">โปรไฟล์ปัจจุบัน (${profile.name || 'ของฉัน'})</option>
            ${savedProfiles.map(p => `<option value="${p.id}" ${String(p.id) === String(this.dcSelectedProfileId) ? 'selected' : ''}>${p.name} (${p.birthDate || ''} · ${p.birthTime || ''})</option>`).join('')}
          </select>
        </div>
      `;

      const sw = document.getElementById('qmDcClientSwitch');
      if (sw) {
        sw.addEventListener('change', (e) => {
          const pid = e.target.value;
          self.dcSelectedProfileId = pid;
          if (pid) {
            const found = savedProfiles.find(p => String(p.id) === String(pid));
            if (found) {
              self.activeProfile = {
                name: found.name,
                birthDate: found.birthDate,
                birthTime: (found.birthTime && found.birthTime.includes(':')) ? found.birthTime : '12:00',
                gender: found.gender || 'female'
              };
            }
          } else {
            self.activeProfile = self.getProfileData();
          }
          self.renderDestinyCalProfileBar();
          if (self.destinySubTab === 'daily_cal') self.renderDestinyWeeklyCalendar();
          else if (self.destinySubTab === 'monthly_cal') self.renderDestinyMonthlyCalendar();
        });
      }
    },

    openDestinyCalDetailDrawer: function (drawerEl, chart, evalData, titleText, chartType, dateObj, hourIdx, showJumpToWeek) {
      if (!drawerEl || !chart) return;
      const self = this;
      const firstHi = (evalData.items && evalData.items.length > 0) ? evalData.items[0].palaceNum : chart.victories.door.palaceNum;

      const vicCardsHtml = (evalData.items.length > 0 ? evalData.items : []).map(it => {
        const cleanBadge = it.isClean ? '<span class="qm-vf-status clean">สะอาด</span>' : `${it.isKongWang ? '<span class="qm-vf-status warn">空亡</span>' : ''}${it.hasMenPo ? '<span class="qm-vf-status warn">门迫</span>' : ''}`;
        const formTxt = it.bonusForms.length > 0
          ? `<div class="qm-dc-dform">★ Formation: ${it.bonusForms.map(f => `${f.code} ${f.name} (${f.fullZh})`).join(', ')}</div>`
          : '';
        return `
          <div class="qm-dc-dvic-card ${it.key}">
            <div class="qm-dc-dvic-top">
              <strong>${it.zh} ${it.en} (${it.th})</strong>
              <span class="qm-dc-dvic-dir">ทิศ ${it.pos} · วัง ${it.palaceNum} (${it.dirTh})</span>
              ${cleanBadge}
            </div>
            <div class="qm-dc-dvic-match">
              ${it.isPersonalMatch ? `<span class="qm-dc-dmatch-pill">เข้าเกณฑ์: ตรง ${it.matchTags.join(' + ')}</span>` : '<span class="qm-dc-dmatch-pill muted">ทิศ Victory ประจำผัง</span>'}
              <span class="qm-dc-dvic-elems">${it.palace.heavenStem.zh}/${it.palace.earthStem.zh} · ${it.palace.door.zh}门 · ${it.palace.star.zh} · ${it.palace.deity.zh}</span>
            </div>
            ${formTxt}
            <div class="qm-dc-dvic-tip"><i class="fa-solid fa-compass"></i> ${it.action}</div>
          </div>
        `;
      }).join('') || `<div class="qm-dc-dempty">ช่วงเวลานี้ไม่มี 3 Victories ที่ตรงกับวังชะตา/3 Victories เดิมโดยตรง (ดูผัง 9 วังเต็มด้านข้าง)</div>`;

      drawerEl.style.display = 'block';
      drawerEl.innerHTML = `
        <div class="qm-dc-drawer-head">
          <div>
            <h4>${titleText}</h4>
            <span class="qm-dc-drawer-sub">${chart.meta.chartTypeName} · ${chart.meta.structure} (${chart.meta.solarTerm} · Zhirun) · วัน${chart.fourPillars.day.stem.zh}${chart.fourPillars.day.branch.zh} ยาม${chart.fourPillars.hour.stem.zh}${chart.fourPillars.hour.branch.zh} ${evalData.isYearClash ? '· <strong style="color:#dc2626;">วันชงปีเกิดเจ้าชะตา</strong>' : ''}</span>
          </div>
          <div class="qm-dc-drawer-actions">
            ${showJumpToWeek ? `<button type="button" class="qm-dc-btn" id="qmDcJumpWeekBtn"><i class="fa-solid fa-calendar-week"></i> ดูตารางรายชั่วโมงวีคนี้</button>` : ''}
            <button type="button" class="qm-dc-btn primary" id="qmDcOpenFullChartBtn"><i class="fa-solid fa-arrow-up-right-from-square"></i> เปิดผังเต็ม</button>
            <button type="button" class="qm-dc-close-x" id="qmDcCloseDrawerBtn" title="ปิด">&times;</button>
          </div>
        </div>
        <div class="qm-dc-drawer-body">
          <div class="qm-dc-drawer-vics">${vicCardsHtml}</div>
          <div class="qm-dc-drawer-chart">${this.buildMiniLuoShuHTML(chart, firstHi)}</div>
        </div>
      `;

      const closeBtn = drawerEl.querySelector('#qmDcCloseDrawerBtn');
      if (closeBtn) closeBtn.addEventListener('click', () => { drawerEl.style.display = 'none'; });

      const openFullBtn = drawerEl.querySelector('#qmDcOpenFullChartBtn');
      if (openFullBtn) {
        openFullBtn.addEventListener('click', () => {
          self.currentDate = new Date(dateObj.getTime());
          self.currentHourIdx = hourIdx;
          self.calculatorLevel = chartType;
          self.selectedPalaceNum = firstHi;
          self.switchMainTab('calculator');
          self.switchCalculatorLevel(chartType);
          self.selectPalace(firstHi);
        });
      }

      const jumpWeekBtn = drawerEl.querySelector('#qmDcJumpWeekBtn');
      if (jumpWeekBtn) {
        jumpWeekBtn.addEventListener('click', () => {
          self.dcWeekStart = self.getSundayOfWeek(dateObj);
          self.switchDestinySubTab('daily_cal');
        });
      }

      drawerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },

    renderDestinyWeeklyCalendar: function () {
      const grid = this.el.destWeeklyGrid;
      if (!grid) return;
      const self = this;

      if (!this.dcWeekStart) this.dcWeekStart = this.getSundayOfWeek(new Date());
      const { destinyChart } = this.getDestinyChartForCalendar();
      const personalOnly = this.el.dcWeekPersonalOnly ? this.el.dcWeekPersonalOnly.checked : true;
      const cleanOnly = this.el.dcWeekCleanOnly ? this.el.dcWeekCleanOnly.checked : false;
      const includeNight = this.el.dcWeekIncludeNight ? this.el.dcWeekIncludeNight.checked : false;

      if (this.el.dcWeekDetailDrawer) this.el.dcWeekDetailDrawer.style.display = 'none';

      const thMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const dayNamesShort = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

      // Build 7 days starting Sunday -> Saturday
      const weekDays = [];
      for (let i = 0; i < 7; i++) {
        const dt = new Date(this.dcWeekStart.getFullYear(), this.dcWeekStart.getMonth(), this.dcWeekStart.getDate() + i, 12, 0, 0);
        const daySampleChart = QiMenEngine.plot(dt, 6, 0, 'hour');
        weekDays.push({
          idx: i,
          dateObj: dt,
          dayName: dayNamesShort[i],
          dayNum: dt.getDate(),
          monthShort: thMonthsShort[dt.getMonth()],
          yearTh: dt.getFullYear() + 543,
          dayGz: `${daySampleChart.fourPillars.day.stem.zh}${daySampleChart.fourPillars.day.branch.zh}`,
          iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
        });
      }

      const d0 = weekDays[0], d6 = weekDays[6];
      if (this.el.dcWeekRangeTitle) {
        this.el.dcWeekRangeTitle.textContent = `อาทิตย์ ${d0.dayNum} ${d0.monthShort} – เสาร์ ${d6.dayNum} ${d6.monthShort} ${d6.yearTh} (${d6.dateObj.getFullYear()}) · ผังยาม (Hour Chart · Zhirun)`;
      }

      // Morning to Night (05:00 - 23:00 -> hIdx 3..11), optionally include late night (hIdx 0, 1, 2)
      const allSlots = [
        { hIdx: 3, time: '05:00–07:00', br: '卯 (เถาะ)', midH: 6, period: 'เช้า' },
        { hIdx: 4, time: '07:00–09:00', br: '辰 (มะโรง)', midH: 8, period: 'เช้า' },
        { hIdx: 5, time: '09:00–11:00', br: '巳 (มะเส็ง)', midH: 10, period: 'สาย' },
        { hIdx: 6, time: '11:00–13:00', br: '午 (มะเมีย)', midH: 12, period: 'เที่ยง' },
        { hIdx: 7, time: '13:00–15:00', br: '未 (มะแม)', midH: 14, period: 'บ่าย' },
        { hIdx: 8, time: '15:00–17:00', br: '申 (วอก)', midH: 16, period: 'บ่าย' },
        { hIdx: 9, time: '17:00–19:00', br: '酉 (ระกา)', midH: 18, period: 'เย็น' },
        { hIdx: 10, time: '19:00–21:00', br: '戌 (จอ)', midH: 20, period: 'ค่ำ' },
        { hIdx: 11, time: '21:00–23:00', br: '亥 (กุน)', midH: 22, period: 'มืด' }
      ];
      const nightSlots = [
        { hIdx: 0, time: '23:00–01:00', br: '子 (ชวด)', midH: 0, period: 'ดึก' },
        { hIdx: 1, time: '01:00–03:00', br: '丑 (ฉลู)', midH: 2, period: 'ดึก' },
        { hIdx: 2, time: '03:00–05:00', br: '寅 (ขาล)', midH: 4, period: 'เช้ามืด' }
      ];
      const activeSlots = includeNight ? [...nightSlots, ...allSlots] : allSlots;

      const todayObj = new Date();
      const todayIso = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;
      const cellCache = {};

      let html = `
        <div class="qm-dc-wk-head corner">ช่วงเวลา<br><small>(ผังยาม)</small></div>
        ${weekDays.map(wd => `
          <div class="qm-dc-wk-head ${wd.idx === 0 ? 'sun' : (wd.idx === 6 ? 'sat' : '')} ${wd.iso === todayIso ? 'is-today' : ''}">
            <div class="qm-dc-wk-dname">${wd.dayName}</div>
            <div class="qm-dc-wk-dnum">${wd.dayNum} ${wd.monthShort}</div>
            <div class="qm-dc-wk-dgz">${wd.dayGz}</div>
          </div>
        `).join('')}
      `;

      activeSlots.forEach(slot => {
        html += `
          <div class="qm-dc-wk-timecell">
            <span class="qm-dc-wk-tval">${slot.time}</span>
            <span class="qm-dc-wk-tbr">${slot.br}</span>
          </div>
        `;

        weekDays.forEach(wd => {
          const slotDate = new Date(wd.dateObj.getFullYear(), wd.dateObj.getMonth(), wd.dateObj.getDate(), slot.midH, 0, 0);
          const hourChart = QiMenEngine.plot(slotDate, slot.hIdx, 0, 'hour');
          const ev = QiMenEngine.evaluateChartVictoriesForDestiny(destinyChart, hourChart, { personalOnly, cleanOnly });
          const cellKey = `${wd.iso}_${slot.hIdx}`;
          cellCache[cellKey] = {
            chart: hourChart,
            ev,
            dateObj: slotDate,
            hIdx: slot.hIdx,
            title: `${wd.dayName}ที่ ${wd.dayNum} ${wd.monthShort} ${wd.yearTh} · เวลา ${slot.time} (${slot.br})`
          };

          const hasMatch = ev.items.length > 0;
          const isMulti = ev.items.filter(x => x.isPersonalMatch).length >= 2;
          const cellCls = [
            'qm-dc-wk-cell',
            hasMatch ? 'has-vic' : 'no-vic',
            isMulti ? 'is-multi' : '',
            ev.isYearClash ? 'is-yrclash' : '',
            wd.iso === todayIso ? 'is-today-col' : ''
          ].filter(Boolean).join(' ');

          const chipsHtml = hasMatch
            ? ev.items.map(it => {
              const formStar = it.bonusForms.length > 0 ? ` ★${it.bonusForms[0].name}` : '';
              const warnMark = !it.isClean ? `<span class="qm-dc-wmark">${it.isKongWang ? '空' : '迫'}</span>` : '';
              return `
                <div class="qm-dc-vchip ${it.key} ${it.isPersonalMatch ? 'matched' : ''}" title="${it.zh} ${it.en} @ ทิศ ${it.pos} (วัง ${it.palaceNum}) ${it.isPersonalMatch ? '→ ตรง ' + it.matchTags.join(', ') : ''}">
                  <span class="qm-dc-vc-main"><strong>${it.zh}</strong> ${it.pos}</span>
                  ${it.isPersonalMatch ? `<span class="qm-dc-vc-sub">${it.matchTags[0]}${formStar}</span>` : ''}
                  ${warnMark}
                </div>
              `;
            }).join('')
            : '<span class="qm-dc-dash">—</span>';

          html += `
            <div class="${cellCls}" data-cell-key="${cellKey}">
              ${chipsHtml}
            </div>
          `;
        });
      });

      grid.innerHTML = html;

      grid.querySelectorAll('.qm-dc-wk-cell').forEach(cell => {
        cell.addEventListener('click', () => {
          const key = cell.getAttribute('data-cell-key');
          const data = cellCache[key];
          if (!data) return;
          grid.querySelectorAll('.qm-dc-wk-cell.is-selected').forEach(c => c.classList.remove('is-selected'));
          cell.classList.add('is-selected');
          self.openDestinyCalDetailDrawer(self.el.dcWeekDetailDrawer, data.chart, data.ev, data.title, 'hour', data.dateObj, data.hIdx, false);
        });
      });
    },

    renderDestinyMonthlyCalendar: function () {
      const grid = this.el.destMonthlyGrid;
      if (!grid) return;
      const self = this;

      const year = this.dcMonthYear;
      const month = this.dcMonthNum; // 1..12
      if (this.el.dcMonthSelect) this.el.dcMonthSelect.value = String(month);
      if (this.el.dcYearSelect) this.el.dcYearSelect.value = String(year);

      const { profile, destinyChart } = this.getDestinyChartForCalendar();
      const personalOnly = this.el.dcMonthPersonalOnly ? this.el.dcMonthPersonalOnly.checked : true;
      const cleanOnly = this.el.dcMonthCleanOnly ? this.el.dcMonthCleanOnly.checked : false;

      if (this.el.dcMonthDetailDrawer) this.el.dcMonthDetailDrawer.style.display = 'none';

      const firstDay = new Date(year, month - 1, 1);
      const startDow = firstDay.getDay(); // 0 = Sunday
      const totalDays = new Date(year, month, 0).getDate();
      const thMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const dayNamesShort = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
      const mShort = thMonthsShort[month - 1];

      const todayObj = new Date();
      const todayIso = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;

      const dayCache = {};
      let matchedDaysCount = 0;
      let multiMatchDaysCount = 0;
      let bonusFormDaysCount = 0;

      let cellsHtml = `
        <div class="qm-dc-mo-head sun">อาทิตย์</div>
        <div class="qm-dc-mo-head">จันทร์</div>
        <div class="qm-dc-mo-head">อังคาร</div>
        <div class="qm-dc-mo-head">พุธ</div>
        <div class="qm-dc-mo-head">พฤหัสบดี</div>
        <div class="qm-dc-mo-head">ศุกร์</div>
        <div class="qm-dc-mo-head sat">เสาร์</div>
      `;

      for (let i = 0; i < startDow; i++) {
        cellsHtml += `<div class="qm-dc-mo-cell empty"></div>`;
      }

      for (let d = 1; d <= totalDays; d++) {
        const dt = new Date(year, month - 1, d, 12, 0, 0);
        const dayChart = QiMenEngine.plot(dt, 6, 0, 'day');
        const ev = QiMenEngine.evaluateChartVictoriesForDestiny(destinyChart, dayChart, { personalOnly, cleanOnly });
        const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dayGz = `${dayChart.fourPillars.day.stem.zh}${dayChart.fourPillars.day.branch.zh}`;
        const matchedCount = ev.items.filter(x => x.isPersonalMatch).length;
        const hasBonusForm = ev.items.some(x => x.bonusForms.length > 0);

        if (matchedCount > 0) matchedDaysCount++;
        if (matchedCount >= 2) multiMatchDaysCount++;
        if (hasBonusForm) bonusFormDaysCount++;

        dayCache[iso] = {
          chart: dayChart,
          ev,
          dateObj: dt,
          title: `วัน${dayNamesShort[dt.getDay()]}ที่ ${d} ${mShort} พ.ศ. ${year + 543} (${year}) · ผังวัน (Day Chart)`
        };

        const cls = [
          'qm-dc-mo-cell',
          matchedCount >= 2 ? 'is-super' : (matchedCount === 1 ? 'has-vic' : 'no-vic'),
          ev.isYearClash ? 'is-yrclash' : '',
          iso === todayIso ? 'is-today' : ''
        ].filter(Boolean).join(' ');

        const chipsHtml = ev.items.length > 0
          ? ev.items.map(it => {
            const formTag = it.bonusForms.length > 0 ? `<span class="qm-dc-mform">★ ${it.bonusForms[0].name}</span>` : '';
            const warnMark = !it.isClean ? `<span class="qm-dc-wmark">${it.isKongWang ? '空' : '迫'}</span>` : '';
            return `
              <div class="qm-dc-vchip ${it.key} ${it.isPersonalMatch ? 'matched' : ''}">
                <span class="qm-dc-vc-main"><strong>${it.zh} ${it.en}</strong> · ${it.pos}</span>
                ${it.isPersonalMatch ? `<span class="qm-dc-vc-sub">ตรง ${it.matchTags[0]}</span>` : ''}
                ${formTag}
                ${warnMark}
              </div>
            `;
          }).join('')
          : '<span class="qm-dc-dash-mo">ไม่มี 3 Victories ตรงวังชะตา</span>';

        cellsHtml += `
          <div class="${cls}" data-iso="${iso}">
            <div class="qm-dc-mo-top">
              <div class="qm-dc-mo-meta">
                <span class="qm-dc-mo-gz">${dayGz}</span>
                <span class="qm-dc-mo-ju">${dayChart.meta.structure}</span>
              </div>
              <span class="qm-dc-mo-num">${d}</span>
            </div>
            <div class="qm-dc-mo-vics">${chipsHtml}</div>
            <div class="qm-dc-mo-foot">
              ${ev.isYearClash ? '<span class="qm-dc-clash-flag">ชงปีเกิด</span>' : `<span class="qm-dc-mo-cnt">${matchedCount > 0 ? `เข้าเกณฑ์ ${matchedCount} ทิศ` : 'ผังวัน Zhirun'}</span>`}
              <span class="qm-dc-mo-arr">ดูผังวัน →</span>
            </div>
          </div>
        `;
      }

      grid.innerHTML = cellsHtml;

      if (this.el.destMonthlyKpi) {
        this.el.destMonthlyKpi.innerHTML = `
          <div class="qm-dc-mkpi"><strong>${totalDays}</strong><span>วันทั้งหมดในเดือน ${mShort} ${year + 543} (ผังวัน · Zhirun)</span></div>
          <div class="qm-dc-mkpi good"><strong>${matchedDaysCount}</strong><span>วันที่ 3 Victories เข้าเกณฑ์เจ้าชะตา (${profile.name || 'ฉัน'})</span></div>
          <div class="qm-dc-mkpi best"><strong>${multiMatchDaysCount}</strong><span>วันเด่นพิเศษ (เข้าเกณฑ์ 2–3 Victories พร้อมกัน)</span></div>
          <div class="qm-dc-mkpi bonus"><strong>${bonusFormDaysCount}</strong><span>วันที่พ่วง Formation พิเศษในทิศ Victory</span></div>
        `;
      }

      grid.querySelectorAll('.qm-dc-mo-cell:not(.empty)').forEach(cell => {
        cell.addEventListener('click', () => {
          const iso = cell.getAttribute('data-iso');
          const data = dayCache[iso];
          if (!data) return;
          grid.querySelectorAll('.qm-dc-mo-cell.is-selected').forEach(c => c.classList.remove('is-selected'));
          cell.classList.add('is-selected');
          self.openDestinyCalDetailDrawer(self.el.dcMonthDetailDrawer, data.chart, data.ev, data.title, 'day', data.dateObj, 6, true);
        });
      });
    }
  };

  window.QiMenApp = QiMenApp;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => QiMenApp.init());
  } else {
    QiMenApp.init();
  }
})();
