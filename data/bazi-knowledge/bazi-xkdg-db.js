/**
 * ============================================================================
 * BUMJI PRO — XUAN KONG DA GUA (玄空大卦) 64-HEXAGRAM & 60-JIAZI DATABASE
 * Complete mathematically-verified engine for BaZi Expert/Advance Matrix:
 *  - All 64 King Wen Hexagrams (Upper/Lower trigrams, 6-bit lines, EN/ZH/TH)
 *  - All 60 Jia-Zi -> Xuan Kong Da Gua Hexagram mapping (+ 4 Twin Hexagrams:
 *    甲子:坤/復(24), 甲午:乾/姤(44), 庚寅:離/革(49), 庚申:坎/蒙(4))
 *  - Exact Gua Qi (Top Number / Early Heaven Upper Trigram -> He Tu Element)
 *  - Exact Gua Yun (Bottom Number / Period 1..9 = EarlyHeaven(Upper XOR Lower))
 *  - Exact Jing Fang 8 Palaces (Group: Qian/Kun/Kan/Li/Zhen/Xun/Gen/Dui)
 *  - Exact Out of Gua (出卦 — 3 Lo Shu numbers absent from Palace Upper/Lower)
 *  - Exact Gua Family (Qian-Kun / Kan-Li / Zhen-Xun / Gen-Dui / Pi-Tai /
 *    JiJi-WeiJi / Heng-Yi / Sun-Xian)
 *  - Conception Pillar (胎元) & Astronomical Zhong-Qi Life Palace (命宮)
 * ============================================================================
 */

