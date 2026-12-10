/**
 * ============================================================================
 * JIU TIAN ARCANA - TONG SHU (通書) AUSPICIOUS ALMANAC ENGINE & CONTROLLER
 * Comprehensive Chinese Metaphysics, 12 Day Officers, 28 Mansions, 12 Shichen,
 * Daily Deity Oracle & Purpose-Based Auspicious Date Finder.
 * ============================================================================
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. CHINESE METAPHYSICS DATA TABLES
  // ==========================================================================

  const STEMS = [
    { zh: '甲', th: 'เจี่ย (Jia)', elKey: 'wood', elEn: 'Wood', elTh: 'ไม้หยาง', element: 'ไม้หยาง (Yang Wood)', pinyin: 'Jiǎ', luckyColor: 'เขียวมรกต / เขียวป่าไม้' },
    { zh: '乙', th: 'อี่ (Yi)', elKey: 'wood', elEn: 'Wood', elTh: 'ไม้หยิน', element: 'ไม้หยิน (Yin Wood)', pinyin: 'Yǐ', luckyColor: 'เขียวอ่อน / หยกเขียว' },
    { zh: '丙', th: 'ปิ่ง (Bing)', elKey: 'fire', elEn: 'Fire', elTh: 'ไฟหยาง', element: 'ไฟหยาง (Yang Fire)', pinyin: 'Bǐng', luckyColor: 'แดงชาด / ส้มประกายเพลิง' },
    { zh: '丁', th: 'ติง (Ding)', elKey: 'fire', elEn: 'Fire', elTh: 'ไฟหยิน', element: 'ไฟหยิน (Yin Fire)', pinyin: 'Dīng', luckyColor: 'ชมพูเข้ม / ม่วงแดง' },
    { zh: '戊', th: 'อู้ (Wu)', elKey: 'earth', elEn: 'Earth', elTh: 'ดินหยาง', element: 'ดินหยาง (Yang Earth)', pinyin: 'Wù', luckyColor: 'น้ำตาลทอง / เหลืองอำพัน' },
    { zh: '己', th: 'จี่ (Ji)', elKey: 'earth', elEn: 'Earth', elTh: 'ดินหยิน', element: 'ดินหยิน (Yin Earth)', pinyin: 'Jǐ', luckyColor: 'เหลืองนวล / ครีมเบจ' },
    { zh: '庚', th: 'เกิง (Geng)', elKey: 'metal', elEn: 'Metal', elTh: 'ทองหยาง', element: 'ทองหยาง (Yang Metal)', pinyin: 'Gēng', luckyColor: 'ขาวบริสุทธิ์ / เงินแพลตตินัม' },
    { zh: '辛', th: 'ซิน (Xin)', elKey: 'metal', elEn: 'Metal', elTh: 'ทองหยิน', element: 'ทองหยิน (Yin Metal)', pinyin: 'Xīn', luckyColor: 'ทองคำ / คริสตัลวิบวับ' },
    { zh: '壬', th: 'เหริน (Ren)', elKey: 'water', elEn: 'Water', elTh: 'น้ำหยาง', element: 'น้ำหยาง (Yang Water)', pinyin: 'Rén', luckyColor: 'น้ำเงินไพลิน / ดำลึกลับ' },
    { zh: '癸', th: 'กุ่ย (Gui)', elKey: 'water', elEn: 'Water', elTh: 'น้ำหยิน', element: 'น้ำหยิน (Yin Water)', pinyin: 'Guǐ', luckyColor: 'ฟ้าคราม / ดำประกายม่วง' }
  ];

  const BRANCHES = [
    { zh: '子', pyShort: 'Zi', emoji: '🐭', th: 'ชวด (หนู)', thShort: 'ชวด', animal: 'หนู (Rat)', animalEn: 'Rat', pinyin: 'Zǐ', elKey: 'water', element: 'น้ำ', clashZh: '午', clashTh: 'มะเมีย (ม้า)', shaDir: 'ทิศใต้' },
    { zh: '丑', pyShort: 'Chou', emoji: '🐮', th: 'ฉลู (วัว)', thShort: 'ฉลู', animal: 'วัว (Ox)', animalEn: 'Ox', pinyin: 'Chǒu', elKey: 'earth', element: 'ดิน', clashZh: '未', clashTh: 'มะแม (แพะ)', shaDir: 'ทิศตะวันออก' },
    { zh: '寅', pyShort: 'Yin', emoji: '🐯', th: 'ขาล (เสือ)', thShort: 'ขาล', animal: 'เสือ (Tiger)', animalEn: 'Tiger', pinyin: 'Yín', elKey: 'wood', element: 'ไม้', clashZh: '申', clashTh: 'วอก (ลิง)', shaDir: 'ทิศเหนือ' },
    { zh: '卯', pyShort: 'Mao', emoji: '🐰', th: 'เถาะ (กระต่าย)', thShort: 'เถาะ', animal: 'กระต่าย (Rabbit)', animalEn: 'Rabbit', pinyin: 'Mǎo', elKey: 'wood', element: 'ไม้', clashZh: '酉', clashTh: 'ระกา (ไก่)', shaDir: 'ทิศตะวันตก' },
    { zh: '辰', pyShort: 'Chen', emoji: '🐲', th: 'มะโรง (มังกร)', thShort: 'มะโรง', animal: 'มังกร (Dragon)', animalEn: 'Dragon', pinyin: 'Chén', elKey: 'earth', element: 'ดิน', clashZh: '戌', clashTh: 'จอ (หมา)', shaDir: 'ทิศใต้' },
    { zh: '巳', pyShort: 'Si', emoji: '🐍', th: 'มะเส็ง (งู)', thShort: 'มะเส็ง', animal: 'งู (Snake)', animalEn: 'Snake', pinyin: 'Sì', elKey: 'fire', element: 'ไฟ', clashZh: '亥', clashTh: 'กุน (หมู)', shaDir: 'ทิศตะวันออก' },
    { zh: '午', pyShort: 'Wu', emoji: '🐴', th: 'มะเมีย (ม้า)', thShort: 'มะเมีย', animal: 'ม้า (Horse)', animalEn: 'Horse', pinyin: 'Wǔ', elKey: 'fire', element: 'ไฟ', clashZh: '子', clashTh: 'ชวด (หนู)', shaDir: 'ทิศเหนือ' },
    { zh: '未', pyShort: 'Wei', emoji: '🐐', th: 'มะแม (แพะ)', thShort: 'มะแม', animal: 'แพะ (Goat)', animalEn: 'Goat', pinyin: 'Wèi', elKey: 'earth', element: 'ดิน', clashZh: '丑', clashTh: 'ฉลู (วัว)', shaDir: 'ทิศตะวันตก' },
    { zh: '申', pyShort: 'Shen', emoji: '🐵', th: 'วอก (ลิง)', thShort: 'วอก', animal: 'ลิง (Monkey)', animalEn: 'Monkey', pinyin: 'Shēn', elKey: 'metal', element: 'ทอง', clashZh: '寅', clashTh: 'ขาล (เสือ)', shaDir: 'ทิศใต้' },
    { zh: '酉', pyShort: 'You', emoji: '🐔', th: 'ระกา (ไก่)', thShort: 'ระกา', animal: 'ไก่ (Rooster)', animalEn: 'Rooster', pinyin: 'Yǒu', elKey: 'metal', element: 'ทอง', clashZh: '卯', clashTh: 'เถาะ (กระต่าย)', shaDir: 'ทิศตะวันออก' },
    { zh: '戌', pyShort: 'Xu', emoji: '🐶', th: 'จอ (หมา)', thShort: 'จอ', animal: 'หมา (Dog)', animalEn: 'Dog', pinyin: 'Xū', elKey: 'earth', element: 'ดิน', clashZh: '辰', clashTh: 'มะโรง (มังกร)', shaDir: 'ทิศเหนือ' },
    { zh: '亥', pyShort: 'Hai', emoji: '🐷', th: 'กุน (หมู)', thShort: 'กุน', animal: 'หมู (Pig)', animalEn: 'Pig', pinyin: 'Hài', elKey: 'water', element: 'น้ำ', clashZh: '巳', clashTh: 'มะเส็ง (งู)', shaDir: 'ทิศตะวันตก' }
  ];

  // 60 Na-Yin (纳音五行)
  const NAYIN_60 = [
    '海中金 (ทองในมหาสมุทร)', '海中金 (ทองในมหาสมุทร)', '炉中火 (ไฟในเตาหลอม)', '炉中火 (ไฟในเตาหลอม)',
    '大林木 (ไม้ในป่าใหญ่)', '大林木 (ไม้ในป่าใหญ่)', '路旁土 (ดินริมทางหลวง)', '路旁土 (ดินริมทางหลวง)',
    '剑锋金 (ทองคมกระบี่)', '剑锋金 (ทองคมกระบี่)', '山头火 (ไฟบนยอดเขา)', '山头火 (ไฟบนยอดเขา)',
    '涧下水 (น้ำในลำธาร)', '涧下水 (น้ำในลำธาร)', '城头土 (ดินบนกำแพงเมือง)', '城头土 (ดินบนกำแพงเมือง)',
    '白蜡金 (ทองขี้ผึ้งขาว)', '白蜡金 (ทองขี้ผึ้งขาว)', '杨柳木 (ไม้ต้นหลิว)', '杨柳木 (ไม้ต้นหลิว)',
    '泉中水 (น้ำพุบริสุทธิ์)', '泉中水 (น้ำพุบริสุทธิ์)', '屋上土 (ดินบนหลังคา)', '屋上土 (ดินบนหลังคา)',
    '霹雳火 (ไฟอัสนีบาต)', '霹雳火 (ไฟอัสนีบาต)', '松柏木 (ไม้สนยืนต้น)', '松柏木 (ไม้สนยืนต้น)',
    '长流水 (น้ำไหลไม่ขาดสาย)', '长流水 (น้ำไหลไม่ขาดสาย)', '沙中金 (ทองปนทราย)', '沙中金 (ทองปนทราย)',
    '山下火 (ไฟเชิงเขา)', '山下火 (ไฟเชิงเขา)', '平地木 (ไม้บนที่ราบ)', '平地木 (ไม้บนที่ราบ)',
    '壁上土 (ดินฉาบฝาผนัง)', '壁上土 (ดินฉาบฝาผนัง)', '金箔金 (ทองคำเปลวบริสุทธิ์)', '金箔金 (ทองคำเปลวบริสุทธิ์)',
    '覆灯火 (ไฟตะเกียงส่องสว่าง)', '覆灯火 (ไฟตะเกียงส่องสว่าง)', '天河水 (น้ำในแม่น้ำสวรรค์)', '天河水 (น้ำในแม่น้ำสวรรค์)',
    '大驿土 (ดินสถานีใหญ่)', '大驿土 (ดินสถานีใหญ่)', '钗钏金 (ทองกำไลปิ่นปักผม)', '钗钏金 (ทองกำไลปิ่นปักผม)',
    '桑柘木 (ไม้หม่อนมงคล)', '桑柘木 (ไม้หม่อนมงคล)', '大溪水 (น้ำในแม่น้ำใหญ่)', '大溪水 (น้ำในแม่น้ำใหญ่)',
    '沙中土 (ดินในทรายปนหิน)', '沙中土 (ดินในทรายปนหิน)', '天上火 (ไฟสุริยันบนฟ้า)', '天上火 (ไฟสุริยันบนฟ้า)',
    '石榴木 (ไม้ทับทิมนำโชค)', '石榴木 (ไม้ทับทิมนำโชค)', '大海水 (น้ำในมหาสมุทรลึก)', '大海水 (น้ำในมหาสมุทรลึก)'
  ];

  // 12 Day Officers (建除十二神)
  const DAY_OFFICERS = [
    {
      zh: '建', py: 'Jiàn', en: 'Establish', th: 'เจี้ยน (สถาปนา/ริเริ่ม)',
      quality: 'มงคล', rating: 4, stars: '⭐⭐⭐⭐',
      badgeClass: 'officer-auspicious',
      desc: 'วันแห่งการสถาปนา ริเริ่มสิ่งใหม่ เริ่มแผนการงานใหญ่ รับตำแหน่ง',
      suitable: ['เปิดกิจการ', 'ลงนามเริ่มต้นโครงการ', 'ไหว้พระขอพร', 'รับตำแหน่งใหม่', 'ท่องเที่ยวเปิดหูเปิดตา'],
      taboo: ['ขุดสระน้ำ', 'จัดงานอวมงคล', 'เดินทางไกลข้ามน้ำข้ามทะเล']
    },
    {
      zh: '除', py: 'Chú', en: 'Remove', th: 'ฉู (ปัดเป่า/ชำระล้าง)',
      quality: 'มงคล', rating: 4, stars: '⭐⭐⭐⭐',
      badgeClass: 'officer-auspicious',
      desc: 'วันแห่งการขจัดสิ่งอัปมงคล ชำระล้างพลังงานลบ ปลดปล่อยสิ่งตกค้าง รักษาโรคภัย',
      suitable: ['สะเดาะเคราะห์', 'ทำความสะอาดปรับฮวงจุ้ย', 'รักษาโรค/ผ่าตัด', 'ทิ้งสิ่งของเก่า', 'ไหว้พระล้างพลังงานลบ'],
      taboo: ['แต่งงาน', 'เซ็นสัญญาผูกมัด', 'ลงทุนระยะยาว', 'เปิดตัวสินค้าใหม่']
    },
    {
      zh: '滿', py: 'Mǎn', en: 'Full', th: 'ม่าน (เต็มเปี่ยม/อุดมสมบูรณ์)',
      quality: 'มงคลยิ่ง', rating: 5, stars: '⭐⭐⭐⭐⭐',
      badgeClass: 'officer-great',
      desc: 'วันแห่งความอุดมสมบูรณ์ มหาสมบัติเต็มคลัง โชคลาภพูนทวี เหมาะแก่การรับทรัพย์สิน',
      suitable: ['เปิดบัญชีธนาคาร', 'รับเงินรับทอง', 'เปิดคลังสินค้า', 'จัดงานเลี้ยงฉลอง', 'ทำบุญเสริมบารมี', 'แต่งงาน'],
      taboo: ['เริ่มคดีความ', 'รับบุตรบุญธรรม', 'กู้ยืมหนี้สิน']
    },
    {
      zh: '平', py: 'Píng', en: 'Balance', th: 'ผิง (ราบรื่น/เสมอภาค)',
      quality: 'ปานกลาง', rating: 3, stars: '⭐⭐⭐',
      badgeClass: 'officer-neutral',
      desc: 'วันแห่งความสงบ ราบรื่น สมดุล ประนีประนอม ไกล่เกลี่ยข้อพิพาท',
      suitable: ['เจรจาปรองดอง', 'ซ่อมแซมปรับพื้นที่', 'เพาะปลูก', 'ทำความสะอาดเคหสถาน', 'ทำบุญอุทิศส่วนกุศล'],
      taboo: ['ขึ้นศาลฟ้องร้อง', 'เสี่ยงโชคการพนัน', 'กิจกรรมเสี่ยงภัย']
    },
    {
      zh: '定', py: 'Dìng', en: 'Stable', th: 'ติ้ง (มั่นคง/แน่นอน)',
      quality: 'มงคลยิ่ง', rating: 5, stars: '⭐⭐⭐⭐⭐',
      badgeClass: 'officer-great',
      desc: 'วันแห่งความมั่นคงถาวร วางรากฐานอันยั่งยืน ตกลงสัญญา หมั้นหมาย',
      suitable: ['ทำสัญญาค้าขาย', 'หมั้นหมาย/สู่ขอ', 'วางศิลาฤกษ์', 'รับพนักงานใหม่', 'ซื้อบ้าน/ที่ดิน', 'ตั้งศาลบูชา'],
      taboo: ['ฟ้องร้องฟ้องคดี', 'รักษาแผลสด', 'เดินทางไกลอย่างเร่งรีบ']
    },
    {
      zh: '執', py: 'Zhí', en: 'Initiate', th: 'จื๋อ (ยึดถือ/รักษาการ)',
      quality: 'ปานกลาง', rating: 3, stars: '⭐⭐⭐',
      badgeClass: 'officer-neutral',
      desc: 'วันแห่งการรักษาแบบแผน กฎระเบียบ มั่นคงในหน้าที่ ดำเนินการตามแผน เพาะปลูก',
      suitable: ['ทำบุญขอพร', 'จับกุมคนร้าย/ปราบอธรรม', 'ลงนามข้อตกลงระยะสั้น', 'เริ่มต้นการเรียนรู้'],
      taboo: ['ย้ายบ้าน', 'เปิดกิจการสาขาใหม่', 'ออกเดินทางท่องเที่ยวไกล']
    },
    {
      zh: '破', py: 'Pò', en: 'Destruction', th: 'พั่ว (ทะลวง/ทำลายอุปสรรค)',
      quality: 'ควรระวัง', rating: 1, stars: '⭐',
      badgeClass: 'officer-danger',
      desc: 'วันแห่งการปะทะ ทะลวงกำแพง รื้อถอนของเก่า ไม่เหมาะกับงานมงคลใดๆ',
      suitable: ['รื้อถอนอาคารเก่า', 'ตัดไม้ใหญ่ที่กีดขวาง', 'ผ่าตัดรักษาโรคเรื้อรัง', 'สะเดาะเคราะห์ตัดวิบากกรรม'],
      taboo: ['แต่งงาน/สู่ขอ', 'เปิดร้านใหม่', 'เซ็นสัญญาพันธมิตร', 'ขึ้นบ้านใหม่', 'ลงทุนก้อนใหญ่']
    },
    {
      zh: '危', py: 'Wēi', en: 'Danger', th: 'เวย (ระมัดระวัง/มีสติ)',
      quality: 'ปานกลาง (ระวัง)', rating: 2, stars: '⭐⭐',
      badgeClass: 'officer-caution',
      desc: 'วันแห่งความตระหนักรู้ เตือนสติ ตั้งรับ เหมาะแก่การไหว้พระ สวดมนต์ ตั้งมั่นในศีล',
      suitable: ['ไหว้พระขอพรเทพเจ้า', 'ตั้งเตียงนอนมงคล', 'ทำบุญโรงพยาบาล', 'วางแผนยุทธศาสตร์เงียบๆ'],
      taboo: ['ปีนเขากิจกรรมแอดเวนเจอร์', 'ล่องเรือออกทะเลลึก', 'ซ่อมแซมหลังคาบ้าน', 'ขับรถทางไกลตอนดึก']
    },
    {
      zh: '成', py: 'Chéng', en: 'Success', th: 'เฉิง (สำเร็จ/ลุล่วง)',
      quality: 'มงคลสูงสุด', rating: 5, stars: '⭐⭐⭐⭐⭐',
      badgeClass: 'officer-great',
      desc: 'วันมหามงคลสูงสุด สรรพสิ่งบรรลุผลสำเร็จ ดั่งมังกรผงาดเหนือเมฆา เกื้อหนุนทุกกิจการ',
      suitable: ['แต่งงานจดทะเบียน', 'เปิดร้าน/เปิดบริษัท', 'เซ็นสัญญาใหญ่', 'เข้าสอบ/สัมภาษณ์งาน', 'ขึ้นบ้านใหม่', 'ออกรถใหม่'],
      taboo: ['เริ่มคดีความฟ้องร้อง', 'ทุ่มเถียงมีปากเสียง']
    },
    {
      zh: '收', py: 'Shōu', en: 'Receive', th: 'โซ่ว (เก็บเกี่ยว/รับทรัพย์)',
      quality: 'มงคลยิ่ง', rating: 5, stars: '⭐⭐⭐⭐⭐',
      badgeClass: 'officer-great',
      desc: 'วันแห่งการเก็บเกี่ยวผลผลิต ดึงดูดทรัพย์เข้าคลัง ทวงหนี้ได้คืน รับผลกำไร',
      suitable: ['ทวงหนี้สิน', 'เก็บเงินเก็บทองเข้าคลัง', 'เปิดหีบสมบัติ', 'ซื้ออสังหาริมทรัพย์', 'ทำบุญสร้างโบสถ์วิหาร'],
      taboo: ['จัดงานฌาปนกิจ', 'ปล่อยเงินกู้', 'รักษาโรคร้ายแรง']
    },
    {
      zh: '開', py: 'Kāi', en: 'Open', th: 'คาย (เปิดทาง/เบิกเนตร)',
      quality: 'มงคลสูงสุด', rating: 5, stars: '⭐⭐⭐⭐⭐',
      badgeClass: 'officer-great',
      desc: 'วันแห่งประตูสวรรค์เปิด ทางสว่างโล่ง แจ่มใสรุ่งเรือง เหมาะแก่การเปิดตัวทุกประการ',
      suitable: ['เปิดร้านค้า/เปิดกิจการ', 'เปิดตัวสินค้าใหม่', 'เริ่มเข้าศึกษาใหม่', 'ออกเดินทางท่องเที่ยว', 'ย้ายเข้าบ้านใหม่', 'สู่ขอ'],
      taboo: ['จัดงานอวมงคล', 'ขุดสุสาน', 'กักขังสิ่งมีชีวิต']
    },
    {
      zh: '閉', py: 'Bì', en: 'Close', th: 'ปี้ (ปิดกั้น/สะสมพลัง)',
      quality: 'ควรระวัง', rating: 2, stars: '⭐⭐',
      badgeClass: 'officer-caution',
      desc: 'วันแห่งการปิดม่าน สะสมพลัง ซ่อนเร้น เก็บงำความลับ พักผ่อนฟื้นฟู',
      suitable: ['สร้างกำแพงกั้นน้ำ', 'ปิดงบดุลบัญชี', 'พักผ่อนเก็บตัวภาวนา', 'ฝังกลบสิ่งปฏิกูล'],
      taboo: ['เปิดกิจการใหม่', 'จัดงานแต่งงาน', 'เปิดตาเบิกเนตรพระ', 'เจรจาการค้าสำคัญ']
    }
  ];

  // 28 Lunar Mansions (二十八宿)
  const MANSIONS_28 = [
    { zh: '角木蛟', nameTh: 'เจียก (มังกรไม้)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '吉 (มงคล)', desc: 'ดาวมงคลแห่งเกียรติยศและปัญญา เหมาะเริ่มต้นการศึกษาและเจรจา' },
    { zh: '亢金龙', nameTh: 'คัง (มังกรทอง)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '凶 (ควรระวัง)', desc: 'ดาวกระด้าง ระวังความขัดแย้งกับผู้ใหญ่ ไม่ควรขึ้นศาล' },
    { zh: '氐土貉', nameTh: 'ตี (แรคคูนดิน)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '凶 (ควรระวัง)', desc: 'ดาวแห่งการพลัดพราก ระวังการลงทุนเก็งกำไร' },
    { zh: '房日兔', nameTh: 'ฝาง (กระต่ายสุริยัน)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '吉 (มงคลยิ่ง)', desc: 'ดวงดาวแห่งโชคลาภ คลังสมบัติ และความสุขสมหวังในความรัก' },
    { zh: '心月狐', nameTh: 'ซิน (จิ้งจอกจันทรา)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '凶 (ควรระวัง)', desc: 'ดาวเสน่ห์เล่ห์กล ระวังการหลอกลวงหรือเอกสารสัญญาผิดพลาด' },
    { zh: '尾火虎', nameTh: 'บี่ (เสือเพลิง)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวแห่งอำนาจบารมี ชัยชนะในการแข่งขัน และการเลื่อนยศ' },
    { zh: '箕水豹', nameTh: 'กี (เสือดาววารี)', animal: 'มังกรเขียว', dir: 'ทิศตะวันออก', auspice: '吉 (มงคล)', desc: 'ดาวแห่งการค้าขายทางไกล ลาภลอย และการเปิดสาขาใหม่' },
    { zh: '斗木獬', nameTh: 'โต่ว (ยูนิคอร์นไม้)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวแห่งการสร้างรากฐาน ความมั่นคง การวางศิลาฤกษ์สร้างบ้าน' },
    { zh: '牛金牛', nameTh: 'งิว (วัวทอง)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '凶 (ควรระวัง)', desc: 'ดาวแห่งภาระเหน็ดเหนื่อย ระวังอุบัติเหตุจากการทำงานหนัก' },
    { zh: '女土蝠', nameTh: 'นื้อ (ค้างคาวดิน)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '凶 (ควรระวัง)', desc: 'ดาวหญิงระทม ระวังปากเสียงในครอบครัวหรือเรื่องชู้สาว' },
    { zh: '虚日鼠', nameTh: 'ฮือ (หนูสุริยัน)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '凶 (ควรระวัง)', desc: 'ดาวความว่างเปล่า การลงทุนอาจได้ผลตอบแทนล่าช้า' },
    { zh: '危月燕', nameTh: 'งุ่ย (นกนางแอ่นจันทรา)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '凶 (ควรระวัง)', desc: 'ดาวแห่งความไม่แน่นอน เหมาะแก่การทำบุญ ไหว้พระปฏิบัติธรรม' },
    { zh: '室火猪', nameTh: 'เส็ก (หมูเพลิง)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวแห่งการสร้างบ้านเรือน แต่งงาน รับทรัพย์สมบัติก้อนโต' },
    { zh: '壁水貐', nameTh: 'เป็ก (กวางวารี)', animal: 'เต่าดำ', dir: 'ทิศเหนือ', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวกำแพงสมบัติ การศึกษา สอบแข่งขัน และงานศิลปะรุ่งเรือง' },
    { zh: '奎木狼', nameTh: 'กวย (หมาป่าไม้)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '凶 (ควรระวัง)', desc: 'ดาวขัดสน ระวังการถูกหักหลังและโจรกรรม' },
    { zh: '娄金狗', nameTh: 'เล้า (สุนัขทอง)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวแห่งความภักดี มิตรภาพ และการค้าขายสัตว์เลี้ยง/ที่ดิน' },
    { zh: '胃土雉', nameTh: 'อุย (ไก่ฟ้าดิน)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '吉 (มงคล)', desc: 'ดาวแห่งความสมบูรณ์พูนสุข ค้าขายอาหารและพืชผลรุ่งโรจน์' },
    { zh: '昴日鸡', nameTh: 'เบ้า (ไก่สุริยัน)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '凶 (ควรระวัง)', desc: 'ดาวขวากหนาม ระวังอุบัติเหตุจากการเดินทางและของมีคม' },
    { zh: '毕月乌', nameTh: 'ปิก (กาจันทรา)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวแห่งการคุ้มครอง ปลอดภัยจากภยันตรายทั้งปวง' },
    { zh: '觜火猴', nameTh: 'จุย (ลิงเพลิง)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '凶 (ควรระวัง)', desc: 'ดาวปากเปราะ ระวังการวิวาท โต้เถียง หรือใส่ร้ายป้ายสี' },
    { zh: '参水猿', nameTh: 'ซำ (ชะนีวารี)', animal: 'เสือขาว', dir: 'ทิศตะวันตก', auspice: '吉 (มงคล)', desc: 'ดาวแห่งพันธมิตร เหมาะร่วมหุ้น ค้าขาย ขยายเครือข่าย' },
    { zh: '井木犴', nameTh: 'เจ็ง (กวางป่าไม้)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวบ่อน้ำทิพย์ ร่ำรวยเงินทอง ไหลมาเทมาไม่ขาดสาย' },
    { zh: '鬼金羊', nameTh: 'กุ่ย (แพะทอง)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '凶 (ควรระวัง)', desc: 'ดาววิญญาณ เหมาะทำบุญอุทิศส่วนกุศล เลี่ยงงานมงคลรื่นเริง' },
    { zh: '柳土獐', nameTh: 'ลิ่ว (ละมั่งดิน)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '凶 (ควรระวัง)', desc: 'ดาวใบลอยลม สัญญาอาจผันผวน ระวังการถูกเอาเปรียบ' },
    { zh: '星日马', nameTh: 'แช (ม้าสุริยัน)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '凶 (ควรระวัง)', desc: 'ดาวร้อนรน กิจการอาจติดขัด เลี่ยงการลงเสาเอกสร้างบ้าน' },
    { zh: '张月鹿', nameTh: 'เตีย (กวางดาวจันทรา)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวมิ่งมงคล งานมงคลสมรส บุตรบริวารนำความสุขมาให้' },
    { zh: '翼火蛇', nameTh: 'เอ็ก (งูเพลิง)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '凶 (ควรระวัง)', desc: 'ดาวปีกหัก ระวังอุบัติเหตุและคดีความทางกฎหมาย' },
    { zh: '轸水蚓', nameTh: 'จิ๋น (ไส้เดือนวารี)', animal: 'หงส์เพลิง', dir: 'ทิศใต้', auspice: '吉 (มงคลยิ่ง)', desc: 'ดาวรถม้าเศรษฐี เดินทางไกลปลอดภัย โชคลาภเดินทางมาถึง' }
  ];

  // 12 Shichen Hours (24-hour cycle)
  const SHICHEN_TABLE = [
    { idx: 0, zh: '子时', py: 'Zi', nameTh: 'ยาม Zi (ชวด)', timeRange: '23:00 - 01:00', startH: 23, endH: 1 },
    { idx: 1, zh: '丑时', py: 'Chou', nameTh: 'ยาม Chou (ฉลู)', timeRange: '01:00 - 03:00', startH: 1, endH: 3 },
    { idx: 2, zh: '寅时', py: 'Yin', nameTh: 'ยาม Yin (ขาล)', timeRange: '03:00 - 05:00', startH: 3, endH: 5 },
    { idx: 3, zh: '卯时', py: 'Mao', nameTh: 'ยาม Mao (เถาะ)', timeRange: '05:00 - 07:00', startH: 5, endH: 7 },
    { idx: 4, zh: '辰时', py: 'Chen', nameTh: 'ยาม Chen (มะโรง)', timeRange: '07:00 - 09:00', startH: 7, endH: 9 },
    { idx: 5, zh: '巳时', py: 'Si', nameTh: 'ยาม Si (มะเส็ง)', timeRange: '09:00 - 11:00', startH: 9, endH: 11 },
    { idx: 6, zh: '午时', py: 'Wu', nameTh: 'ยาม Wu (มะเมีย)', timeRange: '11:00 - 13:00', startH: 11, endH: 13 },
    { idx: 7, zh: '未时', py: 'Wei', nameTh: 'ยาม Wei (มะแม)', timeRange: '13:00 - 15:00', startH: 13, endH: 15 },
    { idx: 8, zh: '申时', py: 'Shen', nameTh: 'ยาม Shen (วอก)', timeRange: '15:00 - 17:00', startH: 15, endH: 17 },
    { idx: 9, zh: '酉时', py: 'You', nameTh: 'ยาม You (ระกา)', timeRange: '17:00 - 19:00', startH: 17, endH: 19 },
    { idx: 10, zh: '戌时', py: 'Xu', nameTh: 'ยาม Xu (จอ)', timeRange: '19:00 - 21:00', startH: 19, endH: 21 },
    { idx: 11, zh: '亥时', py: 'Hai', nameTh: 'ยาม Hai (กุน)', timeRange: '21:00 - 23:00', startH: 21, endH: 23 }
  ];

  // 12 Deities of the Hours (黄道六吉神 vs 黑道六凶神 — Ming Li & Classical Tong Shu)
  const HOUR_DEITIES = [
    {
      zh: '青龙', en: 'Green Dragon', th: 'มังกรเขียว (青龙)', type: '吉', quality: 'มงคลยิ่ง', badge: 'hour-great',
      desc: 'ยามมังกรเขียว (หวงเต้า) มงคลสูงสุด เหมาะกับการเซ็นสัญญา เปิดธุรกิจ ประชุม และเริ่มต้นสิ่งใหม่',
      goodActs: ['เซ็นสัญญา', 'เปิดธุรกิจ', 'ประชุมเจรจา', 'เริ่มโปรเจกต์ใหม่', 'งานมงคล/แต่งงาน'],
      badActs: []
    },
    {
      zh: '明堂', en: 'Bright Hall', th: 'ตำหนักสว่าง (明堂)', type: '吉', quality: 'มงคลยิ่ง', badge: 'hour-great',
      desc: 'ยามตำหนักสว่าง (หวงเต้า) เหมาะกับการพบผู้ใหญ่ ขอความช่วยเหลือ นำเสนองาน และเจรจาธุรกิจ',
      goodActs: ['ขอความช่วยเหลือจากผู้ใหญ่', 'ประชุมเจรจา', 'นำเสนองาน', 'เซ็นสัญญา'],
      badActs: []
    },
    {
      zh: '天刑', en: 'Heavenly Punishment', th: 'ทัณฑ์สวรรค์ (天刑)', type: '凶', quality: 'ควรระวัง', badge: 'hour-danger',
      desc: 'ยามทัณฑ์สวรรค์ (เฮยเต้า) ระวังข้อพิพาท เอกสารสัญญา กฎหมาย หรือความตึงเครียด ไม่เหมาะเรื่องคดีความ',
      goodActs: [],
      badActs: ['ขึ้นศาล/คดีความ', 'เซ็นสัญญาที่มีความเสี่ยง', 'โต้เถียงเรื่องผลประโยชน์']
    },
    {
      zh: '朱雀', en: 'Red Phoenix', th: 'หงส์แดง (朱雀)', type: '凶', quality: 'ควรระวัง', badge: 'hour-danger',
      desc: 'ยามหงส์แดง (เฮยเต้า) ระวังการโต้แย้ง นินทา ปากเสียง ไม่เหมาะกับการเจรจา เซ็นสัญญา แต่งงาน หรือคดีความ',
      goodActs: [],
      badActs: ['แต่งงาน/สู่ขอ', 'เซ็นสัญญา', 'เจรจาข้อพิพาท/คดีความ', 'เปิดธุรกิจ']
    },
    {
      zh: '金匮', en: 'Golden Lock', th: 'คลังทองสมบัติ (金匮)', type: '吉', quality: 'มงคลยิ่ง', badge: 'hour-great',
      desc: 'ยามคลังทองสมบัติ (หวงเต้า) มงคลด้านการเงิน การลงทุน เปิดบัญชี ค้าขาย เก็บทรัพย์ และซื้ออสังหาฯ',
      goodActs: ['ลงทุน/ธุรกรรมการเงิน', 'ซื้ออสังหาฯ', 'เปิดธุรกิจ', 'เซ็นสัญญา', 'เก็บทรัพย์/เปิดบัญชี'],
      badActs: []
    },
    {
      zh: '天德', en: 'Heavenly Virtue', th: 'บารมีฟ้า (天德)', type: '吉', quality: 'มงคลยิ่ง', badge: 'hour-great',
      desc: 'ยามบารมีฟ้า (หวงเต้า) ดาวคุณธรรมคุ้มครอง ช่วยคลี่คลายปัญหา เหมาะขอความช่วยเหลือและทำบุญ',
      goodActs: ['ขอความช่วยเหลือ', 'ทำบุญ/ไหว้พระ', 'เจรจาไกล่เกลี่ย', 'เซ็นสัญญา'],
      badActs: []
    },
    {
      zh: '白虎', en: 'White Tiger', th: 'เสือขาว (白虎)', type: '凶', quality: 'ควรระวัง', badge: 'hour-danger',
      desc: 'ยามเสือขาว (เฮยเต้า) ไม่เหมาะกับการผ่าตัด หัตถการทางการแพทย์ หรือกิจกรรมที่เสี่ยงอุบัติเหตุและบาดเจ็บ',
      goodActs: [],
      badActs: ['ผ่าตัด/ทำหัตถการทางการแพทย์', 'กิจกรรมเสี่ยงอุบัติเหตุ/ของมีคม']
    },
    {
      zh: '玉堂', en: 'Nephrite Palace', th: 'ตำหนักหยก (玉堂)', type: '吉', quality: 'มงคลยิ่ง', badge: 'hour-great',
      desc: 'ยามตำหนักหยก (หวงเต้า) เหมาะกับการซื้ออสังหาฯ/ทรัพย์สินมีค่า ธุรกรรมการเงิน เซ็นสัญญา และแก้ปัญหาการเงิน',
      goodActs: ['ซื้ออสังหาฯ/ทรัพย์สิน', 'ลงทุน/แก้ปัญหาการเงิน', 'เซ็นสัญญา', 'ประชุมเจรจา', 'เปิดธุรกิจ'],
      badActs: []
    },
    {
      zh: '天牢', en: 'Heavenly Prison', th: 'คุกสวรรค์ (天牢)', type: '凶', quality: 'ควรระวัง', badge: 'hour-danger',
      desc: 'ยามคุกสวรรค์ (เฮยเต้า) พลังงานอึดอัด ติดขัด ล่าช้า ไม่เหมาะกับการเริ่มต้นสิ่งใหม่หรือยื่นเอกสารสำคัญ',
      goodActs: [],
      badActs: ['เปิดธุรกิจ', 'เซ็นสัญญา', 'เริ่มโครงการใหม่', 'เดินทางไกล']
    },
    {
      zh: '玄武', en: 'Black Tortoise', th: 'เต่าดำ (玄武)', type: '凶', quality: 'ควรระวัง', badge: 'hour-danger',
      desc: 'ยามเต่าดำ (เฮยเต้า) ดาวแห่งความลวงตาและการสูญเสีย ระวังถูกหลอกลวง เอกสารผิดพลาด หรือทรัพย์สินสูญหาย',
      goodActs: [],
      badActs: ['โอนเงิน/ลงทุนก้อนใหญ่', 'เซ็นสัญญาสำคัญ', 'ไว้ใจคนแปลกหน้า']
    },
    {
      zh: '司命', en: 'Life Governor', th: 'เทพคุมชะตา (司命)', type: '吉', quality: 'มงคลยิ่ง', badge: 'hour-great',
      desc: 'ยามเทพคุมชะตา (หวงเต้า) มงคลด้านตำแหน่งหน้าที่ การติดต่อราชการ เจรจาการค้า และแก้ปัญหาการเงิน',
      goodActs: ['ติดต่อราชการ/ผู้ใหญ่', 'ประชุมเจรจา', 'ลงทุน/แก้ปัญหาการเงิน', 'เซ็นสัญญา', 'เปิดธุรกิจ'],
      badActs: []
    },
    {
      zh: '勾陈', en: 'Grappling Hook', th: 'ตะขอเกี่ยวพัน (勾陈)', type: '凶', quality: 'ควรระวัง', badge: 'hour-danger',
      desc: 'ยามตะขอเกี่ยวพัน (เฮยเต้า) งานยืดเยื้อติดขัด ไม่เหมาะกับการแต่งงาน การค้าขาย และการเซ็นสัญญา',
      goodActs: [],
      badActs: ['แต่งงาน/สู่ขอ', 'ลงทุน/ค้าขายใหญ่', 'เซ็นสัญญา', 'เปิดธุรกิจ']
    }
  ];

  // Starting index of 青龙 (Qing Long) in the 12 Shichens based on Day Branch:
  // 子/午 -> 申(8), 丑/未 -> 戌(10), 寅/申 -> 子(0), 卯/酉 -> 寅(2), 辰/戌 -> 辰(4), 巳/亥 -> 午(6)
  const DAY_BRANCH_QINGLONG_START = {
    0: 8, 6: 8,  // 子, 午
    1: 10, 7: 10, // 丑, 未
    2: 0, 8: 0,  // 寅, 申
    3: 2, 9: 2,  // 卯, 酉
    4: 4, 10: 4, // 辰, 戌
    5: 6, 11: 6  // 巳, 亥
  };

  // Classical Tong Shu Hourly Star Lookup Tables (Ming Li / Chinese Metasoft standard)
  // 1. 天乙贵人时 (Heavenly Nobleman Hour) by Day Stem
  const NOBLEMAN_HOUR_MAP = {
    0: [1, 7], 4: [1, 7], 6: [1, 7], // 甲 戊 庚 -> 丑 未
    1: [0, 8], 5: [0, 8],            // 乙 己 -> 子 申
    2: [11, 9], 3: [11, 9],          // 丙 丁 -> 亥 酉
    7: [2, 6],                       // 辛 -> 寅 午
    8: [3, 5], 9: [3, 5]             // 壬 癸 -> 卯 巳
  };
  // 2. 禄神时 (Prosperity / Lu Shen Hour) by Day Stem
  const LU_SHEN_HOUR_MAP = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  // 3. 驿马时 (Messenger / Traveling Horse Hour) by Day Branch
  const TRAVEL_HORSE_HOUR_MAP = {
    0: 2, 4: 2, 8: 2,   // 申子辰 -> 寅
    2: 8, 6: 8, 10: 8,  // 寅午戌 -> 申
    1: 11, 5: 11, 9: 11,// 巳酉丑 -> 亥
    3: 5, 7: 5, 11: 5   // 亥卯未 -> 巳
  };
  // 4. 截路空亡 (Void of Roads / Road Block Hour) by Day Stem % 5
  const ROAD_VOID_HOUR_MAP = {
    0: [8, 9], // 甲己 -> 申酉
    1: [6, 7], // 乙庚 -> 午未
    2: [4, 5], // 丙辛 -> 辰巳
    3: [2, 3], // 丁壬 -> 寅卯
    4: [0, 1]  // 戊癸 -> 子丑
  };
  // 5. 喜神时 (Happy Spirit Hour) by Day Stem % 5 (Traditional 喜神 branch)
  const HAPPY_SPIRIT_HOUR_MAP = {
    0: [2],  // 甲己 -> 寅 (Northeast)
    1: [10], // 乙庚 -> 戌 (Northwest)
    2: [7],  // 丙辛 -> 未 (Southwest)
    3: [6],  // 丁壬 -> 午 (South)
    4: [4]   // 戊癸 -> 辰 (Southeast)
  };
  // 6. Branch Relations: Six Harmony, Three Harmony, Six Harm, Punishment
  const SIX_HARMONY_IDX = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  const THREE_HARMONY_GROUPS = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  const SIX_HARM_IDX = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
  const PUNISHMENT_MAP = {
    0: [3], 3: [0],               // 子卯刑
    2: [5, 8], 5: [2, 8], 8: [2, 5], // 寅巳申三刑
    1: [7, 10], 7: [1, 10], 10: [1, 7], // 丑未戌三刑
    4: [4], 6: [6], 9: [9], 11: [11] // 自刑
  };
  // 7. Yang & Yin Nobleman split (阳贵人 / 阴贵人) + Rising Nobleman (进阳贵 / 进阴贵) by Day Stem
  const YANG_YIN_NOBLE_MAP = {
    0: { yang: 7, yin: 1 },  // 甲: Yang=未, Yin=丑
    1: { yang: 8, yin: 0 },  // 乙: Yang=申, Yin=子
    2: { yang: 9, yin: 11 }, // 丙: Yang=酉, Yin=亥
    3: { yang: 11, yin: 9 }, // 丁: Yang=亥, Yin=酉
    4: { yang: 1, yin: 7 },  // 戊: Yang=丑, Yin=未
    5: { yang: 0, yin: 8 },  // 己: Yang=子, Yin=申
    6: { yang: 1, yin: 7 },  // 庚: Yang=丑, Yin=未
    7: { yang: 2, yin: 6 },  // 辛: Yang=寅, Yin=午
    8: { yang: 3, yin: 5 },  // 壬: Yang=卯, Yin=巳
    9: { yang: 5, yin: 3 }   // 癸: Yang=巳, Yin=卯
  };
  // 8. 天官贵人 (Heavenly Officer / Direct Officer Branch) by Day Stem
  const HEAVENLY_OFFICER_MAP = [9, 8, 0, 11, 3, 2, 6, 5, 1, 10]; // 甲酉 乙申 丙子 丁亥 戊卯 己寅 庚午 辛巳 壬丑 癸戌
  // 9. 长生 / 福星时 (Fortunate / Birth Hour) by Day Stem
  const FORTUNATE_HOUR_MAP = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; // 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯
  // 10. 天干相冲 (Heavenly Stem Clash Hour: 甲庚, 乙辛, 丙壬, 丁癸)
  const STEM_CLASH_MAP = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3 };

  // 11. Classical Three Killings (三煞 — 劫煞 Robbery Sha / 灾煞 Disaster Sha / 岁煞 Sha) by Year/Month Branch
  const THREE_KILLINGS_BY_BRANCH = {
    2: { robbery: 11, disaster: 0, sha: 1 },  6: { robbery: 11, disaster: 0, sha: 1 }, 10: { robbery: 11, disaster: 0, sha: 1 }, // 寅午戌 -> 亥子丑
    8: { robbery: 5, disaster: 6, sha: 7 },   0: { robbery: 5, disaster: 6, sha: 7 },  4: { robbery: 5, disaster: 6, sha: 7 },  // 申子辰 -> 巳午未
    11: { robbery: 8, disaster: 9, sha: 10 }, 3: { robbery: 8, disaster: 9, sha: 10 }, 7: { robbery: 8, disaster: 9, sha: 10 }, // 亥卯未 -> 申酉戌
    5: { robbery: 2, disaster: 3, sha: 4 },   9: { robbery: 2, disaster: 3, sha: 4 },  1: { robbery: 2, disaster: 3, sha: 4 }   // 巳酉丑 -> 寅卯辰
  };

  // 12. Monthly Calendar Activity Icon Dictionary (Ming Li Icon System — 100% Real-Calculation Driven)
  const CAL_ACTIVITY_ICONS = {
    contract:   { icon: 'fa-file-signature',  label: 'เซ็นสัญญา / ตกลงข้อสัญญา' },
    business:   { icon: 'fa-store',           label: 'เปิดธุรกิจ / เปิดร้าน / เปิดตัว' },
    finance:    { icon: 'fa-sack-dollar',     label: 'ลงทุน / ธุรกรรมการเงิน / เก็บทรัพย์' },
    meeting:    { icon: 'fa-people-group',    label: 'ประชุมเจรจา / พบผู้ใหญ่ / พันธมิตร' },
    love:       { icon: 'fa-heart',           label: 'นัดเดท / ความรัก / เสริมเสน่ห์' },
    wedding:    { icon: 'fa-ring',            label: 'แต่งงาน / หมั้นหมาย / สู่ขอ' },
    travel:     { icon: 'fa-plane-departure', label: 'เดินทางไกล / ท่องเที่ยว' },
    property:   { icon: 'fa-house-chimney',   label: 'ซื้อบ้าน-ที่ดิน / ย้ายเข้าบ้านใหม่' },
    renovation: { icon: 'fa-hammer',          label: 'ซ่อมแซม / ต่อเติม / ปรับฮวงจุ้ย' },
    demolish:   { icon: 'fa-trowel-bricks',   label: 'รื้อถอน / ขุดเจาะ / ตัดแต่ง' },
    medical:    { icon: 'fa-suitcase-medical',label: 'รักษาโรค / พบแพทย์ / ผ่าตัด' },
    study:      { icon: 'fa-book-open',       label: 'การศึกษา / เริ่มเรียน / สอบ' },
    prayer:     { icon: 'fa-hands-praying',   label: 'ทำบุญ / ไหว้พระ / สะเดาะเคราะห์' },
    lawsuit:    { icon: 'fa-scale-balanced',  label: 'ขึ้นศาล / คดีความ / ฟ้องร้อง' },
    funeral:    { icon: 'fa-cross',           label: 'งานอวมงคล / ฌาปนกิจ' },
    rest:       { icon: 'fa-umbrella-beach',  label: 'พักผ่อน / เก็บตัว / วางแผนเงียบๆ' }
  };

  // Authentic Classical 12 Day Officer -> Activity Icons Base Mapping (建除十二神)
  const OFFICER_ACTIVITY_ICONS = {
    0:  { good: ['business', 'contract', 'meeting', 'travel', 'study', 'prayer'], bad: ['demolish', 'renovation', 'funeral'] }, // 建 Establish
    1:  { good: ['medical', 'prayer', 'renovation', 'demolish', 'rest'], bad: ['wedding', 'contract', 'business', 'finance'] }, // 除 Remove
    2:  { good: ['finance', 'business', 'wedding', 'contract', 'meeting', 'property', 'prayer'], bad: ['lawsuit', 'medical', 'funeral'] }, // 滿 Full
    3:  { good: ['meeting', 'love', 'travel', 'wedding', 'renovation', 'prayer'], bad: ['lawsuit', 'funeral', 'demolish'] }, // 平 Balance
    4:  { good: ['contract', 'wedding', 'property', 'business', 'meeting', 'finance', 'study'], bad: ['lawsuit', 'medical', 'travel'] }, // 定 Settle
    5:  { good: ['contract', 'prayer', 'study', 'meeting', 'renovation'], bad: ['property', 'business', 'travel'] }, // 執 Initiate
    6:  { good: ['demolish', 'medical', 'prayer'], bad: ['wedding', 'business', 'contract', 'finance', 'property', 'travel', 'meeting'], severe: true }, // 破 Destruction
    7:  { good: ['prayer', 'rest', 'medical'], bad: ['travel', 'renovation', 'business', 'wedding', 'finance'] }, // 危 Danger
    8:  { good: ['business', 'contract', 'wedding', 'finance', 'property', 'travel', 'meeting', 'study', 'medical'], bad: ['lawsuit', 'funeral'] }, // 成 Success
    9:  { good: ['finance', 'property', 'contract', 'business', 'study', 'prayer'], bad: ['funeral', 'medical', 'travel'] }, // 收 Receive
    10: { good: ['business', 'contract', 'wedding', 'property', 'travel', 'meeting', 'study', 'finance'], bad: ['funeral', 'demolish'] }, // 開 Open
    11: { good: ['rest', 'prayer', 'demolish'], bad: ['business', 'wedding', 'contract', 'meeting', 'medical'], severe: true } // 閉 Close
  };

  // 24 Solar Terms (节气) Approximations
  const SOLAR_TERMS = [
    { name: '小寒 (เสี่ยวหาน - หนาวน้อย)', m: 1, d: 6 },
    { name: '大寒 (ต้าหาน - หนาวใหญ่)', m: 1, d: 20 },
    { name: '立春 (หลี่ชุน - เริ่มต้นฤดูใบไม้ผลิ)', m: 2, d: 4 },
    { name: '雨水 (ยวี่สุ่ย - ฝนพรำเบิกฟ้า)', m: 2, d: 19 },
    { name: '惊蛰 (จิงเจ๋อ - แมลงตื่นจำศีล)', m: 3, d: 6 },
    { name: '春分 (ชุนเฟิน - ราตรีทิวาเสมอภาค)', m: 3, d: 21 },
    { name: '清明 (เช็งเม้ง - ฟ้าสว่างสดใส)', m: 4, d: 5 },
    { name: '谷雨 (กู๋ยวี่ - ฝนหล่อเลี้ยงธัญพืช)', m: 4, d: 20 },
    { name: '立夏 (หลี่เซี่ย - ย่างเข้าคิมหันต์)', m: 5, d: 6 },
    { name: '小满 (เสี่ยวหม่าน - รวงข้าวเริ่มเต็ม)', m: 5, d: 21 },
    { name: '芒种 (หมังจ้ง - เก็บเกี่ยวเพาะหว่าน)', m: 6, d: 6 },
    { name: '夏至 (เซี่ยจื้อ - กลางวันยาวนานที่สุด)', m: 6, d: 21 },
    { name: '小暑 (เสี่ยวสู่ - ร้อนน้อย)', m: 7, d: 7 },
    { name: '大暑 (ต้าสู่ - ร้อนยิ่งยวด)', m: 7, d: 23 },
    { name: '立秋 (หลี่ชิว - สารทใบไม้ร่วงเริ่ม)', m: 8, d: 8 },
    { name: '处暑 (ชู่สู่ - คลายไอร้อน)', m: 8, d: 23 },
    { name: '白露 (ไป๋ลู่ - น้ำค้างขาวต้องลม)', m: 9, d: 8 },
    { name: '秋分 (ชิวเฟิน - กลางวันกลางคืนเท่ากัน)', m: 9, d: 23 },
    { name: '寒露 (หานลู่ - ลมหนาวน้ำค้างเย็น)', m: 10, d: 8 },
    { name: '霜降 (ซวงเจี้ยง - เหมยขาบเกล็ดน้ำค้างแข็ง)', m: 10, d: 23 },
    { name: '立冬 (หลี่ตง - เริ่มต้นเหมันตฤดู)', m: 11, d: 7 },
    { name: '小雪 (เสี่ยวเสวี่ย - หิมะแรกโปรย)', m: 11, d: 22 },
    { name: '大雪 (ต้าเสวี่ย - หิมะตกหนัก)', m: 12, d: 7 },
    { name: '冬至 (ตงจื้อ - ตะวันอ้อมข้าว/ราตรียาวนาน)', m: 12, d: 22 }
  ];

  // Auspicious Finder Purpose Presets
  const PURPOSE_PRESETS = {
    opening: {
      id: 'opening',
      title: '🏪 เปิดร้าน / เปิดธุรกิจ / เริ่มค้าขาย',
      icon: 'fa-store',
      favOfficers: [8, 10, 2, 0], // 成, 开, 满, 建
      boostBranches: [4, 5, 6, 8, 9], // 辰, 巳, 午, 申, 酉 (Dragon, Snake, Horse, Monkey, Rooster)
      desc: 'เน้นวันแห่งความมั่งคั่ง ประตูฟ้าเปิดทาง และมีเทพการค้าสถิต'
    },
    wedding: {
      id: 'wedding',
      title: '💍 มงคลสมรส / สู่ขอ / จดทะเบียน',
      icon: 'fa-ring',
      favOfficers: [8, 4, 10, 2], // 成, 定, 开, 满
      boostBranches: [3, 4, 6, 7], // 卯, 辰, 午, 未
      desc: 'เน้นวันแห่งความมั่นคงยั่งยืน ความรักหวานชื่น ไร้พลังปะทะ'
    },
    moving: {
      id: 'moving',
      title: '🏡 ขึ้นบ้านใหม่ / ย้ายที่อยู่ / ลงเสาเอก',
      icon: 'fa-house-chimney',
      favOfficers: [8, 10, 4, 0], // 成, 开, 定, 建
      boostBranches: [1, 4, 7, 10], // 丑, 辰, 未, 戌 (Earth branches for stability)
      desc: 'เน้นวันธาตุดินมั่นคง อยู่เย็นเป็นสุข ไร้ลมร้ายมารบกวน'
    },
    car: {
      id: 'car',
      title: '🚗 ออกรถใหม่ / รับยานพาหนะ',
      icon: 'fa-car-side',
      favOfficers: [8, 10, 2, 4], // 成, 开, 满, 定
      boostBranches: [2, 6, 8], // 寅, 午, 申 (Fast, energetic, powerful)
      desc: 'เน้นความปลอดภัย เดินทางแคล้วคลาด เสริมอำนาจบารมี'
    },
    signing: {
      id: 'signing',
      title: '✍️ เซ็นสัญญา / เจรจาการค้า / ลงทุน',
      icon: 'fa-file-signature',
      favOfficers: [4, 8, 9, 2], // 定, 成, 收, 满
      boostBranches: [4, 8, 9, 11], // 辰, 申, 酉, 亥
      desc: 'เน้นสัญญาเหนียวแน่น ผลประโยชน์งอกเงย ไร้ข้อพิพาท'
    },
    blessing: {
      id: 'blessing',
      title: '🧧 ไหว้พระ / สะเดาะเคราะห์ / ไหว้ขอพรเทพ',
      icon: 'fa-hands-praying',
      favOfficers: [1, 7, 8, 0], // 除, 危, 成, 建
      boostBranches: [0, 2, 4, 6, 8, 10],
      desc: 'เน้นการเปิดรับพุทธบารมี ปัดเป่าสิ่งตกค้าง สบายใจร่มเย็น'
    }
  };

  // Month Hanzi Map
  const LUNAR_MONTH_MAP = {
    '正': 1, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
    '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '十一': 11, '十二': 12,
    '冬': 11, '腊': 12
  };

  // ==========================================================================
  // 2. CORE CALCULATION ENGINE
  // ==========================================================================

  // Shared Astronomical Solar Term (12 節氣) Calculator — Jean Meeus Formula
  function getSolarJieDate(yr, mIdx) {
    const targetLon = ((mIdx * 30) + 285) % 360;
    const approxDays = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];
    let jd = Date.UTC(yr, mIdx, approxDays[mIdx], 12, 0, 0) / 86400000 + 2440587.5;
    for (let k = 0; k < 6; k++) {
      const T = (jd - 2451545.0) / 36525.0;
      const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
      const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI / 180;
      const C = (1.914602 - 0.004817 * T) * Math.sin(M) +
        (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
        0.000289 * Math.sin(3 * M);
      const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
      const lon = (L0 + C - 0.00569 - 0.00478 * Math.sin(omega) + 3600) % 360;
      let diff = targetLon - lon;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      jd += diff / 0.9856;
    }
    return new Date((jd - 2440587.5) * 86400000);
  }

  const TongShuEngine = {
    /**
     * Compute comprehensive Chinese Almanac info for any JavaScript Date
     */
    calculate: function (targetDate) {
      const date = targetDate instanceof Date ? targetDate : new Date(targetDate);
      const year = date.getFullYear();
      const month = date.getMonth(); // 0-indexed
      const day = date.getDate();

      // 1. Julian Day Difference from reference epoch (2000-01-01 was 戊午 Wu-Wu, 60-cycle index 54)
      const baseUTC = Date.UTC(2000, 0, 1);
      const targetUTC = Date.UTC(year, month, day);
      const diffDays = Math.round((targetUTC - baseUTC) / 86400000);

      // Day GanZhi (Cycle 0-59)
      const dayCycle = ((54 + diffDays) % 60 + 60) % 60;
      const dayStemIdx = dayCycle % 10;
      const dayBranchIdx = dayCycle % 12;

      const dayStem = STEMS[dayStemIdx];
      const dayBranch = BRANCHES[dayBranchIdx];
      const dayGanZhi = dayStem.zh + dayBranch.zh;
      const naYin = NAYIN_60[dayCycle];

      // 2. Native Intl Chinese Calendar Lunar Date
      let lunarYearName = '';
      let lunarMonthNum = 1;
      let lunarDayNum = 1;
      let isLeapMonth = false;

      try {
        const parts = new Intl.DateTimeFormat('zh-u-ca-chinese', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }).formatToParts(date);

        for (const p of parts) {
          if (p.type === 'year') {
            lunarYearName = p.value;
          } else if (p.type === 'month') {
            const val = p.value;
            isLeapMonth = val.includes('闰') || val.includes('閏');
            const clean = val.replace(/[闰閏月]/g, '').trim();
            lunarMonthNum = LUNAR_MONTH_MAP[clean] || parseInt(clean) || 1;
          } else if (p.type === 'day') {
            lunarDayNum = parseInt(p.value) || 1;
          }
        }
      } catch (err) {
        console.warn('Intl Chinese calendar fallback used:', err);
      }

      // Lunar Day Name in Thai / Chinese
      let lunarDayName = `ค่ำที่ ${lunarDayNum}`;
      if (lunarDayNum === 1) lunarDayName = 'วันชิวอิก (初一) - ขึ้น 1 ค่ำ';
      else if (lunarDayNum === 2) lunarDayName = 'วันชิวหยี (初二) - ขึ้น 2 ค่ำ';
      else if (lunarDayNum === 15) lunarDayName = 'วันจับโหงว (十五) - วันพระจีน/เพ็ญ 15 ค่ำ';

      const lunarDateString = `农历${isLeapMonth ? '闰' : ''}${lunarMonthNum}月${lunarDayNum < 10 ? '初' + lunarDayNum : lunarDayNum}日 (${lunarDayName})`;

      // 3. Solar Year Pillar & Solar Month Pillar (ใช้สูตรดาราศาสตร์ Jean Meeus แม่นยำระดับนาที)
      // Use noon Bangkok time (UTC+7 -> 05:00 UTC) for daily solar term boundary comparison
      const dayNoonUTC = new Date(Date.UTC(year, month, day, 5, 0, 0));
      const lichunDate = getSolarJieDate(year, 1);
      const baziYear = dayNoonUTC < lichunDate ? (year - 1) : year;
      const yearStemIdx = ((baziYear - 4) % 10 + 10) % 10;
      const yearBranchIdx = ((baziYear - 4) % 12 + 12) % 12;
      const yearStem = STEMS[yearStemIdx];
      const yearBranch = BRANCHES[yearBranchIdx];
      const yearGanZhi = yearStem.zh + yearBranch.zh;

      // Exact Solar Month Branch from astronomical Jieqi boundary of this month
      const curMonthJie = getSolarJieDate(year, month);
      let solarMonthIdx = month; // 0=Jan..11=Dec
      if (dayNoonUTC < curMonthJie) {
        solarMonthIdx = (month + 11) % 12;
      }
      // Map solarMonthIdx (1=Feb -> 寅=2, 2=Mar -> 卯=3, ..., 10=Nov -> 亥=11, 11=Dec -> 子=0, 0=Jan -> 丑=1)
      const monthBranchIdx = (solarMonthIdx + 1) % 12;
      // Five Tigers Escape (五虎遁) for Month Stem: 甲己->丙寅(2), 乙庚->戊寅(4), 丙辛->庚寅(6), 丁壬->壬寅(8), 戊癸->甲寅(0)
      const yinMonthOffset = (monthBranchIdx - 2 + 12) % 12;
      const monthStemIdx = (((yearStemIdx % 5) * 2 + 2) + yinMonthOffset) % 10;
      const monthStem = STEMS[monthStemIdx];
      const monthBranch = BRANCHES[monthBranchIdx];
      const monthGanZhi = monthStem.zh + monthBranch.zh;

      // 12 Day Officer Index: (DayBranch - MonthBranch + 12) % 12
      const officerIdx = (dayBranchIdx - monthBranchIdx + 12) % 12;
      const officer = DAY_OFFICERS[officerIdx];

      // 4. 28 Lunar Mansion (二十八宿)
      // Cycle starts with offset 16 from 2000-01-01 (giving 柳宿 at 2026-10-10)
      const mansionIdx = ((diffDays + 16) % 28 + 28) % 28;
      const mansion = MANSIONS_28[mansionIdx];

      // 5. 24 Solar Term (Current or Nearest)
      let currentSolarTerm = SOLAR_TERMS[0];
      const mPlus1 = month + 1;
      for (let i = SOLAR_TERMS.length - 1; i >= 0; i--) {
        const st = SOLAR_TERMS[i];
        if (mPlus1 > st.m || (mPlus1 === st.m && day >= st.d)) {
          currentSolarTerm = st;
          break;
        }
      }

      // 6. Auspicious Directions (ทิศมงคล)
      // 喜神 (Xi Shen - Joy/Love): by Day Stem
      const xiShenMap = ['ตะวันออกเฉียงเหนือ', 'ตะวันตกเฉียงเหนือ', 'ตะวันตกเฉียงใต้', 'ทิศใต้', 'ตะวันออกเฉียงใต้', 'ตะวันออกเฉียงเหนือ', 'ตะวันตกเฉียงเหนือ', 'ตะวันตกเฉียงใต้', 'ทิศใต้', 'ตะวันออกเฉียงใต้'];
      const xiShenDir = xiShenMap[dayStemIdx];

      // 财神 (Cai Shen - Wealth): by Day Stem
      const caiShenMap = ['ตะวันออกเฉียงใต้', 'ตะวันออกเฉียงใต้', 'ทิศตะวันตก', 'ทิศตะวันตก', 'ทิศเหนือ', 'ทิศใต้', 'ทิศตะวันออก', 'ทิศตะวันออก', 'ทิศใต้', 'ทิศเหนือ'];
      const caiShenDir = caiShenMap[dayStemIdx];

      // 贵神 (Gui Shen - Noble Benefactor): by Day Stem
      const guiShenMap = ['ตะวันออกเฉียงเหนือ & ตะวันตกเฉียงใต้', 'ทิศเหนือ & ตะวันตกเฉียงใต้', 'ตะวันตกเฉียงเหนือ & ทิศตะวันตก', 'ตะวันตกเฉียงเหนือ & ทิศตะวันตก', 'ตะวันออกเฉียงเหนือ & ตะวันตกเฉียงใต้', 'ทิศเหนือ & ตะวันตกเฉียงใต้', 'ตะวันออกเฉียงเหนือ & ทิศใต้', 'ตะวันออกเฉียงเหนือ & ทิศใต้', 'ทิศตะวันออก & ตะวันออกเฉียงใต้', 'ทิศตะวันออก & ตะวันออกเฉียงใต้'];
      const guiShenDir = guiShenMap[dayStemIdx];

      // Clash Zodiac & Inauspicious Sha Direction
      const clashZodiac = dayBranch.clashTh;
      const shaDir = dayBranch.shaDir;

      // 7. Classical Day 12 Value Deity (十二值神: 黄道六吉神 vs 黑道六凶神)
      // Rhyme: 子午临申地，丑未戌中寻，寅申居子位，卯酉寅上真，辰戌龙位上，巳亥午中分 (Month Branch -> Day Branch)
      const dayQingLongStart = DAY_BRANCH_QINGLONG_START[monthBranchIdx];
      const dayValueDeityIdx = (dayBranchIdx - dayQingLongStart + 12) % 12;
      const dayValueDeity = HOUR_DEITIES[dayValueDeityIdx];
      const isClassicHuangDao = dayValueDeity.type === '吉';

      // 8. 12 Hourly Fortunes (Ming Li & Chinese Metasoft Clock Description — 12 ชั่วยามละเอียด)
      const qingLongStart = DAY_BRANCH_QINGLONG_START[dayBranchIdx];
      const nowH = new Date().getHours();
      const nowDate = new Date();
      const isViewingToday = (
        year === nowDate.getFullYear() &&
        month === nowDate.getMonth() &&
        day === nowDate.getDate()
      );

      // Day Xun Kong / Empty Hour branches (日空亡)
      const xunStartBranch = (dayBranchIdx - dayStemIdx + 12) % 12;
      const dayVoidBranches = [(xunStartBranch + 10) % 12, (xunStartBranch + 11) % 12];
      // Road Block Void branches (截路空亡)
      const roadVoidBranches = ROAD_VOID_HOUR_MAP[dayStemIdx % 5] || [];
      // Nobleman (Yang/Yin + Rising), Prosperity (Lu), Messenger Horse, Happy Spirit, Heavenly Officer, Fortunate Hour
      const noblemanBranches = NOBLEMAN_HOUR_MAP[dayStemIdx] || [];
      const yangYinNoble = YANG_YIN_NOBLE_MAP[dayStemIdx] || { yang: -1, yin: -1 };
      const risingYangBranch = yangYinNoble.yang >= 0 ? ((yangYinNoble.yang + 11) % 12) : -1;
      const risingYinBranch = yangYinNoble.yin >= 0 ? ((yangYinNoble.yin + 11) % 12) : -1;
      const luBranch = LU_SHEN_HOUR_MAP[dayStemIdx];
      const travelHorseBranch = TRAVEL_HORSE_HOUR_MAP[dayBranchIdx];
      const happySpiritBranches = HAPPY_SPIRIT_HOUR_MAP[dayStemIdx % 5] || [];
      const heavenlyOfficerBranch = HEAVENLY_OFFICER_MAP[dayStemIdx];
      const fortunateBranch = FORTUNATE_HOUR_MAP[dayStemIdx];

      const hours = SHICHEN_TABLE.map((sh, i) => {
        // Five Rats Escape (五鼠遁) for Hour Stem
        const hourStemIdx = ((dayStemIdx % 5) * 2 + i) % 10;
        const hourStem = STEMS[hourStemIdx];
        const hourBranch = BRANCHES[i];
        const hourGanZhi = hourStem.zh + hourBranch.zh;
        const pillarEn = `${hourStem.elEn} ${hourBranch.animalEn}`;
        const pillarTh = `${hourStem.elTh} · ${hourBranch.thShort}`;

        const deityOffset = (i - qingLongStart + 12) % 12;
        const deity = HOUR_DEITIES[deityOffset];

        // Evaluate all classical stars & day-hour interactions (Ming Li + Chinese Metasoft)
        const stars = [];
        const goodSet = new Set();
        const badSet = new Set();

        const isYearBreaker = ((i + 6) % 12) === yearBranchIdx;
        const isMonthBreaker = ((i + 6) % 12) === monthBranchIdx;
        const isDayBreaker = ((i + 6) % 12) === dayBranchIdx;
        const isFiveUnsuitable = hourStemIdx === ((dayStemIdx + 6) % 10); // 五不遇时 (7K controls DM)
        const isStemClash = STEM_CLASH_MAP[dayStemIdx] === hourStemIdx;   // 天干相冲
        const isEmptyHour = dayVoidBranches.includes(i);                  // 旬空 Group Emptiness
        const isRoadVoid = roadVoidBranches.includes(i);                  // 截路空亡 Road Emptiness
        const isNobleman = noblemanBranches.includes(i);
        const isYangNoble = i === yangYinNoble.yang;
        const isYinNoble = i === yangYinNoble.yin;
        const isRisingYang = i === risingYangBranch;
        const isRisingYin = i === risingYinBranch;
        const isHeavenlyDazzling = hourStemIdx === dayStemIdx;            // 天显/日干同气
        const isProsperity = i === luBranch;
        const isDayEstablish = i === dayBranchIdx;                        // 日建 Day Establish
        const isTravelHorse = i === travelHorseBranch;
        const isHappySpirit = happySpiritBranches.includes(i);
        const isHeavenlyOfficer = i === heavenlyOfficerBranch;
        const isFortunateHour = i === fortunateBranch;
        const isSixHarmony = SIX_HARMONY_IDX[dayBranchIdx] === i;
        const isThreeHarmony = THREE_HARMONY_GROUPS.some(g => g.includes(dayBranchIdx) && g.includes(i) && i !== dayBranchIdx);
        const isSixHarm = SIX_HARM_IDX[dayBranchIdx] === i;
        const isPunishment = (PUNISHMENT_MAP[dayBranchIdx] || []).includes(i);
        const isStemCombo = ((dayStemIdx + 5) % 10) === hourStemIdx;

        // --- NEGATIVE / CAUTION STARS ---
        if (isYearBreaker) {
          stars.push({
            type: 'bad',
            shortEn: 'Year Breaker',
            shortTh: 'ชงปี (岁破)',
            name: 'ยามชงปี (Year Breaker · 岁破时)',
            desc: 'กิ่งยามปะทะกับปีจรประจำปี ระวังอุปสรรคจากผู้ใหญ่หรือเรื่องใหญ่ระดับภาพรวม'
          });
          badSet.add('งานพิธีใหญ่/ขึ้นบ้านใหม่');
        }
        if (isMonthBreaker) {
          stars.push({
            type: 'bad',
            shortEn: 'Month Breaker',
            shortTh: 'ชงเดือน (月破)',
            name: 'ยามชงเดือน (Month Breaker · 月破时)',
            desc: 'กิ่งยามปะทะกับเดือนปัจจุบัน ไม่เหมาะกับการเปิดกิจการหรือวางแผนงานหลักระยะยาว'
          });
          badSet.add('เปิดธุรกิจ/วางแผนใหญ่');
        }
        if (isDayBreaker) {
          stars.push({
            type: 'bad',
            shortEn: 'Day Breaker',
            shortTh: 'ชงวัน (日破)',
            name: 'ยามชงวัน (Day Breaker · 日破时)',
            desc: 'พลังยามปะทะตรงข้ามกับพลังวัน ห้ามเลือกเวลานี้สำหรับกิจการสำคัญทุกชนิด'
          });
          badSet.add('ไม่เหมาะกับกิจการสำคัญทุกชนิด');
        }
        if (isFiveUnsuitable) {
          stars.push({
            type: 'bad',
            shortEn: '5 Not Meet Hour',
            shortTh: '5 ไม่สมหวัง (五不遇)',
            name: 'ยามต้องห้าม 5 ไม่สมหวัง (5 Not Meet Hour · 五不遇时)',
            desc: 'ราศีบนยามข่มดิถีวันโดยตรง พลังขัดแย้งกัน ไม่ควรใช้สำหรับเรื่องสำคัญหรือการตัดสินใจใหญ่'
          });
          badSet.add('ไม่เหมาะกับกิจการสำคัญทุกชนิด');
        }
        if (isStemClash) {
          stars.push({
            type: 'bad',
            shortEn: 'Stem Clash Hour',
            shortTh: 'ราศีบนชง (干冲)',
            name: 'ยามราศีบนชงวัน (Stem Clash Hour · 天干相冲)',
            desc: 'ราศีบนของยามปะทะตรงกับราศีบนของวัน ระวังปากเสียง ความเห็นขัดแย้ง หรือเจรจาไม่ลงตัว'
          });
          badSet.add('เจรจาข้อตกลงสำคัญ');
        }
        if (isEmptyHour) {
          stars.push({
            type: 'bad',
            shortEn: 'Group Emptiness',
            shortTh: 'คงบ่วง (旬空)',
            name: 'ยามคงบ่วง/ว่างเปล่า (Group Emptiness / Empty Hour · 日空亡)',
            desc: 'ตกคงบ่วงประจำวัน เวลานี้ไม่เป็นมงคลต่อการเดินทางไกล ธุรกรรมการเงิน ลงทุน หรือเซ็นสัญญา'
          });
          ['เดินทางไกล', 'ลงทุน/ธุรกรรมการเงิน', 'ซื้ออสังหาฯ', 'เปิดธุรกิจ', 'เซ็นสัญญา'].forEach(a => badSet.add(a));
        }
        if (isRoadVoid) {
          stars.push({
            type: 'bad',
            shortEn: 'Road Emptiness',
            shortTh: 'ทางตัน (截路空亡)',
            name: 'ยามทางตัน/อุปสรรค (Road Emptiness / Void of Roads · 截路空亡)',
            desc: 'มีอุปสรรคระหว่างทาง งานหรือการเดินทางอาจล่าช้าติดขัด ไม่เหมาะกับนัดหมายเร่งด่วน'
          });
          ['เดินทางไกล', 'นัดหมายสำคัญที่ห้ามล่าช้า', 'ธุรกรรมเร่งด่วน'].forEach(a => badSet.add(a));
        }
        if (isPunishment && !isDayBreaker) {
          stars.push({
            type: 'bad',
            shortEn: 'Day Punishment',
            shortTh: 'เฮ้งวัน (日刑)',
            name: 'ยามเฮ้งวัน/กดดัน (Day Punishment · 日刑)',
            desc: 'กิ่งยามเฮ้งกับกิ่งวัน ระวังความตึงเครียดทางอารมณ์ เอกสารผิดพลาด หรือข้อพิพาทเล็กน้อย'
          });
          ['ขึ้นศาล/ข้อพิพาท', 'เซ็นสัญญาที่มีความเสี่ยง'].forEach(a => badSet.add(a));
        }
        if (isSixHarm) {
          stars.push({
            type: 'bad',
            shortEn: 'Day Harm',
            shortTh: 'ไห่วัน (日害)',
            name: 'ยามไห่วัน/เบียดเบียน (Day Harm · 六害)',
            desc: 'ระวังอุปสรรคซ่อนเร้น ความผิดพลาดกะทันหัน หรือความเสียหายจากความเข้าใจผิด'
          });
          ['เปิดธุรกิจ', 'แต่งงาน/สู่ขอ', 'ประชุมเจรจาสำคัญ', 'เซ็นสัญญา'].forEach(a => badSet.add(a));
        }

        // --- 12 YELLOW / BLACK PATH OFFICER STAR ---
        stars.push({
          type: deity.type === '吉' ? 'good' : 'bad',
          isDeity: true,
          shortEn: deity.en,
          shortTh: deity.th,
          name: `${deity.th} (${deity.en})`,
          desc: deity.desc
        });
        if (deity.type === '吉') {
          deity.goodActs.forEach(a => goodSet.add(a));
        } else {
          deity.badActs.forEach(a => badSet.add(a));
        }

        // --- AUSPICIOUS SPECIAL STARS ---
        if (isHeavenlyDazzling) {
          stars.push({
            type: 'good',
            shortEn: 'Heavenly Dazzling',
            shortTh: 'ฟ้าส่องสว่าง (天显)',
            name: 'ยามฟ้าส่องสว่าง (Heavenly Dazzling · 天显时)',
            desc: 'ราศีบนยามประสานธาตุเดียวกับดิถีวัน ช่วยเสริมความชัดเจน ความมั่นใจ และเปิดตัวได้โดดเด่น'
          });
          goodSet.add('นำเสนองาน/สร้างภาพลักษณ์');
        }
        if (isNobleman) {
          const noblePolEn = isYangNoble ? 'Yang Noble' : 'Yin Noble';
          const noblePolTh = isYangNoble ? 'กุ้ยนั้งหยาง (阳贵人)' : 'กุ้ยนั้งหยิน (阴贵人)';
          stars.push({
            type: 'good',
            shortEn: `Heavenly Nobleman · ${noblePolEn}`,
            shortTh: `ผู้ใหญ่อุปถัมภ์ · ${noblePolTh}`,
            name: `ยามผู้ใหญ่อุปถัมภ์ — ${noblePolTh} (Heavenly Nobleman · 天乙贵人)`,
            desc: 'ยามมงคลยิ่ง นำพาพลังบวกและผู้ช่วยเหลือมาคลี่คลายปัญหา เปลี่ยนร้ายให้กลายเป็นดี เหมาะขอความช่วยเหลือและพบผู้ใหญ่'
          });
          ['ขอความช่วยเหลือจากผู้ใหญ่', 'พบลูกค้า VIP', 'แก้ไขปัญหาติดขัด', 'ลงทุน/ธุรกรรมการเงิน', 'เซ็นสัญญา'].forEach(a => goodSet.add(a));
        }
        if (isRisingYang) {
          stars.push({
            type: 'good',
            shortEn: 'Nobleman Rising Yang',
            shortTh: 'กุ้ยนั้งหยางขึ้น (进阳贵)',
            name: 'ยามกุ้ยนั้งหยางกำลังขึ้น (Nobleman Rising Yang · 进阳贵)',
            desc: 'พลังงานผู้ใหญ่อุปถัมภ์ฝ่ายหยางกำลังก่อตัว ช่วยหนุนการประสานงานและการเจรจาแบบเปิดเผย'
          });
          goodSet.add('ประสานงาน/เตรียมการเจรจา');
        }
        if (isRisingYin) {
          stars.push({
            type: 'good',
            shortEn: 'Nobleman Rising Yin',
            shortTh: 'กุ้ยนั้งหยินขึ้น (进阴贵)',
            name: 'ยามกุ้ยนั้งหยินกำลังขึ้น (Nobleman Rising Yin · 进阴贵)',
            desc: 'พลังงานผู้ใหญ่อุปถัมภ์ฝ่ายหยินกำลังก่อตัว ช่วยหนุนการปรึกษาเบื้องหลังและการวางแผนเงียบๆ'
          });
          goodSet.add('วางแผน/ขอคำปรึกษาส่วนตัว');
        }
        if (isProsperity) {
          stars.push({
            type: 'good',
            shortEn: 'Prosperity · Wealth Hour',
            shortTh: 'ลกซิ้ง/ยามทรัพย์ (禄神)',
            name: 'ยามโชคลาภรุ่งเรือง (Prosperity & Wealth Hour · 禄神时)',
            desc: 'ยามแห่งความมั่งคั่งและผลกำไร เหมาะมากสำหรับธุรกิจ การค้า ธุรกรรมการเงิน การลงทุน และการเซ็นสัญญา'
          });
          ['เซ็นสัญญา', 'เปิดธุรกิจ', 'ประชุมเจรจา', 'ลงทุน/ธุรกรรมการเงิน', 'ซื้ออสังหาฯ', 'เริ่มโปรเจกต์ใหม่'].forEach(a => goodSet.add(a));
        }
        if (isDayEstablish) {
          stars.push({
            type: 'good',
            shortEn: 'Day Establish',
            shortTh: 'ยามวันตั้ง (日建)',
            name: 'ยามวันตั้งมั่น (Day Establish · 日建时)',
            desc: 'กิ่งยามตรงกับกิ่งวัน เสริมความหนักแน่นและพลังเริ่มต้น เหมาะแก่การเริ่มลงมือทำโครงการใหม่'
          });
          goodSet.add('เริ่มโปรเจกต์ใหม่');
        }
        if (isHeavenlyOfficer) {
          stars.push({
            type: 'good',
            shortEn: 'Heavenly Officer',
            shortTh: 'เทพขุนนาง (天官)',
            name: 'ยามเทพขุนนาง (Heavenly Officer · 天官贵人)',
            desc: 'มงคลด้านตำแหน่งหน้าที่ การติดต่อราชการ การขออนุมัติเอกสาร และการเข้าพบผู้มีอำนาจ'
          });
          goodSet.add('ติดต่อราชการ/ขออนุมัติ');
        }
        if (isFortunateHour) {
          stars.push({
            type: 'good',
            shortEn: 'Fortunate Hour',
            shortTh: 'ยามมงคลกำเนิด (长生/福星)',
            name: 'ยามมงคลก่อเกิด (Fortunate / Birth Hour · 长生福星)',
            desc: 'พลังการเติบโตและโชคลาภอันยั่งยืน เหมาะกับการเริ่มต้นสิ่งดีๆ และวางรากฐานระยะยาว'
          });
          goodSet.add('วางรากฐาน/เริ่มสิ่งใหม่');
        }
        if (isSixHarmony) {
          stars.push({
            type: 'good',
            shortEn: 'Six Combo',
            shortTh: 'ลักฮะสมพงศ์ (六合)',
            name: 'ยามลักฮะสมพงศ์ (Six Combo · 六合)',
            desc: 'กิ่งยามสมพงศ์กับกิ่งวัน เสริมความราบรื่น เหมาะกับการเจรจา นำเสนองาน ประชุม นัดเดท และสร้างความสัมพันธ์'
          });
          ['ประชุมเจรจา', 'นัดเดท/สร้างความสัมพันธ์', 'นำเสนองาน/ประสานงาน'].forEach(a => goodSet.add(a));
        }
        if (isThreeHarmony) {
          stars.push({
            type: 'good',
            shortEn: 'Three Harmony',
            shortTh: 'ซาฮะสามัคคี (三合)',
            name: 'ยามซาฮะสามัคคี (Three Harmony · 三合)',
            desc: 'ยามแห่งความปรองดองและการร่วมมือ เหมาะสร้างเครือข่ายพันธมิตร นัดประชุม นัดเดท และเจรจาร่วมทุน'
          });
          ['ประชุมเจรจา', 'นัดเดท/ความรัก', 'สร้างเครือข่ายพันธมิตร', 'ลงทุน/ธุรกรรมการเงิน', 'เซ็นสัญญา'].forEach(a => goodSet.add(a));
        }
        if (isStemCombo) {
          stars.push({
            type: 'good',
            shortEn: 'Stem Combo Hour',
            shortTh: 'ราศีบนสมพงศ์ (干合)',
            name: 'ยามราศีบนสมพงศ์ (Stem Combo Hour · 天干五合)',
            desc: 'ราศีบนยามประสานกับดิถีวัน เปิดรับความร่วมมืออย่างสันติ เหมาะกับการขอความช่วยเหลือและจับคู่ธุรกิจ'
          });
          ['ขอความช่วยเหลือจากผู้ใหญ่', 'เจรจาประสานงาน'].forEach(a => goodSet.add(a));
        }
        if (isTravelHorse) {
          stars.push({
            type: 'good',
            shortEn: 'Sky Horse',
            shortTh: 'ม้าสวรรค์ (驿马)',
            name: 'ยามม้าเดินทาง (Sky Horse / Messenger Horse · 驿马时)',
            desc: 'ยามแห่งความคล่องตัวและรวดเร็ว เหมาะเริ่มต้นการเดินทางหรือกิจกรรมที่ต้องการเห็นผลลัพธ์ไว'
          });
          if (!isDayBreaker && !isRoadVoid && !isEmptyHour) {
            goodSet.add('เริ่มต้นการเดินทาง');
            goodSet.add('งานที่ต้องการผลลัพธ์ไว');
          }
        }
        if (isHappySpirit) {
          stars.push({
            type: 'good',
            shortEn: 'Happy Spirit',
            shortTh: 'เทพยินดี (喜神)',
            name: 'ยามเทพมงคลยินดี (Happy Spirit · 喜神时)',
            desc: 'ยามแห่งความสุขสมหวัง เหมาะกับงานมงคลรื่นเริง นัดเดท ฉลองครบรอบ หรือแต่งงาน'
          });
          ['งานมงคลรื่นเริง/แต่งงาน', 'นัดเดท/ฉลองครบรอบ'].forEach(a => goodSet.add(a));
        }

        // Resolve contradictions cleanly (matching Ming Li behavior!)
        const hasSevereBlocker = isDayBreaker || isFiveUnsuitable;
        let suitable = [];
        let avoid = Array.from(badSet);

        if (hasSevereBlocker) {
          // Severe clash/conflict hour: only warn, don't recommend important deeds
          suitable = [];
          if (!avoid.includes('ไม่เหมาะกับกิจการสำคัญทุกชนิด')) {
            avoid.unshift('ไม่เหมาะกับกิจการสำคัญทุกชนิด');
          }
        } else {
          // Remove any good activity that conflicts with an active bad warning in this hour
          suitable = Array.from(goodSet).filter(g => {
            if (isEmptyHour && (g.includes('ลงทุน') || g.includes('อสังหา') || g.includes('เปิดธุรกิจ') || g.includes('เซ็นสัญญา') || g.includes('เดินทาง'))) {
              return false;
            }
            if (isSixHarm && (g.includes('เปิดธุรกิจ') || g.includes('แต่งงาน') || g.includes('เซ็นสัญญา') || g.includes('ประชุม'))) {
              return false;
            }
            if (deity.zh === '勾陈' && (g.includes('แต่งงาน') || g.includes('เปิดธุรกิจ') || g.includes('เซ็นสัญญา') || g.includes('ลงทุน'))) {
              return false;
            }
            if (deity.zh === '朱雀' && (g.includes('แต่งงาน') || g.includes('เซ็นสัญญา') || g.includes('เปิดธุรกิจ'))) {
              return false;
            }
            if (deity.zh === '白虎' && (g.includes('แต่งงาน') || g.includes('เปิดธุรกิจ'))) {
              return false;
            }
            if (isRoadVoid && g.includes('เดินทาง')) {
              return false;
            }
            return !badSet.has(g);
          });
        }

        // Overall Quality Level for this hour
        const goodStarCount = stars.filter(s => s.type === 'good').length;
        const badStarCount = stars.filter(s => s.type === 'bad').length;
        let qualityLevel = 'mixed';
        let qualityLabel = 'ปานกลาง';
        if (hasSevereBlocker || (badStarCount >= 2 && goodStarCount === 0)) {
          qualityLevel = 'avoid';
          qualityLabel = 'ควรเลี่ยง';
        } else if (deity.type === '吉' && badStarCount === 0 && (isNobleman || isProsperity || isSixHarmony || isThreeHarmony || goodStarCount >= 2)) {
          qualityLevel = 'great';
          qualityLabel = 'มงคลยิ่ง';
        } else if (deity.type === '吉' && badStarCount === 0) {
          qualityLevel = 'good';
          qualityLabel = 'มงคล';
        } else if (goodStarCount > badStarCount && !isEmptyHour && !isRoadVoid) {
          qualityLevel = 'good';
          qualityLabel = 'ใช้ได้ดี';
        } else if (suitable.length === 0) {
          qualityLevel = 'avoid';
          qualityLabel = 'ควรเลี่ยง';
        }

        // Check if current hour (only highlight when viewing today)
        let isCurrent = false;
        if (isViewingToday) {
          if (sh.startH === 23) {
            isCurrent = nowH >= 23 || nowH < 1;
          } else {
            isCurrent = nowH >= sh.startH && nowH < sh.endH;
          }
        }

        // Order stars cleanly: red blockers first if avoid, green stars first if good/great
        stars.sort((a, b) => {
          if (qualityLevel === 'avoid') return (a.type === 'bad' ? -1 : 1) - (b.type === 'bad' ? -1 : 1);
          return (a.type === 'good' ? -1 : 1) - (b.type === 'good' ? -1 : 1);
        });

        return {
          ...sh,
          hourStem,
          hourBranch,
          hourGanZhi,
          pillarEn,
          pillarTh,
          deity,
          stars,
          suitable,
          avoid,
          qualityLevel,
          qualityLabel,
          isCurrent,
          isAuspicious: qualityLevel === 'great' || qualityLevel === 'good'
        };
      });

      // 8B. Real Daily Sha / Breaker Warnings, Classical Day Shen Sha (协纪辨方书) & Calendar Activity Icons
      const dayWarnings = [];
      const dayAuspiciousStars = [];
      const isYearBreakerDay = ((dayBranchIdx + 6) % 12) === yearBranchIdx;
      const isMonthBreakerDay = ((dayBranchIdx + 6) % 12) === monthBranchIdx;
      const isMonthYearClash = ((monthBranchIdx + 6) % 12) === yearBranchIdx;

      const yrTK = THREE_KILLINGS_BY_BRANCH[yearBranchIdx];
      const moTK = THREE_KILLINGS_BY_BRANCH[monthBranchIdx];
      let hasYearSha = false;
      let hasMonthSha = false;

      if (yrTK) {
        if (dayBranchIdx === yrTK.robbery) { dayWarnings.push('Robbery Sha ปี (劫煞)'); hasYearSha = true; }
        else if (dayBranchIdx === yrTK.disaster) { dayWarnings.push('Disaster Sha ปี (灾煞)'); hasYearSha = true; }
        else if (dayBranchIdx === yrTK.sha) { dayWarnings.push('Sha ปี (岁煞)'); hasYearSha = true; }
      }
      if (moTK) {
        if (dayBranchIdx === moTK.robbery) { dayWarnings.push('Robbery Sha เดือน (劫煞)'); hasMonthSha = true; }
        else if (dayBranchIdx === moTK.disaster) { dayWarnings.push('Disaster Sha เดือน (灾煞)'); hasMonthSha = true; }
        else if (dayBranchIdx === moTK.sha) { dayWarnings.push('Sha เดือน (月煞)'); hasMonthSha = true; }
      }
      if (isYearBreakerDay) dayWarnings.push('ชงปี (Direct clash day/year · 岁破)');
      if (isMonthBreakerDay) dayWarnings.push('ชงเดือน (Clash day/month · 月破)');
      if (isMonthYearClash) dayWarnings.push('เดือนชงปี (Direct clash month/year)');

      // Classical Day Shen Sha (协纪辨方书):
      // 1) 月德贵人 (Monthly Virtue Star): 寅午戌->丙, 申子辰->壬, 亥卯未->甲, 巳酉丑->庚
      const monthVirtueStemMap = { 2: 2, 6: 2, 10: 2, 8: 8, 0: 8, 4: 8, 11: 0, 3: 0, 7: 0, 5: 6, 9: 6, 1: 6 };
      const isMonthlyVirtue = dayStemIdx === monthVirtueStemMap[monthBranchIdx];
      if (isMonthlyVirtue) dayAuspiciousStars.push('ดาวคุณธรรมเดือน (Monthly Virtue · 月德)');

      // 2) 天德贵人 (Heavenly Virtue Star): 寅丁 卯申 辰壬 巳辛 午亥 未甲 申癸 酉寅 戌丙 亥乙 子巳 丑庚
      const heavenVirtueMap = {
        2: { s: 3 }, 3: { b: 8 }, 4: { s: 8 }, 5: { s: 7 }, 6: { b: 11 }, 7: { s: 0 },
        8: { s: 9 }, 9: { b: 2 }, 10: { s: 2 }, 11: { s: 1 }, 0: { b: 5 }, 1: { s: 6 }
      };
      const hvRule = heavenVirtueMap[monthBranchIdx];
      const isHeavenlyVirtue = hvRule && ((hvRule.s !== undefined && dayStemIdx === hvRule.s) || (hvRule.b !== undefined && dayBranchIdx === hvRule.b));
      if (isHeavenlyVirtue) dayAuspiciousStars.push('ดาวคุณธรรมฟ้า (Heavenly Virtue · 天德)');

      // 3) 天赦日 (Heavenly Pardon Day): Spring 戊寅, Summer 甲午, Autumn 戊申, Winter 甲子
      const seasonIdx = [2, 3, 4].includes(monthBranchIdx) ? 0 : [5, 6, 7].includes(monthBranchIdx) ? 1 : [8, 9, 10].includes(monthBranchIdx) ? 2 : 3;
      const isHeavenlyPardon = (seasonIdx === 0 && dayGanZhi === '戊寅') || (seasonIdx === 1 && dayGanZhi === '甲午') || (seasonIdx === 2 && dayGanZhi === '戊申') || (seasonIdx === 3 && dayGanZhi === '甲子');
      if (isHeavenlyPardon) dayAuspiciousStars.push('วันฟ้าอภัยโทษ (Heavenly Pardon · 天赦日)');

      // 4) 四废日 (Four Waste Days): Spring 庚申/辛酉, Summer 壬子/癸亥, Autumn 甲寅/乙卯, Winter 丙午/丁巳
      const isFourWasteDay = (seasonIdx === 0 && (dayGanZhi === '庚申' || dayGanZhi === '辛酉')) ||
        (seasonIdx === 1 && (dayGanZhi === '壬子' || dayGanZhi === '癸亥')) ||
        (seasonIdx === 2 && (dayGanZhi === '甲寅' || dayGanZhi === '乙卯')) ||
        (seasonIdx === 3 && (dayGanZhi === '丙午' || dayGanZhi === '丁巳'));
      if (isFourWasteDay) dayWarnings.push('วันสี่สูญเปล่า (Four Waste · 四废日)');

      // 5) 十恶大败日 (Ten Fierce Defeat Days — bad for wealth/finance)
      const TEN_DEFEAT_DAYS = ['甲辰', '乙巳', '丙申', '丁亥', '戊戌', '己丑', '庚辰', '辛巳', '壬申', '癸亥'];
      const isTenDefeatDay = TEN_DEFEAT_DAYS.includes(dayGanZhi);
      if (isTenDefeatDay) dayWarnings.push('วันสิบชั่วใหญ่ (十恶大败 · ระวังการเงิน)');

      // 6) 病符 / 死气 (Disease Day): dayBranch === (monthBranch + 3) % 12
      const isDiseaseDay = dayBranchIdx === ((monthBranchIdx + 3) % 12);

      const baseOfficerIcons = OFFICER_ACTIVITY_ICONS[officerIdx] || { good: ['prayer'], bad: ['lawsuit'] };
      const dayGoodSet = new Set(baseOfficerIcons.good);
      const dayBadSet = new Set(baseOfficerIcons.bad);

      // Apply real classical Sha / Breaker / Day Shen Sha / 28-Mansion modifiers
      const notSuitableImportant = !!(baseOfficerIcons.severe || isYearBreakerDay || isMonthBreakerDay || isFourWasteDay);

      if (notSuitableImportant && !isHeavenlyPardon) {
        // Severe clash/breaker/Po/Bi/Four-Waste day: only rest/prayer/demolish safe
        dayGoodSet.clear();
        dayGoodSet.add('rest');
        if (officerIdx === 6) dayGoodSet.add('demolish');
        ['business', 'contract', 'wedding', 'finance', 'property', 'travel'].forEach(k => dayBadSet.add(k));
      } else {
        if (isMonthlyVirtue || isHeavenlyVirtue) {
          dayGoodSet.add('meeting');
          dayGoodSet.add('prayer');
          if (!hasYearSha && !hasMonthSha) dayGoodSet.add('love');
        }
        if (isHeavenlyPardon) {
          ['prayer', 'contract', 'business', 'meeting', 'medical'].forEach(k => dayGoodSet.add(k));
        }
        if (isDiseaseDay) {
          dayGoodSet.delete('medical');
          dayBadSet.add('medical');
        }
        if (isTenDefeatDay) {
          dayGoodSet.delete('finance');
          dayGoodSet.delete('business');
          dayBadSet.add('finance');
          dayBadSet.add('business');
        }
        if (hasYearSha || hasMonthSha) {
          // Three Killings days penalize renovation, property, travel, wedding, big finance/business
          ['renovation', 'property', 'travel', 'wedding', 'finance', 'business'].forEach(k => {
            dayGoodSet.delete(k);
            dayBadSet.add(k);
          });
          if (dayGoodSet.size === 0) dayGoodSet.add('rest');
        }
        if (mansion.auspice.includes('凶')) {
          dayBadSet.add('lawsuit');
          if (!dayGoodSet.has('finance') && officer.rating <= 3) dayBadSet.add('finance');
        } else if (mansion.auspice.includes('吉ยิ่ง')) {
          dayGoodSet.add('prayer');
          if (!hasYearSha && !hasMonthSha) dayGoodSet.add('meeting');
        }
      }

      // Ensure zero overlap between Good and Bad icons
      dayBadSet.forEach(k => dayGoodSet.delete(k));
      if (dayGoodSet.size === 0) dayGoodSet.add('rest');

      const dayGoodIcons = Array.from(dayGoodSet).map(k => ({ key: k, ...CAL_ACTIVITY_ICONS[k] }));
      const dayBadIcons = Array.from(dayBadSet).map(k => ({ key: k, ...CAL_ACTIVITY_ICONS[k] }));

      // Real Day Auspicious Score & Huang Dao / Hei Dao Verdict (黄道十二神 + 建除十二神 + 岁破/月破/四废/三煞)
      let baseScore = 52;
      baseScore += isClassicHuangDao ? 12 : -10;
      baseScore += (officer.rating - 3) * 8;
      if (mansion.auspice.includes('大吉') || mansion.auspice.includes('吉ยิ่ง')) baseScore += 8;
      else if (mansion.auspice.includes('吉')) baseScore += 5;
      else if (mansion.auspice.includes('凶')) baseScore -= 8;
      if (isHeavenlyPardon) baseScore += 16;
      if (isMonthlyVirtue) baseScore += 6;
      if (isHeavenlyVirtue) baseScore += 6;
      if (isYearBreakerDay) baseScore -= 22;
      if (isMonthBreakerDay) baseScore -= 20;
      if (isFourWasteDay) baseScore -= 18;
      if (isTenDefeatDay) baseScore -= 12;
      if (hasYearSha) baseScore -= 8;
      if (hasMonthSha) baseScore -= 8;
      baseScore = Math.min(98, Math.max(15, Math.round(baseScore)));

      let isYellowPath = false;
      let dayStatusTier = 'caution'; // 'gold' | 'neutral' | 'caution'
      let dayStatusTitle = '';
      if (isClassicHuangDao) {
        if (!notSuitableImportant && !isTenDefeatDay && officer.rating >= 3) {
          isYellowPath = true;
          dayStatusTier = 'gold';
          dayStatusTitle = `วันหวงเต้าจี๋ยื่อ (黄道吉日 · ดาว${dayValueDeity.th})`;
        } else if (isYearBreakerDay || isMonthBreakerDay || isFourWasteDay || officerIdx === 6 || officerIdx === 11) {
          isYellowPath = false;
          dayStatusTier = 'caution';
          dayStatusTitle = `วันหวงเต้าติดชง/สูญเปล่า (黄道逢破 · ดาว${dayValueDeity.th} — ควรระวังเรื่องใหญ่)`;
        } else {
          isYellowPath = false;
          dayStatusTier = 'neutral';
          dayStatusTitle = `วันหวงเต้าปานกลาง (黄道平日 · ดาว${dayValueDeity.th} — เหมาะเฉพาะบางกิจกรรม)`;
        }
      } else {
        if (isHeavenlyPardon || ((isMonthlyVirtue || isHeavenlyVirtue) && !notSuitableImportant && officer.rating >= 4)) {
          isYellowPath = false;
          dayStatusTier = 'neutral';
          dayStatusTitle = `วันเฮยเต้ามีดาวคุณธรรม (黑道有德 · ดาว${dayValueDeity.th} — พอใช้ได้)`;
        } else {
          isYellowPath = false;
          dayStatusTier = 'caution';
          dayStatusTitle = `วันเฮยเต้า (黑道日 · ดาว${dayValueDeity.th} — วันควรระวังและรอบคอบ)`;
        }
      }

      // 9. Deity Connection from JiuTian Arcana (defaultCards)
      const deityOracle = TongShuEngine.pickDeityForDay(dayStemIdx, dayBranchIdx, officerIdx);

      // Gregorian String representation
      const thaiDays = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
      const thaiMonths = [
        'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
        'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
      ];
      const gregorianThai = `${thaiDays[date.getDay()]}ที่ ${day} ${thaiMonths[month]} พ.ศ. ${year + 543} (ค.ศ. ${year})`;
      const isoDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      return {
        date,
        isoDate,
        gregorianThai,
        weekdayName: thaiDays[date.getDay()],
        lunarYearName,
        lunarMonthNum,
        lunarDayNum,
        lunarDateString,
        lunarDayName,
        yearStem,
        yearBranch,
        yearGanZhi,
        monthStem,
        monthBranch,
        monthGanZhi,
        dayStem,
        dayBranch,
        dayGanZhi,
        naYin,
        officer,
        officerIdx,
        mansion,
        currentSolarTerm: currentSolarTerm.name,
        caiShenDir,
        xiShenDir,
        guiShenDir,
        clashZodiac,
        shaDir,
        baseScore,
        isYellowPath,
        isClassicHuangDao,
        dayValueDeity,
        dayStatusTier,
        dayStatusTitle,
        dayWarnings,
        dayAuspiciousStars,
        isDiseaseDay,
        notSuitableImportant,
        dayGoodIcons,
        dayBadIcons,
        hours,
        deityOracle
      };
    },

    /**
     * Intelligently selects an authentic JiuTian deity card for the day
     */
    pickDeityForDay: function (stemIdx, branchIdx, officerIdx) {
      const cards = window.DEFAULT_CARDS || [];
      if (!cards || cards.length === 0) {
        return {
          name: 'พระแม่จิ่วเทียนเสวียนหนี่ว์ (九天玄女)',
          element: 'ธาตุน้ำ (Water)',
          quote: '“ผู้ที่รู้จักรอด้วยปัญญา ย่อมมองเห็นความจริงแห่งฟ้าดิน”',
          image: 'CardImage/Major2.png',
          advice: 'ตั้งมั่นในศีลธรรม มีสติในการตัดสินใจ และเปิดใจรับฟังปัญญาแห่งจักรวาล',
          blessing: 'ขออัญเชิญบารมีพระแม่เก้าสวรรค์ ประทานปัญญา ความรุ่งเรือง และความคุ้มครอง',
          luckyNumbers: '2, 6, 8, 9',
          luckyColor: 'ม่วงประกายทอง & น้ำเงินคราม'
        };
      }

      // Preferred high deities in Major Arcana
      const majorDeityIds = [3, 15, 5, 2, 1, 8, 9, 12, 19, 21, 22]; // JiuTian, GuanYin, Jade Emperor, Laozi, Ji Gong, Nezha, Wukong, Bao Zheng, etc.
      const pickId = majorDeityIds[(stemIdx + branchIdx + officerIdx) % majorDeityIds.length];
      const found = cards.find(c => c.id === pickId) || cards[2] || cards[0];

      // Lucky numbers & colors
      const luckyNums = [
        `${(stemIdx + 1)}, ${(branchIdx + 3)}, 8`,
        `1, 6, 8, ${(officerIdx + 2)}`,
        `2, 7, ${(stemIdx + 4)}, 9`,
        `3, 5, 8, ${(branchIdx + 1)}`
      ][(stemIdx + officerIdx) % 4];

      return {
        id: found.id,
        name: found.name,
        element: found.element,
        quote: found.advice || '“จงก้าวเดินด้วยปัญญาและความเมตตา พลังฟ้าดินย่อมเกื้อหนุนเสมอ”',
        image: found.image || 'CardImage/Major2.png',
        advice: found.general_meaning ? found.general_meaning.slice(0, 150) + '...' : 'ทำจิตใจให้ผ่องใส เปิดรับโอกาสใหม่ๆ ด้วยความรอบคอบ',
        blessing: 'ขอให้พลังแห่งองค์เทพนำพาความสำเร็จ สุขภาพแข็งแรง และโชคลาภพูนทวี',
        luckyNumbers: luckyNums,
        luckyColor: STEMS[stemIdx].luckyColor
      };
    },

    /**
     * Search 30-60 days ahead for top auspicious dates based on a purpose
     */
    findAuspiciousDates: function (purposeKey, startDate, dayRange = 35) {
      const preset = PURPOSE_PRESETS[purposeKey] || PURPOSE_PRESETS.opening;
      const base = startDate instanceof Date ? new Date(startDate) : new Date();
      const results = [];

      for (let i = 0; i < dayRange; i++) {
        const testD = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
        const info = TongShuEngine.calculate(testD);

        // Calculate specific fitness score for this purpose
        let fitScore = 60;

        // Officer bonus
        const offPos = preset.favOfficers.indexOf(info.officer.zh);
        if (preset.favOfficers.includes(info.officer.zh) || preset.favOfficers.some(idx => DAY_OFFICERS[idx]?.zh === info.officer.zh)) {
          fitScore += 24;
        } else if (info.officer.rating >= 4) {
          fitScore += 14;
        } else if (info.officer.rating <= 2) {
          fitScore -= 20;
        }

        // Branch bonus
        if (preset.boostBranches.includes(info.dayBranch.zh) || preset.boostBranches.some(bIdx => BRANCHES[bIdx]?.zh === info.dayBranch.zh)) {
          fitScore += 10;
        }

        // 28 Mansions bonus
        if (info.mansion.auspice.includes('吉')) {
          fitScore += 10;
        } else {
          fitScore -= 8;
        }

        fitScore = Math.min(99, Math.max(35, fitScore));

        // Find best Golden Hours on that day
        const goldenHours = info.hours
          .filter(h => h.isAuspicious)
          .map(h => `${h.nameTh.split(' ')[0]} (${h.timeRange})`)
          .slice(0, 3);

        results.push({
          info,
          fitScore,
          goldenHours,
          preset
        });
      }

      // Sort by fitScore descending
      results.sort((a, b) => b.fitScore - a.fitScore);
      return results.slice(0, 6);
    },

    /**
     * Get monthly calendar matrix for a given year & month (1-indexed month)
     */
    getMonthDays: function (year, month1Indexed) {
      const firstDay = new Date(year, month1Indexed - 1, 1);
      const lastDay = new Date(year, month1Indexed, 0);
      const totalDays = lastDay.getDate();
      const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

      const days = [];
      for (let d = 1; d <= totalDays; d++) {
        const dateObj = new Date(year, month1Indexed - 1, d);
        const info = TongShuEngine.calculate(dateObj);
        days.push({
          dayNum: d,
          dateObj,
          info
        });
      }

      return {
        year,
        month: month1Indexed,
        startingDayOfWeek,
        totalDays,
        days
      };
    },

    // ========================================================================
    // PERSONAL DATE SELECTION ENGINE (个人择日 — BaZi × TongShu Matching)
    // ========================================================================
    buildPersonalProfile: function (params) {
      const {
        name = 'เจ้าชะตา',
        birthDate, // 'YYYY-MM-DD'
        birthHour = 12,
        birthMinute = 0,
        gender = 'female',
        isUnknownTime = false
      } = params || {};

      if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
      const parts = birthDate.split('-').map(n => parseInt(n, 10));
      const y = parts[0], m = parts[1] - 1, d = parts[2];

      // Use astronomical Jieqi (Bangkok UTC+7 converted accurately to UTC)
      const birthUTC = new Date(Date.UTC(y, m, d, birthHour - 7, birthMinute, 0));
      const lichunDate = getSolarJieDate(y, 1);
      const baziYear = birthUTC < lichunDate ? (y - 1) : y;
      const yearStemIdx = ((baziYear - 4) % 10 + 10) % 10;
      const yearBranchIdx = ((baziYear - 4) % 12 + 12) % 12;

      const curMonthJie = getSolarJieDate(y, m);
      let solarMonthIdx = m;
      if (birthUTC < curMonthJie) solarMonthIdx = (m + 11) % 12;
      const monthBranchIdx = (solarMonthIdx + 1) % 12;
      const monthStemIdx = (((yearStemIdx % 5) * 2 + 2) + ((monthBranchIdx - 2 + 12) % 12)) % 10;

      const baseUTC = Date.UTC(2000, 0, 1);
      const targetUTC = Date.UTC(y, m, d);
      const diffDays = Math.round((targetUTC - baseUTC) / 86400000);
      const dayCycle = ((54 + diffDays) % 60 + 60) % 60;
      const dayStemIdx = dayCycle % 10;
      const dayBranchIdx = dayCycle % 12;

      const hourBranchIdx = isUnknownTime ? -1 : Math.floor(((birthHour + 1) % 24) / 2);
      const hourStemIdx = isUnknownTime ? -1 : (((dayStemIdx % 5) * 2) + hourBranchIdx) % 10;

      // Try pulling exact Favorable Elements (喜用神) & DM strength from BaziEngine if loaded
      let favorableElements = [];
      let isStrongDM = null;
      let baziChart = null;
      if (typeof window !== 'undefined' && window.BaziEngine && typeof window.BaziEngine.calculateChart === 'function') {
        try {
          baziChart = window.BaziEngine.calculateChart({
            birthDate,
            birthHour: isUnknownTime ? 12 : birthHour,
            birthMinute: isUnknownTime ? 0 : birthMinute,
            gender,
            name,
            isUnknownTime
          });
          if (baziChart && Array.isArray(baziChart.favorableElements)) {
            favorableElements = baziChart.favorableElements.slice();
          }
          if (baziChart && typeof baziChart.isStrong === 'boolean') {
            isStrongDM = baziChart.isStrong;
          }
        } catch (e) {
          console.warn('[TongShu Personal] BaziEngine fallback:', e);
        }
      }

      // Fallback favorable elements calculation if BaziEngine unavailable
      if (favorableElements.length === 0) {
        const elCycle = ['wood', 'fire', 'earth', 'metal', 'water'];
        const dmEl = STEMS[dayStemIdx].elKey;
        const dmIdx = elCycle.indexOf(dmEl);
        const resEl = elCycle[(dmIdx + 4) % 5];
        const outEl = elCycle[(dmIdx + 1) % 5];
        const weaEl = elCycle[(dmIdx + 2) % 5];
        const powEl = elCycle[(dmIdx + 3) % 5];
        const monthEl = BRANCHES[monthBranchIdx].elKey;
        const strongFallback = (monthEl === dmEl || monthEl === resEl);
        isStrongDM = strongFallback;
        favorableElements = strongFallback ? [outEl, weaEl, powEl] : [resEl, dmEl];
      }

      const NOBLEMAN_BY_STEM = {
        0: [1, 7], 4: [1, 7], 6: [1, 7],
        1: [0, 8], 5: [0, 8],
        2: [11, 9], 3: [11, 9],
        8: [3, 5], 9: [3, 5],
        7: [2, 6]
      };
      const PROSPERITY_BY_STEM = { 0: 2, 1: 3, 2: 5, 3: 6, 4: 5, 5: 6, 6: 8, 7: 9, 8: 11, 9: 0 };
      const ACADEMIC_BY_STEM = { 0: 5, 1: 6, 2: 8, 3: 9, 4: 8, 5: 9, 6: 11, 7: 0, 8: 2, 9: 3 };
      const SKY_HORSE_BY_BRANCH = { 8: 2, 0: 2, 4: 2, 2: 8, 6: 8, 10: 8, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 };
      const PEACH_BY_BRANCH = { 8: 9, 0: 9, 4: 9, 2: 3, 6: 3, 10: 3, 5: 6, 9: 6, 1: 6, 11: 0, 3: 0, 7: 0 };

      return {
        name: (name || 'เจ้าชะตา').trim(),
        birthDate,
        birthHour,
        birthMinute,
        gender,
        isUnknownTime,
        yearStemIdx,
        yearBranchIdx,
        monthStemIdx,
        monthBranchIdx,
        dayStemIdx,
        dayBranchIdx,
        hourStemIdx,
        hourBranchIdx,
        yearStem: STEMS[yearStemIdx],
        yearBranch: BRANCHES[yearBranchIdx],
        monthStem: STEMS[monthStemIdx],
        monthBranch: BRANCHES[monthBranchIdx],
        dayStem: STEMS[dayStemIdx],
        dayBranch: BRANCHES[dayBranchIdx],
        hourStem: hourStemIdx >= 0 ? STEMS[hourStemIdx] : null,
        hourBranch: hourBranchIdx >= 0 ? BRANCHES[hourBranchIdx] : null,
        favorableElements,
        isStrongDM,
        noblemanBranchesDM: NOBLEMAN_BY_STEM[dayStemIdx] || [],
        noblemanBranchesYr: NOBLEMAN_BY_STEM[yearStemIdx] || [],
        prosperityBranch: PROSPERITY_BY_STEM[dayStemIdx],
        academicBranch: ACADEMIC_BY_STEM[dayStemIdx],
        skyHorseBranches: Array.from(new Set([SKY_HORSE_BY_BRANCH[yearBranchIdx], SKY_HORSE_BY_BRANCH[dayBranchIdx]])),
        peachBranches: Array.from(new Set([PEACH_BY_BRANCH[yearBranchIdx], PEACH_BY_BRANCH[dayBranchIdx]])),
        personalBreakerBranch: (yearBranchIdx + 6) % 12,
        dayClashBranch: (dayBranchIdx + 6) % 12
      };
    },

    evaluatePersonalHour: function (hourObj, person) {
      if (!hourObj || !person) return null;
      const SIX_COMBO = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
      const THREE_HARMONY = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
      const isThreeHarmony = (b1, b2) => b1 !== b2 && THREE_HARMONY.some(g => g.includes(b1) && g.includes(b2));

      const hbIdx = BRANCHES.findIndex(b => b.zh === hourObj.branchZh);
      const hsIdx = STEMS.findIndex(s => s.zh === hourObj.stemZh);
      const hb = BRANCHES[hbIdx];
      const hs = STEMS[hsIdx];

      const positives = [];
      const cautions = [];
      let score = hourObj.isAuspicious ? 72 : (hourObj.qualityType === 'moderate' ? 54 : 32);

      if (hourObj.isDayBreaker) {
        score -= 18;
        cautions.push('ยามชงวัน (日破)');
      }
      if (hourObj.isVoid) {
        score -= 10;
        cautions.push('ยามว่าง/คงบ่วง (空亡)');
      }

      // Personal interactions with the Hour
      const isPersonalYrClash = hbIdx === person.personalBreakerBranch;
      const isPersonalDayClash = hbIdx === person.dayClashBranch;
      if (isPersonalYrClash) {
        score -= 26;
        cautions.push(`ชงปีเกิด (${person.yearBranch.thShort})`);
      }
      if (isPersonalDayClash) {
        score -= 20;
        cautions.push(`ชงเสาวัน (${person.dayBranch.thShort})`);
      }

      if (person.noblemanBranchesDM.includes(hbIdx)) {
        score += 18;
        positives.push('ยามเทพอุปถัมภ์ (天乙贵人)');
      } else if (person.noblemanBranchesYr.includes(hbIdx)) {
        score += 10;
        positives.push('ยามอุปถัมภ์เสาปี');
      }
      if (hbIdx === person.prosperityBranch) {
        score += 14;
        positives.push('ยามลกซิ้ง/เปิดทรัพย์ (禄神)');
      }
      if (SIX_COMBO[hbIdx] === person.dayBranchIdx) {
        score += 14;
        positives.push('ยามลักฮะเสาวัน (六合)');
      } else if (SIX_COMBO[hbIdx] === person.yearBranchIdx) {
        score += 10;
        positives.push('ยามลักฮะเสาปี (六合)');
      } else if (isThreeHarmony(hbIdx, person.dayBranchIdx) || isThreeHarmony(hbIdx, person.yearBranchIdx)) {
        score += 8;
        positives.push('ยามซาฮะเสริมพลัง (三合)');
      }

      if (hs && hb) {
        const sFav = person.favorableElements.includes(hs.elKey);
        const bFav = person.favorableElements.includes(hb.elKey);
        if (sFav && bFav) {
          score += 12;
          positives.push('ธาตุยามส่งเสริมดวงเต็มกำลัง');
        } else if (sFav || bFav) {
          score += 6;
          positives.push('ธาตุยามช่วยเกื้อหนุน');
        }
      }

      score = Math.min(98, Math.max(10, Math.round(score)));
      let tier = 'neutral';
      let label = 'ปานกลาง';
      if (isPersonalYrClash || hourObj.isDayBreaker || score < 40) {
        tier = 'avoid';
        label = isPersonalYrClash ? 'ชงดวง · ควรเลี่ยง' : 'ควรเลี่ยง';
      } else if (score >= 76 && !isPersonalDayClash) {
        tier = 'best';
        label = 'ดีมากสำหรับดวงนี้';
      } else if (score >= 58) {
        tier = 'good';
        label = 'ดี · ใช้งานได้';
      }

      return {
        hourObj,
        score,
        tier,
        label,
        isPersonalYrClash,
        isPersonalDayClash,
        positives,
        cautions
      };
    },

    evaluatePersonalDay: function (dayInfo, person) {
      if (!dayInfo || !person) return null;

      const SIX_COMBO = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
      const SIX_HARM = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
      const SIX_DESTROY = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
      const STEM_COMBO = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
      const THREE_HARMONY = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
      const PUNISH_MAP = {
        0: [3], 3: [0],
        2: [5, 8], 5: [2, 8], 8: [2, 5],
        1: [10, 7], 10: [1, 7], 7: [1, 10]
      };
      const SELF_PUNISH = [4, 6, 9, 11];
      const isThreeHarmony = (b1, b2) => b1 !== b2 && THREE_HARMONY.some(g => g.includes(b1) && g.includes(b2));
      const isPunish = (b1, b2) => (PUNISH_MAP[b1] && PUNISH_MAP[b1].includes(b2)) || (b1 === b2 && SELF_PUNISH.includes(b1));

      const dsIdx = STEMS.indexOf(dayInfo.dayStem);
      const dbIdx = BRANCHES.indexOf(dayInfo.dayBranch);

      const positives = [];
      const cautions = [];
      const shortBadges = []; // compact pills for monthly calendar cells

      // Base score starts from universal TongShu day score (weighted 55%) + neutral 45% personal baseline
      let score = Math.round(dayInfo.baseScore * 0.55 + 24);

      // 1. Universal severe warnings carry through
      if (dayInfo.notSuitableImportant) {
        score -= 14;
        cautions.push({
          title: `ฤกษ์สากลควรระวัง (${dayInfo.officer.en} ${dayInfo.officer.zh})`,
          detail: (dayInfo.dayWarnings && dayInfo.dayWarnings.length > 0) ? dayInfo.dayWarnings.join(' · ') : 'วันพลังไม่เหมาะสำหรับงานมงคลใหญ่'
        });
      } else if (dayInfo.isYellowPath) {
        score += 6;
        positives.push({
          title: `วันหวงเต้า + เจ้าวัน ${dayInfo.officer.en} (${dayInfo.officer.zh})`,
          detail: `ดาวประจำวัน ${dayInfo.dayValueDeity.th} เสริมพลังงานพื้นฐานของวันให้ราบรื่น`
        });
      }

      // 2. Personal Breaker & Pillar Clashes (Critical Negative)
      const isPersonalBreaker = dbIdx === person.personalBreakerBranch;
      const isDayPillarClash = dbIdx === person.dayClashBranch;
      const isMonthPillarClash = ((dbIdx + 6) % 12) === person.monthBranchIdx;
      const isHourPillarClash = !person.isUnknownTime && person.hourBranchIdx >= 0 && ((dbIdx + 6) % 12) === person.hourBranchIdx;

      if (isPersonalBreaker) {
        score -= 36;
        cautions.push({
          title: `วันชงเจ้าชะตา (Personal Breaker · 冲年支)`,
          detail: `วัน${dayInfo.dayBranch.thShort} ปะทะตรงกับปีเกิด ${person.yearBranch.thShort} (${person.yearBranch.zh}) — หลีกเลี่ยงงานมงคลใหญ่ เซ็นสัญญา และตัดสินใจสำคัญ`
        });
        shortBadges.push({ type: 'bad', text: 'ชงเจ้าชะตา' });
      }
      if (isDayPillarClash) {
        score -= 24;
        cautions.push({
          title: `วันชงเสาวันเกิด / วังคู่ครอง (冲日支)`,
          detail: `วัน${dayInfo.dayBranch.thShort} ชงเสาวัน ${person.dayBranch.thShort} (${person.dayBranch.zh}) — ระวังอารมณ์แปรปรวน คู่ครอง และความไม่นิ่งในเรื่องส่วนตัว`
        });
        if (!isPersonalBreaker) shortBadges.push({ type: 'bad', text: 'ชงเสาวัน' });
      }
      if (isMonthPillarClash) {
        score -= 14;
        cautions.push({
          title: `วันชงเสาเดือน / การงาน (冲月支)`,
          detail: `วัน${dayInfo.dayBranch.thShort} ชงเสาเดือน ${person.monthBranch.thShort} — ระวังแรงเสียดทานด้านการงาน ผู้ใหญ่ หรือแผนธุรกิจเปลี่ยนกะทันหัน`
        });
        if (shortBadges.length < 2) shortBadges.push({ type: 'warn', text: 'ชงการงาน' });
      }
      if (isHourPillarClash) {
        score -= 9;
        cautions.push({
          title: `วันชงเสายาม / บริวาร-ลงทุน (冲时支)`,
          detail: `วัน${dayInfo.dayBranch.thShort} ชงเสายาม ${person.hourBranch.thShort} — ระวังการสื่อสารกับลูกน้อง บริวาร หรือการลงทุนระยะสั้น`
        });
      }

      // 3. Harm (六害), Punishment (刑), Destruction (六破)
      if (SIX_HARM[dbIdx] === person.dayBranchIdx) {
        score -= 12;
        cautions.push({
          title: `วันไห่เสาวัน (六害 · ระวังคนเข้าใจผิด)`,
          detail: `วัน${dayInfo.dayBranch.thShort} เกิดไห่กับเสาวัน ${person.dayBranch.thShort} ควรตรวจสอบเอกสารและคำพูดให้รอบคอบ`
        });
        if (shortBadges.length < 2) shortBadges.push({ type: 'warn', text: 'ไห่เสาวัน' });
      } else if (SIX_HARM[dbIdx] === person.yearBranchIdx) {
        score -= 7;
        cautions.push({
          title: `วันไห่เสาปี (年支六害)`,
          detail: `อาจมีความจุกจิกหรือความคาดหวังไม่ตรงกันกับผู้คนรอบข้าง`
        });
      }

      if (isPunish(dbIdx, person.dayBranchIdx)) {
        score -= 10;
        cautions.push({
          title: `วันเฮ้งเสาวัน (日支相刑 · กดดัน)`,
          detail: `วัน${dayInfo.dayBranch.thShort} เกิดเฮ้งกับเสาวัน ${person.dayBranch.thShort} ระวังความเครียด กดดันตัวเอง หรือปัญหาเอกสาร`
        });
        if (shortBadges.length < 2) shortBadges.push({ type: 'warn', text: 'เฮ้งเสาวัน' });
      }

      if (SIX_DESTROY[dbIdx] === person.dayBranchIdx && !isDayPillarClash) {
        score -= 5;
        cautions.push({
          title: `วันผัวะเสาวัน (六破)`,
          detail: `อาจมีเรื่องจุกจิกขัดจังหวะเล็กน้อย ควรเผื่อเวลาไว้ล่วงหน้า`
        });
      }

      // 4. Personal Positive Combinations (天干五合 / 六合 / 三合)
      if (STEM_COMBO[dsIdx] === person.dayStemIdx) {
        score += 12;
        positives.push({
          title: `วันฟ้าฮะดิถี (${dayInfo.dayStem.zh}${person.dayStem.zh} 天干五合)`,
          detail: `ก้านฟ้าของวันฮะกับดิถีประจำตัว เสริมเสน่ห์ การเจรจาต่อรอง และความร่วมมือที่ลงตัว`
        });
        shortBadges.push({ type: 'good', text: 'ฟ้าฮะดิถี' });
      }
      if (SIX_COMBO[dbIdx] === person.dayBranchIdx) {
        score += 16;
        positives.push({
          title: `วันลักฮะเสาวัน (${dayInfo.dayBranch.zh}${person.dayBranch.zh} 六合)`,
          detail: `ราศีวันฮะเข้าคู่กับเสาวันเกิด ราบรื่น มีคนช่วยเหลือ เหมาะนัดสำคัญ เซ็นสัญญา หรือความรัก`
        });
        shortBadges.push({ type: 'good', text: 'ลักฮะเสาวัน' });
      } else if (SIX_COMBO[dbIdx] === person.yearBranchIdx) {
        score += 11;
        positives.push({
          title: `วันลักฮะเสาปี (${dayInfo.dayBranch.zh}${person.yearBranch.zh} 年支六合)`,
          detail: `เปิดทางสังคม การติดต่อผู้ใหญ่ และการเปิดตลาดใหม่ได้อย่างคล่องตัว`
        });
        shortBadges.push({ type: 'good', text: 'ลักฮะเสาปี' });
      } else if (isThreeHarmony(dbIdx, person.dayBranchIdx)) {
        score += 10;
        positives.push({
          title: `วันซาฮะเสาวัน (三合เสริมพลัง)`,
          detail: `พลังธาตุผสานกลมกลืนกับเสาวัน เหมาะประชุมทีม สร้างพันธมิตร และขยายงาน`
        });
        shortBadges.push({ type: 'good', text: 'ซาฮะวัน' });
      } else if (isThreeHarmony(dbIdx, person.yearBranchIdx)) {
        score += 7;
        positives.push({
          title: `วันซาฮะเสาปี (三合สังคม)`,
          detail: `ช่วยเชื่อมโยงคอนเน็กชันและรับแรงสนับสนุนจากคนรอบข้าง`
        });
      }

      // 5. Personal Nobleman / Prosperity / Academic / Sky Horse / Peach Blossom
      const isNobleDM = person.noblemanBranchesDM.includes(dbIdx);
      const isNobleYr = !isNobleDM && person.noblemanBranchesYr.includes(dbIdx);
      if (isNobleDM) {
        score += 18;
        positives.push({
          title: `วันเทพอุปถัมภ์ประจำตัว (天乙贵人日)`,
          detail: `ดาวกุ้ยนั้งจากดิถี ${person.dayStem.zh} — ผู้ใหญ่เมตตา เจอคนช่วยเหลือ คลี่คลายปัญหาได้ดีเยี่ยม`
        });
        shortBadges.unshift({ type: 'gold', text: 'เทพอุปถัมภ์' });
      } else if (isNobleYr) {
        score += 11;
        positives.push({
          title: `วันเทพอุปถัมภ์เสาปี (年干贵人)`,
          detail: `มีแรงหนุนจากสังคมภายนอก เหมาะพบลูกค้า ผู้ใหญ่ หรือขอความร่วมมือ`
        });
        shortBadges.push({ type: 'gold', text: 'อุปถัมภ์ปี' });
      }

      if (dbIdx === person.prosperityBranch) {
        score += 14;
        positives.push({
          title: `วันลกซิ้ง / เปิดทรัพย์ (禄神日)`,
          detail: `ดาวโชคลาภและรายได้ของดิถี ${person.dayStem.zh} — เหมาะเปิดบัญชี ปิดการขาย ลงทุน และรับทรัพย์`
        });
        shortBadges.push({ type: 'gold', text: 'ลกซิ้ง/ทรัพย์' });
      }

      if (dbIdx === person.academicBranch) {
        score += 9;
        positives.push({
          title: `วันบุ้นเชียง / ปัญญา-เอกสาร (文昌日)`,
          detail: `เด่นด้านการเรียน การสอบ การนำเสนองาน เซ็นสัญญา และวางแผนกลยุทธ์`
        });
        if (shortBadges.length < 3) shortBadges.push({ type: 'good', text: 'บุ้นเชียง' });
      }

      if (person.skyHorseBranches.includes(dbIdx)) {
        score += 7;
        positives.push({
          title: `วันม้าเดินทาง / เร่งจังหวะ (驿马日)`,
          detail: `เหมาะแก่การเดินทาง เจรจาต่างถิ่น เปิดตลาดใหม่ ส่งสินค้า หรือเร่งปิดดีล`
        });
        if (shortBadges.length < 3) shortBadges.push({ type: 'info', text: 'ม้าเดินทาง' });
      }

      if (person.peachBranches.includes(dbIdx)) {
        score += 6;
        positives.push({
          title: `วันดอกท้อ / เสน่ห์-สังคม (桃花日)`,
          detail: `เสริมเสน่ห์ เมตตามหานิยม เหมาะออกสื่อ พบลูกค้า สร้างเครือข่าย หรือเดต`
        });
      }

      // 6. Personal Favorable Elements (喜用神)
      const sFav = person.favorableElements.includes(dayInfo.dayStem.elKey);
      const bFav = person.favorableElements.includes(dayInfo.dayBranch.elKey);
      if (sFav && bFav) {
        score += 14;
        positives.push({
          title: `ธาตุวันส่งเสริมดวงเต็มกำลัง (喜用神双旺)`,
          detail: `ทั้งก้านฟ้า (${dayInfo.dayStem.elTh}) และกิ่งดิน (${dayInfo.dayBranch.element}) เป็นธาตุส่งเสริมดวงของ${person.name}`
        });
        if (shortBadges.length < 3) shortBadges.push({ type: 'good', text: 'ธาตุส่งเสริม' });
      } else if (sFav || bFav) {
        score += 7;
        positives.push({
          title: `ธาตุวันช่วยเกื้อหนุนดวง (喜用神)`,
          detail: `${sFav ? `ก้านฟ้าธาตุ${dayInfo.dayStem.elTh}` : `กิ่งดินธาตุ${dayInfo.dayBranch.element}`} ช่วยปรับสมดุลพลังงานให้เจ้าชะตา`
        });
      } else {
        score -= 5;
      }

      score = Math.min(98, Math.max(10, Math.round(score)));

      // Determine final Personal Tier
      let tier = 'neutral';
      let verdictLabel = 'ปานกลาง';
      let verdictDesc = 'พลังงานกลางๆ ใช้ดำเนินกิจวัตรหรือเลือกใช้เฉพาะชั่วยามมงคลของวัน';
      if (isPersonalBreaker || (isDayPillarClash && dayInfo.notSuitableImportant) || score < 40) {
        tier = 'avoid';
        verdictLabel = isPersonalBreaker ? 'ชงเจ้าชะตา · ควรเลี่ยง' : 'ควรระวัง · เลี่ยงงานใหญ่';
        verdictDesc = isPersonalBreaker
          ? 'วันนี้ชงตรงกับปีเกิดของเจ้าชะตา (Personal Breaker) ควรหลีกเลี่ยงการเริ่มต้นงานใหญ่ เซ็นสัญญา หรือพิธีมงคล'
          : 'พลังงานวันปะทะหรือขัดกับผังดวงเจ้าชะตา เน้นงานประจำ พักผ่อน หรือใช้ความรอบคอบเป็นพิเศษ';
      } else if (score >= 76 && !isDayPillarClash && !dayInfo.notSuitableImportant) {
        tier = 'best';
        verdictLabel = 'มงคลสูงสุดสำหรับดวงนี้';
        verdictDesc = 'พลังงานทั้งฤกษ์สากลและผังดวงเฉพาะบุคคลเกื้อหนุนกันอย่างโดดเด่น แนะนำใช้สำหรับเรื่องสำคัญ';
      } else if (score >= 58 && !isDayPillarClash) {
        tier = 'good';
        verdictLabel = 'ดี · ใช้งานได้';
        verdictDesc = 'พลังงานสอดคล้องกับดวงชะตาในเกณฑ์ดี เหมาะนัดหมาย ทำงานสำคัญ และต่อยอดเป้าหมาย';
      }

      // Evaluate all 12 Shichen Hours specifically for this person
      const personalHours = (dayInfo.hours || []).map(h => TongShuEngine.evaluatePersonalHour(h, person));
      const bestHoursCount = personalHours.filter(h => h.tier === 'best' || h.tier === 'good').length;

      // Personalize Good / Bad Activity Icons (real TongShu icons adjusted for Personal Breaker / Day Clash / Nobleman / Prosperity)
      const pGoodSet = new Set((dayInfo.dayGoodIcons || []).map(ic => ic.key));
      const pBadSet = new Set((dayInfo.dayBadIcons || []).map(ic => ic.key));
      const notSuitablePersonal = !!(isPersonalBreaker || dayInfo.notSuitableImportant);

      if (isPersonalBreaker) {
        pGoodSet.clear();
        pGoodSet.add('rest');
        pGoodSet.add('prayer');
        ['business', 'contract', 'wedding', 'finance', 'property', 'travel'].forEach(k => pBadSet.add(k));
      } else {
        if (isDayPillarClash) {
          ['wedding', 'love', 'contract'].forEach(k => { pGoodSet.delete(k); pBadSet.add(k); });
        }
        if (isNobleDM && !dayInfo.notSuitableImportant) {
          pGoodSet.add('meeting');
          pBadSet.delete('meeting');
        }
        if (dbIdx === person.prosperityBranch && !dayInfo.notSuitableImportant) {
          pGoodSet.add('finance');
          pBadSet.delete('finance');
        }
      }
      pBadSet.forEach(k => pGoodSet.delete(k));
      if (pGoodSet.size === 0) pGoodSet.add('rest');

      const personalGoodIcons = Array.from(pGoodSet).map(k => ({ key: k, ...CAL_ACTIVITY_ICONS[k] }));
      const personalBadIcons = Array.from(pBadSet).map(k => ({ key: k, ...CAL_ACTIVITY_ICONS[k] }));

      return {
        dayInfo,
        score,
        tier,
        verdictLabel,
        verdictDesc,
        isPersonalBreaker,
        isDayPillarClash,
        notSuitablePersonal,
        positives,
        cautions,
        shortBadges: shortBadges.slice(0, 3),
        personalGoodIcons,
        personalBadIcons,
        personalHours,
        bestHoursCount
      };
    }
  };

  // Expose engine to window
  TongShuEngine.DAY_OFFICERS = DAY_OFFICERS;
  TongShuEngine.CAL_ACTIVITY_ICONS = CAL_ACTIVITY_ICONS;
  window.TongShuEngine = TongShuEngine;

  // ==========================================================================
  // 3. UI CONTROLLER FOR TONG SHU APP VIEW
  // ==========================================================================

  const TongShuApp = {
    currentDate: new Date(),
    currentMode: 'basic', // 'basic' (Today's hourly only) | 'expert' (Full almanac, finder, calendar)
    currentSubView: 'almanac', // 'almanac' | 'finder' | 'calendar' | 'personal'
    currentPurpose: 'opening',
    hourFilter: 'all', // 'all' | 'good' | 'avoid'
    showExtendedDesc: true,
    calendarYear: new Date().getFullYear(),
    calendarMonth: new Date().getMonth() + 1,
    personalYear: new Date().getFullYear(),
    personalMonth: new Date().getMonth() + 1,
    personalProfile: null,
    personalFilterTier: 'all',
    personalSelectedIso: null,
    pickerViewYear: new Date().getFullYear(),
    pickerViewMonth: new Date().getMonth(),
    pickerOpen: false,
    clockInterval: null,

    isLoggedIn: function () {
      return !!(window.AuthManager && window.AuthManager.isLoggedIn());
    },

    init: function () {
      this.bindDOMElements();
      this.bindEvents();
      this.startLiveClock();
      this.switchMode('basic', false);
      this.render();
      console.log('[TongShu] Auspicious Almanac Engine initialized successfully.');
    },

    onAuthStateChange: function (isLoggedIn) {
      const lockBadge = document.getElementById('tsExpertLockBadge');
      if (lockBadge) {
        lockBadge.style.display = isLoggedIn ? 'none' : 'inline-flex';
      }
      if (!isLoggedIn && this.currentMode === 'expert') {
        this.switchMode('basic', true);
      }
    },

    switchMode: function (mode, shouldRender = true) {
      if (mode === 'expert' && !this.isLoggedIn()) {
        if (window.AuthManager && typeof window.AuthManager.openModal === 'function') {
          window.AuthManager.openModal('login', 'tongshu_expert');
        }
        mode = 'basic';
      }
      this.currentMode = mode;
      const isExpert = mode === 'expert';
      const isAuth = this.isLoggedIn();

      const lockBadge = document.getElementById('tsExpertLockBadge');
      if (lockBadge) {
        lockBadge.style.display = isAuth ? 'none' : 'inline-flex';
      }

      const basicBtn = document.getElementById('tsModeBasicBtn');
      const expertBtn = document.getElementById('tsModeExpertBtn');
      const basicInfo = document.getElementById('tsModeBasicInfo');
      const expertInfo = document.getElementById('tsModeExpertInfo');

      if (basicBtn) basicBtn.classList.toggle('active', !isExpert);
      if (expertBtn) expertBtn.classList.toggle('active', isExpert);
      if (basicInfo) basicInfo.classList.toggle('hidden', isExpert);
      if (expertInfo) expertInfo.classList.toggle('hidden', !isExpert);

      const toolbarCard = document.getElementById('tsToolbarCard');
      const heroCard = document.getElementById('tsHeroCard');
      const activitiesGrid = document.getElementById('tsActivitiesGrid');
      const directionsGrid = document.getElementById('tsDirectionsGrid');
      const deityCardSection = document.getElementById('tsDeityCardSection');

      if (!isExpert) {
        // Basic Mode: Force Today & Daily Almanac subview, show ONLY Hourly (12 Shichen) section
        this.currentDate = new Date();
        this.currentSubView = 'almanac';
        if (this.el && this.el.subViewAlmanac) this.el.subViewAlmanac.classList.remove('hidden');
        if (this.el && this.el.subViewFinder) this.el.subViewFinder.classList.add('hidden');
        if (this.el && this.el.subViewCalendar) this.el.subViewCalendar.classList.add('hidden');
        if (this.el && this.el.subViewPersonal) this.el.subViewPersonal.classList.add('hidden');

        if (toolbarCard) toolbarCard.style.display = 'none';
        if (heroCard) heroCard.style.display = 'none';
        if (activitiesGrid) activitiesGrid.style.display = 'none';
        if (directionsGrid) directionsGrid.style.display = 'none';
        if (deityCardSection) deityCardSection.style.display = 'none';
      } else {
        // Expert Mode: Show full toolbar & daily sections
        if (toolbarCard) toolbarCard.style.display = '';
        if (heroCard) heroCard.style.display = '';
        if (activitiesGrid) activitiesGrid.style.display = '';
        if (directionsGrid) directionsGrid.style.display = '';
        if (deityCardSection) deityCardSection.style.display = '';
      }

      if (shouldRender) {
        this.render();
      }
    },

    bindDOMElements: function () {
      this.el = {
        view: document.getElementById('tongShuAppView'),
        datePicker: document.getElementById('tsDatePicker'),
        datePickerWrap: document.getElementById('tsDatePickerWrap'),
        datePickerTrigger: document.getElementById('tsDatePickerTrigger'),
        datePickerLabel: document.getElementById('tsDatePickerLabel'),
        dateCalPopover: document.getElementById('tsDateCalendarPopover'),
        popPrevMonth: document.getElementById('tsPopPrevMonth'),
        popNextMonth: document.getElementById('tsPopNextMonth'),
        popMonthSelect: document.getElementById('tsPopMonthSelect'),
        popYearSelect: document.getElementById('tsPopYearSelect'),
        popDaysGrid: document.getElementById('tsPopDaysGrid'),
        popTodayBtn: document.getElementById('tsPopTodayBtn'),
        popCloseBtn: document.getElementById('tsPopCloseBtn'),
        popFooterInfo: document.getElementById('tsPopFooterInfo'),
        prevDayBtn: document.getElementById('tsPrevDayBtn'),
        nextDayBtn: document.getElementById('tsNextDayBtn'),
        todayBtn: document.getElementById('tsTodayBtn'),
        copyDailyBtn: document.getElementById('tsCopyDailyBtn'),
        shareLineBtn: document.getElementById('tsShareLineBtn'),

        // Subtabs
        subTabAlmanac: document.getElementById('tsSubTabAlmanac'),
        subTabFinder: document.getElementById('tsSubTabFinder'),
        subTabCalendar: document.getElementById('tsSubTabCalendar'),
        subTabPersonal: document.getElementById('tsSubTabPersonal'),

        // Subview Containers
        subViewAlmanac: document.getElementById('tsSubViewAlmanac'),
        subViewFinder: document.getElementById('tsSubViewFinder'),
        subViewCalendar: document.getElementById('tsSubViewCalendar'),
        subViewPersonal: document.getElementById('tsSubViewPersonal'),

        // Personal Date Selection Elements
        personalSavedSelect: document.getElementById('tsPersonalSavedSelect'),
        personalForm: document.getElementById('tsPersonalForm'),
        personalName: document.getElementById('tsPersonalName'),
        personalBirthDate: document.getElementById('tsPersonalBirthDate'),
        personalBirthHour: document.getElementById('tsPersonalBirthHour'),
        personalBirthMinute: document.getElementById('tsPersonalBirthMinute'),
        personalUnknownTime: document.getElementById('tsPersonalUnknownTime'),
        personalGender: document.getElementById('tsPersonalGender'),
        personalChartSummary: document.getElementById('tsPersonalChartSummary'),
        personalCalendarSection: document.getElementById('tsPersonalCalendarSection'),
        personalPrevMonthBtn: document.getElementById('tsPersonalPrevMonthBtn'),
        personalNextMonthBtn: document.getElementById('tsPersonalNextMonthBtn'),
        personalMonthSelect: document.getElementById('tsPersonalMonthSelect'),
        personalYearSelect: document.getElementById('tsPersonalYearSelect'),
        personalFilterBar: document.getElementById('tsPersonalFilterBar'),
        personalMonthSummary: document.getElementById('tsPersonalMonthSummary'),
        personalDayDetail: document.getElementById('tsPersonalDayDetail'),
        personalCalGrid: document.getElementById('tsPersonalCalGrid'),

        // Daily View Elements
        heroDateGregorian: document.getElementById('tsHeroDateGregorian'),
        heroDateLunar: document.getElementById('tsHeroDateLunar'),
        heroDayGanZhi: document.getElementById('tsHeroDayGanZhi'),
        heroDateOfficerBox: document.getElementById('tsHeroDateOfficerBox'),
        heroScoreBadge: document.getElementById('tsHeroScoreBadge'),
        heroStatusTitle: document.getElementById('tsHeroStatusTitle'),
        heroSolarTermBadge: document.getElementById('tsHeroSolarTermBadge'),
        heroOfficerBadge: document.getElementById('tsHeroOfficerBadge'),
        heroMansionBadge: document.getElementById('tsHeroMansionBadge'),
        heroNaYinBadge: document.getElementById('tsHeroNaYinBadge'),
        heroOfficerSummary: document.getElementById('tsHeroOfficerSummary'),
        twelveOfficersStrip: document.getElementById('tsTwelveOfficersStrip'),
        officerQuickDetail: document.getElementById('tsOfficerQuickDetail'),

        // Activities
        suitableTagsList: document.getElementById('tsSuitableTagsList'),
        tabooTagsList: document.getElementById('tsTabooTagsList'),

        // Directions & Clash
        dirCaiShen: document.getElementById('tsDirCaiShen'),
        dirXiShen: document.getElementById('tsDirXiShen'),
        dirGuiShen: document.getElementById('tsDirGuiShen'),
        clashZodiac: document.getElementById('tsClashZodiac'),
        shaDir: document.getElementById('tsShaDir'),

        // Hourly Fortune (Ming Li Clock Description + Metasoft 12-Hour Stars Matrix)
        clockDayOverview: document.getElementById('tsClockDayOverview'),
        hoursStarsMatrix: document.getElementById('tsHoursStarsMatrix'),
        hourFilterBar: document.getElementById('tsHourFilterBar'),
        extendedDescToggle: document.getElementById('tsExtendedDescToggle'),
        hoursGrid: document.getElementById('tsHoursGrid'),
        liveClockText: document.getElementById('tsLiveClockText'),
        currentShichenBadge: document.getElementById('tsCurrentShichenBadge'),

        // Deity Oracle Card
        deityCardImage: document.getElementById('tsDeityCardImage'),
        deityCardName: document.getElementById('tsDeityCardName'),
        deityCardElement: document.getElementById('tsDeityCardElement'),
        deityCardQuote: document.getElementById('tsDeityCardQuote'),
        deityCardAdvice: document.getElementById('tsDeityCardAdvice'),
        deityLuckyNumbers: document.getElementById('tsDeityLuckyNumbers'),
        deityLuckyColor: document.getElementById('tsDeityLuckyColor'),
        prayBlessingBtn: document.getElementById('tsPrayBlessingBtn'),
        jumpToReadingBtn: document.getElementById('tsJumpToReadingBtn'),

        // Purpose Finder Elements
        purposePills: document.querySelectorAll('.ts-purpose-pill'),
        finderResultsList: document.getElementById('tsFinderResultsList'),

        // Monthly Calendar Elements
        calMonthSelect: document.getElementById('tsCalMonthSelect'),
        calYearSelect: document.getElementById('tsCalYearSelect'),
        calPrevMonthBtn: document.getElementById('tsCalPrevMonthBtn'),
        calNextMonthBtn: document.getElementById('tsCalNextMonthBtn'),
        calDaysGrid: document.getElementById('tsCalDaysGrid')
      };
    },

    bindEvents: function () {
      const self = this;

      // Date Picker Sync (hidden native input fallback)
      if (this.el.datePicker) {
        this.el.datePicker.addEventListener('change', (e) => {
          if (e.target.value) {
            const parts = e.target.value.split('-');
            self.currentDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            self.calendarYear = self.currentDate.getFullYear();
            self.calendarMonth = self.currentDate.getMonth() + 1;
            self.render();
          }
        });
      }

      // Interactive Calendar Popover Picker (TongShu Expert)
      if (this.el.popYearSelect && this.el.popYearSelect.options.length === 0) {
        const frag = document.createDocumentFragment();
        for (let y = 1950; y <= 2050; y++) {
          const opt = document.createElement('option');
          opt.value = String(y);
          opt.textContent = `พ.ศ. ${y + 543} (${y})`;
          frag.appendChild(opt);
        }
        this.el.popYearSelect.appendChild(frag);
      }

      if (this.el.datePickerTrigger) {
        this.el.datePickerTrigger.addEventListener('click', (e) => {
          e.stopPropagation();
          self.toggleDateCalendarPopover();
        });
      }

      if (this.el.dateCalPopover) {
        this.el.dateCalPopover.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      if (this.el.popPrevMonth) {
        this.el.popPrevMonth.addEventListener('click', () => {
          self.pickerViewMonth--;
          if (self.pickerViewMonth < 0) {
            self.pickerViewMonth = 11;
            self.pickerViewYear--;
          }
          self.renderDateCalendarPopover();
        });
      }

      if (this.el.popNextMonth) {
        this.el.popNextMonth.addEventListener('click', () => {
          self.pickerViewMonth++;
          if (self.pickerViewMonth > 11) {
            self.pickerViewMonth = 0;
            self.pickerViewYear++;
          }
          self.renderDateCalendarPopover();
        });
      }

      if (this.el.popMonthSelect) {
        this.el.popMonthSelect.addEventListener('change', (e) => {
          self.pickerViewMonth = parseInt(e.target.value, 10);
          self.renderDateCalendarPopover();
        });
      }

      if (this.el.popYearSelect) {
        this.el.popYearSelect.addEventListener('change', (e) => {
          self.pickerViewYear = parseInt(e.target.value, 10);
          self.renderDateCalendarPopover();
        });
      }

      if (this.el.popTodayBtn) {
        this.el.popTodayBtn.addEventListener('click', () => {
          self.currentDate = new Date();
          self.calendarYear = self.currentDate.getFullYear();
          self.calendarMonth = self.currentDate.getMonth() + 1;
          self.closeDateCalendarPopover();
          self.render();
        });
      }

      if (this.el.popCloseBtn) {
        this.el.popCloseBtn.addEventListener('click', () => {
          self.closeDateCalendarPopover();
        });
      }

      document.addEventListener('click', (e) => {
        if (self.pickerOpen && self.el.datePickerWrap && !self.el.datePickerWrap.contains(e.target)) {
          self.closeDateCalendarPopover();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && self.pickerOpen) {
          self.closeDateCalendarPopover();
        }
      });

      // Prev / Next / Today
      if (this.el.prevDayBtn) {
        this.el.prevDayBtn.addEventListener('click', () => {
          self.currentDate.setDate(self.currentDate.getDate() - 1);
          self.calendarYear = self.currentDate.getFullYear();
          self.calendarMonth = self.currentDate.getMonth() + 1;
          self.render();
        });
      }
      if (this.el.nextDayBtn) {
        this.el.nextDayBtn.addEventListener('click', () => {
          self.currentDate.setDate(self.currentDate.getDate() + 1);
          self.calendarYear = self.currentDate.getFullYear();
          self.calendarMonth = self.currentDate.getMonth() + 1;
          self.render();
        });
      }
      if (this.el.todayBtn) {
        this.el.todayBtn.addEventListener('click', () => {
          self.currentDate = new Date();
          self.calendarYear = self.currentDate.getFullYear();
          self.calendarMonth = self.currentDate.getMonth() + 1;
          self.render();
        });
      }

      // Subtab Switches
      if (this.el.subTabAlmanac) {
        this.el.subTabAlmanac.addEventListener('click', () => self.switchSubView('almanac'));
      }
      if (this.el.subTabFinder) {
        this.el.subTabFinder.addEventListener('click', () => self.switchSubView('finder'));
      }
      if (this.el.subTabCalendar) {
        this.el.subTabCalendar.addEventListener('click', () => self.switchSubView('calendar'));
      }
      if (this.el.subTabPersonal) {
        this.el.subTabPersonal.addEventListener('click', () => self.switchSubView('personal'));
      }

      // Personal Date Selection Form & Controls
      this.initPersonalControls();

      // Purpose Pills
      if (this.el.purposePills) {
        this.el.purposePills.forEach(pill => {
          pill.addEventListener('click', () => {
            self.el.purposePills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            self.currentPurpose = pill.getAttribute('data-purpose') || 'opening';
            self.renderFinder();
          });
        });
      }

      // Calendar Navigation
      if (this.el.calPrevMonthBtn) {
        this.el.calPrevMonthBtn.addEventListener('click', () => {
          self.calendarMonth--;
          if (self.calendarMonth < 1) {
            self.calendarMonth = 12;
            self.calendarYear--;
          }
          self.renderCalendar();
        });
      }
      if (this.el.calNextMonthBtn) {
        this.el.calNextMonthBtn.addEventListener('click', () => {
          self.calendarMonth++;
          if (self.calendarMonth > 12) {
            self.calendarMonth = 1;
            self.calendarYear++;
          }
          self.renderCalendar();
        });
      }
      if (this.el.calMonthSelect) {
        this.el.calMonthSelect.addEventListener('change', (e) => {
          self.calendarMonth = parseInt(e.target.value);
          self.renderCalendar();
        });
      }
      if (this.el.calYearSelect) {
        this.el.calYearSelect.addEventListener('change', (e) => {
          self.calendarYear = parseInt(e.target.value);
          self.renderCalendar();
        });
      }

      // Pray Blessing Modal / Animation
      if (this.el.prayBlessingBtn) {
        this.el.prayBlessingBtn.addEventListener('click', () => {
          self.showBlessingToast();
        });
      }

      // Jump to Reading Tab with Deity Card Context
      if (this.el.jumpToReadingBtn) {
        this.el.jumpToReadingBtn.addEventListener('click', () => {
          const tabReadingBtn = document.getElementById('tabReadingBtn');
          if (tabReadingBtn) tabReadingBtn.click();
          // Populate question input with deity focus
          const questionInput = document.getElementById('userQuestionInput');
          if (questionInput) {
            questionInput.value = `ขอคำชี้แนะและพลังมงคลประจำวัน จากองค์เทพผู้พิทักษ์แห่งวันนี้`;
          }
        });
      }

      // Copy Daily Summary
      if (this.el.copyDailyBtn) {
        this.el.copyDailyBtn.addEventListener('click', () => self.copyDailySummary());
      }

      // Share to LINE
      if (this.el.shareLineBtn) {
        this.el.shareLineBtn.addEventListener('click', () => self.shareToLine());
      }

      // Hourly Filter Pills & Extended Description Toggle
      if (this.el.hourFilterBar) {
        this.el.hourFilterBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.ts-hour-filter-btn');
          if (!btn) return;
          self.el.hourFilterBar.querySelectorAll('.ts-hour-filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          self.hourFilter = btn.getAttribute('data-filter') || 'all';
          self.renderDailyAlmanac();
        });
      }
      if (this.el.extendedDescToggle) {
        this.el.extendedDescToggle.addEventListener('change', (e) => {
          self.showExtendedDesc = !!e.target.checked;
          self.renderDailyAlmanac();
        });
      }
    },

    switchSubView: function (subViewName) {
      this.currentSubView = subViewName;
      const { subTabAlmanac, subTabFinder, subTabCalendar, subTabPersonal, subViewAlmanac, subViewFinder, subViewCalendar, subViewPersonal } = this.el;

      [subTabAlmanac, subTabFinder, subTabCalendar, subTabPersonal].forEach(t => t?.classList.remove('active'));
      [subViewAlmanac, subViewFinder, subViewCalendar, subViewPersonal].forEach(v => v?.classList.add('hidden'));

      if (subViewName === 'almanac') {
        subTabAlmanac?.classList.add('active');
        subViewAlmanac?.classList.remove('hidden');
        this.renderDailyAlmanac();
      } else if (subViewName === 'finder') {
        subTabFinder?.classList.add('active');
        subViewFinder?.classList.remove('hidden');
        this.renderFinder();
      } else if (subViewName === 'calendar') {
        subTabCalendar?.classList.add('active');
        subViewCalendar?.classList.remove('hidden');
        this.renderCalendar();
      } else if (subViewName === 'personal') {
        subTabPersonal?.classList.add('active');
        subViewPersonal?.classList.remove('hidden');
        this.populatePersonalSavedProfiles();
        if (this.personalProfile) {
          this.renderPersonalCalendar();
        }
      }
    },

    startLiveClock: function () {
      const self = this;
      this.updateLiveClockText();
      if (this.clockInterval) clearInterval(this.clockInterval);
      this.clockInterval = setInterval(() => {
        self.updateLiveClockText();
      }, 30000);
    },

    updateLiveClockText: function () {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const hourVal = now.getHours();

      // Find current shichen
      let currentSh = SHICHEN_TABLE[0];
      for (const sh of SHICHEN_TABLE) {
        if (sh.startH === 23) {
          if (hourVal >= 23 || hourVal < 1) { currentSh = sh; break; }
        } else if (hourVal >= sh.startH && hourVal < sh.endH) {
          currentSh = sh; break;
        }
      }

      if (this.el.liveClockText) {
        this.el.liveClockText.innerHTML = `<i class="fa-regular fa-clock"></i> เวลาปัจจุบัน <strong>${h}:${m}</strong> น.`;
      }
      if (this.el.currentShichenBadge) {
        this.el.currentShichenBadge.innerHTML = `<i class="fa-solid fa-hourglass-half"></i> ขณะนี้: <strong>${currentSh.nameTh}</strong> <span class="ts-shichen-badge-time">(${currentSh.timeRange})</span>`;
      }
    },

    formatShortThaiDate: function (dateObj) {
      const shortMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const d = dateObj.getDate();
      const m = shortMonths[dateObj.getMonth()];
      const y = dateObj.getFullYear();
      return `${d} ${m} ${y + 543} (${y})`;
    },

    openDateCalendarPopover: function () {
      if (!this.el.dateCalPopover) return;
      this.pickerViewYear = this.currentDate.getFullYear();
      this.pickerViewMonth = this.currentDate.getMonth();
      this.pickerOpen = true;
      this.el.dateCalPopover.classList.remove('hidden');
      if (this.el.datePickerTrigger) {
        this.el.datePickerTrigger.setAttribute('aria-expanded', 'true');
        this.el.datePickerTrigger.classList.add('open');
      }
      this.renderDateCalendarPopover();
    },

    closeDateCalendarPopover: function () {
      if (!this.el.dateCalPopover) return;
      this.pickerOpen = false;
      this.el.dateCalPopover.classList.add('hidden');
      if (this.el.datePickerTrigger) {
        this.el.datePickerTrigger.setAttribute('aria-expanded', 'false');
        this.el.datePickerTrigger.classList.remove('open');
      }
    },

    toggleDateCalendarPopover: function () {
      if (this.pickerOpen) {
        this.closeDateCalendarPopover();
      } else {
        this.openDateCalendarPopover();
      }
    },

    renderDateCalendarPopover: function () {
      if (!this.el.popDaysGrid) return;
      const self = this;
      const viewY = this.pickerViewYear;
      const viewM = this.pickerViewMonth; // 0-indexed

      if (this.el.popMonthSelect) this.el.popMonthSelect.value = String(viewM);
      if (this.el.popYearSelect) {
        const clampedY = Math.max(1950, Math.min(2050, viewY));
        this.el.popYearSelect.value = String(clampedY);
      }

      const firstDayDow = new Date(viewY, viewM, 1).getDay();
      const daysInMonth = new Date(viewY, viewM + 1, 0).getDate();
      const daysInPrevMonth = new Date(viewY, viewM, 0).getDate();

      const today = new Date();
      const selY = this.currentDate.getFullYear();
      const selM = this.currentDate.getMonth();
      const selD = this.currentDate.getDate();

      let html = '';

      // Leading muted days from previous month
      for (let i = firstDayDow - 1; i >= 0; i--) {
        const prevD = daysInPrevMonth - i;
        html += `<button type="button" class="ts-pop-day ts-pop-day-other" data-y="${viewM === 0 ? viewY - 1 : viewY}" data-m="${viewM === 0 ? 11 : viewM - 1}" data-d="${prevD}">${prevD}</button>`;
      }

      // Current month days
      for (let d = 1; d <= daysInMonth; d++) {
        const isToday = (viewY === today.getFullYear() && viewM === today.getMonth() && d === today.getDate());
        const isSelected = (viewY === selY && viewM === selM && d === selD);
        const dow = (firstDayDow + d - 1) % 7;
        const classes = ['ts-pop-day'];
        if (dow === 0) classes.push('ts-pop-day-sun');
        if (isToday) classes.push('ts-pop-day-today');
        if (isSelected) classes.push('ts-pop-day-selected');
        html += `<button type="button" class="${classes.join(' ')}" data-y="${viewY}" data-m="${viewM}" data-d="${d}">${d}</button>`;
      }

      // Trailing muted days to complete grid rows cleanly
      const totalCells = firstDayDow + daysInMonth;
      const trailing = (7 - (totalCells % 7)) % 7;
      for (let d = 1; d <= trailing; d++) {
        html += `<button type="button" class="ts-pop-day ts-pop-day-other" data-y="${viewM === 11 ? viewY + 1 : viewY}" data-m="${viewM === 11 ? 0 : viewM + 1}" data-d="${d}">${d}</button>`;
      }

      this.el.popDaysGrid.innerHTML = html;

      // Footer summary for currently selected date
      if (this.el.popFooterInfo) {
        try {
          const info = TongShuEngine.calculate(this.currentDate);
          const gz = info && info.dayPillar ? `${info.dayPillar.stem.zh}${info.dayPillar.branch.zh}` : '';
          this.el.popFooterInfo.textContent = gz ? `วัน${gz} · ${this.formatShortThaiDate(this.currentDate)}` : this.formatShortThaiDate(this.currentDate);
        } catch (e) {
          this.el.popFooterInfo.textContent = this.formatShortThaiDate(this.currentDate);
        }
      }

      this.el.popDaysGrid.querySelectorAll('.ts-pop-day').forEach(btn => {
        btn.addEventListener('click', () => {
          const y = parseInt(btn.getAttribute('data-y'), 10);
          const m = parseInt(btn.getAttribute('data-m'), 10);
          const d = parseInt(btn.getAttribute('data-d'), 10);
          self.currentDate = new Date(y, m, d);
          self.calendarYear = y;
          self.calendarMonth = m + 1;
          self.closeDateCalendarPopover();
          self.render();
        });
      });
    },

    render: function () {
      // Sync hidden native date picker & visible calendar trigger label
      if (this.el.datePicker) {
        const y = this.currentDate.getFullYear();
        const m = String(this.currentDate.getMonth() + 1).padStart(2, '0');
        const d = String(this.currentDate.getDate()).padStart(2, '0');
        this.el.datePicker.value = `${y}-${m}-${d}`;
      }
      if (this.el.datePickerLabel) {
        this.el.datePickerLabel.textContent = this.formatShortThaiDate(this.currentDate);
      }

      if (this.currentSubView === 'almanac') {
        this.renderDailyAlmanac();
      } else if (this.currentSubView === 'finder') {
        this.renderFinder();
      } else if (this.currentSubView === 'calendar') {
        this.renderCalendar();
      } else if (this.currentSubView === 'personal') {
        this.populatePersonalSavedProfiles();
        if (this.personalProfile) this.renderPersonalCalendar();
      }
    },

    renderDailyAlmanac: function () {
      if (this.currentMode === 'basic') {
        this.currentDate = new Date();
      }
      const info = TongShuEngine.calculate(this.currentDate);
      const hourlyTitle = document.getElementById('tsHourlySectionTitle');
      if (hourlyTitle) {
        if (this.currentMode === 'basic') {
          hourlyTitle.innerHTML = `<i class="fa-solid fa-clock-rotate-left"></i> ฤกษ์ยามวันนี้ รายชั่วโมง (${info.gregorianThai})`;
        } else {
          hourlyTitle.innerHTML = `<i class="fa-solid fa-clock-rotate-left"></i> ฤกษ์ยามมงคล 12 ชั่วยาม (${info.gregorianThai})`;
        }
      }

      // Hero Section
      if (this.el.heroDateGregorian) this.el.heroDateGregorian.textContent = info.gregorianThai;
      if (this.el.heroDateLunar) this.el.heroDateLunar.textContent = info.lunarDateString;
      if (this.el.heroDayGanZhi) {
        this.el.heroDayGanZhi.innerHTML = `วัน <strong>${info.dayGanZhi}</strong> (${info.dayStem.th} • ${info.dayBranch.th})`;
      }
      if (this.el.heroDateOfficerBox) {
        const off = info.officer;
        const offShortTh = (off.th || '').split(' ')[0];
        this.el.heroDateOfficerBox.className = `ts-officer-hero-pill ${off.badgeClass || 'officer-neutral'}`;
        this.el.heroDateOfficerBox.innerHTML = `
          <span class="ts-officer-hero-kicker">12 เจ้า · Date Selection</span>
          <span class="ts-officer-hero-main">วัน ${off.en} <span class="ts-officer-hero-zh">(${off.zh} · ${offShortTh})</span></span>
        `;
      }
      if (this.el.heroScoreBadge) {
        this.el.heroScoreBadge.innerHTML = `<i class="fa-solid fa-star"></i> ความมงคล ${info.baseScore}% (${info.officer.stars})`;
      }
      if (this.el.heroStatusTitle) {
        this.el.heroStatusTitle.textContent = info.dayStatusTitle;
        const tier = info.dayStatusTier || (info.isYellowPath ? 'gold' : 'caution');
        this.el.heroStatusTitle.className = `ts-status-title ${tier}`;
      }

      if (this.el.heroSolarTermBadge) this.el.heroSolarTermBadge.textContent = `สารท ${info.currentSolarTerm}`;
      if (this.el.heroOfficerBadge) {
        this.el.heroOfficerBadge.innerHTML = `<i class="fa-solid fa-shield-halved"></i> 12 เจ้า Date Selection: <strong>วัน ${info.officer.en}</strong> (${info.officer.zh} · ${info.officer.th}) · ${info.officer.quality}`;
      }
      if (this.el.heroMansionBadge) {
        this.el.heroMansionBadge.innerHTML = `<i class="fa-solid fa-certificate"></i> 28 ดาวฤกษ์: ${info.mansion.zh} (${info.mansion.nameTh})`;
      }
      if (this.el.heroNaYinBadge) this.el.heroNaYinBadge.textContent = `ธาตุสถิต: ${info.naYin}`;
      if (this.el.heroOfficerSummary) this.el.heroOfficerSummary.textContent = `${info.officer.desc} • ${info.mansion.desc}`;

      // 12 Day Officers (12 เจ้า Date Selection) Interactive Reference Strip
      if (this.el.twelveOfficersStrip) {
        const self = this;
        const activeIdx = info.officerIdx;
        this.el.twelveOfficersStrip.innerHTML = DAY_OFFICERS.map((off, idx) => {
          const isTodayOff = idx === activeIdx;
          const shortTh = (off.th || '').split(' ')[0];
          const cls = [
            'ts-officer-chip',
            off.badgeClass || 'officer-neutral',
            isTodayOff ? 'is-active' : ''
          ].filter(Boolean).join(' ');
          return `
            <button type="button" class="${cls}" data-off-idx="${idx}" title="${idx + 1}. ${off.en} (${off.zh} · ${off.th}) — ${off.quality}: ${off.desc}">
              <span class="ts-off-chip-top">
                <span class="ts-off-chip-zh">${off.zh}</span>
                <span class="ts-off-chip-en">${off.en}</span>
              </span>
              <span class="ts-off-chip-th">${shortTh}</span>
            </button>
          `;
        }).join('');

        if (this.el.officerQuickDetail) {
          this.el.officerQuickDetail.classList.add('hidden');
          this.el.officerQuickDetail.removeAttribute('data-open-idx');
        }

        this.el.twelveOfficersStrip.querySelectorAll('.ts-officer-chip').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-off-idx'), 10);
            const detailEl = self.el.officerQuickDetail;
            if (!detailEl) return;
            const prevOpen = detailEl.getAttribute('data-open-idx');
            if (prevOpen === String(idx) && !detailEl.classList.contains('hidden')) {
              detailEl.classList.add('hidden');
              detailEl.removeAttribute('data-open-idx');
              return;
            }
            const off = DAY_OFFICERS[idx];
            const dbOff = (window.TWELVE_DAY_OFFICERS_DB && window.TWELVE_DAY_OFFICERS_DB.officers && window.TWELVE_DAY_OFFICERS_DB.officers[idx]) || off;
            const isTodayOff = idx === activeIdx;
            detailEl.setAttribute('data-open-idx', String(idx));
            detailEl.classList.remove('hidden');
            detailEl.innerHTML = `
              <div class="ts-off-detail-head">
                <div class="ts-off-detail-title">
                  <span class="ts-off-detail-zh">${off.zh}</span>
                  <span><strong>${idx + 1}. วัน ${off.en}</strong> (${off.py} · ${off.th})</span>
                  <span class="ts-off-detail-qual ${off.badgeClass || ''}">${off.quality}</span>
                  ${isTodayOff ? '<span class="ts-off-detail-today">เจ้าประจำวันที่เลือก</span>' : ''}
                </div>
                <button type="button" class="ts-off-detail-close" id="tsOffDetailCloseBtn" aria-label="ปิด">&times;</button>
              </div>
              <p class="ts-off-detail-desc">${dbOff.desc || off.desc}${dbOff.guidelines ? ' — ' + dbOff.guidelines : ''}</p>
              <div class="ts-off-detail-cols">
                <div class="ts-off-detail-col good">
                  <span class="ts-off-detail-col-lbl"><i class="fa-solid fa-plus"></i> เหมาะทำ (宜):</span>
                  <span>${(off.suitable || []).join(' · ')}</span>
                </div>
                <div class="ts-off-detail-col bad">
                  <span class="ts-off-detail-col-lbl"><i class="fa-solid fa-minus"></i> ควรเลี่ยง (忌):</span>
                  <span>${(off.taboo || []).join(' · ')}</span>
                </div>
              </div>
            `;
            const closeBtn = document.getElementById('tsOffDetailCloseBtn');
            if (closeBtn) {
              closeBtn.addEventListener('click', () => {
                detailEl.classList.add('hidden');
                detailEl.removeAttribute('data-open-idx');
              });
            }
          });
        });
      }

      // Activities: Suitable (宜) & Taboo (忌)
      if (this.el.suitableTagsList) {
        this.el.suitableTagsList.innerHTML = info.officer.suitable.map(act => `
          <span class="ts-act-tag suitable"><i class="fa-solid fa-circle-check"></i> ${act}</span>
        `).join('');
      }
      if (this.el.tabooTagsList) {
        this.el.tabooTagsList.innerHTML = info.officer.taboo.map(act => `
          <span class="ts-act-tag taboo"><i class="fa-solid fa-circle-xmark"></i> ${act}</span>
        `).join('');
      }

      // Auspicious Directions & Clash
      if (this.el.dirCaiShen) this.el.dirCaiShen.textContent = info.caiShenDir;
      if (this.el.dirXiShen) this.el.dirXiShen.textContent = info.xiShenDir;
      if (this.el.dirGuiShen) this.el.dirGuiShen.textContent = info.guiShenDir;
      if (this.el.clashZodiac) this.el.clashZodiac.textContent = `ชงปี ${info.clashZodiac}`;
      if (this.el.shaDir) this.el.shaDir.textContent = info.shaDir;

      // Compact Ming Li Day Pillar Overview Strip (visible in both Basic & Expert modes)
      if (this.el.clockDayOverview) {
        const officerNum = (info.officerIdx || 0) + 1;
        this.el.clockDayOverview.innerHTML = `
          <div class="ts-clock-day-left">
            <div class="ts-clock-day-badge el-${info.dayStem.elKey}">
              <span class="ts-clock-day-emoji">${info.dayBranch.emoji}</span>
              <div class="ts-clock-day-gz">${info.dayGanZhi}</div>
              <div class="ts-clock-day-en">${info.dayStem.elEn} ${info.dayBranch.animalEn}</div>
            </div>
            <div class="ts-clock-day-clash">
              <i class="fa-solid fa-triangle-exclamation"></i> ไม่เหมาะสำหรับปีชง: <strong>${info.clashZodiac}</strong>
            </div>
          </div>
          <div class="ts-clock-day-right">
            <div class="ts-clock-day-pillars">
              <span><strong>เสาปี:</strong> ${info.yearGanZhi} (${info.yearStem.elEn} ${info.yearBranch.animalEn})</span>
              <span><strong>เสาเดือน:</strong> ${info.monthGanZhi} (${info.monthStem.elEn} ${info.monthBranch.animalEn})</span>
              <span><strong>เสาวัน:</strong> ${info.dayGanZhi} (${info.dayStem.elTh}·${info.dayBranch.thShort})</span>
            </div>
            <div class="ts-clock-day-acts">
              <div class="ts-clock-act-row good">
                <span class="ts-act-icon good"><i class="fa-solid fa-plus"></i></span>
                <div><strong>เหมาะทำวันนี้:</strong> ${info.officer.suitable.join(', ')}</div>
              </div>
              <div class="ts-clock-act-row bad">
                <span class="ts-act-icon bad"><i class="fa-solid fa-minus"></i></span>
                <div><strong>ควรเลี่ยงวันนี้:</strong> ${info.officer.taboo.join(', ')}</div>
              </div>
            </div>
            <div class="ts-clock-day-officer">
              <strong>${officerNum}. ${info.officer.py} · ${info.officer.en} (${info.officer.zh} ${info.officer.th}):</strong>
              <span>${info.officer.desc}</span>
            </div>
          </div>
        `;
      }

      // 12-Column Chinese Metasoft Hourly Stars Matrix (ตารางรวมดาวประจำยาม 12 ชั่วยาม)
      if (this.el.hoursStarsMatrix) {
        const headerCells = info.hours.map(h => `
          <th class="ts-mx-col ${h.isCurrent ? 'mx-now' : ''}" data-hour-idx="${h.idx}" title="คลิกเพื่อเลื่อนดูรายละเอียด ยาม ${h.py} (${h.timeRange})">
            <div class="ts-mx-time">${h.timeRange.replace(' - ', '–')}</div>
            <div class="ts-mx-gz el-${h.hourStem.elKey}">${h.hourGanZhi}</div>
            <div class="ts-mx-py">${h.py} · ${h.hourBranch.thShort}</div>
          </th>
        `).join('');

        const deityCells = info.hours.map(h => {
          const cls = h.deity.type === '吉' ? 'mx-deity-good' : 'mx-deity-bad';
          return `
            <td class="ts-mx-deity-cell ${cls} ${h.isCurrent ? 'mx-now' : ''}" data-hour-idx="${h.idx}" title="${h.deity.desc}">
              <div class="ts-mx-deity-en">${h.deity.en}</div>
              <div class="ts-mx-deity-th">${h.deity.th}</div>
            </td>
          `;
        }).join('');

        const starsCells = info.hours.map(h => {
          const specialStars = h.stars.filter(st => !st.isDeity);
          const goodStars = specialStars.filter(st => st.type === 'good');
          const badStars = specialStars.filter(st => st.type === 'bad');
          const itemsHtml = [
            ...goodStars.map(st => `
              <div class="ts-mx-star good" title="${st.name}: ${st.desc}">
                <span class="ts-mx-star-en">${st.shortEn || st.name}</span>
                <span class="ts-mx-star-th">${st.shortTh || ''}</span>
              </div>
            `),
            ...badStars.map(st => `
              <div class="ts-mx-star bad" title="${st.name}: ${st.desc}">
                <span class="ts-mx-star-en">${st.shortEn || st.name}</span>
                <span class="ts-mx-star-th">${st.shortTh || ''}</span>
              </div>
            `)
          ].join('');

          return `
            <td class="ts-mx-stars-cell ${h.isCurrent ? 'mx-now' : ''}" data-hour-idx="${h.idx}">
              ${itemsHtml || '<span class="ts-mx-none">—</span>'}
            </td>
          `;
        }).join('');

        this.el.hoursStarsMatrix.innerHTML = `
          <div class="ts-mx-header-bar">
            <span><i class="fa-solid fa-stars"></i> ตารางรวมดาวประจำยาม 12 ชั่วยาม (Hourly Shen Sha · คลิกที่ช่องเพื่อเลื่อนดูรายละเอียดด้านล่าง)</span>
            <span class="ts-mx-legend">
              <span class="ts-mx-leg-dot good"></span> ดาวมงคล (Auspicious)
              <span class="ts-mx-leg-dot bad"></span> ดาวต้องระวัง/ชง (Caution)
            </span>
          </div>
          <div class="ts-mx-scroll">
            <table class="ts-mx-table">
              <thead>
                <tr>${headerCells}</tr>
              </thead>
              <tbody>
                <tr class="ts-mx-row-deity">${deityCells}</tr>
                <tr class="ts-mx-row-stars">${starsCells}</tr>
              </tbody>
            </table>
          </div>
        `;

        // Click any column to jump smoothly to that hour's detailed Ming Li row below
        this.el.hoursStarsMatrix.querySelectorAll('[data-hour-idx]').forEach(cell => {
          cell.addEventListener('click', () => {
            const idx = cell.getAttribute('data-hour-idx');
            // Reset filter to 'all' if currently hidden
            if (this.hourFilter !== 'all') {
              this.hourFilter = 'all';
              if (this.el.hourFilterBar) {
                this.el.hourFilterBar.querySelectorAll('.ts-hour-filter-btn').forEach(b => {
                  b.classList.toggle('active', b.getAttribute('data-filter') === 'all');
                });
              }
              this.renderDailyAlmanac();
            }
            const targetRow = document.getElementById(`tsClockRow_${idx}`);
            if (targetRow) {
              targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
              targetRow.classList.add('ts-row-flash');
              setTimeout(() => targetRow.classList.remove('ts-row-flash'), 1200);
            }
          });
        });
      }

      // 12 Shichen Hours — Ming Li / Chinese Metasoft Clock Description Table
      if (this.el.hoursGrid) {
        const filteredHours = info.hours.filter(h => {
          if (this.hourFilter === 'good') return h.qualityLevel === 'great' || h.qualityLevel === 'good';
          if (this.hourFilter === 'avoid') return h.qualityLevel === 'avoid';
          return true;
        });

        this.el.hoursGrid.innerHTML = filteredHours.map(h => {
          const rowClass = [
            'ts-clock-row',
            `q-${h.qualityLevel}`,
            h.isCurrent ? 'current-active' : ''
          ].filter(Boolean).join(' ');

          const goodRowHtml = h.suitable.length > 0
            ? `
              <div class="ts-clock-act-row good">
                <span class="ts-act-icon good" title="เหมาะทำ"><i class="fa-solid fa-plus"></i></span>
                <div class="ts-clock-act-text">${h.suitable.join(', ')}</div>
              </div>
            `
            : '';

          const badRowHtml = h.avoid.length > 0
            ? `
              <div class="ts-clock-act-row bad">
                <span class="ts-act-icon bad" title="ไม่เหมาะทำ"><i class="fa-solid fa-minus"></i></span>
                <div class="ts-clock-act-text">${h.avoid.join(', ')}</div>
              </div>
            `
            : '';

          const starsHtml = this.showExtendedDesc
            ? `
              <div class="ts-clock-stars-list">
                ${h.stars.map(st => `
                  <div class="ts-clock-star-line ${st.type}">
                    <span class="ts-star-name">${st.name}:</span>
                    <span class="ts-star-desc">${st.desc}</span>
                  </div>
                `).join('')}
              </div>
            `
            : '';

          return `
            <div class="${rowClass}" id="tsClockRow_${h.idx}">
              <div class="ts-clock-left">
                <div class="ts-clock-time">${h.timeRange}</div>
                ${h.isCurrent ? '<span class="ts-hour-now-pill"><i class="fa-solid fa-circle-dot"></i> ยามขณะนี้</span>' : ''}
                <div class="ts-clock-animal-badge el-${h.hourStem.elKey}">
                  <span class="ts-clock-emoji">${h.hourBranch.emoji}</span>
                  <span class="ts-clock-gz">${h.hourGanZhi}</span>
                </div>
                <div class="ts-clock-pillar-en">${h.pillarEn}</div>
                <div class="ts-clock-pillar-th">ยาม ${h.py} (${h.hourBranch.thShort})</div>
                <span class="ts-clock-qpill q-${h.qualityLevel}">${h.qualityLabel}</span>
              </div>
              <div class="ts-clock-right">
                <div class="ts-clock-acts-group">
                  ${goodRowHtml}
                  ${badRowHtml}
                </div>
                ${starsHtml}
              </div>
            </div>
          `;
        }).join('') || `
          <div class="ts-clock-empty">ไม่พบช่วงยามที่ตรงกับตัวกรองในวันนี้</div>
        `;
      }

      // Daily Deity Oracle Card
      const deity = info.deityOracle;
      if (this.el.deityCardImage) this.el.deityCardImage.src = deity.image;
      if (this.el.deityCardName) this.el.deityCardName.textContent = deity.name;
      if (this.el.deityCardElement) this.el.deityCardElement.textContent = deity.element;
      if (this.el.deityCardQuote) this.el.deityCardQuote.textContent = deity.quote;
      if (this.el.deityCardAdvice) this.el.deityCardAdvice.textContent = deity.advice;
      if (this.el.deityLuckyNumbers) this.el.deityLuckyNumbers.textContent = deity.luckyNumbers;
      if (this.el.deityLuckyColor) this.el.deityLuckyColor.textContent = deity.luckyColor;
    },

    renderFinder: function () {
      const results = TongShuEngine.findAuspiciousDates(this.currentPurpose, this.currentDate, 35);
      const preset = PURPOSE_PRESETS[this.currentPurpose];

      if (!this.el.finderResultsList) return;

      this.el.finderResultsList.innerHTML = `
        <div class="ts-finder-intro">
          <h4><i class="fa-solid ${preset.icon}"></i> ผลการสแกนฤกษ์มงคล: ${preset.title}</h4>
          <p>${preset.desc} (คัดสรร 6 วันที่ดีที่สุดในรอบ 35 วันข้างหน้า)</p>
        </div>
        <div class="ts-finder-cards-grid">
          ${results.map((r, idx) => {
            const info = r.info;
            const rankLabel = idx === 0 ? '🏆 ฤกษ์มงคลอันดับ 1 (Best Choice)' : `อันดับที่ ${idx + 1}`;
            const rankClass = idx === 0 ? 'ts-finder-card best-pick' : 'ts-finder-card';
            return `
              <div class="${rankClass}">
                <div class="ts-finder-card-header">
                  <span class="ts-finder-rank">${rankLabel}</span>
                  <span class="ts-finder-score"><i class="fa-solid fa-star"></i> คะแนนฤกษ์ ${r.fitScore}%</span>
                </div>
                <div class="ts-finder-date-row">
                  <div class="ts-finder-date-th">${info.gregorianThai}</div>
                  <div class="ts-finder-date-lunar">${info.lunarDateString}</div>
                </div>
                <div class="ts-finder-tags">
                  <span class="ts-badge-pill gold"><i class="fa-solid fa-gem"></i> วัน ${info.officer.en} (${info.officer.zh} · ${info.officer.th})</span>
                  <span class="ts-badge-pill emerald"><i class="fa-solid fa-compass"></i> ทิศโชค: ${info.caiShenDir}</span>
                  <span class="ts-badge-pill warning"><i class="fa-solid fa-triangle-exclamation"></i> ชงปี${info.clashZodiac}</span>
                </div>
                <div class="ts-finder-golden-hours">
                  <strong><i class="fa-solid fa-clock"></i> ชั่วยามทอง:</strong> ${r.goldenHours.join(', ') || 'ยามอู่ (11:00-12:59)'}
                </div>
                <button class="ts-btn ts-btn-inspect" data-date="${info.isoDate}">
                  <i class="fa-solid fa-eye"></i> ดูรายละเอียดฤกษ์ของวันนี้
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;

      // Attach click listeners to inspect buttons
      this.el.finderResultsList.querySelectorAll('.ts-btn-inspect').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const iso = btn.getAttribute('data-date');
          if (iso) {
            const parts = iso.split('-');
            this.currentDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            this.switchSubView('almanac');
          }
        });
      });
    },

    renderCalendar: function () {
      const year = this.calendarYear;
      const month = this.calendarMonth;

      // Populate year/month selects if empty
      if (this.el.calYearSelect && this.el.calYearSelect.options.length === 0) {
        for (let y = 2024; y <= 2030; y++) {
          const opt = document.createElement('option');
          opt.value = y;
          opt.textContent = `พ.ศ. ${y + 543} (${y})`;
          if (y === year) opt.selected = true;
          this.el.calYearSelect.appendChild(opt);
        }
      }
      if (this.el.calMonthSelect) {
        this.el.calMonthSelect.value = month;
      }

      const calData = TongShuEngine.getMonthDays(year, month);
      if (!this.el.calDaysGrid) return;

      // Render Activity Icons Legend Strip above Calendar Grid
      let legendStrip = document.getElementById('tsCalIconLegend');
      if (!legendStrip && this.el.calDaysGrid.parentElement) {
        legendStrip = document.createElement('div');
        legendStrip.id = 'tsCalIconLegend';
        legendStrip.className = 'ts-cal-icon-legend';
        this.el.calDaysGrid.parentElement.insertBefore(legendStrip, this.el.calDaysGrid);
      }
      if (legendStrip) {
        const legendKeys = ['contract', 'business', 'finance', 'meeting', 'love', 'wedding', 'travel', 'property', 'renovation', 'demolish', 'medical', 'study', 'prayer', 'lawsuit', 'funeral', 'rest'];
        legendStrip.innerHTML = `
          <div class="ts-cal-legend-title">
            <span class="ts-cal-leg-badge good"><i class="fa-solid fa-plus"></i> มงคล / เหมาะทำ</span>
            <span class="ts-cal-leg-badge bad"><i class="fa-solid fa-minus"></i> ไม่มงคล / ควรเลี่ยง</span>
            <span class="ts-cal-leg-hint">ชี้เมาส์ที่ไอคอนเพื่อดูชื่อกิจกรรม · คลิกวันที่เพื่อดูฤกษ์ 12 ชั่วยาม</span>
          </div>
          <div class="ts-cal-legend-icons">
            ${legendKeys.map(k => {
              const item = CAL_ACTIVITY_ICONS[k];
              return `<span class="ts-cal-legend-item" title="${item.label}"><i class="fa-solid ${item.icon}"></i> ${item.label.split(' / ')[0]}</span>`;
            }).join('')}
          </div>
        `;
      }

      const weekdaysHeader = `
        <div class="ts-cal-cell-header sunday">อาทิตย์</div>
        <div class="ts-cal-cell-header">จันทร์</div>
        <div class="ts-cal-cell-header">อังคาร</div>
        <div class="ts-cal-cell-header">พุธ</div>
        <div class="ts-cal-cell-header">พฤหัสบดี</div>
        <div class="ts-cal-cell-header">ศุกร์</div>
        <div class="ts-cal-cell-header saturday">เสาร์</div>
      `;

      let cellsHtml = '';
      // Leading empty cells
      for (let i = 0; i < calData.startingDayOfWeek; i++) {
        cellsHtml += `<div class="ts-cal-day-cell empty"></div>`;
      }

      const nowObj = new Date();
      const todayStr = `${nowObj.getFullYear()}-${String(nowObj.getMonth() + 1).padStart(2, '0')}-${String(nowObj.getDate()).padStart(2, '0')}`;
      const selectedStr = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(this.currentDate.getDate()).padStart(2, '0')}`;

      calData.days.forEach(d => {
        const info = d.info;
        const iso = info.isoDate;
        const isToday = iso === todayStr;
        const isSelected = iso === selectedStr;

        let cellClass = 'ts-cal-day-cell ts-cal-mingli-cell';
        if (isToday) cellClass += ' is-today';
        if (isSelected) cellClass += ' is-selected';
        if (info.notSuitableImportant) cellClass += ' is-avoid-day';

        const auspiciousCount = info.hours.filter(h => h.isAuspicious).length;
        const lunarText = info.lunarDayNum === 1 ? '初一' : (info.lunarDayNum === 15 ? '十五' : `${info.lunarDayNum}ค่ำ`);
        const officerNum = (info.officerIdx || 0) + 1;

        const warningsHtml = (info.dayWarnings && info.dayWarnings.length > 0)
          ? `
            <div class="ts-cal-warnings">
              ${info.dayWarnings.map(w => `<div class="ts-cal-warn-strip" title="${w}">${w}</div>`).join('')}
            </div>
          `
          : '';

        const goodIconsHtml = (info.dayGoodIcons && info.dayGoodIcons.length > 0)
          ? `
            <div class="ts-cal-act-row good">
              <span class="ts-cal-act-sign good" title="กิจกรรมมงคล / เหมาะทำ"><i class="fa-solid fa-plus"></i></span>
              <div class="ts-cal-icons-wrap">
                ${info.dayGoodIcons.map(ic => `<span class="ts-cal-icon good" title="เหมาะทำ: ${ic.label}"><i class="fa-solid ${ic.icon}"></i></span>`).join('')}
              </div>
            </div>
          `
          : '';

        const badContentHtml = info.notSuitableImportant
          ? `<span class="ts-cal-not-suitable-txt">ไม่เหมาะกับกิจการสำคัญ</span>`
          : `
            <div class="ts-cal-icons-wrap">
              ${(info.dayBadIcons || []).map(ic => `<span class="ts-cal-icon bad" title="ควรเลี่ยง: ${ic.label}"><i class="fa-solid ${ic.icon}"></i></span>`).join('')}
            </div>
          `;

        const badIconsHtml = (info.notSuitableImportant || (info.dayBadIcons && info.dayBadIcons.length > 0))
          ? `
            <div class="ts-cal-act-row bad">
              <span class="ts-cal-act-sign bad" title="กิจกรรมไม่มงคล / ควรเลี่ยง"><i class="fa-solid fa-minus"></i></span>
              ${badContentHtml}
            </div>
          `
          : '';

        const goodSummaryTxt = (info.dayGoodIcons || []).map(i => i.label.split(' / ')[0]).join(', ');
        const badSummaryTxt = info.notSuitableImportant ? 'ไม่เหมาะกับกิจการสำคัญ' : (info.dayBadIcons || []).map(i => i.label.split(' / ')[0]).join(', ');
        const cellTitle = `${info.gregorianThai}\nเสาวัน: ${info.dayGanZhi} (${info.dayStem.elTh}·${info.dayBranch.thShort}) | ${officerNum}. ${info.officer.th}\nชงปี: ${info.clashZodiac}\nเหมาะทำ: ${goodSummaryTxt}\nควรเลี่ยง: ${badSummaryTxt}\nยามมงคล: ${auspiciousCount} ช่วง (คลิกเพื่อดูรายละเอียด 12 ชั่วยาม)`;

        cellsHtml += `
          <div class="${cellClass}" data-date="${iso}" title="${cellTitle}">
            <div class="ts-cal-ml-top">
              <span class="ts-cal-lunar-pill">${lunarText}</span>
              <span class="ts-cal-big-num">${d.dayNum}</span>
            </div>

            <div class="ts-cal-ml-meta">
              <div class="ts-cal-day-pillar">
                <span class="ts-cal-gz el-${info.dayStem.elKey}">${info.dayGanZhi}</span>
                <span>${info.dayBranch.thShort} · ${info.dayStem.elTh}</span>
              </div>
              <div class="ts-cal-officer-line">
                <strong class="ts-cal-off-en ${info.officer.badgeClass || ''}">${officerNum}. ${info.officer.en}</strong> (${info.officer.zh} · ${info.officer.py})
              </div>
              ${warningsHtml}
              <div class="ts-cal-clash-line">ชงปี: ${info.clashZodiac}</div>
            </div>

            <div class="ts-cal-ml-acts">
              ${goodIconsHtml}
              ${badIconsHtml}
            </div>

            <div class="ts-cal-ml-footer">
              <span class="ts-cal-good-hrs">${auspiciousCount > 0 ? `ยามมงคล ${auspiciousCount} ช่วง` : 'เน้นพักผ่อน'}</span>
              <span class="ts-cal-view-arrow">12 ยาม →</span>
            </div>
          </div>
        `;
      });

      this.el.calDaysGrid.innerHTML = weekdaysHeader + cellsHtml;

      // Attach cell click events
      this.el.calDaysGrid.querySelectorAll('.ts-cal-day-cell:not(.empty)').forEach(cell => {
        cell.addEventListener('click', () => {
          const iso = cell.getAttribute('data-date');
          if (iso) {
            const parts = iso.split('-');
            this.currentDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            this.switchSubView('almanac');
          }
        });
      });
    },

    // ========================================================================
    // PERSONAL DATE SELECTION UI CONTROLLER (ฤกษ์เฉพาะบุคคล · 个人择日)
    // ========================================================================
    initPersonalControls: function () {
      const self = this;

      // Populate Hour (00..23) & Minute (00..59) dropdowns
      if (this.el.personalBirthHour && this.el.personalBirthHour.options.length === 0) {
        for (let h = 0; h < 24; h++) {
          const opt = document.createElement('option');
          opt.value = String(h);
          opt.textContent = String(h).padStart(2, '0');
          if (h === 12) opt.selected = true;
          this.el.personalBirthHour.appendChild(opt);
        }
      }
      if (this.el.personalBirthMinute && this.el.personalBirthMinute.options.length === 0) {
        for (let m = 0; m < 60; m++) {
          const opt = document.createElement('option');
          opt.value = String(m);
          opt.textContent = String(m).padStart(2, '0');
          if (m === 0) opt.selected = true;
          this.el.personalBirthMinute.appendChild(opt);
        }
      }

      // Populate Personal Calendar Year Select (2024..2035)
      if (this.el.personalYearSelect && this.el.personalYearSelect.options.length === 0) {
        for (let y = 2024; y <= 2035; y++) {
          const opt = document.createElement('option');
          opt.value = String(y);
          opt.textContent = `พ.ศ. ${y + 543} (${y})`;
          if (y === this.personalYear) opt.selected = true;
          this.el.personalYearSelect.appendChild(opt);
        }
      }

      // Unknown time toggle
      if (this.el.personalUnknownTime) {
        this.el.personalUnknownTime.addEventListener('change', (e) => {
          const disabled = e.target.checked;
          if (this.el.personalBirthHour) this.el.personalBirthHour.disabled = disabled;
          if (this.el.personalBirthMinute) this.el.personalBirthMinute.disabled = disabled;
        });
      }

      // Saved BaZi Profiles Quick Picker
      if (this.el.personalSavedSelect) {
        this.el.personalSavedSelect.addEventListener('change', (e) => {
          const pid = e.target.value;
          if (!pid) return;
          const profiles = (window.BaziApp && Array.isArray(window.BaziApp.savedProfiles)) ? window.BaziApp.savedProfiles : [];
          const found = profiles.find(p => String(p.id) === String(pid));
          if (!found) return;

          if (this.el.personalName) this.el.personalName.value = found.name || '';
          if (this.el.personalBirthDate && found.birthDate) this.el.personalBirthDate.value = found.birthDate;
          if (this.el.personalGender && found.gender) this.el.personalGender.value = found.gender;

          const unk = !!found.isUnknownTime || found.birthTime === 'ไม่ทราบเวลา';
          if (this.el.personalUnknownTime) this.el.personalUnknownTime.checked = unk;
          if (this.el.personalBirthHour) this.el.personalBirthHour.disabled = unk;
          if (this.el.personalBirthMinute) this.el.personalBirthMinute.disabled = unk;

          if (!unk && found.birthTime && found.birthTime.includes(':')) {
            const tp = found.birthTime.split(':');
            if (this.el.personalBirthHour) this.el.personalBirthHour.value = String(parseInt(tp[0], 10) || 0);
            if (this.el.personalBirthMinute) this.el.personalBirthMinute.value = String(parseInt(tp[1], 10) || 0);
          }

          self.runPersonalCalculation();
        });
      }

      // Form Submit
      if (this.el.personalForm) {
        this.el.personalForm.addEventListener('submit', (e) => {
          e.preventDefault();
          self.runPersonalCalculation();
        });
      }

      // Month Navigation
      if (this.el.personalPrevMonthBtn) {
        this.el.personalPrevMonthBtn.addEventListener('click', () => {
          self.personalMonth--;
          if (self.personalMonth < 1) {
            self.personalMonth = 12;
            self.personalYear--;
          }
          self.personalSelectedIso = null;
          self.renderPersonalCalendar();
        });
      }
      if (this.el.personalNextMonthBtn) {
        this.el.personalNextMonthBtn.addEventListener('click', () => {
          self.personalMonth++;
          if (self.personalMonth > 12) {
            self.personalMonth = 1;
            self.personalYear++;
          }
          self.personalSelectedIso = null;
          self.renderPersonalCalendar();
        });
      }
      if (this.el.personalMonthSelect) {
        this.el.personalMonthSelect.addEventListener('change', (e) => {
          self.personalMonth = parseInt(e.target.value, 10);
          self.personalSelectedIso = null;
          self.renderPersonalCalendar();
        });
      }
      if (this.el.personalYearSelect) {
        this.el.personalYearSelect.addEventListener('change', (e) => {
          self.personalYear = parseInt(e.target.value, 10);
          self.personalSelectedIso = null;
          self.renderPersonalCalendar();
        });
      }

      // Tier Filter Pills
      if (this.el.personalFilterBar) {
        this.el.personalFilterBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.ts-pfilter-btn');
          if (!btn) return;
          self.personalFilterTier = btn.getAttribute('data-tier') || 'all';
          self.el.personalFilterBar.querySelectorAll('.ts-pfilter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          self.renderPersonalCalendar();
        });
      }
    },

    populatePersonalSavedProfiles: function () {
      const sel = this.el.personalSavedSelect;
      if (!sel) return;
      const currentVal = sel.value;
      const profiles = (window.BaziApp && Array.isArray(window.BaziApp.savedProfiles)) ? window.BaziApp.savedProfiles : [];
      sel.innerHTML = `<option value="">-- เลือกรายชื่อลูกดวงที่บันทึกไว้ (${profiles.length} คน) --</option>` +
        profiles.map(p => `<option value="${p.id}">${p.name} (${p.birthDate || ''} · ${p.birthTime || ''})</option>`).join('');
      if (currentVal && profiles.some(p => String(p.id) === String(currentVal))) {
        sel.value = currentVal;
      }
    },

    runPersonalCalculation: function () {
      const birthDate = this.el.personalBirthDate ? this.el.personalBirthDate.value : '';
      if (!birthDate) {
        alert('กรุณาเลือกวันเดือนปีเกิดของเจ้าชะตาค่ะ');
        return;
      }
      const name = (this.el.personalName && this.el.personalName.value.trim()) ? this.el.personalName.value.trim() : 'เจ้าชะตา';
      const isUnknownTime = !!(this.el.personalUnknownTime && this.el.personalUnknownTime.checked);
      const birthHour = this.el.personalBirthHour ? parseInt(this.el.personalBirthHour.value, 10) : 12;
      const birthMinute = this.el.personalBirthMinute ? parseInt(this.el.personalBirthMinute.value, 10) : 0;
      const gender = this.el.personalGender ? this.el.personalGender.value : 'female';

      const profile = TongShuEngine.buildPersonalProfile({
        name,
        birthDate,
        birthHour,
        birthMinute,
        gender,
        isUnknownTime
      });
      if (!profile) return;

      this.personalProfile = profile;
      this.personalYear = this.currentDate.getFullYear();
      this.personalMonth = this.currentDate.getMonth() + 1;
      this.personalSelectedIso = null;

      this.renderPersonalChartSummary();
      if (this.el.personalCalendarSection) this.el.personalCalendarSection.classList.remove('hidden');
      this.renderPersonalCalendar();
    },

    renderPersonalChartSummary: function () {
      const box = this.el.personalChartSummary;
      const p = this.personalProfile;
      if (!box || !p) return;

      const EL_TH_MAP = { wood: 'ไม้ (木)', fire: 'ไฟ (火)', earth: 'ดิน (土)', metal: 'ทอง (金)', water: 'น้ำ (水)' };
      const favText = p.favorableElements.map(k => EL_TH_MAP[k] || k).join(' · ');
      const nobleText = p.noblemanBranchesDM.map(i => `${BRANCHES[i].zh} (${BRANCHES[i].thShort})`).join(', ');
      const breakerBr = BRANCHES[p.personalBreakerBranch];
      const prosBr = BRANCHES[p.prosperityBranch];
      const hourPillarHtml = p.isUnknownTime
        ? `<div class="ts-p4-pillar"><span class="ts-p4-lbl">เสายาม</span><span class="ts-p4-gz muted">ไม่ระบุ</span><span class="ts-p4-sub">ไม่ทราบเวลา</span></div>`
        : `<div class="ts-p4-pillar"><span class="ts-p4-lbl">เสายาม</span><span class="ts-p4-gz el-${p.hourStem.elKey}">${p.hourStem.zh}${p.hourBranch.zh}</span><span class="ts-p4-sub">${p.hourBranch.thShort}</span></div>`;

      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="ts-p4-top">
          <div class="ts-p4-who">
            <span class="ts-p4-name"><i class="fa-solid fa-id-card"></i> ${p.name}</span>
            <span class="ts-p4-meta">เกิด ${p.birthDate} ${p.isUnknownTime ? '(ไม่ทราบเวลา)' : `เวลา ${String(p.birthHour).padStart(2, '0')}:${String(p.birthMinute).padStart(2, '0')} น.`} · ดิถี <strong>${p.dayStem.zh} (${p.dayStem.elTh})</strong> ${p.isStrongDM === true ? '· ดิถีแข็งแรง' : p.isStrongDM === false ? '· ดิถีอ่อนแอ' : ''}</span>
          </div>
          <div class="ts-p4-pillars">
            ${hourPillarHtml}
            <div class="ts-p4-pillar is-dm"><span class="ts-p4-lbl">เสาวัน (ดิถี)</span><span class="ts-p4-gz el-${p.dayStem.elKey}">${p.dayStem.zh}${p.dayBranch.zh}</span><span class="ts-p4-sub">${p.dayBranch.thShort}</span></div>
            <div class="ts-p4-pillar"><span class="ts-p4-lbl">เสาเดือน</span><span class="ts-p4-gz el-${p.monthStem.elKey}">${p.monthStem.zh}${p.monthBranch.zh}</span><span class="ts-p4-sub">${p.monthBranch.thShort}</span></div>
            <div class="ts-p4-pillar"><span class="ts-p4-lbl">เสาปีเกิด</span><span class="ts-p4-gz el-${p.yearStem.elKey}">${p.yearStem.zh}${p.yearBranch.zh}</span><span class="ts-p4-sub">${p.yearBranch.thShort}</span></div>
          </div>
        </div>
        <div class="ts-p4-highlights">
          <span class="ts-p4-chip fav"><i class="fa-solid fa-sparkles"></i> ธาตุส่งเสริม (喜用神): <strong>${favText}</strong></span>
          <span class="ts-p4-chip noble"><i class="fa-solid fa-crown"></i> วันเทพอุปถัมภ์ (贵人): <strong>${nobleText}</strong></span>
          <span class="ts-p4-chip pros"><i class="fa-solid fa-coins"></i> วันลกซิ้ง/ทรัพย์ (禄神): <strong>${prosBr.zh} (${prosBr.thShort})</strong></span>
          <span class="ts-p4-chip avoid"><i class="fa-solid fa-triangle-exclamation"></i> วันชงเจ้าชะตา (Personal Breaker): <strong>${breakerBr.zh} (${breakerBr.thShort})</strong></span>
        </div>
      `;
    },

    renderPersonalCalendar: function () {
      const person = this.personalProfile;
      if (!person || !this.el.personalCalGrid) return;
      const self = this;

      const year = this.personalYear;
      const month = this.personalMonth;

      if (this.el.personalMonthSelect) this.el.personalMonthSelect.value = String(month);
      if (this.el.personalYearSelect) this.el.personalYearSelect.value = String(year);

      const calData = TongShuEngine.getMonthDays(year, month);
      const evaluatedDays = calData.days.map(d => ({
        dayNum: d.dayNum,
        dateObj: d.dateObj,
        eval: TongShuEngine.evaluatePersonalDay(d.info, person)
      }));

      // Store cache for fast click lookup
      this._personalMonthCache = evaluatedDays;

      // Monthly Overview KPI + Top 5 Best Days
      const bestList = evaluatedDays.filter(x => x.eval.tier === 'best');
      const goodList = evaluatedDays.filter(x => x.eval.tier === 'good');
      const neutralList = evaluatedDays.filter(x => x.eval.tier === 'neutral');
      const avoidList = evaluatedDays.filter(x => x.eval.tier === 'avoid');

      const top5 = evaluatedDays
        .filter(x => !x.eval.isPersonalBreaker && x.eval.tier !== 'avoid')
        .slice()
        .sort((a, b) => b.eval.score - a.eval.score)
        .slice(0, 5);

      const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const mShort = thaiMonths[month - 1];

      if (this.el.personalMonthSummary) {
        this.el.personalMonthSummary.innerHTML = `
          <div class="ts-pm-kpi-row">
            <div class="ts-pm-kpi best">
              <span class="ts-pm-kpi-num">${bestList.length}</span>
              <span class="ts-pm-kpi-lbl">วันมงคลสูงสุด (ดีมาก)</span>
            </div>
            <div class="ts-pm-kpi good">
              <span class="ts-pm-kpi-num">${goodList.length}</span>
              <span class="ts-pm-kpi-lbl">วันดี · ใช้งานได้</span>
            </div>
            <div class="ts-pm-kpi neutral">
              <span class="ts-pm-kpi-num">${neutralList.length}</span>
              <span class="ts-pm-kpi-lbl">วันปานกลาง</span>
            </div>
            <div class="ts-pm-kpi avoid">
              <span class="ts-pm-kpi-num">${avoidList.length}</span>
              <span class="ts-pm-kpi-lbl">ควรเลี่ยง / ชงเจ้าชะตา</span>
            </div>
          </div>
          <div class="ts-pm-top5-row">
            <span class="ts-pm-top5-lbl"><i class="fa-solid fa-award"></i> Top 5 วันมงคลที่สุดในเดือนนี้สำหรับ ${person.name}:</span>
            <div class="ts-pm-top5-chips">
              ${top5.length > 0 ? top5.map(item => `
                <button type="button" class="ts-pm-top-chip" data-iso="${item.eval.dayInfo.isoDate}">
                  <strong>${item.dayNum} ${mShort}</strong> · ${item.eval.dayInfo.officer.en} (${item.eval.score}%)
                </button>
              `).join('') : '<span class="ts-pm-top-empty">เดือนนี้แนะนำเลือกใช้ชั่วยามมงคลเฉพาะวัน</span>'}
            </div>
          </div>
        `;

        this.el.personalMonthSummary.querySelectorAll('.ts-pm-top-chip').forEach(btn => {
          btn.addEventListener('click', () => {
            const iso = btn.getAttribute('data-iso');
            self.selectPersonalDay(iso, true);
          });
        });
      }

      // Render Activity Icons Legend (Icon Index) above Personal Calendar Grid
      let pLegendStrip = document.getElementById('tsPersonalCalIconLegend');
      if (!pLegendStrip && this.el.personalCalGrid.parentElement) {
        pLegendStrip = document.createElement('div');
        pLegendStrip.id = 'tsPersonalCalIconLegend';
        pLegendStrip.className = 'ts-cal-icon-legend';
        this.el.personalCalGrid.parentElement.insertBefore(pLegendStrip, this.el.personalCalGrid);
      }
      if (pLegendStrip) {
        const legendKeys = ['contract', 'business', 'finance', 'meeting', 'love', 'wedding', 'travel', 'property', 'renovation', 'demolish', 'medical', 'study', 'prayer', 'lawsuit', 'funeral', 'rest'];
        pLegendStrip.innerHTML = `
          <div class="ts-cal-legend-title">
            <span class="ts-cal-leg-badge good"><i class="fa-solid fa-plus"></i> เหมาะทำ (宜)</span>
            <span class="ts-cal-leg-badge bad"><i class="fa-solid fa-minus"></i> ไม่เหมาะทำ / ควรเลี่ยง (忌)</span>
            <span class="ts-cal-leg-hint">Icon Index (16 กิจกรรม) · ชี้เมาส์ที่ไอคอนเพื่อดูชื่อกิจกรรม · คลิกวันที่เพื่อดูฤกษ์ 12 ชั่วยามเฉพาะดวง</span>
          </div>
          <div class="ts-cal-legend-icons">
            ${legendKeys.map(k => {
              const item = CAL_ACTIVITY_ICONS[k];
              return `<span class="ts-cal-legend-item" title="${item.label}"><i class="fa-solid ${item.icon}"></i> ${item.label.split(' / ')[0]}</span>`;
            }).join('')}
          </div>
        `;
      }

      // Render 7-Column Personal Monthly Calendar Grid
      const weekdaysHeader = `
        <div class="ts-cal-cell-header sunday">อาทิตย์</div>
        <div class="ts-cal-cell-header">จันทร์</div>
        <div class="ts-cal-cell-header">อังคาร</div>
        <div class="ts-cal-cell-header">พุธ</div>
        <div class="ts-cal-cell-header">พฤหัสบดี</div>
        <div class="ts-cal-cell-header">ศุกร์</div>
        <div class="ts-cal-cell-header saturday">เสาร์</div>
      `;

      let cellsHtml = '';
      for (let i = 0; i < calData.startingDayOfWeek; i++) {
        cellsHtml += `<div class="ts-cal-day-cell empty"></div>`;
      }

      const nowObj = new Date();
      const todayIso = `${nowObj.getFullYear()}-${String(nowObj.getMonth() + 1).padStart(2, '0')}-${String(nowObj.getDate()).padStart(2, '0')}`;
      const filterTier = this.personalFilterTier || 'all';

      evaluatedDays.forEach(item => {
        const ev = item.eval;
        const info = ev.dayInfo;
        const iso = info.isoDate;
        const isToday = iso === todayIso;
        const isSelected = iso === this.personalSelectedIso;
        const isDimmed = (filterTier !== 'all' && ev.tier !== filterTier);

        const tierTextMap = {
          best: `ดีมาก ${ev.score}%`,
          good: `ดี ${ev.score}%`,
          neutral: `กลาง ${ev.score}%`,
          avoid: ev.isPersonalBreaker ? `ชงดวง ${ev.score}%` : `ระวัง ${ev.score}%`
        };

        const cls = [
          'ts-cal-day-cell',
          'ts-pcal-cell',
          `tier-${ev.tier}`,
          isToday ? 'is-today' : '',
          isSelected ? 'is-selected' : '',
          isDimmed ? 'is-dimmed' : ''
        ].filter(Boolean).join(' ');

        const badgesHtml = ev.shortBadges.map(b => `<span class="ts-pcal-tag ${b.type}">${b.text}</span>`).join('');
        const pGoodIconsHtml = (ev.personalGoodIcons && ev.personalGoodIcons.length > 0)
          ? `
            <div class="ts-cal-act-row good">
              <span class="ts-cal-act-sign good" title="เหมาะทำ"><i class="fa-solid fa-plus"></i></span>
              <div class="ts-cal-icons-wrap">
                ${ev.personalGoodIcons.map(ic => `<span class="ts-cal-icon good" title="เหมาะทำ: ${ic.label}"><i class="fa-solid ${ic.icon}"></i></span>`).join('')}
              </div>
            </div>
          ` : '';
        const pBadContentHtml = ev.notSuitablePersonal
          ? `<span class="ts-cal-not-suitable-txt">${ev.isPersonalBreaker ? 'ชงดวง · เลี่ยงงานใหญ่' : 'ไม่เหมาะงานสำคัญ'}</span>`
          : `
            <div class="ts-cal-icons-wrap">
              ${(ev.personalBadIcons || []).map(ic => `<span class="ts-cal-icon bad" title="ไม่เหมาะทำ: ${ic.label}"><i class="fa-solid ${ic.icon}"></i></span>`).join('')}
            </div>
          `;
        const pBadIconsHtml = (ev.notSuitablePersonal || (ev.personalBadIcons && ev.personalBadIcons.length > 0))
          ? `
            <div class="ts-cal-act-row bad">
              <span class="ts-cal-act-sign bad" title="ไม่เหมาะทำ"><i class="fa-solid fa-minus"></i></span>
              ${pBadContentHtml}
            </div>
          ` : '';

        cellsHtml += `
          <div class="${cls}" data-iso="${iso}">
            <div class="ts-pcal-top">
              <span class="ts-pcal-tier-pill ${ev.tier}">${tierTextMap[ev.tier]}</span>
              <span class="ts-cal-big-num">${item.dayNum}</span>
            </div>

            <div class="ts-pcal-meta">
              <div class="ts-cal-day-pillar">
                <span class="ts-cal-gz el-${info.dayStem.elKey}">${info.dayGanZhi}</span>
                <span>${info.dayBranch.thShort} · ${info.dayStem.elTh}</span>
              </div>
              <div class="ts-cal-officer-line">
                <strong class="ts-cal-off-en ${info.officer.badgeClass || ''}">${info.officerIdx + 1}. ${info.officer.en}</strong> (${info.officer.zh})
              </div>
            </div>

            <div class="ts-pcal-tags-wrap">
              ${badgesHtml || `<span class="ts-pcal-tag muted">${info.isClassicHuangDao ? 'หวงเต้า' : 'เฮยเต้า'}</span>`}
            </div>

            <div class="ts-cal-ml-acts">
              ${pGoodIconsHtml}
              ${pBadIconsHtml}
            </div>

            <div class="ts-cal-ml-footer">
              <span class="ts-cal-good-hrs">ยามดี ${ev.bestHoursCount} ช่วง</span>
              <span class="ts-cal-view-arrow">รายละเอียด →</span>
            </div>
          </div>
        `;
      });

      this.el.personalCalGrid.innerHTML = weekdaysHeader + cellsHtml;

      this.el.personalCalGrid.querySelectorAll('.ts-pcal-cell').forEach(cell => {
        cell.addEventListener('click', () => {
          const iso = cell.getAttribute('data-iso');
          self.selectPersonalDay(iso, true);
        });
      });

      // Keep detail panel closed until user clicks a day (or refresh if one is already selected in this month)
      if (this.personalSelectedIso && evaluatedDays.some(x => x.eval.dayInfo.isoDate === this.personalSelectedIso)) {
        this.renderPersonalDayDetail(this.personalSelectedIso, false);
      } else if (this.el.personalDayDetail) {
        this.el.personalDayDetail.classList.add('hidden');
      }
    },

    selectPersonalDay: function (iso, shouldScroll) {
      this.personalSelectedIso = iso;
      if (this.el.personalCalGrid) {
        this.el.personalCalGrid.querySelectorAll('.ts-pcal-cell').forEach(c => {
          c.classList.toggle('is-selected', c.getAttribute('data-iso') === iso);
        });
      }
      this.renderPersonalDayDetail(iso, shouldScroll);
    },

    renderPersonalDayDetail: function (iso, shouldScroll) {
      const box = this.el.personalDayDetail;
      const person = this.personalProfile;
      if (!box || !person || !this._personalMonthCache) return;

      const found = this._personalMonthCache.find(x => x.eval.dayInfo.isoDate === iso);
      if (!found) return;

      const ev = found.eval;
      const info = ev.dayInfo;
      const self = this;

      const positivesHtml = ev.positives.length > 0
        ? ev.positives.map(item => `<li><strong>${item.title}:</strong> ${item.detail}</li>`).join('')
        : '<li>ไม่มีดาวเสริมเฉพาะบุคคลโดดเด่นในวันนี้ (ใช้พิจารณาจากชั่วยามมงคลด้านล่าง)</li>';

      const cautionsHtml = ev.cautions.length > 0
        ? ev.cautions.map(item => `<li><strong>${item.title}:</strong> ${item.detail}</li>`).join('')
        : '<li>ไม่พบจุดชง เฮ้ง ไห่ หรือปะทะหลักกับผังดวงเจ้าชะตาในวันนี้</li>';

      const hoursHtml = ev.personalHours.map(ph => {
        const h = ph.hourObj;
        const notes = [...ph.positives, ...ph.cautions].slice(0, 3).join(' · ') || h.deity.th;
        return `
          <div class="ts-pday-hour-card tier-${ph.tier}">
            <div class="ts-pday-hr-top">
              <span class="ts-pday-hr-time">${h.timeRange}</span>
              <span class="ts-pday-hr-badge ${ph.tier}">${ph.label} (${ph.score}%)</span>
            </div>
            <div class="ts-pday-hr-mid">
              <span class="ts-pday-hr-gz el-${h.elKey}">${h.ganZhi}</span>
              <span class="ts-pday-hr-name">${h.nameTh} · ${h.deity.th}</span>
            </div>
            <div class="ts-pday-hr-note">${notes}</div>
          </div>
        `;
      }).join('');

      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="ts-pday-header tier-${ev.tier}">
          <div class="ts-pday-title-group">
            <div class="ts-pday-kicker">รายละเอียดฤกษ์เฉพาะดวงของ <strong>${person.name}</strong></div>
            <h4 class="ts-pday-date">${info.gregorianThai}</h4>
            <div class="ts-pday-submeta">
              <span>เสาวัน <strong>${info.dayGanZhi}</strong> (${info.dayStem.elTh} · ${info.dayBranch.th})</span>
              <span>·</span>
              <span>12 เจ้า: <strong>วัน ${info.officer.en} (${info.officer.zh})</strong></span>
              <span>·</span>
              <span>${info.dayStatusTitle}</span>
            </div>
          </div>
          <div class="ts-pday-score-wrap">
            <div class="ts-pday-score-badge ${ev.tier}">
              <span class="ts-pday-score-num">${ev.score}%</span>
              <span class="ts-pday-score-lbl">${ev.verdictLabel}</span>
            </div>
            <button type="button" class="ts-pday-close-btn" id="tsPdayCloseBtn" title="ปิดรายละเอียด">&times;</button>
          </div>
        </div>

        <p class="ts-pday-verdict-desc">${ev.verdictDesc}</p>

        <div class="ts-pday-analysis-grid">
          <div class="ts-pday-col good">
            <h5><i class="fa-solid fa-circle-check"></i> ปัจจัยเสริมดวงชะตา (${ev.positives.length})</h5>
            <ul>${positivesHtml}</ul>
          </div>
          <div class="ts-pday-col bad">
            <h5><i class="fa-solid fa-triangle-exclamation"></i> จุดควรระวัง / ปะทะดวง (${ev.cautions.length})</h5>
            <ul>${cautionsHtml}</ul>
          </div>
        </div>

        <div class="ts-pday-acts-bar">
          <div class="ts-pday-act-line good">
            <strong><i class="fa-solid fa-plus"></i> เหมาะทำ (宜):</strong>
            <span>${ev.isPersonalBreaker ? 'พักผ่อน งานประจำ สะเดาะเคราะห์ (เลี่ยงงานมงคลใหญ่เพราะชงเจ้าชะตา)' : (info.officer.suitable || []).join(' · ')}</span>
          </div>
          <div class="ts-pday-act-line bad">
            <strong><i class="fa-solid fa-minus"></i> ควรเลี่ยง (忌):</strong>
            <span>${(info.officer.taboo || []).join(' · ')}</span>
          </div>
          <div class="ts-pday-act-line dir">
            <strong><i class="fa-solid fa-compass"></i> ทิศมงคล:</strong>
            <span>โชคลาภ: ${info.caiShenDir} · ยินดี: ${info.xiShenDir} · อุปถัมภ์: ${info.guiShenDir}</span>
          </div>
        </div>

        <div class="ts-pday-hours-section">
          <div class="ts-pday-hours-head">
            <h5><i class="fa-solid fa-clock"></i> ฤกษ์ยาม 12 ชั่วยาม เฉพาะดวงของ ${person.name} (ยามดี ${ev.bestHoursCount} ช่วง)</h5>
            <button type="button" class="ts-btn ts-btn-secondary ts-pday-open-daily-btn" id="tsPdayOpenDailyBtn">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> เปิดดูหน้าฤกษ์ประจำวันเต็มรูปแบบ
            </button>
          </div>
          <div class="ts-pday-hours-grid">${hoursHtml}</div>
        </div>
      `;

      const closeBtn = document.getElementById('tsPdayCloseBtn');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          box.classList.add('hidden');
          self.personalSelectedIso = null;
          if (self.el.personalCalGrid) {
            self.el.personalCalGrid.querySelectorAll('.ts-pcal-cell.is-selected').forEach(c => c.classList.remove('is-selected'));
          }
        });
      }

      const openDailyBtn = document.getElementById('tsPdayOpenDailyBtn');
      if (openDailyBtn) {
        openDailyBtn.addEventListener('click', () => {
          const parts = iso.split('-');
          self.currentDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          self.switchSubView('almanac');
        });
      }

      if (shouldScroll) {
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },

    showBlessingToast: function () {
      const deity = TongShuEngine.calculate(this.currentDate).deityOracle;
      let toast = document.getElementById('tsBlessingToast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'tsBlessingToast';
        toast.className = 'ts-blessing-toast animate-bounce-in';
        document.body.appendChild(toast);
      }

      toast.innerHTML = `
        <div class="ts-toast-card">
          <div class="ts-toast-icon"><i class="fa-solid fa-hands-praying"></i></div>
          <div class="ts-toast-content">
            <h4>คำอำนวยพรมงคลประจำวัน ✨</h4>
            <div class="ts-toast-deity">${deity.name}</div>
            <p class="ts-toast-quote">${deity.quote}</p>
            <div class="ts-toast-bless">${deity.blessing}</div>
            <div class="ts-toast-lucky">เลขมงคล: <strong>${deity.luckyNumbers}</strong> • สีมงคล: <strong>${deity.luckyColor}</strong></div>
          </div>
          <button class="ts-toast-close" onclick="document.getElementById('tsBlessingToast').classList.remove('show')">&times;</button>
        </div>
      `;

      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 7000);
    },

    copyDailySummary: function () {
      const info = TongShuEngine.calculate(this.currentDate);
      const text = `✨ ปฏิทินฤกษ์ยามจีน TongShu (通書) - BUMJI ✨
━━━━━━━━━━━━━━━━━━━━
📅 วันที่: ${info.gregorianThai}
🏮 จีน: ${info.lunarDateString}
☯️ พลังฟ้าดิน: วัน${info.dayGanZhi} (${info.dayStem.th} • ${info.dayBranch.th})
🌟 สถานะฤกษ์: ${info.dayStatusTitle} (${info.baseScore}%)
🛡️ 12 เจ้า Date Selection: วัน ${info.officer.en} (${info.officer.zh} · ${info.officer.th})
✨ 28 ดาวนักษัตร: ${info.mansion.zh} (${info.mansion.nameTh})

✅ 宜 สิ่งที่ควรทำ:
${info.officer.suitable.map(s => ' • ' + s).join('\n')}

❌ 忌 สิ่งที่ควรละเว้น:
${info.officer.taboo.map(t => ' • ' + t).join('\n')}

🧭 ทิศมงคลประจำวัน:
💰 ทิศเทพโชคลาภ (财神): ${info.caiShenDir}
❤️ ทิศเทพยินดี (喜神): ${info.xiShenDir}
👑 ทิศเทพผู้อุปถัมภ์ (贵神): ${info.guiShenDir}
⚠️ ปีชง: ชงปี${info.clashZodiac} (ทิศอัปมงคล: ${info.shaDir})

🪷 เทพเจ้าประจำวัน: ${info.deityOracle.name}
${info.deityOracle.quote}
🔢 เลขมงคล: ${info.deityOracle.luckyNumbers}
🎨 สีมงคล: ${info.deityOracle.luckyColor}
━━━━━━━━━━━━━━━━━━━━
ดูดวงไพ่และคำนวณฤกษ์ยามแม่นยำได้ที่ระบบ BUMJI`;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          alert('คัดลอกสรุปฤกษ์ยามประจำวันเรียบร้อยแล้ว! สามารถนำไปแชร์ใน LINE ได้ทันที');
        }).catch(() => {
          prompt('คัดลอกข้อความสรุปฤกษ์ยามด้านล่าง:', text);
        });
      } else {
        prompt('คัดลอกข้อความสรุปฤกษ์ยามด้านล่าง:', text);
      }
    },

    shareToLine: function () {
      const info = TongShuEngine.calculate(this.currentDate);
      const summary = `📅 ฤกษ์ยามจีน TongShu (${info.gregorianThai}): ${info.dayStatusTitle} | 12 เจ้า: วัน ${info.officer.en} (${info.officer.zh}) | ทิศโชค: ${info.caiShenDir} | ชงปี: ${info.clashZodiac}`;
      const url = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(summary)}`;
      window.open(url, '_blank');
    },

    onTabShow: function () {
      const isAuth = this.isLoggedIn();
      this.onAuthStateChange(isAuth);
      if (this.currentMode === 'basic') {
        this.currentDate = new Date();
      }
      this.updateLiveClockText();
      this.render();
    }
  };

  // Expose App controller
  window.TongShuApp = TongShuApp;

  // Auto initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => TongShuApp.init());
  } else {
    TongShuApp.init();
  }

})();