(function (global) {
  'use strict';

  // 8 Trigrams indexed by 3-bit value (bit2=Top line, bit1=Mid line, bit0=Bottom line; 1=Yang, 0=Yin)
  const TRIGRAMS_BY_BITS = {
    7: { bits: 7, key: 'Qian', zh: '乾', th: 'เฉียน (ฟ้า)',  eh: 9, lh: 6 }, // 111
    3: { bits: 3, key: 'Dui',  zh: '兌', th: 'ตุ้ย (บึง)',   eh: 4, lh: 7 }, // 011
    5: { bits: 5, key: 'Li',   zh: '離', th: 'หลี่ (ไฟ)',    eh: 3, lh: 9 }, // 101
    1: { bits: 1, key: 'Zhen', zh: '震', th: 'เจิ้น (ฟ้าผ่า)', eh: 8, lh: 3 }, // 001
    6: { bits: 6, key: 'Xun',  zh: '巽', th: 'ซวิ่น (ลม)',   eh: 2, lh: 4 }, // 110
    2: { bits: 2, key: 'Kan',  zh: '坎', th: 'ข่าน (น้ำ)',   eh: 7, lh: 1 }, // 010
    4: { bits: 4, key: 'Gen',  zh: '艮', th: 'เกิ้น (ภูเขา)', eh: 6, lh: 8 }, // 100
    0: { bits: 0, key: 'Kun',  zh: '坤', th: 'คุน (ดิน)',    eh: 1, lh: 2 }  // 000
  };

  // He Tu Element from Early Heaven Gua Qi number
  const GUA_ELEMENT_META = {
    1: { en: 'Water', th: 'น้ำ', key: 'water', color: '#0284c7' },
    6: { en: 'Water', th: 'น้ำ', key: 'water', color: '#0284c7' },
    2: { en: 'Fire',  th: 'ไฟ',  key: 'fire',  color: '#dc2626' },
    7: { en: 'Fire',  th: 'ไฟ',  key: 'fire',  color: '#dc2626' },
    3: { en: 'Wood',  th: 'ไม้', key: 'wood',  color: '#15803d' },
    8: { en: 'Wood',  th: 'ไม้', key: 'wood',  color: '#15803d' },
    4: { en: 'Metal', th: 'ทอง', key: 'metal', color: '#475569' },
    9: { en: 'Metal', th: 'ทอง', key: 'metal', color: '#475569' }
  };

  // All 64 King Wen Hexagrams: [kwNum, zh, en, th, upperBits, lowerBits]
  const HEXAGRAMS_RAW = [
    [1,  '乾',   'Heaven',           'ฟ้าสร้างสรรค์',      7, 7],
    [2,  '坤',   'Earth',            'ปฐพีรองรับ',        0, 0],
    [3,  '屯',   'Difficulty',       'ก่อกำเนิดฝ่าฟัน',    2, 1],
    [4,  '蒙',   'Youthful Folly',   'บ่มเพาะปัญญา',      4, 2],
    [5,  '需',   'Waiting',          'รอคอยจังหวะ',       2, 7],
    [6,  '訟',   'Conflict',         'โต้แย้งพิพาท',      7, 2],
    [7,  '師',   'Officer',          'กองทัพนำพล',        0, 2],
    [8,  '比',   'Union',            'สมานสามัคคี',       2, 0],
    [9,  '小畜', 'Small Taming',     'สะสมพลังน้อย',      6, 7],
    [10, '履',   'Treading',         'ก้าวเดินรอบคอบ',    7, 3],
    [11, '泰',   'Peace',            'สันติรุ่งเรือง',     0, 7],
    [12, '否',   'Standstill',       'หยุดนิ่งชะงัก',     7, 0],
    [13, '同人', 'Fellowship',       'ร่วมใจมิตรสหาย',    7, 5],
    [14, '大有', 'Great Possession', 'มั่งคั่งบริบูรณ์',    5, 7],
    [15, '謙',   'Modesty',          'อ่อนน้อมถ่อมตน',    0, 4],
    [16, '豫',   'Enthusiasm',       'เบิกบานเปี่ยมพลัง',  1, 0],
    [17, '隨',   'Following',        'คล้อยตามกาล',       3, 1],
    [18, '蠱',   'Decay',            'แก้ไขฟื้นฟู',       4, 6],
    [19, '臨',   'Approach',         'ใกล้ชิดเกื้อกูล',    0, 3],
    [20, '觀',   'Contemplation',    'พินิจพิจารณา',      6, 0],
    [21, '噬嗑', 'Biting Through',   'เด็ดขาดทะลุทะลวง',  5, 1],
    [22, '賁',   'Grace',            'งดงามประณีต',       4, 5],
    [23, '剝',   'Splitting Apart',  'ร่วงโรยผลัดใบ',     4, 0],
    [24, '復',   'Return',           'หวนคืนฟื้นพลัง',    0, 1],
    [25, '無妄', 'Innocence',        'บริสุทธิ์เที่ยงตรง',  7, 1],
    [26, '大畜', 'Great Taming',     'สั่งสมบารมีใหญ่',    4, 7],
    [27, '頤',   'Nourishment',      'บำรุงหล่อเลี้ยง',    4, 1],
    [28, '大過', 'Great Exceeding',  'ภาระหนักเกินพิกัด',  3, 6],
    [29, '坎',   'Water',            'ห้วงน้ำลึกซึ้ง',     2, 2],
    [30, '離',   'Fire',             'เปลวไฟสว่างไสว',    5, 5],
    [31, '咸',   'Influence',        'ดึงดูดผูกพัน',      3, 4],
    [32, '恆',   'Duration',         'มั่นคงยั่งยืน',      1, 6],
    [33, '遯',   'Retreat',          'ถอยเพื่อตั้งหลัก',   7, 4],
    [34, '大壯', 'Great Power',      'พลังแกร่งกล้า',     1, 7],
    [35, '晉',   'Progress',         'ก้าวหน้ารุ่งโรจน์',  5, 0],
    [36, '明夷', 'Darkening Light',  'ซ่อนประกายรอวัน',   0, 5],
    [37, '家人', 'Family',           'ครอบครัวอบอุ่น',    6, 5],
    [38, '睽',   'Opposition',       'เห็นต่างพลิกแพลง',   5, 3],
    [39, '蹇',   'Obstruction',      'อุปสรรคท้าทาย',     2, 4],
    [40, '解',   'Deliverance',      'คลี่คลายปลดเปลื้อง', 1, 2],
    [41, '損',   'Decrease',         'ลดทอนเพื่อเพิ่มพูน', 4, 3],
    [42, '益',   'Increase',         'เพิ่มพูนเกื้อหนุน',   6, 1],
    [43, '夬',   'Breakthrough',     'ตัดสินใจเด็ดเดี่ยว', 3, 7],
    [44, '姤',   'Coming to Meet',   'พานพบไม่คาดฝัน',    7, 6],
    [45, '萃',   'Gathering',        'รวมพลรวมทรัพย์',    3, 0],
    [46, '升',   'Pushing Upward',   'เติบโตก้าวขึ้น',     0, 6],
    [47, '困',   'Oppression',       'ทดสอบความอดทน',    3, 2],
    [48, '井',   'Well',             'บ่อน้ำไม่เหือดแห้ง', 2, 6],
    [49, '革',   'Revolution',       'ปฏิรูปเปลี่ยนแปลง',  3, 5],
    [50, '鼎',   'Cauldron',         'กระถางศักดิ์สิทธิ์',  5, 6],
    [51, '震',   'Thunder',          'อัสนีตื่นตัว',       1, 1],
    [52, '艮',   'Mountain',         'ขุนเขาสงบนิ่ง',     4, 4],
    [53, '漸',   'Gradual Progress', 'ก้าวหน้าทีละขั้น',   6, 4],
    [54, '歸妹', 'Marrying Maiden',  'สมรสผูกสัมพันธ์',   1, 3],
    [55, '豐',   'Abundance',        'อุดมสมบูรณ์รุ่งเรือง', 1, 5],
    [56, '旅',   'Wanderer',         'เดินทางพเนจร',      5, 4],
    [57, '巽',   'Wind',             'สายลมแทรกซึม',      6, 6],
    [58, '兌',   'Lake',             'ทะเลสาบเบิกบาน',    3, 3],
    [59, '渙',   'Dispersion',       'กระจายสลายอุปสรรค', 6, 2],
    [60, '節',   'Limitation',       'พอประมาณมีวินัย',   2, 3],
    [61, '中孚', 'Inner Truth',      'สัจจะความจริงใจ',   6, 3],
    [62, '小過', 'Small Exceeding',  'ละเอียดถี่ถ้วน',    1, 4],
    [63, '既濟', 'After Completion', 'สำเร็จสมบูรณ์',     2, 5],
    [64, '未濟', 'Before Completion','มุ่งสู่บทใหม่',      5, 2]
  ];

  // Build Jing Fang 8 Palaces (京房八宮) & exact Out of Gua (出卦) mathematically
  const PALACE_MAP = {};      // `${u}_${l}` -> Trigram key ('Qian'..'Kun')
  const OUT_OF_GUA_MAP = {};  // Trigram key -> [n1, n2, n3] (Lo Shu numbers absent from Palace)

  (function buildPalaces() {
    const allLoShu = [1, 2, 3, 4, 6, 7, 8, 9];
    Object.values(TRIGRAMS_BY_BITS).forEach(trig => {
      let u = trig.bits;
      let l = trig.bits;
      const list = [{ u, l }];
      l ^= 1; list.push({ u, l }); // 1-shi
      l ^= 2; list.push({ u, l }); // 2-shi
      l ^= 4; list.push({ u, l }); // 3-shi
      u ^= 1; list.push({ u, l }); // 4-shi
      u ^= 2; list.push({ u, l }); // 5-shi
      u ^= 1; list.push({ u, l }); // YouHun
      l ^= 7; list.push({ u, l }); // GuiHun

      const presentLH = new Set();
      list.forEach(item => {
        PALACE_MAP[`${item.u}_${item.l}`] = trig.key;
        presentLH.add(TRIGRAMS_BY_BITS[item.u].lh);
        presentLH.add(TRIGRAMS_BY_BITS[item.l].lh);
      });
      OUT_OF_GUA_MAP[trig.key] = allLoShu.filter(n => !presentLH.has(n));
    });
  })();

  // Gua Family mapping (Pure/1-line Parents {1,6,7,8} vs Opposite/2-line Parents {9,2,3,4})
  const AXIS_PURE = {
    Qian: 'Qian-Kun', Kun: 'Qian-Kun',
    Kan: 'Kan-Li',    Li: 'Kan-Li',
    Zhen: 'Zhen-Xun', Xun: 'Zhen-Xun',
    Gen: 'Gen-Dui',   Dui: 'Gen-Dui'
  };
  const AXIS_MIXED = {
    Qian: 'Pi-Tai',     Kun: 'Pi-Tai',
    Kan: 'JiJi-WeiJi',  Li: 'JiJi-WeiJi',
    Zhen: 'Heng-Yi',    Xun: 'Heng-Yi',
    Gen: 'Sun-Xian',    Dui: 'Sun-Xian'
  };

  function computeHexagramFamilies(upperKey, lowerKey, guaYun) {
    const table = [1, 6, 7, 8].includes(guaYun) ? AXIS_PURE : AXIS_MIXED;
    const f1 = table[upperKey];
    const f2 = table[lowerKey];
    return f1 === f2 ? [f1] : [f1, f2];
  }

  // Build full indexed 64 Hexagrams lookup by King Wen number
  const HEXAGRAMS = {};
  HEXAGRAMS_RAW.forEach(([kw, zh, en, th, uBits, lBits]) => {
    const uTrig = TRIGRAMS_BY_BITS[uBits];
    const lTrig = TRIGRAMS_BY_BITS[lBits];
    const guaQi = uTrig.eh;                           // Top number (1..9 excl 5)
    const guaYun = TRIGRAMS_BY_BITS[uBits ^ lBits].eh; // Bottom number (1..9 excl 5)
    const element = GUA_ELEMENT_META[guaQi];
    const groupKey = PALACE_MAP[`${uBits}_${lBits}`] || uTrig.key;
    const groupTrig = Object.values(TRIGRAMS_BY_BITS).find(t => t.key === groupKey) || uTrig;
    const outOfGua = OUT_OF_GUA_MAP[groupKey] || [];
    const families = computeHexagramFamilies(uTrig.key, lTrig.key, guaYun);

    HEXAGRAMS[kw] = {
      kw,
      zh,
      en,
      th,
      upperBits: uBits,
      lowerBits: lBits,
      upper: uTrig,
      lower: lTrig,
      guaQi,
      guaYun,
      element,
      group: groupKey,
      groupZh: groupTrig.zh,
      outOfGua,
      families
    };
  });

  // Classical 60 Jia-Zi -> King Wen Hexagram Number (verified bitwise-complement 30 pairs)
  // Plus 4 Twin Hexagrams on Solstices/Equinoxes: 甲子(24 復), 甲午(44 姤), 庚寅(49 革), 庚申(4 蒙)
  const JIAZI_TO_KW = {
    '甲子': { kw: 2,  twinKw: 24 }, '乙丑': { kw: 21 }, '丙寅': { kw: 37 }, '丁卯': { kw: 41 }, '戊辰': { kw: 10 },
    '己巳': { kw: 34 }, '庚午': { kw: 32 }, '辛未': { kw: 6  }, '壬申': { kw: 7  }, '癸酉': { kw: 53 },
    '甲戌': { kw: 39 }, '乙亥': { kw: 35 }, '丙子': { kw: 27 }, '丁丑': { kw: 17 }, '戊寅': { kw: 55 },
    '己卯': { kw: 60 }, '庚辰': { kw: 11 }, '辛巳': { kw: 14 }, '壬午': { kw: 57 }, '癸未': { kw: 47 },
    '甲申': { kw: 64 }, '乙酉': { kw: 33 }, '丙戌': { kw: 52 }, '丁亥': { kw: 16 }, '戊子': { kw: 3  },
    '己丑': { kw: 25 }, '庚寅': { kw: 30, twinKw: 49 }, '辛卯': { kw: 61 }, '壬辰': { kw: 26 }, '癸巳': { kw: 23 },

    '甲午': { kw: 1,  twinKw: 44 }, '乙未': { kw: 48 }, '丙申': { kw: 40 }, '丁酉': { kw: 31 }, '戊戌': { kw: 15 },
    '己亥': { kw: 20 }, '庚子': { kw: 42 }, '辛丑': { kw: 36 }, '壬寅': { kw: 13 }, '癸卯': { kw: 54 },
    '甲辰': { kw: 38 }, '乙巳': { kw: 5  }, '丙午': { kw: 28 }, '丁未': { kw: 18 }, '戊申': { kw: 59 },
    '己酉': { kw: 56 }, '庚戌': { kw: 12 }, '辛亥': { kw: 8  }, '壬子': { kw: 51 }, '癸丑': { kw: 22 },
    '甲寅': { kw: 63 }, '乙卯': { kw: 19 }, '丙辰': { kw: 58 }, '丁巳': { kw: 9  }, '戊午': { kw: 50 },
    '己未': { kw: 46 }, '庚申': { kw: 29, twinKw: 4  }, '辛酉': { kw: 62 }, '壬戌': { kw: 45 }, '癸亥': { kw: 43 }
  };

  function getDaGuaForPillar(stemZh, branchZh) {
    const key = String(stemZh || '') + String(branchZh || '');
    const entry = JIAZI_TO_KW[key];
    if (!entry) return null;
    const hex = HEXAGRAMS[entry.kw];
    const twinHex = entry.twinKw ? HEXAGRAMS[entry.twinKw] : null;
    // Union families with twin hexagram when present (e.g., 甲子: 坤[Qian-Kun] + 復[Qian-Kun, Zhen-Xun])
    const combinedFamilies = [...hex.families];
    if (twinHex) {
      twinHex.families.forEach(f => {
        if (!combinedFamilies.includes(f)) combinedFamilies.push(f);
      });
    }
    return {
      ...hex,
      pillarZh: key,
      twinKw: entry.twinKw || null,
      twinHex,
      families: combinedFamilies
    };
  }

  // Astronomical solar ecliptic longitude (degrees 0..360) for UTC Date
  function getSolarLongitudeDeg(utcDate) {
    const jd = utcDate.getTime() / 86400000 + 2440587.5;
    const T = (jd - 2451545.0) / 36525.0;
    const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI / 180;
    const C = (1.914602 - 0.004817 * T) * Math.sin(M) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
      0.000289 * Math.sin(3 * M);
    const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    return (L0 + C - 0.00569 - 0.00478 * Math.sin(omega) + 3600) % 360;
  }

  // Conception Pillar (胎元): Month Stem + 1, Month Branch + 3
  function calcConceptionPillarIndices(mStemIdx, mBranchIdx) {
    return {
      stemIdx: (mStemIdx + 1) % 10,
      branchIdx: (mBranchIdx + 3) % 12
    };
  }

  // Life Palace (命宮) with classical astronomical Mid-Month Solar Term (過中氣 +1)
  // Branch numbers: 寅=1, 卯=2, ..., 子=11, 丑=12; sum = mNum + hNum; lifeNum = (sum<=14 ? 14-sum : 26-sum)
  // Stem via Five Tigers (五虎遁) from Year Stem
  function calcLifePalaceIndices(yrStemIdx, mBranchIdx, hBranchIdx, birthUtcDate) {
    const bToNum = (bIdx) => ((bIdx - 2 + 12) % 12) + 1; // 寅(2)->1 .. 子(0)->11, 丑(1)->12
    let mNum = bToNum(mBranchIdx);
    const hNum = bToNum(hBranchIdx);

    // Check if birthUtcDate is past the Mid-Month Solar Term (中氣):
    // 315° = LiChun (start of 寅). Every 30° is a solar month; offset >= 15° is past 中氣!
    if (birthUtcDate instanceof Date && !isNaN(birthUtcDate.getTime())) {
      const lon = getSolarLongitudeDeg(birthUtcDate);
      const offsetInMonth = ((lon - 315) % 360 + 360) % 360 % 30;
      if (offsetInMonth >= 15) {
        mNum = (mNum % 12) + 1;
      }
    }

    const sum = mNum + hNum;
    const lifeNum = sum <= 14 ? (14 - sum) : (26 - sum);
    const branchIdx = (lifeNum + 1) % 12; // 1->2(寅) .. 11->0(子), 12->1(丑)
    const mTigerStart = (yrStemIdx % 5) * 2 + 2;
    const offsetFromYin = (branchIdx - 2 + 12) % 12;
    const stemIdx = (mTigerStart + offsetFromYin) % 10;

    return { stemIdx, branchIdx };
  }

  // Render crisp 6-line Hexagram SVG HTML (Upper 3 lines + Lower 3 lines + Gua Qi / Gua Yun)
  function renderHexagramGraphicHtml(dg) {
    if (!dg) return '-';
    const renderTrigramLines = (bits, color) => {
      const lines = [(bits >> 2) & 1, (bits >> 1) & 1, bits & 1]; // top, mid, bot
      return lines.map(bit => bit === 1
        ? `<div class="xk-line xk-yang" style="background:${color};"></div>`
        : `<div class="xk-line xk-yin"><span style="background:${color};"></span><span style="background:${color};"></span></div>`
      ).join('');
    };
    const inkColor = '#0b1026';
    const twinHtml = dg.twinKw ? `<span class="xk-twin-badge" title="กั้วคู่แฝด (${dg.twinHex.zh} · ${dg.twinHex.en})">${dg.twinKw}</span>` : '';

    return `
      <div class="xk-hex-cell">
        <div class="xk-hex-top">
          <span class="xk-hex-elem xk-el-${dg.element.key}">${dg.element.en} <small>(${dg.element.th})</small></span>
          ${twinHtml}
        </div>
        <div class="xk-hex-body">
          <div class="xk-trigram-row">
            <div class="xk-trigram-bars">${renderTrigramLines(dg.upperBits, inkColor)}</div>
            <span class="xk-num xk-num-qi" title="กั้วชี่ (卦氣 · เลขธาตุเสวียนคง)">${dg.guaQi}</span>
          </div>
          <div class="xk-trigram-row">
            <div class="xk-trigram-bars">${renderTrigramLines(dg.lowerBits, inkColor)}</div>
            <span class="xk-num xk-num-yun" title="กั้วยุ่น (卦運 · เลขยุคเสวียนคง)">${dg.guaYun}</span>
          </div>
        </div>
        <div class="xk-hex-name">${dg.kw} - ${dg.en}</div>
        <div class="xk-hex-zh">${dg.zh} · ${dg.th}</div>
      </div>
    `;
  }

  const BaziXuanKongDaGuaDB = {
    TRIGRAMS_BY_BITS,
    GUA_ELEMENT_META,
    HEXAGRAMS,
    JIAZI_TO_KW,
    OUT_OF_GUA_MAP,
    getDaGuaForPillar,
    getSolarLongitudeDeg,
    calcConceptionPillarIndices,
    calcLifePalaceIndices,
    renderHexagramGraphicHtml
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BaziXuanKongDaGuaDB;
  }
  if (global) {
    global.BaziXuanKongDaGuaDB = BaziXuanKongDaGuaDB;
  }

})(typeof window !== 'undefined' ? window : globalThis);
