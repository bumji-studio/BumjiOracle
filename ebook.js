/**
 * ============================================================================
 * BUMJI PERSONAL ANNUAL GUIDEBOOK — E-BOOK STUDIO (MODE A) & ONLINE READER (MODE B)
 * Reuses authentic BaziEngine, BaziProfilesDB, TongShuEngine & QiMenEngine (Zhirun)
 * ============================================================================
 */
(function () {
  'use strict';

  const EL_TH = { wood: 'ไม้ (木)', fire: 'ไฟ (火)', earth: 'ดิน (土)', metal: 'ทอง (金)', water: 'น้ำ (水)' };
  const MONTHS_TH = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const DEFAULT_SECTION_ORDER = ['bazi', 'dayun', 'annual', 'months', 'qimen', 'note', 'pcal'];
  const ORDER_STORAGE_KEY = 'bumji_ebook_section_order_v1';
  const LAYOUT_STORAGE_KEY = 'bumji_ebook_layout_mode_v1';
  const VALID_LAYOUT_MODES = ['booklet-spread', 'booklet-print', 'a4-portrait'];
  const CTX_STORAGE_KEY = 'bumji_ebook_client_ctx_v1';
  const OV_STORAGE_KEY = 'bumji_ebook_client_ov_v1';
  const CTX_LABELS = {
    jobRole: {
      employee:  'พนักงานประจำ',
      executive: 'ผู้บริหาร / หัวหน้าทีม',
      business:  'เจ้าของธุรกิจ / ค้าขาย',
      freelance: 'ฟรีแลนซ์ / อาชีพอิสระ',
      investor:  'นักลงทุน / เทรดเดอร์',
      student:   'นักเรียน / นักศึกษา'
    },
    industry: {
      wood:  'สายงานธาตุไม้',
      fire:  'สายงานธาตุไฟ',
      earth: 'สายงานธาตุดิน',
      metal: 'สายงานธาตุทอง',
      water: 'สายงานธาตุน้ำ'
    },
    relation: {
      single:  'โสด (เปิดรับความรัก)',
      dating:  'มีแฟน / คบหาดูใจ',
      married: 'แต่งงานแล้ว / มีคู่ชีวิต',
      solo:    'อยู่คนเดียว (ไม่โฟกัสความรัก)'
    },
    children: {
      no_kids:  'ไม่มีลูก',
      planning: 'กำลังวางแผนมีลูก',
      has_kids: 'มีลูกแล้ว'
    },
    focus: {
      career:   'โฟกัสการงาน/เลื่อนตำแหน่ง',
      business: 'โฟกัสขยายธุรกิจ/ยอดขาย',
      wealth:   'โฟกัสการเงิน/ลงทุน/ทรัพย์สิน',
      love:     'โฟกัสความรัก/ครอบครัว',
      health:   'โฟกัสสุขภาพ/ปรับสมดุลชีวิต'
    }
  };
  const SECTION_META = {
    bazi:   { title: 'ดวงชะตากำเนิด (4 เสา · 5 Structures & 10 Profiles · Personality · ภาพรวม 5 ด้าน)' },
    dayun:  { title: 'เจาะลึกวัยจรตลอดชีวิต (ผังวัยจรทุกช่วง · ช่วงอายุเปลี่ยน · จุดเปลี่ยนเด่น)' },
    annual: { title: 'เจาะลึกดวงรายปี · 5 หมวดชีวิต (ภาพรวม · งาน · เงิน · รัก · สุขภาพ)' },
    months: { title: 'เจาะลึกดวงรายเดือน 12 เดือน · ครบ 5 หมวดทุกเดือน + วันมงคล (TongShu)' },
    qimen:  { title: 'ทิศ 3 Victories & Formations รายปี (QiMen Zhirun)' },
    note:   { title: 'บันทึกคำแนะนำพิเศษจาก BUMJI & Checklist' },
    pcal:   { title: 'ฤกษ์ยามมงคลประจำตัว — ปฏิทิน 12 เดือน (TongShu & Date Selection)' }
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // UTF-8 safe Base64URL encode/decode for Mode B Shareable Online Links (#book=...)
  function encodePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodePayload(token) {
    try {
      const b64 = token.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const bin = atob(b64 + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      return JSON.parse(json);
    } catch (e) {
      console.warn('[BUMJI E-Book] Failed to decode share link payload:', e);
      return null;
    }
  }

  function formatThaiBirthDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '-';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS_TH[m - 1]} พ.ศ. ${y + 543} (ค.ศ. ${y})`;
  }

  function buildRadarSVG(profData) {
    const cx = 110, cy = 104, R = 68;
    const axes = profData.axesOrder || ['wealth', 'influence', 'resource', 'companion', 'output'];
    const labels = {
      wealth: 'Wealth',
      influence: 'Influence',
      resource: 'Resources',
      companion: 'Companion',
      output: 'Output'
    };
    const angles = axes.map((_, i) => ((-90 + i * 72) * Math.PI) / 180);

    const ringPolys = [20, 40, 60, 80, 100].map(level => {
      const r = (level / 100) * R;
      const pts = angles.map(a => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#e2e8f0" stroke-width="0.9"/>`;
    }).join('');

    const spokes = angles.map(a =>
      `<line x1="${cx}" y1="${cy}" x2="${(cx + R * Math.cos(a)).toFixed(1)}" y2="${(cy + R * Math.sin(a)).toFixed(1)}" stroke="#e2e8f0" stroke-width="0.9"/>`
    ).join('');

    const polyFor = (isAnnual) => angles.map((a, idx) => {
      const s = profData.structures[axes[idx]] || {};
      const pct = Math.max(4, Math.min(100, isAnnual ? (s.annualPct || 0) : (s.natalPct || 0)));
      const r = (pct / 100) * R;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');

    const labelTags = angles.map((a, idx) => {
      const k = axes[idx];
      const s = profData.structures[k] || {};
      const lr = R + 20;
      const x = (cx + lr * Math.cos(a)).toFixed(1);
      const y = (cy + lr * Math.sin(a) + 3).toFixed(1);
      return `<text x="${x}" y="${y}" text-anchor="middle" font-size="8.5" fill="#0b1026" font-weight="500">${labels[k]} (${s.elementZh || ''})</text>`;
    }).join('');

    return `
      <svg viewBox="0 0 220 206" width="100%" style="display:block; max-width:220px; margin:0 auto;">
        ${ringPolys}
        ${spokes}
        <polygon points="${polyFor(false)}" fill="rgba(197,155,82,0.28)" stroke="#c59b52" stroke-width="1.6"/>
        <polygon points="${polyFor(true)}" fill="rgba(11,16,38,0.16)" stroke="#0b1026" stroke-width="1.6"/>
        ${labelTags}
      </svg>
      <div style="display:flex; justify-content:center; gap:12px; font-size:9.5px; color:#475569; margin-top:4px;">
        <span><span style="display:inline-block;width:8px;height:8px;background:#c59b52;margin-right:4px;"></span>พื้นดวง (Natal)</span>
        <span><span style="display:inline-block;width:8px;height:8px;background:#0b1026;margin-right:4px;"></span>ปี ${profData.annualYear} (Annual)</span>
      </div>
    `;
  }

  const EbookApp = {
    isLockedReader: false, // True when opened via #book=... link
    isPreviewReader: false,
    layoutMode: 'booklet-spread', // 'booklet-spread' | 'booklet-print' | 'a4-portrait'
    savedProfiles: [],
    currentConfig: null,
    sectionOrder: DEFAULT_SECTION_ORDER.slice(),
    sectionEnabled: {
      bazi: true,
      dayun: true,
      annual: true,
      months: true,
      qimen: true,
      note: true,
      pcal: true
    },
    _dragKey: null,
    _resizeTimer: null,

    loadSavedLayoutMode: function () {
      try {
        const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
        if (saved && VALID_LAYOUT_MODES.includes(saved)) {
          this.layoutMode = saved;
        }
      } catch (e) { /* ignore storage errors */ }
      this.syncLayoutModeUI();
    },

    setLayoutMode: function (mode, shouldRender) {
      if (!VALID_LAYOUT_MODES.includes(mode)) return;
      this.layoutMode = mode;
      if (!this.isLockedReader) {
        try {
          localStorage.setItem(LAYOUT_STORAGE_KEY, mode);
        } catch (e) { /* ignore storage errors */ }
      }
      this.syncLayoutModeUI();
      if (shouldRender !== false) {
        this.renderBook();
      }
    },

    syncLayoutModeUI: function () {
      const isBooklet = this.layoutMode !== 'a4-portrait';
      document.body.classList.remove('layout-booklet-spread', 'layout-booklet-print', 'layout-a4-portrait', 'layout-is-booklet');
      document.body.classList.add(`layout-${this.layoutMode}`);
      if (isBooklet) document.body.classList.add('layout-is-booklet');

      // Update dynamic @page orientation rule for PDF export
      const dynStyle = document.getElementById('ebDynamicPageStyle');
      if (dynStyle) {
        dynStyle.textContent = isBooklet
          ? '@page { size: A4 landscape; margin: 0; }'
          : '@page { size: A4 portrait; margin: 0; }';
      }

      // Highlight active switcher pill
      if (this.el && this.el.layoutSwitcher) {
        this.el.layoutSwitcher.querySelectorAll('.eb-layout-pill').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-layout') === this.layoutMode);
        });
      }

      // Update Export PDF button text
      if (this.el && this.el.exportPdfLabel) {
        if (this.layoutMode === 'booklet-print') {
          this.el.exportPdfLabel.textContent = 'Export PDF (พร้อมพิมพ์เย็บเล่ม A5)';
        } else if (this.layoutMode === 'booklet-spread') {
          this.el.exportPdfLabel.textContent = 'Export PDF (Booklet คู่หน้า A5)';
        } else {
          this.el.exportPdfLabel.textContent = 'Export PDF (A4 แนวตั้ง)';
        }
      }
    },

    fitBookletStage: function () {
      if (!this.el || !this.el.stage) return;
      if (this.layoutMode === 'a4-portrait') return;

      const stage = this.el.stage;
      const isCompactMobile = window.innerWidth <= 860;
      const SHEET_W = 1122.52; // 297mm @ 96dpi
      const SHEET_H = 793.70;  // 210mm @ 96dpi
      const PAGE_W = 793.70;   // 210mm @ 96dpi
      const PAGE_H = 1122.52;  // 297mm @ 96dpi
      const SLOT_W = 561.26;   // 148.5mm @ 96dpi
      const SLOT_H = 793.70;   // 210mm @ 96dpi
      const BASE_A5_SCALE = SLOT_W / PAGE_W; // 0.70714

      // 1. Fit every individual A5 page inside its exact 148.5mm x 210mm slot (zero clipping!)
      stage.querySelectorAll('.eb-a5-slot > .eb-page').forEach(pg => {
        pg.style.setProperty('--eb-a5-scale', BASE_A5_SCALE.toFixed(5));
        pg.style.setProperty('--eb-a5-x', '0px');
        pg.style.setProperty('--eb-a5-y', '0px');

        const naturalH = pg.scrollHeight;
        if (naturalH > PAGE_H + 2) {
          const fitScale = Math.min(BASE_A5_SCALE, (SLOT_H / naturalH) * 0.992);
          const xOffset = Math.max(0, (SLOT_W - (PAGE_W * fitScale)) / 2);
          pg.style.setProperty('--eb-a5-scale', fitScale.toFixed(5));
          pg.style.setProperty('--eb-a5-x', `${xOffset.toFixed(1)}px`);
          pg.style.setProperty('--eb-a5-y', '0px');
        }
      });

      // 2. Fit the 297mm x 210mm A4 Landscape spread smoothly into available stage width
      const stageStyles = window.getComputedStyle(stage);
      const padX = (parseFloat(stageStyles.paddingLeft) || 0) + (parseFloat(stageStyles.paddingRight) || 0);
      const availW = Math.max(280, stage.clientWidth - padX);

      if (isCompactMobile) {
        const singleScale = Math.min(1, availW / SLOT_W);
        stage.querySelectorAll('.eb-spread-canvas').forEach(canvas => {
          canvas.style.width = `${Math.floor(SLOT_W * singleScale)}px`;
          canvas.style.height = 'auto';
        });
        stage.querySelectorAll('.eb-spread-sheet').forEach(sheet => {
          sheet.style.setProperty('--eb-stage-scale', singleScale.toFixed(5));
        });
        stage.querySelectorAll('.eb-a5-slot-wrap').forEach(sw => {
          sw.style.width = `${Math.floor(SLOT_W * singleScale)}px`;
          sw.style.height = `${Math.ceil(SLOT_H * singleScale)}px`;
        });
      } else {
        const spreadScale = Math.min(1, availW / SHEET_W);
        stage.querySelectorAll('.eb-a5-slot-wrap').forEach(sw => {
          sw.style.width = '';
          sw.style.height = '';
        });
        stage.querySelectorAll('.eb-spread-canvas').forEach(canvas => {
          canvas.style.width = `${Math.floor(SHEET_W * spreadScale)}px`;
          canvas.style.height = `${Math.ceil(SHEET_H * spreadScale)}px`;
        });
        stage.querySelectorAll('.eb-spread-sheet').forEach(sheet => {
          sheet.style.setProperty('--eb-stage-scale', spreadScale.toFixed(5));
        });
      }
    },

    normalizeSectionOrder: function (arr) {
      const seen = new Set();
      const out = [];
      if (Array.isArray(arr)) {
        arr.forEach(k => {
          if (DEFAULT_SECTION_ORDER.includes(k) && !seen.has(k)) {
            seen.add(k);
            out.push(k);
          }
        });
      }
      DEFAULT_SECTION_ORDER.forEach(k => {
        if (!seen.has(k)) out.push(k);
      });
      return out;
    },

    loadSavedSectionOrder: function () {
      try {
        const raw = localStorage.getItem(ORDER_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.sectionOrder = this.normalizeSectionOrder(parsed);
        }
      } catch (e) {
        this.sectionOrder = DEFAULT_SECTION_ORDER.slice();
      }
    },

    saveSectionOrder: function () {
      try {
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(this.sectionOrder));
      } catch (e) { /* ignore storage errors */ }
    },

    moveSection: function (key, delta) {
      const idx = this.sectionOrder.indexOf(key);
      if (idx < 0) return;
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= this.sectionOrder.length) return;
      const next = this.sectionOrder.slice();
      const [item] = next.splice(idx, 1);
      next.splice(nextIdx, 0, item);
      this.sectionOrder = next;
      this.saveSectionOrder();
      this.renderSectionOrderList();
      this.renderBook();
    },

    reorderSection: function (draggedKey, targetKey, placeAfter) {
      if (!draggedKey || !targetKey || draggedKey === targetKey) return;
      const next = this.sectionOrder.filter(k => k !== draggedKey);
      const tIdx = next.indexOf(targetKey);
      if (tIdx < 0) return;
      next.splice(placeAfter ? tIdx + 1 : tIdx, 0, draggedKey);
      this.sectionOrder = next;
      this.saveSectionOrder();
      this.renderSectionOrderList();
      this.renderBook();
    },

    resetSectionOrder: function () {
      this.sectionOrder = DEFAULT_SECTION_ORDER.slice();
      this.saveSectionOrder();
      this.renderSectionOrderList();
      this.renderBook();
      this.showToast('คืนค่าลำดับบทเริ่มต้นเรียบร้อยแล้วค่ะ');
    },

    renderSectionOrderList: function () {
      const container = this.el && this.el.sectionOrderList;
      if (!container) return;
      const self = this;
      let activeChapterNo = 0;

      container.innerHTML = this.sectionOrder.map((key, idx) => {
        const meta = SECTION_META[key] || { title: key };
        const enabled = !!this.sectionEnabled[key];
        const chBadge = enabled
          ? `<span class="eb-sec-badge">บทที่ ${++activeChapterNo}</span>`
          : `<span class="eb-sec-badge off">ซ่อน</span>`;
        const isFirst = idx === 0;
        const isLast = idx === this.sectionOrder.length - 1;
        return `
          <div class="eb-sec-item ${enabled ? '' : 'is-off'}" draggable="true" data-sec-key="${key}">
            <span class="eb-sec-drag" title="ลากเพื่อเปลี่ยนลำดับ"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="checkbox" id="ebSecChk_${key}" data-sec-chk="${key}" ${enabled ? 'checked' : ''}>
            <label class="eb-sec-label" for="ebSecChk_${key}">${chBadge}${escapeHtml(meta.title)}</label>
            <div class="eb-sec-actions">
              <button type="button" class="eb-sec-move-btn" data-sec-move="${key}" data-dir="-1" title="เลื่อนขึ้น" ${isFirst ? 'disabled' : ''}>
                <i class="fa-solid fa-chevron-up"></i>
              </button>
              <button type="button" class="eb-sec-move-btn" data-sec-move="${key}" data-dir="1" title="เลื่อนลง" ${isLast ? 'disabled' : ''}>
                <i class="fa-solid fa-chevron-down"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('input[data-sec-chk]').forEach(chk => {
        chk.addEventListener('change', () => {
          const k = chk.getAttribute('data-sec-chk');
          self.sectionEnabled[k] = chk.checked;
          self.renderSectionOrderList();
          self.renderBook();
        });
      });

      container.querySelectorAll('button[data-sec-move]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const k = btn.getAttribute('data-sec-move');
          const dir = parseInt(btn.getAttribute('data-dir'), 10) || 0;
          self.moveSection(k, dir);
        });
      });

      const clearDragClasses = () => {
        container.querySelectorAll('.eb-sec-item').forEach(row => {
          row.classList.remove('dragging', 'drag-over-top', 'drag-over-bottom');
        });
      };

      container.querySelectorAll('.eb-sec-item').forEach(row => {
        row.addEventListener('dragstart', (e) => {
          self._dragKey = row.getAttribute('data-sec-key');
          row.classList.add('dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            try { e.dataTransfer.setData('text/plain', self._dragKey); } catch (err) { /* ignore */ }
          }
        });

        row.addEventListener('dragover', (e) => {
          e.preventDefault();
          const targetKey = row.getAttribute('data-sec-key');
          if (!self._dragKey || self._dragKey === targetKey) return;
          const rect = row.getBoundingClientRect();
          const placeAfter = (e.clientY - rect.top) > (rect.height / 2);
          container.querySelectorAll('.eb-sec-item').forEach(r => {
            r.classList.remove('drag-over-top', 'drag-over-bottom');
          });
          row.classList.add(placeAfter ? 'drag-over-bottom' : 'drag-over-top');
        });

        row.addEventListener('dragleave', () => {
          row.classList.remove('drag-over-top', 'drag-over-bottom');
        });

        row.addEventListener('drop', (e) => {
          e.preventDefault();
          const targetKey = row.getAttribute('data-sec-key');
          const rect = row.getBoundingClientRect();
          const placeAfter = (e.clientY - rect.top) > (rect.height / 2);
          const draggedKey = self._dragKey;
          self._dragKey = null;
          clearDragClasses();
          self.reorderSection(draggedKey, targetKey, placeAfter);
        });

        row.addEventListener('dragend', () => {
          self._dragKey = null;
          clearDragClasses();
        });
      });
    },

    init: function () {
      this.bindDOM();
      this.populateDropdowns();
      this.loadSavedBaZiProfiles();
      this.loadSavedSectionOrder();
      this.loadSavedLayoutMode();
      this.renderSectionOrderList();
      this.bindEvents();

      // Check Mode B (#book=...) shareable URL hash
      const hash = window.location.hash || '';
      if (hash.startsWith('#book=')) {
        const token = hash.slice('#book='.length).trim();
        const decoded = decodePayload(token);
        if (decoded && decoded.d) {
          this.isLockedReader = true;
          this.applyConfigToForm(this.expandCompactPayload(decoded));
          document.body.classList.add('reader-mode');
          const brandLink = document.getElementById('ebBrandLink');
          if (brandLink) brandLink.removeAttribute('href');
          this.renderBook();
          return;
        }
      }

      // Mode A: Studio default — prefill from first saved BaZi client if available
      if (this.savedProfiles.length > 0) {
        this.applySavedProfile(this.savedProfiles[0]);
      }
      this.renderBook();
    },

    bindDOM: function () {
      this.el = {
        savedSelect: document.getElementById('ebSavedClientSelect'),
        nameInput: document.getElementById('ebNameInput'),
        birthDateInput: document.getElementById('ebBirthDateInput'),
        birthHour: document.getElementById('ebBirthHour'),
        birthMinute: document.getElementById('ebBirthMinute'),
        genderSelect: document.getElementById('ebGenderSelect'),
        unknownTimeChk: document.getElementById('ebUnknownTimeChk'),
        auditBox: document.getElementById('ebAuditBox'),
        ovStrengthMode: document.getElementById('ebOvStrengthMode'),
        ovFavElems: document.getElementById('ebOvFavElems'),
        ovResetBtn: document.getElementById('ebOvResetBtn'),
        ctxJobRole: document.getElementById('ebCtxJobRole'),
        ctxIndustry: document.getElementById('ebCtxIndustry'),
        ctxRelation: document.getElementById('ebCtxRelation'),
        ctxChildren: document.getElementById('ebCtxChildren'),
        ctxFocus: document.getElementById('ebCtxFocus'),
        ctxDetail: document.getElementById('ebCtxDetail'),
        targetYearSelect: document.getElementById('ebTargetYearSelect'),
        editionSelect: document.getElementById('ebEditionSelect'),
        sectionOrderList: document.getElementById('ebSectionOrderList'),
        resetOrderBtn: document.getElementById('ebResetOrderBtn'),
        noteInput: document.getElementById('ebPersonalNoteInput'),
        generateBtn: document.getElementById('ebGenerateBtn'),
        exportPdfBtn: document.getElementById('ebExportPdfBtn'),
        exportPdfLabel: document.getElementById('ebExportPdfLabel'),
        layoutSwitcher: document.getElementById('ebLayoutSwitcher'),
        previewReaderBtn: document.getElementById('ebPreviewReaderBtn'),
        exitPreviewBtn: document.getElementById('ebExitPreviewBtn'),
        copyShareLinkBtn: document.getElementById('ebCopyShareLinkBtn'),
        shareUrlOutput: document.getElementById('ebShareUrlOutput'),
        copyUrlBtn2: document.getElementById('ebCopyUrlBtn2'),
        openUrlBtn: document.getElementById('ebOpenUrlBtn'),
        readerTocNav: document.getElementById('ebReaderTocNav'),
        stage: document.getElementById('ebBookStage'),
        toast: document.getElementById('ebToast')
      };
    },

    populateDropdowns: function () {
      if (this.el.birthHour) {
        for (let h = 0; h < 24; h++) {
          const opt = document.createElement('option');
          opt.value = String(h);
          opt.textContent = String(h).padStart(2, '0');
          if (h === 12) opt.selected = true;
          this.el.birthHour.appendChild(opt);
        }
      }
      if (this.el.birthMinute) {
        for (let m = 0; m < 60; m++) {
          const opt = document.createElement('option');
          opt.value = String(m);
          opt.textContent = String(m).padStart(2, '0');
          if (m === 0) opt.selected = true;
          this.el.birthMinute.appendChild(opt);
        }
      }
      if (this.el.targetYearSelect) {
        const curY = new Date().getFullYear();
        const defY = curY >= 2026 ? curY : 2026;
        for (let y = 2025; y <= 2035; y++) {
          const opt = document.createElement('option');
          opt.value = String(y);
          opt.textContent = `พ.ศ. ${y + 543} (${y})`;
          if (y === defY) opt.selected = true;
          this.el.targetYearSelect.appendChild(opt);
        }
      }
    },

    loadSavedBaZiProfiles: function () {
      try {
        const raw = localStorage.getItem('bazi_saved_profiles');
        this.savedProfiles = raw ? JSON.parse(raw) : [];
      } catch (e) {
        this.savedProfiles = [];
      }
      if (this.el.savedSelect) {
        this.el.savedSelect.innerHTML = `<option value="">-- เลือกรายชื่อลูกดวงที่บันทึกไว้ (${this.savedProfiles.length} ท่าน) --</option>` +
          this.savedProfiles.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.birthDate || '')} · ${escapeHtml(p.birthTime || '')})</option>`).join('');
      }
    },

    applySavedProfile: function (p) {
      if (!p) return;
      if (this.el.nameInput) this.el.nameInput.value = p.name || 'เจ้าชะตา';
      if (this.el.birthDateInput && p.birthDate) this.el.birthDateInput.value = p.birthDate;
      if (this.el.genderSelect && p.gender) this.el.genderSelect.value = p.gender;
      const unk = !!p.isUnknownTime || p.birthTime === 'ไม่ทราบเวลา';
      if (this.el.unknownTimeChk) this.el.unknownTimeChk.checked = unk;
      if (this.el.birthHour) this.el.birthHour.disabled = unk;
      if (this.el.birthMinute) this.el.birthMinute.disabled = unk;
      if (!unk && p.birthTime && p.birthTime.includes(':')) {
        const [hh, mm] = p.birthTime.split(':');
        if (this.el.birthHour) this.el.birthHour.value = String(parseInt(hh, 10) || 0);
        if (this.el.birthMinute) this.el.birthMinute.value = String(parseInt(mm, 10) || 0);
      }
      this.loadClientContextToForm(p.name || 'เจ้าชะตา', p.birthDate || '');
      this.loadClientOverrideToForm(p.name || 'เจ้าชะตา', p.birthDate || '');
    },

    getClientContextKey: function (name, birthDate) {
      return `${String(name || '').trim()}|${String(birthDate || '').trim()}`;
    },

    saveClientContext: function (cfg) {
      if (this.isLockedReader || !cfg || !cfg.lifeContext) return;
      try {
        const raw = localStorage.getItem(CTX_STORAGE_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const key = this.getClientContextKey(cfg.name, cfg.birthDate);
        map[key] = cfg.lifeContext;
        localStorage.setItem(CTX_STORAGE_KEY, JSON.stringify(map));
      } catch (e) { /* ignore storage errors */ }
    },

    loadClientContextToForm: function (name, birthDate) {
      let ctx = { jobRole: '', industry: '', relation: '', children: '', focus: '', detail: '' };
      try {
        const raw = localStorage.getItem(CTX_STORAGE_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const saved = map[this.getClientContextKey(name, birthDate)];
        if (saved && typeof saved === 'object') ctx = Object.assign(ctx, saved);
      } catch (e) { /* ignore */ }
      if (this.el.ctxJobRole) this.el.ctxJobRole.value = ctx.jobRole || '';
      if (this.el.ctxIndustry) this.el.ctxIndustry.value = ctx.industry || '';
      if (this.el.ctxRelation) this.el.ctxRelation.value = ctx.relation || '';
      if (this.el.ctxChildren) this.el.ctxChildren.value = ctx.children || '';
      if (this.el.ctxFocus) this.el.ctxFocus.value = ctx.focus || '';
      if (this.el.ctxDetail) this.el.ctxDetail.value = ctx.detail || '';
    },

    saveClientOverride: function (cfg) {
      if (this.isLockedReader || !cfg) return;
      try {
        const raw = localStorage.getItem(OV_STORAGE_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const key = this.getClientContextKey(cfg.name, cfg.birthDate);
        const ov = cfg.advisorOverride || { strengthMode: 'auto', favorableElements: [] };
        if (ov.strengthMode === 'auto' && (!ov.favorableElements || ov.favorableElements.length === 0)) {
          delete map[key];
        } else {
          map[key] = ov;
        }
        localStorage.setItem(OV_STORAGE_KEY, JSON.stringify(map));
      } catch (e) { /* ignore storage errors */ }
    },

    loadClientOverrideToForm: function (name, birthDate) {
      let ov = { strengthMode: 'auto', favorableElements: [] };
      try {
        const raw = localStorage.getItem(OV_STORAGE_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const saved = map[this.getClientContextKey(name, birthDate)];
        if (saved && typeof saved === 'object') {
          ov.strengthMode = saved.strengthMode || 'auto';
          ov.favorableElements = Array.isArray(saved.favorableElements) ? saved.favorableElements : [];
        }
      } catch (e) { /* ignore */ }
      this.applyOverrideToForm(ov);
    },

    applyOverrideToForm: function (ov) {
      const mode = (ov && ov.strengthMode) ? ov.strengthMode : 'auto';
      const favs = (ov && Array.isArray(ov.favorableElements)) ? ov.favorableElements : [];
      if (this.el.ovStrengthMode) this.el.ovStrengthMode.value = mode;
      if (this.el.ovFavElems) {
        this.el.ovFavElems.querySelectorAll('input[type="checkbox"]').forEach(chk => {
          chk.checked = favs.includes(chk.value);
        });
      }
    },

    readOverrideFromForm: function () {
      const strengthMode = this.el.ovStrengthMode ? this.el.ovStrengthMode.value : 'auto';
      const favorableElements = [];
      if (this.el.ovFavElems) {
        this.el.ovFavElems.querySelectorAll('input[type="checkbox"]:checked').forEach(chk => {
          favorableElements.push(chk.value);
        });
      }
      return { strengthMode, favorableElements };
    },

    renderAuditBox: function (chart) {
      if (!this.el.auditBox || !chart) return;
      const pYr = chart.pillars.year;
      const pMo = chart.pillars.month;
      const pDy = chart.pillars.day;
      const pHr = chart.pillars.hour;
      const hrStr = pHr && pHr.isUnknown ? '—' : `${pHr.stem.zh}${pHr.branch.zh}`;
      const meta = chart.auditMeta || {};
      const pat = chart.chartPattern || {};
      const favNames = (chart.favorableElements || []).map(k => EL_TH[k] || k).join(', ') || '-';
      const avoidNames = (chart.avoidElements || []).map(k => EL_TH[k] || k).join(', ') || '-';
      const supScore = typeof meta.supportScore === 'number' ? meta.supportScore.toFixed(1) : '-';
      const oppScore = typeof meta.opposeScore === 'number' ? meta.opposeScore.toFixed(1) : '-';
      const supPct = typeof meta.supportRatioPct === 'number' ? `${meta.supportRatioPct}%` : '-';

      const tags = [];
      if (pat.isSpecial) {
        tags.push(`<span class="eb-audit-pill special"><i class="fa-solid fa-star"></i> ${escapeHtml(pat.nameTh || pat.type)}</span>`);
      } else {
        tags.push(`<span class="eb-audit-pill">${escapeHtml(pat.nameTh || chart.strengthText || '')}</span>`);
      }
      if (meta.isOverridden) {
        tags.push(`<span class="eb-audit-pill override"><i class="fa-solid fa-pen-to-square"></i> ปรับมือโดย BUMJI</span>`);
      }
      if (meta.isLateZi) {
        tags.push(`<span class="eb-audit-pill warn"><i class="fa-solid fa-moon"></i> Late Zi 23:00–23:59 (เสาวันเดิม · เสายามใช้วันถัดไป)</span>`);
      }
      if (meta.isUnknownTime) {
        tags.push(`<span class="eb-audit-pill warn"><i class="fa-solid fa-clock"></i> คำนวณ 3 เสา (ตัดเสายาม)</span>`);
      }

      this.el.auditBox.innerHTML = `
        <div class="eb-audit-row">
          <span class="eb-audit-lbl">ผัง 4 เสา (ยาม·วัน·เดือน·ปี)</span>
          <span class="eb-audit-pillars">${hrStr} · ${pDy.stem.zh}${pDy.branch.zh} · ${pMo.stem.zh}${pMo.branch.zh} · ${pYr.stem.zh}${pYr.branch.zh}</span>
        </div>
        <div class="eb-audit-row">
          <span class="eb-audit-lbl">สารทตัดเดือน (${escapeHtml(meta.monthJieName || '节气')})</span>
          <span class="eb-audit-val">${escapeHtml(meta.monthJieThai || '-')}</span>
        </div>
        <div class="eb-audit-row">
          <span class="eb-audit-lbl">ชั่งน้ำหนักลิ้มแชเล้ง</span>
          <span class="eb-audit-val">ดิถี ${supScore} vs ตรงข้าม ${oppScore} (${supPct})</span>
        </div>
        <div class="eb-audit-row">
          <span class="eb-audit-lbl">ธาตุให้คุณ (喜用神)</span>
          <span class="eb-audit-val" style="color:#065f46;">${escapeHtml(favNames)}</span>
        </div>
        <div class="eb-audit-row">
          <span class="eb-audit-lbl">ธาตุควรคุม (忌神)</span>
          <span class="eb-audit-val" style="color:#991b1b;">${escapeHtml(avoidNames)}</span>
        </div>
        <div class="eb-audit-tags">${tags.join('')}</div>
      `;
    },

    bindEvents: function () {
      const self = this;

      if (this.el.savedSelect) {
        this.el.savedSelect.addEventListener('change', (e) => {
          const found = self.savedProfiles.find(p => String(p.id) === String(e.target.value));
          if (found) {
            self.applySavedProfile(found);
            self.renderBook();
          }
        });
      }

      if (this.el.unknownTimeChk) {
        this.el.unknownTimeChk.addEventListener('change', (e) => {
          const dis = e.target.checked;
          if (self.el.birthHour) self.el.birthHour.disabled = dis;
          if (self.el.birthMinute) self.el.birthMinute.disabled = dis;
          self.renderBook();
        });
      }

      // Live re-render on Advisor Audit & Override controls
      if (this.el.ovStrengthMode) {
        this.el.ovStrengthMode.addEventListener('change', () => {
          self.saveClientOverride(self.readConfigFromForm());
          self.renderBook();
        });
      }
      if (this.el.ovFavElems) {
        this.el.ovFavElems.addEventListener('change', () => {
          self.saveClientOverride(self.readConfigFromForm());
          self.renderBook();
        });
      }
      if (this.el.ovResetBtn) {
        this.el.ovResetBtn.addEventListener('click', () => {
          self.applyOverrideToForm({ strengthMode: 'auto', favorableElements: [] });
          self.saveClientOverride(self.readConfigFromForm());
          self.renderBook();
          self.showToast('คืนค่าการคำนวณอัตโนมัติตามสูตรสำนักลิ้มแชเล้งแล้วค่ะ');
        });
      }

      if (this.el.generateBtn) {
        this.el.generateBtn.addEventListener('click', () => {
          self.renderBook();
          self.showToast('อัปเดตเนื้อหา Personal Guidebook เรียบร้อยแล้วค่ะ');
        });
      }

      // Live re-render on year / edition / life context change & reset order button
      [
        this.el.targetYearSelect,
        this.el.editionSelect,
        this.el.ctxJobRole,
        this.el.ctxIndustry,
        this.el.ctxRelation,
        this.el.ctxChildren,
        this.el.ctxFocus,
        this.el.ctxDetail
      ].forEach(ctrl => {
        if (ctrl) ctrl.addEventListener('change', () => {
          self.saveClientContext(self.readConfigFromForm());
          self.renderBook();
        });
      });
      if (this.el.resetOrderBtn) {
        this.el.resetOrderBtn.addEventListener('click', () => self.resetSectionOrder());
      }

      // Mode A / B: Layout Mode Switcher (Booklet Spread | Booklet Saddle-Stitch Print | A4 Portrait)
      if (this.el.layoutSwitcher) {
        this.el.layoutSwitcher.querySelectorAll('.eb-layout-pill').forEach(btn => {
          btn.addEventListener('click', () => {
            const nextMode = btn.getAttribute('data-layout');
            if (!nextMode || nextMode === self.layoutMode) return;
            self.setLayoutMode(nextMode, true);
            if (nextMode === 'booklet-print') {
              self.showToast('สลับเป็นโหมดพร้อมพิมพ์เย็บมุงหลังคา (A4 แนวนอน หน้า–หลัง พับครึ่งเป็นเล่ม A5) แล้วค่ะ');
            } else if (nextMode === 'booklet-spread') {
              self.showToast('สลับเป็นโหมด Booklet อ่านคู่หน้า (A4 แนวนอน · A5 ซ้าย–ขวา) แล้วค่ะ');
            } else {
              self.showToast('สลับเป็นโหมด A4 แนวตั้งแบบเดี่ยวแล้วค่ะ');
            }
          });
        });
      }

      window.addEventListener('resize', () => {
        clearTimeout(self._resizeTimer);
        self._resizeTimer = setTimeout(() => self.fitBookletStage(), 80);
      });

      // Mode A: Export PDF (Booklet A5 on A4 Landscape or A4 Portrait)
      if (this.el.exportPdfBtn) {
        this.el.exportPdfBtn.addEventListener('click', () => {
          const cfg = self.readConfigFromForm();
          const prevTitle = document.title;
          const modeSuffix = self.layoutMode === 'booklet-print'
            ? '_BookletPrint'
            : (self.layoutMode === 'booklet-spread' ? '_BookletA5' : '_A4');
          document.title = `BUMJI_Guidebook_${cfg.targetYear}_${cfg.name.replace(/\s+/g, '_')}${modeSuffix}`;
          self.syncLayoutModeUI();
          self.fitBookletStage();
          window.print();
          setTimeout(() => { document.title = prevTitle; }, 600);
        });
      }

      // Preview Customer Reader Mode (Mode B preview inside Mode A)
      if (this.el.previewReaderBtn) {
        this.el.previewReaderBtn.addEventListener('click', () => {
          self.isPreviewReader = true;
          document.body.classList.add('reader-mode');
          if (self.el.exitPreviewBtn) self.el.exitPreviewBtn.style.display = 'inline-flex';
          self.showToast('กำลังแสดงตัวอย่างมุมมองลูกค้า (Mode B: Online E-Book)');
          requestAnimationFrame(() => self.fitBookletStage());
        });
      }
      if (this.el.exitPreviewBtn) {
        this.el.exitPreviewBtn.addEventListener('click', () => {
          self.isPreviewReader = false;
          document.body.classList.remove('reader-mode');
          self.el.exitPreviewBtn.style.display = 'none';
          requestAnimationFrame(() => self.fitBookletStage());
        });
      }

      // Copy Mode B Shareable Link
      const copyShareLink = () => {
        const url = self.buildShareableUrl();
        if (self.el.shareUrlOutput) self.el.shareUrlOutput.value = url;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => {
            self.showToast('คัดลอกลิงก์ E-Book ออนไลน์ (แบบ B) เรียบร้อย ส่งให้ลูกค้าได้เลยค่ะ');
          }).catch(() => {
            self.showToast('สร้างลิงก์เรียบร้อย คัดลอกได้จากช่องด้านซ้ายค่ะ');
          });
        } else {
          self.showToast('สร้างลิงก์เรียบร้อย คัดลอกได้จากช่องด้านซ้ายค่ะ');
        }
      };

      if (this.el.copyShareLinkBtn) this.el.copyShareLinkBtn.addEventListener('click', copyShareLink);
      if (this.el.copyUrlBtn2) this.el.copyUrlBtn2.addEventListener('click', copyShareLink);
      if (this.el.openUrlBtn) {
        this.el.openUrlBtn.addEventListener('click', () => {
          const url = self.buildShareableUrl();
          window.open(url, '_blank');
        });
      }
    },

    readConfigFromForm: function () {
      const isUnknownTime = !!(this.el.unknownTimeChk && this.el.unknownTimeChk.checked);
      return {
        name: (this.el.nameInput && this.el.nameInput.value.trim()) ? this.el.nameInput.value.trim() : 'เจ้าชะตา',
        birthDate: (this.el.birthDateInput && this.el.birthDateInput.value) ? this.el.birthDateInput.value : '1988-08-08',
        birthHour: isUnknownTime ? 12 : (parseInt(this.el.birthHour ? this.el.birthHour.value : '12', 10) || 0),
        birthMinute: isUnknownTime ? 0 : (parseInt(this.el.birthMinute ? this.el.birthMinute.value : '0', 10) || 0),
        gender: this.el.genderSelect ? this.el.genderSelect.value : 'female',
        isUnknownTime,
        targetYear: parseInt(this.el.targetYearSelect ? this.el.targetYearSelect.value : '2026', 10) || 2026,
        edition: this.el.editionSelect ? this.el.editionSelect.value : 'SIGNATURE EDITION',
        note: this.el.noteInput ? this.el.noteInput.value.trim() : '',
        lifeContext: {
          jobRole:  this.el.ctxJobRole ? this.el.ctxJobRole.value : '',
          industry: this.el.ctxIndustry ? this.el.ctxIndustry.value : '',
          relation: this.el.ctxRelation ? this.el.ctxRelation.value : '',
          children: this.el.ctxChildren ? this.el.ctxChildren.value : '',
          focus:    this.el.ctxFocus ? this.el.ctxFocus.value : '',
          detail:   this.el.ctxDetail ? this.el.ctxDetail.value.trim() : ''
        },
        advisorOverride: this.readOverrideFromForm(),
        sectionOrder: this.sectionOrder.slice(),
        sections: Object.assign({}, this.sectionEnabled)
      };
    },

    expandCompactPayload: function (p) {
      const secArr = Array.isArray(p.s) ? p.s : DEFAULT_SECTION_ORDER.slice();
      const sectionOrder = this.normalizeSectionOrder(secArr);
      const c = (p.c && typeof p.c === 'object') ? p.c : {};
      const ov = (p.ov && typeof p.ov === 'object') ? p.ov : {};
      return {
        name: p.n || 'เจ้าชะตา',
        birthDate: p.d || '1988-08-08',
        birthHour: typeof p.h === 'number' ? p.h : 12,
        birthMinute: typeof p.m === 'number' ? p.m : 0,
        gender: p.g === 'm' ? 'male' : 'female',
        isUnknownTime: !!p.u,
        targetYear: parseInt(p.y, 10) || 2026,
        edition: p.e || 'SIGNATURE EDITION',
        note: p.t || '',
        lifeContext: {
          jobRole:  c.r || '',
          industry: c.i || '',
          relation: c.l || '',
          children: c.k || '',
          focus:    c.f || '',
          detail:   c.d || ''
        },
        advisorOverride: {
          strengthMode: ov.m || 'auto',
          favorableElements: Array.isArray(ov.f) ? ov.f : []
        },
        layoutMode: VALID_LAYOUT_MODES.includes(p.lm) ? p.lm : 'booklet-spread',
        sectionOrder,
        sections: {
          bazi: secArr.includes('bazi'),
          dayun: secArr.includes('dayun'),
          annual: secArr.includes('annual'),
          months: secArr.includes('months'),
          qimen: secArr.includes('qimen'),
          note: secArr.includes('note'),
          pcal: secArr.includes('pcal')
        }
      };
    },

    applyConfigToForm: function (cfg) {
      if (this.el.nameInput) this.el.nameInput.value = cfg.name;
      if (this.el.birthDateInput) this.el.birthDateInput.value = cfg.birthDate;
      if (this.el.birthHour) this.el.birthHour.value = String(cfg.birthHour);
      if (this.el.birthMinute) this.el.birthMinute.value = String(cfg.birthMinute);
      if (this.el.genderSelect) this.el.genderSelect.value = cfg.gender;
      if (this.el.unknownTimeChk) this.el.unknownTimeChk.checked = !!cfg.isUnknownTime;
      if (this.el.targetYearSelect) this.el.targetYearSelect.value = String(cfg.targetYear);
      if (this.el.editionSelect) this.el.editionSelect.value = cfg.edition;
      if (this.el.noteInput) this.el.noteInput.value = cfg.note || '';
      const lc = cfg.lifeContext || {};
      if (this.el.ctxJobRole) this.el.ctxJobRole.value = lc.jobRole || '';
      if (this.el.ctxIndustry) this.el.ctxIndustry.value = lc.industry || '';
      if (this.el.ctxRelation) this.el.ctxRelation.value = lc.relation || '';
      if (this.el.ctxChildren) this.el.ctxChildren.value = lc.children || '';
      if (this.el.ctxFocus) this.el.ctxFocus.value = lc.focus || '';
      if (this.el.ctxDetail) this.el.ctxDetail.value = lc.detail || '';
      this.applyOverrideToForm(cfg.advisorOverride || { strengthMode: 'auto', favorableElements: [] });
      if (cfg.layoutMode && VALID_LAYOUT_MODES.includes(cfg.layoutMode)) {
        this.layoutMode = cfg.layoutMode;
        this.syncLayoutModeUI();
      }
      if (Array.isArray(cfg.sectionOrder)) {
        this.sectionOrder = this.normalizeSectionOrder(cfg.sectionOrder);
      }
      if (cfg.sections) {
        DEFAULT_SECTION_ORDER.forEach(k => {
          this.sectionEnabled[k] = !!cfg.sections[k];
        });
      }
      this.renderSectionOrderList();
    },

    buildShareableUrl: function () {
      const cfg = this.readConfigFromForm();
      const s = cfg.sectionOrder.filter(k => cfg.sections[k]);
      const lc = cfg.lifeContext || {};
      const c = {};
      if (lc.jobRole) c.r = lc.jobRole;
      if (lc.industry) c.i = lc.industry;
      if (lc.relation) c.l = lc.relation;
      if (lc.children) c.k = lc.children;
      if (lc.focus) c.f = lc.focus;
      if (lc.detail) c.d = lc.detail;
      const compact = {
        n: cfg.name,
        d: cfg.birthDate,
        h: cfg.birthHour,
        m: cfg.birthMinute,
        g: cfg.gender === 'male' ? 'm' : 'f',
        u: cfg.isUnknownTime ? 1 : 0,
        y: cfg.targetYear,
        e: cfg.edition,
        t: cfg.note,
        lm: this.layoutMode,
        s
      };
      if (Object.keys(c).length > 0) compact.c = c;
      const ov = cfg.advisorOverride || {};
      const ovCompact = {};
      if (ov.strengthMode && ov.strengthMode !== 'auto') ovCompact.m = ov.strengthMode;
      if (Array.isArray(ov.favorableElements) && ov.favorableElements.length > 0) ovCompact.f = ov.favorableElements;
      if (Object.keys(ovCompact).length > 0) compact.ov = ovCompact;
      const base = window.location.href.split('#')[0];
      return `${base}#book=${encodePayload(compact)}`;
    },

    showToast: function (msg) {
      if (!this.el.toast) return;
      this.el.toast.textContent = msg;
      this.el.toast.classList.add('show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 3200);
    },

    computePersonalMonthDates: function (personProfile, year, month1) {
      if (!personProfile || !window.TongShuEngine) return { bestDays: [], breakerDays: [] };
      const cal = window.TongShuEngine.getMonthDays(year, month1);
      const evals = cal.days.map(d => ({
        dayNum: d.dayNum,
        ev: window.TongShuEngine.evaluatePersonalDay(d.info, personProfile)
      }));
      const bestDays = evals
        .filter(x => !x.ev.isPersonalBreaker && x.ev.tier !== 'avoid')
        .sort((a, b) => b.ev.score - a.ev.score)
        .slice(0, 3)
        .map(x => `${x.dayNum} ${MONTHS_SHORT[month1 - 1]} (${x.ev.dayInfo.officer.en} ${x.ev.score}%)`);
      const breakerDays = evals
        .filter(x => x.ev.isPersonalBreaker)
        .map(x => `${x.dayNum} ${MONTHS_SHORT[month1 - 1]}`);
      return { bestDays, breakerDays };
    },

    renderBook: function () {
      if (!this.el.stage || !window.BaziEngine) return;
      const cfg = this.readConfigFromForm();
      this.currentConfig = cfg;

      // Update shareable URL preview box automatically in Mode A
      if (!this.isLockedReader && this.el.shareUrlOutput) {
        this.el.shareUrlOutput.value = this.buildShareableUrl();
      }

      // 1. Calculate Authentic BaZi (Lim Chae Leng Core + Optional Advisor Override), 5 Structures & 10 Profiles, Annual & 12 Months
      const ov = cfg.advisorOverride || {};
      const hasOverride = (ov.strengthMode && ov.strengthMode !== 'auto') ||
        (Array.isArray(ov.favorableElements) && ov.favorableElements.length > 0);
      const chart = window.BaziEngine.calculateChart({
        name: cfg.name,
        birthDate: cfg.birthDate,
        birthHour: cfg.birthHour,
        birthMinute: cfg.birthMinute,
        gender: cfg.gender,
        isUnknownTime: cfg.isUnknownTime,
        advisorOverride: hasOverride ? ov : null
      });
      this.renderAuditBox(chart);

      const lc = cfg.lifeContext || {};
      const annual = window.BaziEngine.calculateAnnualFortune(chart, cfg.targetYear, lc);
      const months = window.BaziEngine.calculateMonthlyFortune(chart, cfg.targetYear, lc) || [];
      const profData = (window.BaziProfilesDB && window.BaziProfilesDB.calculateProfilesStrength)
        ? window.BaziProfilesDB.calculateProfilesStrength(chart, cfg.targetYear)
        : null;

      // 2. Calculate Personal TongShu Profile & sync favorable/avoid elements with Lim Chae Leng / Override
      const tsPerson = (window.TongShuEngine && window.TongShuEngine.buildPersonalProfile)
        ? window.TongShuEngine.buildPersonalProfile({
          name: cfg.name,
          birthDate: cfg.birthDate,
          birthHour: cfg.birthHour,
          birthMinute: cfg.birthMinute,
          gender: cfg.gender,
          isUnknownTime: cfg.isUnknownTime
        })
        : null;
      if (tsPerson && chart) {
        if (Array.isArray(chart.favorableElements) && chart.favorableElements.length > 0) {
          tsPerson.favorableElements = chart.favorableElements.slice();
        }
        if (Array.isArray(chart.avoidElements) && chart.avoidElements.length > 0) {
          tsPerson.avoidElements = chart.avoidElements.slice();
        }
      }

      // 3. Calculate QiMen Destiny & Annual Monthly Formations (Zhirun)
      const qmScan = (window.QiMenEngine && window.QiMenEngine.scanPersonalVictoriesAndFormations)
        ? window.QiMenEngine.scanPersonalVictoriesAndFormations({
          name: cfg.name,
          birthDate: cfg.birthDate,
          birthHour: cfg.birthHour,
          birthMinute: cfg.birthMinute,
          chartType: 'month',
          startDate: `${cfg.targetYear}-01-01`,
          endDate: `${cfg.targetYear}-12-31`,
          matchMode: 'all_highlight'
        })
        : null;

      const pages = [];
      const isBooklet = this.layoutMode !== 'a4-portrait';
      const tocEntries = isBooklet
        ? [
          { id: 'ebPageCover', num: '00', label: 'ปกหน้า (Front Cover)' },
          { id: 'ebPageToc', num: '00', label: 'ปกใน · Ex-Libris & สารบัญ' }
        ]
        : [{ id: 'ebPageCover', num: '00', label: 'ปกหนังสือ & สารบัญ' }];
      const yrBe = cfg.targetYear + 543;
      const annualGz = annual ? `${annual.stem.zh}${annual.branch.zh}` : '';

      // Helper for consistent editorial footer (supports A4 Portrait & Booklet alternating folio)
      const pageFooter = (pageNo, totalPages, side, isSpecial) => {
        if (isBooklet && isSpecial) return '';
        const pStr = String(pageNo).padStart(2, '0');
        const tStr = String(totalPages).padStart(2, '0');
        if (isBooklet) {
          const bookTag = `BUMJI • PERSONAL GUIDEBOOK ${cfg.targetYear}`;
          const ownerTag = `${escapeHtml(cfg.name.toUpperCase())} · ${cfg.targetYear}`;
          if (side === 'left') {
            return `
              <div class="eb-page-footer eb-folio-left">
                <span class="eb-folio-num">${pStr}</span>
                <span class="eb-folio-meta">${bookTag}</span>
              </div>
            `;
          }
          return `
            <div class="eb-page-footer eb-folio-right">
              <span class="eb-folio-meta">${ownerTag}</span>
              <span class="eb-folio-num">${pStr}</span>
            </div>
          `;
        }
        return `
          <div class="eb-page-footer">
            <span>BUMJI • PERSONAL ANNUAL GUIDEBOOK ${cfg.targetYear} (${yrBe})</span>
            <span>PREPARED EXCLUSIVELY FOR ${escapeHtml(cfg.name.toUpperCase())} · PAGE ${pStr} / ${tStr}</span>
          </div>
        `;
      };

      const runningHeader = (pg, side) => {
        if (!isBooklet || pg.isCover || pg.isToc || pg.isBackCover) return '';
        const sectionTag = pg.runningTitle || `PERSONAL ANNUAL GUIDEBOOK ${cfg.targetYear}`;
        if (side === 'left') {
          return `
            <div class="eb-book-running-hdr eb-run-left">
              <span>BUMJI · PERSONAL ANNUAL GUIDEBOOK ${cfg.targetYear}</span>
              <span>${escapeHtml(cfg.name)}</span>
            </div>
          `;
        }
        return `
          <div class="eb-book-running-hdr eb-run-right">
            <span>${escapeHtml(sectionTag)}</span>
            <span>พ.ศ. ${yrBe}</span>
          </div>
        `;
      };

      // Build TOC entries upfront in exact custom section order
      const activeOrder = this.normalizeSectionOrder(cfg.sectionOrder).filter(k => cfg.sections[k]);
      const topAuspiciousMonths = months
        .filter(m => m.ratingType === 'auspicious')
        .map(m => m.solarTh || m.labelDate);

      let chNum = 1;
      const chMap = {};
      activeOrder.forEach(key => {
        if (key === 'bazi') {
          chMap.bazi = chNum++;
          tocEntries.push({ id: 'ebChBazi', num: String(chMap.bazi).padStart(2, '0'), label: 'ดวงชะตากำเนิด · 4 เสา · 5 Structures & 10 Profiles' });
          tocEntries.push({ id: 'ebChBaziPers', num: `${String(chMap.bazi).padStart(2, '0')}B`, label: 'Personality เชิงลึก & ภาพรวม 5 ด้าน (ชีวิต·งาน·เงิน·รัก·สุขภาพ)' });
        } else if (key === 'dayun') {
          chMap.dayun = chNum++;
          tocEntries.push({ id: 'ebChDaYun1', num: String(chMap.dayun).padStart(2, '0'), label: 'เจาะลึกวัยจรตลอดชีวิต · ผังวัยจร & จุดเปลี่ยนเด่นทุกช่วง' });
        } else if (key === 'annual') {
          chMap.annual = chNum++;
          tocEntries.push({ id: 'ebChAnnual', num: String(chMap.annual).padStart(2, '0'), label: `เจาะลึกดวงรายปี ${yrBe} (${cfg.targetYear}) · 5 หมวดชีวิต (ภาพรวม·งาน·เงิน·รัก·สุขภาพ)` });
        } else if (key === 'months') {
          chMap.months = chNum++;
          tocEntries.push({ id: 'ebChMonths1', num: String(chMap.months).padStart(2, '0'), label: 'เจาะลึกดวงรายเดือน 12 เดือน · ครบ 5 หมวดทุกเดือน & วันมงคลเฉพาะบุคคล' });
        } else if (key === 'qimen') {
          chMap.qimen = chNum++;
          tocEntries.push({ id: 'ebChQiMen', num: String(chMap.qimen).padStart(2, '0'), label: 'ยุทธศาสตร์ 3 Victories & Formations (QiMen Zhirun)' });
        } else if (key === 'note') {
          chMap.note = chNum++;
          tocEntries.push({ id: 'ebChNote', num: String(chMap.note).padStart(2, '0'), label: 'บันทึกคำแนะนำจาก BUMJI & Action Checklist' });
        } else if (key === 'pcal') {
          chMap.pcal = chNum++;
          tocEntries.push({ id: 'ebChPCalIndex', num: String(chMap.pcal).padStart(2, '0'), label: `ฤกษ์ยามมงคลประจำตัว · Icon Index & ปฏิทิน 12 เดือน (${yrBe})` });
        }
      });

      // ---- PAGE 1: COVER PAGE ----
      const pYr = chart.pillars.year, pMo = chart.pillars.month, pDy = chart.pillars.day, pHr = chart.pillars.hour;
      const coverBottomHtml = isBooklet
        ? `
          <div class="eb-booklet-cover-foot">
            <div class="eb-booklet-cover-rule"></div>
            <div class="eb-booklet-cover-colophon">PRIVATE BESPOKE EDITION · A5 BOOKLET · PREPARED BY BUMJI STUDIO</div>
          </div>
        `
        : `
          <div class="eb-cover-toc-box">
            <div class="eb-cover-toc-title">CONTENTS · สารบัญคู่มือเล่มนี้</div>
            <div class="eb-cover-toc-list">
              ${tocEntries.filter(t => t.num !== '00').map(t => `
                <div class="eb-cover-toc-item">
                  <span class="eb-cover-toc-num">${t.num}</span>
                  <span>${escapeHtml(t.label)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;

      pages.push({
        id: 'ebPageCover',
        extraClass: isBooklet ? 'eb-cover-page eb-booklet-cover' : 'eb-cover-page',
        isCover: true,
        body: `
          ${isBooklet ? '<div class="eb-cover-frame-inner">' : ''}
          <div class="eb-cover-top">
            <img src="assets/bumji-logo.jpg" alt="BUMJI" class="eb-cover-logo">
            <div class="eb-cover-brand">BUMJI</div>
            <div class="eb-cover-tagline">KNOWLEDGE • INTUITION • CREATION</div>
            <div class="eb-cover-prism-rule"></div>
          </div>

          <div class="eb-cover-center">
            <div class="eb-cover-main-title">PERSONAL ANNUAL GUIDEBOOK</div>
            <div class="eb-cover-year">${cfg.targetYear}</div>
            <div class="eb-cover-year-sub">คู่มือวางแผนชีวิตและฤกษ์ยามเฉพาะบุคคล ประจำปี พ.ศ. ${yrBe} · ปี${annualGz} (${annual ? annual.stem.th : ''} · ${annual ? annual.branch.th : ''})</div>

            <div class="eb-cover-owner-box">
              <span class="eb-cover-owner-kicker">EXCLUSIVELY PREPARED FOR</span>
              <span class="eb-cover-owner-name">${escapeHtml(cfg.name)}</span>
              <span class="eb-cover-owner-meta">วันเกิด: ${formatThaiBirthDate(cfg.birthDate)} · ${cfg.isUnknownTime ? 'ไม่ระบุเวลาเกิด' : `เวลา ${String(cfg.birthHour).padStart(2, '0')}:${String(cfg.birthMinute).padStart(2, '0')} น.`}</span>
              <div class="eb-cover-pillars-mini">
                <div class="eb-cover-pbox"><span>เสายาม</span><strong>${cfg.isUnknownTime ? '—' : pHr.stem.zh + pHr.branch.zh}</strong></div>
                <div class="eb-cover-pbox" style="border-color:#0b1026;"><span>ดิถี (เสาวัน)</span><strong>${pDy.stem.zh}${pDy.branch.zh}</strong></div>
                <div class="eb-cover-pbox"><span>เสาเดือน</span><strong>${pMo.stem.zh}${pMo.branch.zh}</strong></div>
                <div class="eb-cover-pbox"><span>เสาปีเกิด</span><strong>${pYr.stem.zh}${pYr.branch.zh}</strong></div>
              </div>
            </div>
          </div>

          ${coverBottomHtml}
          ${isBooklet ? '</div>' : ''}
        `
      });

      // Reserve Page 2 (Inside Front Cover & Real-Page-Numbered TOC) in Booklet modes
      if (isBooklet) {
        pages.push({
          id: 'ebPageToc',
          extraClass: 'eb-toc-page',
          isToc: true,
          body: ''
        });
      }

      const chapterRenderers = {};

      // ---- CHAPTER: ดวงชะตากำเนิด (4 เสา · 5 Structures & 10 Profiles · Personality · ภาพรวม 5 ด้าน) ----
      chapterRenderers.bazi = () => {
        const EL_COLORS = {
          wood:  'สีเขียว · เขียวมรกต',
          fire:  'สีแดง · ชมพู · ส้ม · ม่วง',
          earth: 'สีเหลือง · ครีม · น้ำตาล · เบจ',
          metal: 'สีขาว · ทอง · เงิน · เทา',
          water: 'สีน้ำเงิน · ฟ้า · กรมท่า · ดำ'
        };
        const EL_ORGANS = {
          wood:  'ตับ ถุงน้ำดี เส้นเอ็น และสายตา',
          fire:  'หัวใจ ระบบไหลเวียนโลหิต ความดัน และสายตา',
          earth: 'กระเพาะอาหาร ม้าม ระบบย่อยอาหาร และกล้ามเนื้อ',
          metal: 'ปอด ระบบทางเดินหายใจ ผิวหนัง และภูมิแพ้',
          water: 'ไต กระเพาะปัสสาวะ ระบบฮอร์โมน และกระดูก/ข้อต่อ'
        };
        const favNames = (chart.favorableElements || []).map(k => EL_TH[k] || k).join(' · ');
        const avoidNames = (chart.avoidElements || []).map(k => EL_TH[k] || k).join(' · ');
        const favColorsText = (chart.favorableElements || []).map(k => EL_COLORS[k]).filter(Boolean).join(' / ') || 'โทนสีสมดุล';
        const dmProf = chart.dayMasterProfile || {};
        const twelveStages = (window.BaziTwelveStagesDB && window.BaziTwelveStagesDB.analyzeChartStages)
          ? window.BaziTwelveStagesDB.analyzeChartStages(chart)
          : null;
        const seatedStage = twelveStages ? twelveStages.seatedStage : null;
        const sortedProfs = profData && Array.isArray(profData.profiles)
          ? profData.profiles.slice().sort((a, b) => (b.natalPct || 0) - (a.natalPct || 0))
          : [];
        const top3Profs = sortedProfs.slice(0, 3);
        const mainProf = profData ? profData.mainProfile : top3Profs[0];
        const mainGodInfo = (mainProf && window.BaziTenGodsDB && window.BaziTenGodsDB.getGodInfo)
          ? window.BaziTenGodsDB.getGodInfo(mainProf.godZh)
          : null;
        const secondGodInfo = (top3Profs[1] && window.BaziTenGodsDB && window.BaziTenGodsDB.getGodInfo)
          ? window.BaziTenGodsDB.getGodInfo(top3Profs[1].godZh)
          : null;

        const renderPillarCard = (title, pObj, isDm, unknown) => {
          if (unknown) {
            return `
              <div class="eb-pillar-card">
                <div class="eb-p-role">${title}</div>
                <div class="eb-p-stem"><div class="eb-p-zh" style="color:#cbd5e1;">—</div><div class="eb-p-sub">ไม่ระบุเวลา</div></div>
                <div class="eb-p-branch"><div class="eb-p-zh" style="color:#cbd5e1;">—</div><div class="eb-p-sub">—</div></div>
              </div>
            `;
          }
          const hiddenTxt = (pObj.hiddenStems || []).map(h => `${h.stem}(${h.tenGod ? h.tenGod.zh : ''})`).join(' ');
          return `
            <div class="eb-pillar-card ${isDm ? 'is-dm' : ''}">
              <div class="eb-p-role">${title}</div>
              <div class="eb-p-stem">
                <div class="eb-p-zh el-${pObj.stem.element}">${pObj.stem.zh}</div>
                <div class="eb-p-sub">${pObj.stem.th}</div>
                <div class="eb-p-god">${pObj.tenGod ? pObj.tenGod.zh + ' ' + pObj.tenGod.th : ''}</div>
              </div>
              <div class="eb-p-branch">
                <div class="eb-p-zh el-${pObj.branch.element}">${pObj.branch.zh}</div>
                <div class="eb-p-sub">${pObj.branch.th}</div>
                <div class="eb-p-god">${pObj.naYin || ''}</div>
                ${hiddenTxt ? `<div class="eb-p-hidden">ราศีแฝง: ${hiddenTxt}</div>` : ''}
              </div>
            </div>
          `;
        };

        const profilesHtml = profData ? `
          <div class="eb-sec-title">5 Structures &amp; 10 Profiles — โครงสร้างศักยภาพตัวตน (พื้นดวง vs ปี ${cfg.targetYear})</div>
          <div class="eb-prof-dual">
            <div class="eb-radar-card">
              <div class="eb-mini-head">
                <span>5 STRUCTURES (五型格)</span>
                <span style="font-size:10px;color:#64748b;">หลัก: ${escapeHtml(profData.mainStructure.mainNameEn || '')}</span>
              </div>
              ${buildRadarSVG(profData)}
              <div style="margin-top:8px;padding-top:6px;border-top:1px solid #f1f5f9;font-size:10px;color:#334155;text-align:center;">
                <strong>Main Structure:</strong> ${escapeHtml(profData.mainStructure.nameTh || profData.mainStructure.mainNameEn || '')}<br>
                <strong>Main Profile:</strong> ${escapeHtml(profData.mainProfile.enName || '')} (${profData.mainProfile.natalPct}%)
              </div>
            </div>
            <div class="eb-bars-card">
              <div class="eb-mini-head">
                <span>10 PROFILES STRENGTH (十神格)</span>
                <span style="font-size:10px;color:#64748b;">Natal (ทอง) vs ${cfg.targetYear} (เข้ม)</span>
              </div>
              ${profData.profiles.map(pr => `
                <div class="eb-prof-row">
                  <span class="eb-prof-name">${escapeHtml(pr.enName)} <small style="color:#64748b;">(${pr.stemZh || ''})</small></span>
                  <div class="eb-bar-track"><div class="eb-bar-fill natal" style="width:${Math.max(8, pr.natalPct || 0)}%;">${pr.natalPct}%</div></div>
                  <div class="eb-bar-track"><div class="eb-bar-fill annual" style="width:${Math.max(8, pr.annualPct || 0)}%;">${pr.annualPct}%</div></div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : '';

        // Page 1A: 4 Pillars + Element Summary + 5 Structures & 10 Profiles
        pages.push({
          id: 'ebChBazi',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.bazi).padStart(2, '0')} · NATAL CHART BLUEPRINT</span>
                <h2 class="eb-ch-title">ดวงชะตากำเนิด — ผัง 4 เสา · 5 Structures &amp; 10 Profiles</h2>
              </div>
              <span class="eb-ch-zh">八字命盘</span>
            </div>

            <div class="eb-pillars-grid">
              ${renderPillarCard('เสายาม (Hour · 49+ ปี)', pHr, false, cfg.isUnknownTime)}
              ${renderPillarCard('เสาวัน · ดิถี (Day · 33–48 ปี)', pDy, true, false)}
              ${renderPillarCard('เสาเดือน (Month · 17–32 ปี)', pMo, false, false)}
              ${renderPillarCard('เสาปีเกิด (Year · 0–16 ปี)', pYr, false, false)}
            </div>

            <div class="eb-summary-strip">
              <div class="eb-stat-box"><span>ดิถีประจำตัว (Day Master · ${chart.auditMeta && typeof chart.auditMeta.supportRatioPct === 'number' ? 'ฝั่งดิถี ' + chart.auditMeta.supportRatioPct + '%' : 'ลิ้มแชเล้ง'})</span><strong>${chart.dayMaster.zh} · ${chart.dayMaster.th} (${escapeHtml((chart.chartPattern && chart.chartPattern.nameTh) || chart.strengthText || (chart.isStrong ? 'ดิถีแข็งแรง' : 'ดิถีอ่อนแอ'))})</strong></div>
              <div class="eb-stat-box" style="background:#ecfdf5;border-color:#a7f3d0;"><span>ธาตุส่งเสริมดวง (喜用神)</span><strong style="color:#065f46;">${favNames || '-'}</strong></div>
              <div class="eb-stat-box" style="background:#fef2f2;border-color:#fecaca;"><span>ธาตุที่ควรควบคุม (忌神)</span><strong style="color:#991b1b;">${avoidNames || '-'}</strong></div>
            </div>

            ${profilesHtml}
          `
        });

        // Page 1B: 100% Authentic Classical BaZi Personality (Day Pillar + 12 Stages + 5 Structures & Top 3 Profiles — NO DISC / NO MBTI)
        const top3Html = top3Profs.length > 0 ? `
          <div class="eb-top3-box">
            <div class="eb-top3-title">TOP 3 NATAL PROFILES (จุดเด่นจากผัง 4 เสา)</div>
            ${top3Profs.map((pr, i) => `
              <div class="eb-top3-row">
                <div class="eb-top3-head">
                  <span><strong>${i + 1}. ${escapeHtml(pr.enName)}</strong> <small>(${pr.godZh} · ${escapeHtml(pr.godTh || '')})</small></span>
                  <strong>${pr.natalPct}%</strong>
                </div>
                <div class="eb-top3-track"><div class="eb-top3-fill" style="width:${Math.max(8, pr.natalPct || 0)}%;"></div></div>
              </div>
            `).join('')}
          </div>
        ` : '';

        const dayHiddenTxt = (pDy.hiddenStems || []).map(h => `${h.stem} (${h.tenGod ? h.tenGod.zh + ' ' + h.tenGod.th : ''})`).join(' · ');
        const top3ProfNames = top3Profs.map(p => `${p.enName} (${p.godZh} ${p.natalPct}%)`).join(' · ');

        const natalStrengths = [
          mainProf && mainGodInfo ? `โครงสร้างหลัก ${mainProf.enName} (${mainProf.patternZh}): ${mainGodInfo.coreNature}` : (dmProf.traits || ''),
          top3Profs[1] && secondGodInfo ? `พลังเสริมอันดับ 2 ${top3Profs[1].enName} (${top3Profs[1].godZh}): ${secondGodInfo.coreNature}` : null,
          seatedStage ? `ฐานพลัง 12 เซี่ยงแซเสาวัน (${seatedStage.zh} ${seatedStage.th}): ${seatedStage.positive}` : null
        ].filter(Boolean);

        const elPcts = chart.elementPercentages || {};
        const elEntries = Object.entries(elPcts).sort((a, b) => a[1] - b[1]);
        const weakestEl = elEntries.length > 0 ? elEntries[0][0] : null;
        const strongestEl = elEntries.length > 0 ? elEntries[elEntries.length - 1][0] : null;

        const natalWatchouts = [
          chart.isStrong
            ? `ดิถีแข็งแรง (身强): มีความเป็นตัวของตัวเองสูง ควรระวังความดื้อรั้นหรือใจร้อน ให้ปล่อยพลังผ่านธาตุถ่ายเท/โชคลาภ (${favNames || 'ธาตุส่งเสริม'})`
            : `ดิถีอ่อนแอ (身弱): มักแบกรับแรงกดดันภายในง่าย ควรสร้างทีมสนับสนุน เติมพลังธาตุส่งเสริม (${favNames || 'ธาตุส่งเสริม'}) และไม่ฝืนทำทุกอย่างคนเดียว`,
          seatedStage && seatedStage.caution ? `ข้อควรระวังจากฐานเสาวัน (${seatedStage.zh}): ${seatedStage.caution}` : null,
          avoidNames ? `ควบคุมอิทธิพลธาตุที่เกินสมดุล/ควรระวัง (忌神: ${avoidNames}) เพื่อลดแรงเสียดทานด้านการตัดสินใจและสุขภาพ` : null
        ].filter(Boolean);

        const lifeOverviewText = `เจ้าชะตาถือกำเนิดด้วยเสาวัน ${pDy.stem.zh}${pDy.branch.zh} (${pDy.stem.th} นั่งฐาน ${pDy.branch.th}${pDy.naYin ? ' · น่าอิน ' + pDy.naYin : ''}) มีพลังดิถีอยู่ในเกณฑ์ ${chart.strengthText || (chart.isStrong ? 'แข็งแรง (身强)' : 'อ่อนแอ (身弱)')} โครงสร้างหลักคือ ${profData ? profData.mainStructure.mainNameEn + ' (' + (profData.mainStructure.nameTh || '') + ')' : ''} โดยมี 3 โพรไฟล์เด่นประจำตัวคือ ${top3ProfNames || dmProf.title || ''}${seatedStage ? ` · ฐานเสาวันสถิตสภาวะ ${seatedStage.zh} (${seatedStage.th}): ${seatedStage.pillarMeanings.day}` : ''}`;

        const careerText = [
          dmProf.career ? `สายงานถูกโฉลกตามดิถี: ${dmProf.career}` : '',
          mainGodInfo && mainGodInfo.suitableCareers ? `· สายงานเด่นตาม Main Profile (${mainProf.enName}): ${mainGodInfo.suitableCareers.slice(0, 4).join(', ')}` : '',
          pMo && pMo.tenGod ? `· เสาเดือน (วังอาชีพ) ครองดาว ${pMo.tenGod.zh} (${pMo.tenGod.th})` : ''
        ].filter(Boolean).join(' ');

        const wealthStructPct = profData && profData.structures && profData.structures.wealth ? profData.structures.wealth.natalPct : null;
        const wealthText = [
          dmProf.wealth || '',
          wealthStructPct !== null ? `· พลังโครงสร้างโชคลาภ (Wealth Structure) ในพื้นดวงอยู่ที่ ${wealthStructPct}% (${wealthStructPct >= 55 ? 'มีฐานทรัพย์และศักยภาพบริหารเงินเด่น' : 'ควรเน้นสร้างรายได้จากทักษะ/พันธมิตรและเก็บออมเป็นระบบ'})` : '',
          favNames ? `· เสริมกระแสการเงินด้วยธาตุให้คุณ: ${favNames}` : ''
        ].filter(Boolean).join(' ');

        const dayMainHidden = (pDy.hiddenStems && pDy.hiddenStems[0]) ? pDy.hiddenStems[0] : null;
        const spouseStarLabel = cfg.gender === 'male' ? 'ดาวทรัพย์ (正财/偏财)' : 'ดาวขุนนาง/อำนาจ (正官/七杀)';

        // Classical Shen Sha (BaziClassicalShenShaDB) — 3-pillar safe when isUnknownTime
        const shenShaChartView = cfg.isUnknownTime
          ? { pillars: { year: pYr, month: pMo, day: pDy, hour: null } }
          : chart;
        const classicalShenShaItems = [];
        if (window.BaziClassicalShenShaDB) {
          const ssDb = window.BaziClassicalShenShaDB;
          const tianYi = ssDb.analyzeTianYiInChart ? ssDb.analyzeTianYiInChart(shenShaChartView) : null;
          if (tianYi && tianYi.hits && tianYi.hits.length > 0) {
            classicalShenShaItems.push({ cls: 'auspicious', label: `天乙贵人 เทียนอี่กุ้ยเหริน (${tianYi.hits.map(h => h.pillarLabel).join(', ')})` });
          }
          const yiMa = ssDb.analyzeYiMaInChart ? ssDb.analyzeYiMaInChart(shenShaChartView) : null;
          if (yiMa && yiMa.hits && yiMa.hits.length > 0) {
            classicalShenShaItems.push({ cls: 'auspicious', label: `驿马 ม้าเดินทาง (${yiMa.hits.map(h => h.pillarLabel).join(', ')})` });
          }
          const huaGai = ssDb.analyzeHuaGaiInChart ? ssDb.analyzeHuaGaiInChart(shenShaChartView) : null;
          if (huaGai && huaGai.hits && huaGai.hits.length > 0) {
            classicalShenShaItems.push({ cls: '', label: `华盖 ดาวศิลปะ/สมาธิ (${huaGai.hits.map(h => h.pillarLabel).join(', ')})` });
          }
          const wangShen = ssDb.analyzeWangShenInChart ? ssDb.analyzeWangShenInChart(shenShaChartView) : null;
          if (wangShen && wangShen.hits && wangShen.hits.length > 0) {
            classicalShenShaItems.push({ cls: '', label: `亡神 ปัญญาไหวพริบ (${wangShen.hits.map(h => h.pillarLabel).join(', ')})` });
          }
          const jieSha = ssDb.analyzeJieShaInChart ? ssDb.analyzeJieShaInChart(shenShaChartView) : null;
          if (jieSha && jieSha.hits && jieSha.hits.length > 0) {
            classicalShenShaItems.push({ cls: 'caution', label: `劫煞 ดาวกล้าตัดสินใจ/ระวังเสียทรัพย์ (${jieSha.hits.map(h => h.pillarLabel).join(', ')})` });
          }
          const guGua = ssDb.analyzeGuGuaInChart ? ssDb.analyzeGuGuaInChart(shenShaChartView) : null;
          if (guGua && ((guGua.guHits && guGua.guHits.length > 0) || (guGua.guaHits && guGua.guaHits.length > 0))) {
            classicalShenShaItems.push({ cls: 'caution', label: `孤辰寡宿 รักสันโดษ/พึ่งพาตนเอง` });
          }
          const tldw = ssDb.analyzeTianLuoDiWangInChart ? ssDb.analyzeTianLuoDiWangInChart(shenShaChartView) : null;
          if (tldw && tldw.applicable !== false && tldw.hits && tldw.hits.length > 0) {
            classicalShenShaItems.push({ cls: 'caution', label: `天罗地网 ${tldw.isFullNet ? 'ตาข่ายฟ้าดินครบคู่' : 'เฉียดตาข่ายฟ้าดิน'}` });
          }
        }
        const classicalShenShaHtml = classicalShenShaItems.length > 0 ? `
          <div class="eb-shensha-strip">
            <strong style="color:#0b1026;white-space:nowrap;"><i class="fa-solid fa-star-of-life"></i> ดาวเทพชะตาโบราณ (神煞):</strong>
            ${classicalShenShaItems.map(it => `<span class="eb-shensha-chip ${it.cls}">${escapeHtml(it.label)}</span>`).join('')}
          </div>
        ` : '';

        // Classical Marriage Insight (BaziMarriageDB)
        let marriageNote = '';
        if (window.BaziMarriageDB && window.BaziMarriageDB.analyzeMarriage) {
          const tgCounts = {};
          const activePKeys = cfg.isUnknownTime ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
          activePKeys.forEach(pk => {
            const pObj = chart.pillars[pk];
            if (!pObj) return;
            if (pk !== 'day' && pObj.tenGod && pObj.tenGod.zh) {
              tgCounts[pObj.tenGod.zh] = (tgCounts[pObj.tenGod.zh] || 0) + 1;
            }
            (pObj.hiddenStems || []).forEach(h => {
              if (h.tenGod && h.tenGod.zh) {
                tgCounts[h.tenGod.zh] = (tgCounts[h.tenGod.zh] || 0) + 1;
              }
            });
          });
          const mRes = window.BaziMarriageDB.analyzeMarriage(cfg.gender, pDy.stem.zh, pDy.branch.zh, tgCounts, [], chart.favorableElements || []);
          if (mRes) {
            const parts = [];
            if (mRes.findings && mRes.findings[0] && mRes.findings[0].manifestation) {
              parts.push(mRes.findings[0].manifestation);
            }
            if (mRes.affinity && mRes.affinity.title) {
              parts.push(`${mRes.affinity.title.split(' (')[0]}: ${mRes.affinity.meaning}`);
            }
            if (parts.length > 0) marriageNote = `· ${parts.join(' · ')}`;
          }
        }

        const loveText = [
          dmProf.love || '',
          dayMainHidden && dayMainHidden.tenGod ? `· เรือนคู่ครอง (กิ่งดินเสาวัน ${pDy.branch.zh}) แฝงพลังหลักคือ ${dayMainHidden.tenGod.zh} (${dayMainHidden.tenGod.th}) และใช้ ${spouseStarLabel} เป็นดาวคู่ครองประจำชะตา` : '',
          marriageNote
        ].filter(Boolean).join(' ');

        const healthText = [
          dmProf.health || '',
          weakestEl && EL_ORGANS[weakestEl] ? `· ธาตุที่มีสัดส่วนน้อยที่สุดในพื้นดวงคือ ${EL_TH[weakestEl]} (${elPcts[weakestEl] || 0}%) ควรดูแลเสริมด้าน ${EL_ORGANS[weakestEl]}` : '',
          strongestEl && (elPcts[strongestEl] || 0) >= 35 && EL_ORGANS[strongestEl] ? `· ธาตุที่เด่นสูงคือ ${EL_TH[strongestEl]} (${elPcts[strongestEl]}%) ระวังภาวะธาตุล้นส่งผลต่อ ${EL_ORGANS[strongestEl]}` : ''
        ].filter(Boolean).join(' ');

        pages.push({
          id: 'ebChBaziPers',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.bazi).padStart(2, '0')}B · BAZI PERSONALITY &amp; 5-ASPECT OVERVIEW</span>
                <h2 class="eb-ch-title">ข้อมูล Personality เชิงลึกตามหลักปาจื้อ &amp; ภาพรวมดวงชะตา 5 ด้าน</h2>
              </div>
              <span class="eb-ch-zh">命格性格</span>
            </div>

            <div class="eb-pers-hero">
              <div>
                <div class="eb-pers-arch">${escapeHtml(mainProf ? `${mainProf.enName} (${mainProf.patternZh})` : (dmProf.title || ''))}</div>
                <div class="eb-pers-tag">${escapeHtml(dmProf.title || '')}</div>
                <div class="eb-pers-badges">
                  <span class="eb-pers-pill dark">เสาวัน ${pDy.stem.zh}${pDy.branch.zh} (${escapeHtml(pDy.stem.th)} · ${escapeHtml(pDy.branch.th)})</span>
                  ${chart.chartPattern && chart.chartPattern.isSpecial ? `<span class="eb-pers-pill" style="background:#eef2ff;border-color:#818cf8;color:#312e81;">โครงสร้างพิเศษ: ${escapeHtml(chart.chartPattern.nameTh)}</span>` : ''}
                  ${seatedStage ? `<span class="eb-pers-pill">12 เซี่ยงแซเสาวัน: ${seatedStage.zh} (${escapeHtml(seatedStage.th)})</span>` : ''}
                  ${dayHiddenTxt ? `<span class="eb-pers-pill">ราศีแฝงเสาวัน: ${escapeHtml(dayHiddenTxt)}</span>` : ''}
                  <span class="eb-pers-pill">สีเสริมดวง (喜用神): ${escapeHtml(favColorsText)}</span>
                </div>
              </div>
              ${top3Html}
            </div>

            ${classicalShenShaHtml}

            <div class="eb-sp-grid">
              <div class="eb-sp-card good">
                <h5><i class="fa-solid fa-sparkles"></i> จุดแข็งประจำตัวจากผัง 4 เสา (Natal Strengths)</h5>
                <ul>${natalStrengths.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
              </div>
              <div class="eb-sp-card warn">
                <h5><i class="fa-solid fa-shield-halved"></i> จุดปรับสมดุลที่ควรระวัง (Balance &amp; Watchouts)</h5>
                <ul>${natalWatchouts.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
              </div>
            </div>

            <div class="eb-sec-title">ภาพรวมดวงชะตากำเนิด 5 ด้าน — ชีวิต · การงาน · การเงิน · ความรัก · สุขภาพ</div>
            <div class="eb-5life-overview">
              <div class="eb-life-main-card">
                <h4><i class="fa-solid fa-compass"></i> 1. ภาพรวมชีวิตและตัวตน (Life Overview)</h4>
                <p>${escapeHtml(lifeOverviewText)} ${dmProf.traits ? '— ' + escapeHtml(dmProf.traits) : ''}</p>
              </div>
              <div class="eb-4life-grid" style="margin-top:0;">
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-briefcase"></i> 2. การงาน &amp; อาชีพที่ถูกโฉลก (Career)</h4>
                  <p>${escapeHtml(careerText)}</p>
                </div>
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-coins"></i> 3. การเงิน &amp; วิธีสร้างความมั่งคั่ง (Wealth)</h4>
                  <p>${escapeHtml(wealthText)}</p>
                </div>
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-heart"></i> 4. ความรัก &amp; คู่ครอง (Love &amp; Relationships)</h4>
                  <p>${escapeHtml(loveText)}</p>
                </div>
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-heart-pulse"></i> 5. สุขภาพ &amp; จุดดูแลร่างกาย (Health)</h4>
                  <p>${escapeHtml(healthText)}</p>
                </div>
              </div>
            </div>
          `
        });
      };

      // ---- CHAPTER: เจาะลึกวัยจรตลอดชีวิต (Lifetime 10-Year Luck Pillars Roadmap) ----
      chapterRenderers.dayun = () => {
        if (!Array.isArray(chart.daYunPillars) || chart.daYunPillars.length === 0) return;
        const birthYearNum = parseInt(cfg.birthDate.split('-')[0], 10) || 1990;
        const targetAge = cfg.targetYear - birthYearNum;
        // Display complete practical lifetime up to ~85-94 years old (Birth + 8-9 decades) for crisp A4 layout
        const allDy = chart.daYunPillars.filter(dy => dy.isBirthPillar || (dy.ageFrom || 0) <= 85);

        // Interaction helpers against 4 Natal Pillars
        const SIX_CLASH = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' };
        const SIX_COMBO = { '子': '丑', '丑': '子', '寅': '亥', '亥': '寅', '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰', '巳': '申', '申': '巳', '午': '未', '未': '午' };
        const SIX_HARM = { '子': '未', '未': '子', '丑': '午', '午': '丑', '寅': '巳', '巳': '寅', '卯': '辰', '辰': '卯', '申': '亥', '亥': '申', '酉': '戌', '戌': '酉' };
        const PILLAR_DOMAINS = {
          year: { name: 'เสาปี (สังคม/ถิ่นฐาน)', clashChange: 'ย้ายถิ่นฐาน เปลี่ยนสังคม-เครือข่าย หรือปรับทิศทางชีวิตครั้งใหญ่', comboChange: 'เปิดเครือข่ายสังคมใหม่ มีคนต่างถิ่นหรือผู้ใหญ่ให้การสนับสนุน' },
          month: { name: 'เสาเดือน (การงาน/ธุรกิจ)', clashChange: 'เปลี่ยนงาน ย้ายสายงาน ปรับโครงสร้างธุรกิจ หรือก้าวออกมาทำของตนเอง', comboChange: 'การงานและธุรกิจลงตัว มีโอกาสขยับขยายและสร้างฐานะมั่นคง' },
          day: { name: 'เสาวัน (คู่ครอง/ตัวตน)', clashChange: 'จุดเปลี่ยนด้านชีวิตคู่ ที่อยู่อาศัย หรือการเปลี่ยนแปลงวิถีชีวิตส่วนตัว', comboChange: 'ชีวิตส่วนตัวและคู่ครองเกื้อหนุนกันดี เหมาะลงหลักปักฐาน/แต่งงาน' },
          hour: { name: 'เสายาม (บริวาร/การลงทุน)', clashChange: 'ปรับเปลี่ยนแผนการลงทุน ลูกน้อง บริวาร หรือเป้าหมายระยะยาว', comboChange: 'โปรเจกต์ใหม่ การลงทุน และบริวารช่วยต่อยอดความสำเร็จได้ราบรื่น' }
        };

        const enrichedDy = allDy.map((dy, idx) => {
          const interp = (window.BaziEngine && window.BaziEngine.calculateDaYunInterpretation)
            ? window.BaziEngine.calculateDaYunInterpretation(chart, dy)
            : null;
          const isCurrentInTarget = !dy.isBirthPillar && targetAge >= dy.ageFrom && targetAge <= dy.ageTo;
          const interactions = [];
          const changeNotes = [];

          if (!dy.isBirthPillar && dy.branch) {
            const dyB = dy.branch.zh;
            const pKeys = cfg.isUnknownTime ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
            pKeys.forEach(pk => {
              const natB = chart.pillars[pk].branch.zh;
              if (SIX_CLASH[dyB] === natB) {
                interactions.push({ type: 'clash', text: `ชง${PILLAR_DOMAINS[pk].name}` });
                changeNotes.push(PILLAR_DOMAINS[pk].clashChange);
              } else if (SIX_COMBO[dyB] === natB) {
                interactions.push({ type: 'combo', text: `ลักฮะ${PILLAR_DOMAINS[pk].name}` });
                changeNotes.push(PILLAR_DOMAINS[pk].comboChange);
              } else if (SIX_HARM[dyB] === natB) {
                interactions.push({ type: 'clash', text: `ไห่${PILLAR_DOMAINS[pk].name}` });
              }
            });
          }

          const yFrom = dy.yearFrom || (birthYearNum + (dy.ageFrom || 0));
          const yTo = dy.yearTo || (yFrom + 9);
          const isFav = interp ? !!interp.isFavorable : false;

          return {
            idx,
            dy,
            interp,
            isCurrentInTarget,
            isFav,
            interactions,
            changeNotes,
            yFrom,
            yTo,
            beRange: `พ.ศ. ${yFrom + 543}–${yTo + 543} (${yFrom}–${yTo})`
          };
        });

        const firstLpStr = chart.firstLPDate ? `เริ่มเปลี่ยนวัยจรแรกประมาณ: ${escapeHtml(chart.firstLPDate)}` : '';
        const peakPeriods = enrichedDy.filter(x => !x.dy.isBirthPillar && x.isFav).map(x => `ช่วงอายุ ${x.dy.ageFrom}–${x.dy.ageTo} ปี (${x.dy.stem.zh}${x.dy.branch.zh})`);
        const turningPeriods = enrichedDy.filter(x => !x.dy.isBirthPillar && x.interactions.some(i => i.type === 'clash')).map(x => `ช่วงอายุ ${x.dy.ageFrom}–${x.dy.ageTo} ปี (${x.dy.stem.zh}${x.dy.branch.zh})`);

        const timelineStripHtml = `
          <div class="eb-dy-timeline-strip">
            ${enrichedDy.map(item => {
              const cls = [
                'eb-dy-node',
                item.dy.isBirthPillar ? '' : (item.isFav ? 'fav' : 'chal'),
                item.isCurrentInTarget ? 'is-now' : ''
              ].filter(Boolean).join(' ');
              const ageLbl = item.dy.isBirthPillar ? `0–${item.dy.ageTo} ปี` : `${item.dy.ageFrom}–${item.dy.ageTo} ปี`;
              return `
                <div class="${cls}">
                  <div class="eb-dy-node-age">${ageLbl}</div>
                  <div class="eb-dy-node-gz">${item.dy.stem.zh}${item.dy.branch.zh}</div>
                  <div class="eb-dy-node-tg">${item.dy.isBirthPillar ? 'วัยเยาว์' : (item.dy.tenGod ? item.dy.tenGod.zh : '')}</div>
                  <div class="eb-dy-node-yr">${item.yFrom + 543}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;

        const renderDyCard = (item) => {
          const { dy, interp, isCurrentInTarget, isFav, interactions, changeNotes, beRange } = item;
          const cardCls = [
            'eb-dy-card',
            dy.isBirthPillar ? '' : (isFav ? 'fav' : 'chal'),
            isCurrentInTarget ? 'is-now' : ''
          ].filter(Boolean).join(' ');
          const ageTitle = dy.isBirthPillar
            ? `วัยเยาว์ก่อนเข้าวัยจร (อายุ 0–${dy.ageTo} ปี)`
            : `วัยจรช่วงอายุ ${dy.ageFrom}–${dy.ageTo} ปี`;
          const standoutChange = changeNotes.length > 0
            ? changeNotes.join(' · ')
            : (interp ? interp.theme : '');

          return `
            <div class="${cardCls}">
              <div class="eb-dy-card-head">
                <div class="eb-dy-card-left">
                  <div class="eb-dy-card-gz el-${dy.stem.element}">${dy.stem.zh}${dy.branch.zh}</div>
                  <div class="eb-dy-card-meta">
                    <span class="eb-dy-card-age">${ageTitle}</span>
                    <span class="eb-dy-card-sub">${beRange} · ${dy.stem.th} ${dy.branch.th}${dy.tenGod ? ' · สิบเทพ: ' + dy.tenGod.zh + ' (' + dy.tenGod.th + ')' : ''}</span>
                  </div>
                </div>
                <div class="eb-dy-card-badges">
                  ${isCurrentInTarget ? `<span class="eb-dy-pill now">★ ช่วงปัจจุบัน (ปี ${cfg.targetYear})</span>` : ''}
                  ${!dy.isBirthPillar ? `<span class="eb-dy-pill ${isFav ? 'fav' : 'chal'}">${isFav ? 'ช่วงขาขึ้น / ธาตุให้คุณ' : 'ช่วงปรับตัว / ท้าทาย'}</span>` : ''}
                  ${interactions.slice(0, 2).map(ix => `<span class="eb-dy-pill ${ix.type}">${escapeHtml(ix.text)}</span>`).join('')}
                </div>
              </div>
              <div class="eb-dy-highlight-change"><strong>การเปลี่ยนแปลงโดดเด่น:</strong> ${escapeHtml(standoutChange)}</div>
              ${interp ? `
                <div class="eb-dy-mini-grid">
                  <div><strong>การงาน:</strong> ${escapeHtml(interp.career || '')}</div>
                  <div><strong>การเงิน:</strong> ${escapeHtml(interp.wealth || '')}</div>
                  <div><strong>ความรัก/ชีวิต:</strong> ${escapeHtml(interp.love || '')}</div>
                  <div><strong>จุดโฟกัส/ระวัง:</strong> ${escapeHtml(interp.warning || '')}</div>
                </div>
              ` : ''}
            </div>
          `;
        };

        const nonBirthCount = enrichedDy.length;
        const splitIdx = Math.min(4, Math.ceil(nonBirthCount / 2));
        const batch1 = enrichedDy.slice(0, splitIdx);
        const batch2 = enrichedDy.slice(splitIdx);

        // Page 2A: Lifetime Timeline Overview + Periods 1..4
        pages.push({
          id: 'ebChDaYun1',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.dayun).padStart(2, '0')} · LIFETIME 10-YEAR LUCK PILLARS (大运)</span>
                <h2 class="eb-ch-title">เจาะลึกวัยจรตลอดชีวิต — ผังวัยจรทุกช่วง &amp; ช่วงอายุเปลี่ยนวัยจร</h2>
              </div>
              <span class="eb-ch-zh">一生大运</span>
            </div>

            <div style="font-size:11.5px;color:#475569;margin-bottom:8px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <span><strong>ภาพรวมผังวัยจรทุกช่วงของ ${escapeHtml(cfg.name)}</strong> (สีเขียว = ธาตุให้คุณ · สีเข้ม = ช่วงปัจจุบันในปี ${cfg.targetYear})</span>
              <span>${firstLpStr}</span>
            </div>

            ${timelineStripHtml}

            <div class="eb-sec-title">วิเคราะห์การเปลี่ยนแปลงโดดเด่น — ช่วงครึ่งแรกของชีวิต</div>
            <div class="eb-dy-cards-list">
              ${batch1.map(renderDyCard).join('')}
            </div>
          `
        });

        // Page 2B: Periods 5..end + Lifetime Peak & Turning Points Summary
        if (batch2.length > 0) {
          pages.push({
            id: 'ebChDaYun2',
            body: `
              <div class="eb-ch-header">
                <div>
                  <span class="eb-ch-kicker">CHAPTER ${String(chMap.dayun).padStart(2, '0')}B · LIFETIME LUCK PILLARS (CONT.)</span>
                  <h2 class="eb-ch-title">เจาะลึกวัยจรตลอดชีวิต — ช่วงต่อมา &amp; สรุปจุดเปลี่ยนสำคัญ</h2>
                </div>
                <span class="eb-ch-zh">转折与高峰</span>
              </div>

              <div class="eb-dy-cards-list">
                ${batch2.map(renderDyCard).join('')}
              </div>

              <div class="eb-dy-summary-box">
                <div><strong>★ ช่วงขาขึ้นเด่นตลอดชีวิต (Golden Decades · วัยจรธาตุส่งเสริม):</strong> ${peakPeriods.length > 0 ? peakPeriods.join(' · ') : 'กระจายสมดุลในหลายช่วงวัย'}</div>
                <div style="margin-top:4px;"><strong>⚡ ช่วงจุดเปลี่ยนสำคัญ (Major Turning Points · วัยจรปะทะ 4 เสาเดิม):</strong> ${turningPeriods.length > 0 ? turningPeriods.join(' · ') : 'เส้นทางชีวิตราบรื่น ไม่มีการปะทะรุนแรง'}</div>
              </div>
            `
          });
        }
      };

      // Helper: 12-Month Color-Coded Overview Strip (ดี · กลาง · ระวัง · ไม่ดี)
      const RATING_META = {
        auspicious: { tier: 'good',    short: 'ดี',     label: 'ดี / มงคล' },
        normal:     { tier: 'mid',     short: 'กลาง',   label: 'กลาง / ราบรื่น' },
        volatile:   { tier: 'caution', short: 'ระวัง',  label: 'ผันผวน / ระวัง' },
        clash:      { tier: 'bad',     short: 'ไม่ดี',  label: 'ไม่ดี / ชงปะทะ' }
      };
      const buildMonthsColorOverview = (highlightRange) => {
        if (!months || months.length === 0) return '';
        const counts = { good: 0, mid: 0, caution: 0, bad: 0 };
        months.forEach(m => {
          const rm = RATING_META[m.ratingType] || RATING_META.normal;
          counts[rm.tier]++;
        });
        const cells = months.map((m, idx) => {
          const rm = RATING_META[m.ratingType] || RATING_META.normal;
          const mShort = (m.solarTh || m.labelDate || '').split(' ')[0];
          const inRange = highlightRange && idx >= highlightRange[0] && idx < highlightRange[1];
          return `
            <div class="eb-m12-cell tier-${rm.tier} ${inRange ? 'is-cur' : ''}">
              <span class="eb-m12-mo">${escapeHtml(mShort)}</span>
              <span class="eb-m12-gz">${m.stem.zh}${m.branch.zh}</span>
              <span class="eb-m12-st">${rm.short}</span>
            </div>
          `;
        }).join('');
        return `
          <div class="eb-m12-overview-box">
            <div class="eb-m12-legend">
              <span class="eb-m12-leg-title">ภาพรวมเกณฑ์ดวง 12 เดือน (${cfg.targetYear}):</span>
              <span class="eb-m12-pill tier-good"><i class="eb-m12-dot"></i> ดี (${counts.good})</span>
              <span class="eb-m12-pill tier-mid"><i class="eb-m12-dot"></i> กลาง (${counts.mid})</span>
              <span class="eb-m12-pill tier-caution"><i class="eb-m12-dot"></i> ระวัง (${counts.caution})</span>
              <span class="eb-m12-pill tier-bad"><i class="eb-m12-dot"></i> ไม่ดี/ชง (${counts.bad})</span>
            </div>
            <div class="eb-m12-strip">${cells}</div>
          </div>
        `;
      };

      const buildLifeContextBanner = () => {
        const chips = [];
        if (lc.jobRole && CTX_LABELS.jobRole[lc.jobRole]) {
          chips.push(`<span class="eb-ctx-chip"><i class="fa-solid fa-briefcase"></i> ${escapeHtml(CTX_LABELS.jobRole[lc.jobRole])}</span>`);
        }
        if (lc.industry && CTX_LABELS.industry[lc.industry]) {
          const isIndFav = (chart.favorableElements || []).includes(lc.industry);
          const isIndAvoid = (chart.avoidElements || []).includes(lc.industry);
          const cls = isIndFav ? 'good' : (isIndAvoid ? 'warn' : '');
          const matchTxt = isIndFav ? ' · ✓ ตรงธาตุให้คุณ' : (isIndAvoid ? ' · ⚠ ธาตุควรควบคุม' : ' · สมดุล');
          chips.push(`<span class="eb-ctx-chip ${cls}"><i class="fa-solid fa-layer-group"></i> ${escapeHtml(CTX_LABELS.industry[lc.industry])}${matchTxt}</span>`);
        }
        if (lc.relation && CTX_LABELS.relation[lc.relation]) {
          chips.push(`<span class="eb-ctx-chip"><i class="fa-solid fa-heart"></i> ${escapeHtml(CTX_LABELS.relation[lc.relation])}</span>`);
        }
        if (lc.children && CTX_LABELS.children[lc.children]) {
          chips.push(`<span class="eb-ctx-chip"><i class="fa-solid fa-children"></i> ${escapeHtml(CTX_LABELS.children[lc.children])}</span>`);
        }
        if (lc.focus && CTX_LABELS.focus[lc.focus]) {
          chips.push(`<span class="eb-ctx-chip good"><i class="fa-solid fa-bullseye"></i> ${escapeHtml(CTX_LABELS.focus[lc.focus])}</span>`);
        }
        if (lc.detail) {
          chips.push(`<span class="eb-ctx-chip"><i class="fa-solid fa-note-sticky"></i> ${escapeHtml(lc.detail)}</span>`);
        }
        if (chips.length === 0) return '';
        return `<div class="eb-ctx-banner"><strong>บริบทชีวิตที่ใช้วิเคราะห์:</strong> ${chips.join('')}</div>`;
      };
      const lifeCtxBannerHtml = buildLifeContextBanner();

      // ---- CHAPTER: เจาะลึกดวงรายปี (5 หมวดชัดเจน: ภาพรวมชีวิต · การงาน · การเงิน · ความรัก · สุขภาพ) ----
      chapterRenderers.annual = () => {
        if (!annual) return;
        const curDy = annual.curDaYun;
        const dyText = curDy && curDy.stem
          ? `${curDy.stem.zh}${curDy.branch.zh} (${curDy.ageRange || ''})`
          : 'วัยจรตั้งต้น';
        const harmoniesHtml = (annual.harmonies || []).map(h => `<span class="eb-int-pill good">✓ ${escapeHtml(h.label || h.name)}</span>`).join('');
        const clashesHtml = (annual.clashes || []).map(c => `<span class="eb-int-pill bad">⚠ ${escapeHtml(c.label || c.name)}</span>`).join('');

        pages.push({
          id: 'ebChAnnual',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.annual).padStart(2, '0')} · ANNUAL FORECAST ${cfg.targetYear}</span>
                <h2 class="eb-ch-title">เจาะลึกดวงรายปี พ.ศ. ${yrBe} (${cfg.targetYear}) — แยก 5 หมวดชีวิต</h2>
              </div>
              <span class="eb-ch-zh">流年运势</span>
            </div>

            <div class="eb-annual-hero">
              <div class="eb-annual-gz">${annual.stem.zh}${annual.branch.zh}</div>
              <div class="eb-annual-text">
                <div>
                  <strong>ปีจร ${cfg.targetYear} (${annual.stem.th} · ${annual.branch.th})</strong> · ดาวประจำปี: <strong>${annual.stemGod ? annual.stemGod.zh + ' (' + annual.stemGod.th + ')' : ''}</strong> · วัยจร 10 ปีปัจจุบัน: <strong>${escapeHtml(dyText)}</strong> (อายุ ${annual.ageInYear} ปี)
                </div>
                <div class="eb-interactions-row" style="margin:6px 0 0;">
                  ${harmoniesHtml}${clashesHtml}
                  ${(!harmoniesHtml && !clashesHtml) ? '<span class="eb-int-pill">พลังงานปีจรไหลเวียนสมดุล ไม่มีแรงปะทะรุนแรงกับ 4 เสาเดิม</span>' : ''}
                </div>
              </div>
            </div>

            ${lifeCtxBannerHtml}
            <div class="eb-sec-title">คำพยากรณ์ประจำปี พ.ศ. ${yrBe} (${cfg.targetYear}) แยกตามหมวดหมู่</div>
            <div class="eb-5life-overview">
              <div class="eb-life-main-card">
                <h4><i class="fa-solid fa-compass"></i> 1. ภาพรวมชีวิตประจำปี (Annual Life Overview)</h4>
                <p>${escapeHtml(annual.overview)}</p>
              </div>
              <div class="eb-4life-grid" style="margin-top:0;">
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-briefcase"></i> 2. ด้านการงาน (Career &amp; Business)</h4>
                  <p>${escapeHtml(annual.career)}</p>
                </div>
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-coins"></i> 3. ด้านการเงิน (Wealth &amp; Finance)</h4>
                  <p>${escapeHtml(annual.wealth)}</p>
                </div>
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-heart"></i> 4. ด้านความรัก (Love &amp; Relationships)</h4>
                  <p>${escapeHtml(annual.love)}</p>
                </div>
                <div class="eb-life-card">
                  <h4><i class="fa-solid fa-heart-pulse"></i> 5. ด้านสุขภาพ (Health &amp; Wellness)</h4>
                  <p>${escapeHtml(annual.health)}</p>
                </div>
              </div>
            </div>

            ${buildMonthsColorOverview(null)}
          `
        });
      };

      // ---- CHAPTER: แผนที่ชีวิต 12 เดือน — ครบทั้ง 5 หมวดทุกเดือน (4 ไตรมาส / 4 หน้า A4) ----
      chapterRenderers.months = () => {
        if (months.length === 0) return;
        const renderQuarterPage = (slice, qIdx, qTitle, pageId, startIdx) => {
          const cardsHtml = slice.map(m => {
            const gregMonth = ((m.index + 1) % 12) + 1;
            const gregYear = m.index === 11 ? (cfg.targetYear + 1) : cfg.targetYear;
            const tsDates = this.computePersonalMonthDates(tsPerson, gregYear, gregMonth);
            const rm = RATING_META[m.ratingType] || RATING_META.normal;
            const cleanShort = String(m.ratingBadgeShort || m.ratingBadge || 'สมดุล').replace(/^[⭐⚠️🚨⚡]\s*/u, '');

            return `
              <div class="eb-mfull-card tier-${rm.tier} ${m.ratingType || ''}">
                <div class="eb-mfull-head">
                  <div class="eb-mfull-title-wrap">
                    <span class="eb-mfull-gz el-${m.stem.element}">${m.stem.zh}${m.branch.zh}</span>
                    <div>
                      <div class="eb-mfull-title">${escapeHtml(m.solarTh || m.labelDate)} <small>(${escapeHtml(m.dates || '')})</small></div>
                      <div class="eb-mfull-sub">ดาวประจำเดือน: ${m.stemGod ? m.stemGod.zh + ' (' + m.stemGod.th + ')' : ''} · ${m.stem.th} ${m.branch.th}</div>
                    </div>
                  </div>
                  <div class="eb-mfull-status-wrap">
                    <span class="eb-mfull-tier-tag tier-${rm.tier}">${rm.short}</span>
                    <span class="eb-mfull-detail-tag tier-${rm.tier}">${escapeHtml(cleanShort)}</span>
                  </div>
                </div>

                <div class="eb-mfull-overview">
                  <strong><i class="fa-solid fa-compass"></i> ภาพรวมชีวิตเดือนนี้:</strong> ${escapeHtml(m.overview || '')}
                </div>

                <div class="eb-mfull-4grid">
                  <div class="eb-mfull-cat">
                    <span class="eb-mfull-cat-lbl"><i class="fa-solid fa-briefcase"></i> ด้านการงาน</span>
                    <p>${escapeHtml(m.career || '-')}</p>
                  </div>
                  <div class="eb-mfull-cat">
                    <span class="eb-mfull-cat-lbl"><i class="fa-solid fa-coins"></i> ด้านการเงิน</span>
                    <p>${escapeHtml(m.wealth || '-')}</p>
                  </div>
                  <div class="eb-mfull-cat">
                    <span class="eb-mfull-cat-lbl"><i class="fa-solid fa-heart"></i> ด้านความรัก</span>
                    <p>${escapeHtml(m.love || '-')}</p>
                  </div>
                  <div class="eb-mfull-cat">
                    <span class="eb-mfull-cat-lbl"><i class="fa-solid fa-heart-pulse"></i> ด้านสุขภาพ</span>
                    <p>${escapeHtml(m.health || '-')}</p>
                  </div>
                </div>

                <div class="eb-mfull-dates">
                  <span class="good-line"><strong>★ วันมงคลเฉพาะดวง (${MONTHS_SHORT[gregMonth - 1]}):</strong> ${tsDates.bestDays.join(' · ') || '-'}</span>
                  <span class="bad-line"><strong>⚠ วันชงเจ้าชะตา:</strong> ${tsDates.breakerDays.join(', ') || 'ไม่มี'}</span>
                </div>
              </div>
            `;
          }).join('');

          pages.push({
            id: pageId,
            body: `
              <div class="eb-ch-header" style="margin-bottom:7px;padding-bottom:6px;">
                <div>
                  <span class="eb-ch-kicker">CHAPTER ${String(chMap.months).padStart(2, '0')} · 12-MONTH FORECAST — QUARTER ${qIdx}/4</span>
                  <h2 class="eb-ch-title" style="font-size:17.5px;">เจาะลึกดวงรายเดือน 5 หมวดชีวิต — ${qTitle}</h2>
                </div>
                <span class="eb-ch-zh">流月详解</span>
              </div>
              ${buildMonthsColorOverview([startIdx, startIdx + slice.length])}
              <div class="eb-mfull-stack">${cardsHtml}</div>
            `
          });
        };

        renderQuarterPage(months.slice(0, 3), 1, `ไตรมาส 1 (เดือนสารท 1–3 · ปี ${cfg.targetYear})`, 'ebChMonths1', 0);
        renderQuarterPage(months.slice(3, 6), 2, `ไตรมาส 2 (เดือนสารท 4–6 · ปี ${cfg.targetYear})`, 'ebChMonths2', 3);
        renderQuarterPage(months.slice(6, 9), 3, `ไตรมาส 3 (เดือนสารท 7–9 · ปี ${cfg.targetYear})`, 'ebChMonths3', 6);
        renderQuarterPage(months.slice(9, 12), 4, `ไตรมาส 4 (เดือนสารท 10–12 · ปี ${cfg.targetYear})`, 'ebChMonths4', 9);
      };

      // ---- CHAPTER: QI MEN DUN JIA 3 VICTORIES & ANNUAL FORMATIONS (ZHIRUN) ----
      chapterRenderers.qimen = () => {
        if (!qmScan || !qmScan.destinyChart) return;
        const dc = qmScan.destinyChart;
        const destPal = dc.palaces[dc.destinyPalaceNum];
        const v = dc.victories;
        const topQmMatches = (qmScan.results || []).slice(0, 10);

        pages.push({
          id: 'ebChQiMen',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.qimen).padStart(2, '0')} · QI MEN DUN JIA (ZHIRUN METHOD)</span>
                <h2 class="eb-ch-title">ยุทธศาสตร์ทิศมงคล 3 Victories &amp; โครงสร้างพลังฟ้าประจำปี ${cfg.targetYear}</h2>
              </div>
              <span class="eb-ch-zh">奇门三胜</span>
            </div>

            <div class="eb-annual-hero" style="margin-bottom:14px;">
              <div class="eb-annual-gz" style="font-size:22px;">วัง ${dc.destinyPalaceNum}<br><span style="font-size:13px;">${destPal.pos}</span></div>
              <div class="eb-annual-text">
                <strong>วังชะตาชีวิตฉีเหมิน (Destiny Palace · 本命宫): ทิศ ${destPal.pos} (${destPal.dirTh})</strong><br>
                ผังกำเนิด ${dc.meta.structure} (${dc.meta.solarTerm} · Zhirun Method) · ประจำวังด้วยเทพ <strong>${destPal.deity.zh} (${destPal.deity.th})</strong> · ประตู <strong>${destPal.door.zh}门 (${destPal.door.th})</strong> · ดาว <strong>${destPal.star.zh}</strong>
              </div>
            </div>

            <div class="eb-sec-title">ทิศ 3 Victories ประจำตัวเจ้าชะตา (三胜宫 — ใช้ได้ตลอดทั้งปี)</div>
            <div class="eb-qm-3v-grid">
              <div class="eb-qm-vcard deity">
                <div class="eb-qm-vkicker">Victory 1 · Nine Heaven (九天)</div>
                <div class="eb-qm-vdir">ทิศ ${v.deity.pos} · วัง ${v.deity.palaceNum}</div>
                <div class="eb-qm-vtip">${v.deity.dirTh} — หันหลังให้ทิศนี้เมื่อเจรจา ปิดดีล วางแผนใหญ่ หรือตั้งจิตอธิษฐานขอพลังหนุน</div>
              </div>
              <div class="eb-qm-vcard door">
                <div class="eb-qm-vkicker">Victory 2 · Life Door (生门)</div>
                <div class="eb-qm-vdir">ทิศ ${v.door.pos} · วัง ${v.door.palaceNum}</div>
                <div class="eb-qm-vtip">${v.door.dirTh} — หันหน้าหรือเดินทางสู่ทิศนี้เพื่อเปิดรับโชคลาภ การเงิน ธุรกิจ และการเติบโต</div>
              </div>
              <div class="eb-qm-vcard palace">
                <div class="eb-qm-vkicker">Victory 3 · Heavenly Yi (太乙)</div>
                <div class="eb-qm-vdir">ทิศ ${v.palace.pos} · วัง ${v.palace.palaceNum}</div>
                <div class="eb-qm-vtip">${v.palace.dirTh} — ทิศผู้ใหญ่อุปถัมภ์ ใช้ในการแข่งขัน นำเสนอผลงาน และเปิดโอกาสใหม่</div>
              </div>
            </div>

            <div class="eb-sec-title">ตาราง Month Chart Formations ประจำปี ${cfg.targetYear} (Zhirun Method)</div>
            <table class="eb-qm-table">
              <thead>
                <tr>
                  <th>เดือน (Month Chart)</th>
                  <th>ทิศ / วัง</th>
                  <th>Formation ที่พบ</th>
                  <th>ความเชื่อมโยงกับดวง</th>
                  <th>สถานะวัง</th>
                </tr>
              </thead>
              <tbody>
                ${topQmMatches.length > 0 ? topQmMatches.map(r => `
                  <tr>
                    <td><strong>${escapeHtml(r.slot.timeLabel)}</strong></td>
                    <td>ทิศ ${r.palace.pos} (วัง ${r.palaceNum})</td>
                    <td>${r.matchedForms.map(f => `${f.code} ${f.name} (${f.fullZh})`).join(', ')}</td>
                    <td>${r.personalMatch.isPersonalMatch ? r.personalMatch.tags.map(t => t.label).join(', ') : 'ทิศมงคลประจำเดือน'}</td>
                    <td>${r.isClean ? 'สะอาด (Clean)' : (r.isKongWang ? 'ติด 空亡' : 'ติด 门迫')}</td>
                  </tr>
                `).join('') : `<tr><td colspan="5" style="text-align:center;color:#64748b;">ปีนี้แนะนำใช้ทิศ 3 Victories ประจำตัว 3 ทิศด้านบนเป็นหลักตลอดทั้งปีค่ะ</td></tr>`}
              </tbody>
            </table>
          `
        });
      };

      // ---- CHAPTER: PERSONAL NOTE FROM BUMJI & ANNUAL ACTION CHECKLIST ----
      chapterRenderers.note = () => {
        const favText = (chart.favorableElements || []).map(k => EL_TH[k] || k).join(' และ ');
        const focusPrefix = lc.focus && CTX_LABELS.focus[lc.focus]
          ? `สำหรับเป้าหมายหลักในปีนี้ (${CTX_LABELS.focus[lc.focus]}${lc.detail ? ' — ' + lc.detail : ''}) `
          : (lc.detail ? `สำหรับประเด็นที่คุณตั้งเป้าไว้ (${lc.detail}) ` : '');
        const defaultNote = `สวัสดีค่ะคุณ${cfg.name}\n\nปี พ.ศ. ${yrBe} (${cfg.targetYear}) นี้เป็นปีสำคัญในการจัดวางจังหวะชีวิตให้สอดคล้องกับพลังงานดิถี ${chart.dayMaster.zh} (${chart.dayMaster.th}) ของคุณ โดยใช้พลังธาตุส่งเสริม (${favText || 'ธาตุสมดุล'}) เป็นตัวนำทาง\n\n${focusPrefix}ขอให้ใช้คู่มือเล่มนี้วางแผนล่วงหน้า เลือกลงมือทำเรื่องสำคัญในเดือนสีเขียวและวันมงคลเฉพาะดวง หลีกเลี่ยงวันชงเจ้าชะตา และใช้ทิศ 3 Victories ประจำตัวช่วยเสริมความมั่นใจในทุกการตัดสินใจนะคะ`;
        const finalNote = cfg.note || defaultNote;

        const nobleNames = tsPerson ? tsPerson.noblemanBranchesDM.map(i => `${['ชวด','ฉลู','ขาล','เถาะ','มะโรง','มะเส็ง','มะเมีย','มะแม','วอก','ระกา','จอ','กุน'][i]}`).join(', ') : '-';
        const breakerName = tsPerson ? ['ชวด','ฉลู','ขาล','เถาะ','มะโรง','มะเส็ง','มะเมีย','มะแม','วอก','ระกา','จอ','กุน'][tsPerson.personalBreakerBranch] : '-';
        const v3 = qmScan && qmScan.destinyChart ? qmScan.destinyChart.victories : null;

        const focusActionItem = lc.focus === 'business'
          ? `วางแผนเปิดตัวสินค้า/แคมเปญขยายธุรกิจในช่วงเดือนสีเขียว (${topAuspiciousMonths.slice(0, 3).join(', ') || 'เดือนธาตุให้คุณ'}) และคุมต้นทุนในเดือนสีแดง`
          : lc.focus === 'career'
            ? `เตรียมผลงาน อัปสกิล และเจรจาเรื่องตำแหน่ง/ย้ายงานในช่วงเดือนสีเขียว (${topAuspiciousMonths.slice(0, 3).join(', ') || 'เดือนธาตุให้คุณ'})`
            : lc.focus === 'wealth'
              ? `เน้นสะสมสภาพคล่อง ปิดดีลหรือซื้อทรัพย์สินสำคัญในวันมงคลเฉพาะดวง และงดเก็งกำไรในเดือนสีแดง`
              : lc.focus === 'love'
                ? `ใช้จังหวะเดือนสีเขียวและวันมงคลจัดเวลาให้คนรัก/เปิดสังคมใหม่ และใจเย็นเป็นพิเศษในเดือนที่ปะทะเสาวัน`
                : lc.focus === 'health'
                  ? `วางตารางตรวจสุขภาพประจำปีและจัดวันพักผ่อนล่วงหน้าในเดือนสีเหลืองส้ม/สีแดงเพื่อลดความเครียดสะสม`
                  : `โฟกัสเปิดโปรเจกต์/เจรจาใหญ่ในช่วงเดือนมงคล: ${topAuspiciousMonths.slice(0, 4).join(', ') || 'เดือนที่ธาตุส่งเสริมเด่น'}`;

        const checklist = [
          `เติมพลังธาตุส่งเสริม (${favText || '-'}) ผ่านสีเสื้อผ้า สภาพแวดล้อม และทีมงานที่เกื้อหนุน`,
          focusActionItem,
          `นัดหมายสำคัญใน "วันเทพอุปถัมภ์ประจำตัว" (วันนักษัตร${nobleNames}) เพื่อรับแรงหนุนจากผู้ใหญ่`,
          `หลีกเลี่ยงการเซ็นสัญญาหรือตัดสินใจใหญ่ใน "วันชงเจ้าชะตา" (วันนักษัตร${breakerName})`,
          v3 ? `นั่งทำงาน/เจรจาโดยหันหลังให้ทิศ ${v3.deity.pos} (Nine Heaven) เพื่อเสริมพลังบารมี` : `จัดโต๊ะทำงานในทิศสงบและสว่างเพื่อเสริมสมาธิ`,
          v3 ? `เปิดรับกระแสการเงินและโอกาสธุรกิจด้วยการหันหน้า/เดินทางสู่ทิศ ${v3.door.pos} (Life Door)` : `วางแผนออมเงินและกระจายความเสี่ยงก่อนลงทุน`,
          lc.detail ? `ลงมือทำเป้าหมายเฉพาะตัว (${lc.detail}) ตามตารางฤกษ์มงคลในบทปฏิทิน 12 เดือน` : `ตรวจเช็กสุขภาพและพักผ่อนให้เพียงพอในเดือนที่มีแรงปะทะ (ชง/เฮ้ง/ไห่)`,
          `ทบทวนเป้าหมายทุกต้นเดือนสารทจีน (ประมาณวันที่ 4–8 ของทุกเดือน) เพื่อปรับกลยุทธ์ให้ทันจังหวะ`
        ];

        pages.push({
          id: 'ebChNote',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.note).padStart(2, '0')} · ADVISOR NOTE &amp; ACTION PLAN</span>
                <h2 class="eb-ch-title">บันทึกคำแนะนำพิเศษจาก BUMJI &amp; แผนปฏิบัติประจำปี ${yrBe}</h2>
              </div>
              <span class="eb-ch-zh">锦囊妙计</span>
            </div>

            <div class="eb-sec-title">ข้อความและคำแนะนำเฉพาะบุคคลถึง ${escapeHtml(cfg.name)}</div>
            <div class="eb-note-box">${escapeHtml(finalNote)}</div>

            <div class="eb-sec-title">8-Point Personal Action Checklist ประจำปี ${cfg.targetYear}</div>
            <div class="eb-checklist-grid">
              ${checklist.map(c => `
                <div class="eb-check-item">
                  <span class="eb-check-sq"></span>
                  <span>${escapeHtml(c)}</span>
                </div>
              `).join('')}
            </div>

            <div class="eb-signoff">
              ด้วยความปรารถนาดีและขอให้เป็นปีแห่งความสำเร็จที่งดงามค่ะ
              <strong>BUMJI</strong>
              <span style="font-size:10.5px;color:#64748b;">KNOWLEDGE • INTUITION • CREATION</span>
            </div>
          `
        });
      };

      // ---- CHAPTER: ปฏิทินฤกษ์ยามมงคลประจำตัว 12 เดือน (Tong Shu & Date Selection ล้วน) ----
      chapterRenderers.pcal = () => {
        if (!tsPerson || !window.TongShuEngine) return;
        const zodiacNames = ['ชวด', 'ฉลู', 'ขาล', 'เถาะ', 'มะโรง', 'มะเส็ง', 'มะเมีย', 'มะแม', 'วอก', 'ระกา', 'จอ', 'กุน'];
        const nobleTxt = tsPerson.noblemanBranchesDM.map(i => zodiacNames[i]).join(', ');
        const prosTxt = zodiacNames[tsPerson.prosperityBranch] || '-';
        const acadTxt = zodiacNames[tsPerson.academicBranch] || '-';
        const breakerTxt = zodiacNames[tsPerson.personalBreakerBranch] || '-';

        const FALLBACK_ACT_ICONS = {
          contract:   { icon: 'fa-file-signature',   label: 'เซ็นสัญญา / ตกลงข้อสัญญา', short: 'เซ็นสัญญา' },
          business:   { icon: 'fa-store',            label: 'เปิดธุรกิจ / เปิดร้าน / เปิดตัว', short: 'เปิดธุรกิจ' },
          finance:    { icon: 'fa-sack-dollar',      label: 'ลงทุน / ธุรกรรมการเงิน / เก็บทรัพย์', short: 'การเงิน/ลงทุน' },
          meeting:    { icon: 'fa-people-group',     label: 'ประชุมเจรจา / พบผู้ใหญ่ / พันธมิตร', short: 'เจรจา/พบผู้ใหญ่' },
          love:       { icon: 'fa-heart',            label: 'นัดเดท / ความรัก / เสริมเสน่ห์', short: 'ความรัก/เดท' },
          wedding:    { icon: 'fa-ring',             label: 'แต่งงาน / หมั้นหมาย / สู่ขอ', short: 'แต่งงาน/หมั้น' },
          travel:     { icon: 'fa-plane-departure',  label: 'เดินทางไกล / ท่องเที่ยว', short: 'เดินทาง' },
          property:   { icon: 'fa-house-chimney',    label: 'ซื้อบ้าน-ที่ดิน / ย้ายเข้าบ้านใหม่', short: 'บ้าน/อสังหาฯ' },
          renovation: { icon: 'fa-hammer',           label: 'ซ่อมแซม / ต่อเติม / ปรับฮวงจุ้ย', short: 'ซ่อมแซม/ฮวงจุ้ย' },
          demolish:   { icon: 'fa-trowel-bricks',    label: 'รื้อถอน / ขุดเจาะ / ตัดแต่ง', short: 'รื้อถอน/ขุดดิน' },
          medical:    { icon: 'fa-suitcase-medical', label: 'รักษาโรค / พบแพทย์ / ผ่าตัด', short: 'พบแพทย์/รักษา' },
          study:      { icon: 'fa-book-open',        label: 'การศึกษา / เริ่มเรียน / สอบ', short: 'เรียน/สอบ' },
          prayer:     { icon: 'fa-hands-praying',    label: 'ทำบุญ / ไหว้พระ / สะเดาะเคราะห์', short: 'ทำบุญ/ไหว้พระ' },
          lawsuit:    { icon: 'fa-scale-balanced',   label: 'ขึ้นศาล / คดีความ / ฟ้องร้อง', short: 'คดีความ/ศาล' },
          funeral:    { icon: 'fa-cross',            label: 'งานอวมงคล / ฌาปนกิจ', short: 'งานอวมงคล' },
          rest:       { icon: 'fa-umbrella-beach',   label: 'พักผ่อน / เก็บตัว / วางแผนเงียบๆ', short: 'พักผ่อน/วางแผน' }
        };
        const engineIcons = window.TongShuEngine.CAL_ACTIVITY_ICONS || {};
        const ACT_ICONS = Object.assign({}, FALLBACK_ACT_ICONS, engineIcons);
        const iconOrder = ['contract', 'business', 'finance', 'meeting', 'love', 'wedding', 'travel', 'property', 'renovation', 'demolish', 'medical', 'study', 'prayer', 'lawsuit', 'funeral', 'rest'];
        const OFFICERS_LIST = window.TongShuEngine.DAY_OFFICERS || [];

        const miniIconIndexStripHtml = `
          <div class="eb-pcal-mini-index">
            <div class="eb-pmi-head">
              <strong>Index สัญลักษณ์:</strong>
              <span class="eb-pmi-sign good"><i class="fa-solid fa-plus"></i> เหมาะทำ (สีเขียว)</span>
              <span class="eb-pmi-sign bad"><i class="fa-solid fa-minus"></i> ไม่เหมาะทำ (สีแดง)</span>
            </div>
            <div class="eb-pmi-list">
              ${iconOrder.map(k => {
                const ic = ACT_ICONS[k];
                const shortTxt = (FALLBACK_ACT_ICONS[k] && FALLBACK_ACT_ICONS[k].short) || ic.label.split(' / ')[0];
                return `<span class="eb-pmi-item"><i class="fa-solid ${ic.icon}"></i> ${escapeHtml(shortTxt)}</span>`;
              }).join('')}
            </div>
          </div>
        `;

        // Page 7-0: Icon Index & Personal Date Selection Guide
        pages.push({
          id: 'ebChPCalIndex',
          body: `
            <div class="eb-ch-header">
              <div>
                <span class="eb-ch-kicker">CHAPTER ${String(chMap.pcal).padStart(2, '0')} · ICON INDEX &amp; PERSONAL TONG SHU GUIDE</span>
                <h2 class="eb-ch-title">คู่มืออ่านปฏิทินฤกษ์ยามประจำตัว &amp; สารบัญสัญลักษณ์ (Icon Index)</h2>
              </div>
              <span class="eb-ch-zh">择日图标</span>
            </div>

            <div class="eb-pcal-legend-bar" style="margin-bottom:12px;">
              <div class="eb-pcal-leg-group">
                <span class="eb-pcal-leg-dot"><span class="eb-pcal-swatch best"></span> <strong>ดีมาก</strong> (มงคลสูงสุด)</span>
                <span class="eb-pcal-leg-dot"><span class="eb-pcal-swatch good"></span> <strong>ดี</strong> (ใช้งานได้)</span>
                <span class="eb-pcal-leg-dot"><span class="eb-pcal-swatch neutral"></span> <strong>ปานกลาง</strong></span>
                <span class="eb-pcal-leg-dot"><span class="eb-pcal-swatch avoid"></span> <strong>ควรเลี่ยง / ชงเจ้าชะตา</strong></span>
              </div>
              <div class="eb-pcal-leg-group">
                <span class="eb-idx-sign good"><i class="fa-solid fa-plus"></i> สีเขียว = เหมาะทำ (宜)</span>
                <span class="eb-idx-sign bad"><i class="fa-solid fa-minus"></i> สีแดง = ไม่เหมาะทำ / ควรเลี่ยง (忌)</span>
              </div>
            </div>

            <div class="eb-summary-strip" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px;">
              <div class="eb-stat-box" style="background:#fffbeb;border-color:#fde68a;"><span>วันเทพอุปถัมภ์ (天乙贵人)</span><strong style="color:#92400e;">นักษัตร ${nobleTxt}</strong></div>
              <div class="eb-stat-box" style="background:#ecfdf5;border-color:#a7f3d0;"><span>วันลกซิ้ง/เปิดทรัพย์ (禄神)</span><strong style="color:#065f46;">นักษัตร ${prosTxt}</strong></div>
              <div class="eb-stat-box" style="background:#eef2ff;border-color:#c7d2fe;"><span>วันบุ้นเชียง/เอกสาร (文昌)</span><strong style="color:#3730a3;">นักษัตร ${acadTxt}</strong></div>
              <div class="eb-stat-box" style="background:#fef2f2;border-color:#fecaca;"><span>วันชงเจ้าชะตา (Breaker)</span><strong style="color:#991b1b;">นักษัตร ${breakerTxt}</strong></div>
            </div>

            <div class="eb-sec-title">Icon Index — สารบัญสัญลักษณ์กิจกรรมทั้ง 16 หมวดในปฏิทิน</div>
            <div class="eb-icon-index-grid">
              ${iconOrder.map(k => {
                const ic = ACT_ICONS[k];
                if (!ic) return '';
                return `
                  <div class="eb-icon-idx-item">
                    <span class="eb-icon-idx-glyph good"><i class="fa-solid ${ic.icon}"></i></span>
                    <span class="eb-icon-idx-glyph bad"><i class="fa-solid ${ic.icon}"></i></span>
                    <span class="eb-icon-idx-lbl">${escapeHtml(ic.label)}</span>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="eb-sec-title">คู่มือย่อ 12 เจ้า Date Selection (建除十二神) ที่ปรากฏในแต่ละวัน</div>
            <div class="eb-off-index-grid">
              ${OFFICERS_LIST.map((o, i) => `
                <div class="eb-off-idx-item ${o.badgeClass || ''}">
                  <span class="eb-off-idx-head"><strong>${i + 1}. ${o.en} (${o.zh})</strong> · ${escapeHtml((o.th || '').split(' ')[0])}</span>
                  <span class="eb-off-idx-desc">${escapeHtml((o.desc || '').slice(0, 62))}</span>
                </div>
              `).join('')}
            </div>
          `
        });

        const renderOneMonthCal = (month1) => {
          const cal = window.TongShuEngine.getMonthDays(cfg.targetYear, month1);
          const evaluated = cal.days.map(d => ({
            dayNum: d.dayNum,
            ev: window.TongShuEngine.evaluatePersonalDay(d.info, tsPerson)
          }));

          const topBest = evaluated
            .filter(x => !x.ev.isPersonalBreaker && x.ev.tier !== 'avoid')
            .slice()
            .sort((a, b) => b.ev.score - a.ev.score)
            .slice(0, 4)
            .map(x => `${x.dayNum}`);
          const breakers = evaluated
            .filter(x => x.ev.isPersonalBreaker)
            .map(x => `${x.dayNum}`);

          let cellsHtml = `
            <div class="eb-pcal-wd sun">อา.</div>
            <div class="eb-pcal-wd">จ.</div>
            <div class="eb-pcal-wd">อ.</div>
            <div class="eb-pcal-wd">พ.</div>
            <div class="eb-pcal-wd">พฤ.</div>
            <div class="eb-pcal-wd">ศ.</div>
            <div class="eb-pcal-wd sat">ส.</div>
          `;

          for (let i = 0; i < cal.startingDayOfWeek; i++) {
            cellsHtml += `<div class="eb-pcal-cell empty"></div>`;
          }

          evaluated.forEach(item => {
            const ev = item.ev;
            const info = ev.dayInfo;
            const offCls = info.officer.badgeClass === 'officer-great' ? 'great' : (info.officer.badgeClass === 'officer-danger' ? 'danger' : '');
            const firstBadge = (ev.shortBadges && ev.shortBadges.length > 0) ? ev.shortBadges[0] : null;
            const tagHtml = firstBadge
              ? `<span class="eb-pcal-c-tag ${firstBadge.type}">${escapeHtml(firstBadge.text)}</span>`
              : '';

            const gIcons = (ev.personalGoodIcons || []).slice(0, 6);
            const bIcons = (ev.personalBadIcons || []).slice(0, 6);

            const goodRow = gIcons.length > 0
              ? `<div class="eb-pcal-act-row good"><span class="eb-pcal-sign good"><i class="fa-solid fa-plus"></i></span><span class="eb-pcal-ic-list">${gIcons.map(ic => `<i class="fa-solid ${ic.icon}" title="เหมาะทำ: ${escapeHtml(ic.label)}"></i>`).join('')}</span></div>`
              : '';

            const badRow = ev.notSuitablePersonal
              ? `<div class="eb-pcal-act-row bad"><span class="eb-pcal-sign bad"><i class="fa-solid fa-minus"></i></span><span class="eb-pcal-no-imp">${ev.isPersonalBreaker ? 'ชงดวง/เลี่ยง' : 'เลี่ยงงานใหญ่'}</span></div>`
              : (bIcons.length > 0
                ? `<div class="eb-pcal-act-row bad"><span class="eb-pcal-sign bad"><i class="fa-solid fa-minus"></i></span><span class="eb-pcal-ic-list">${bIcons.map(ic => `<i class="fa-solid ${ic.icon}" title="ไม่เหมาะทำ: ${escapeHtml(ic.label)}"></i>`).join('')}</span></div>`
                : '');

            cellsHtml += `
              <div class="eb-pcal-cell tier-${ev.tier}">
                <div class="eb-pcal-c-top">
                  <span class="eb-pcal-c-num">${item.dayNum}</span>
                  <span class="eb-pcal-c-gz">${info.dayGanZhi}</span>
                </div>
                <div class="eb-pcal-c-off-row">
                  <span class="eb-pcal-c-off ${offCls}">${info.officer.en}</span>
                  ${tagHtml}
                </div>
                <div class="eb-pcal-acts">
                  ${goodRow}
                  ${badRow}
                </div>
              </div>
            `;
          });

          const trailing = (7 - ((cal.startingDayOfWeek + cal.totalDays) % 7)) % 7;
          for (let i = 0; i < trailing; i++) {
            cellsHtml += `<div class="eb-pcal-cell empty"></div>`;
          }

          return `
            <div class="eb-pcal-month-block">
              <div class="eb-pcal-month-head">
                <span class="eb-pcal-month-name">${MONTHS_TH[month1 - 1]} พ.ศ. ${yrBe} (${cfg.targetYear})</span>
                <div class="eb-pcal-month-picks">
                  <span class="pick-good">★ วันดีเด่น: วันที่ ${topBest.join(', ') || '-'}</span>
                  <span class="pick-bad">⚠ ชงเจ้าชะตา: วันที่ ${breakers.join(', ') || '-'}</span>
                </div>
              </div>
              <div class="eb-pcal-grid">${cellsHtml}</div>
            </div>
          `;
        };

        // 6 A4 pages: [1,2], [3,4], [5,6], [7,8], [9,10], [11,12]
        for (let mStart = 1; mStart <= 11; mStart += 2) {
          const mEnd = mStart + 1;
          const pairIdx = Math.ceil(mStart / 2);
          pages.push({
            id: `ebChPCal${pairIdx}`,
            body: `
              <div class="eb-ch-header" style="margin-bottom:8px;padding-bottom:6px;">
                <div>
                  <span class="eb-ch-kicker">CHAPTER ${String(chMap.pcal).padStart(2, '0')} · PERSONAL TONG SHU &amp; DATE SELECTION (${pairIdx}/6)</span>
                  <h2 class="eb-ch-title" style="font-size:17px;">ปฏิทินฤกษ์ยามมงคลประจำตัว — ${MONTHS_TH[mStart - 1]} &amp; ${MONTHS_TH[mEnd - 1]} ${yrBe}</h2>
                </div>
                <span class="eb-ch-zh">个人通书</span>
              </div>
              <div class="eb-pcal-pair">
                ${renderOneMonthCal(mStart)}
                ${renderOneMonthCal(mEnd)}
              </div>
              ${miniIconIndexStripHtml}
            `
          });
        }
      };

      // Execute enabled chapter renderers in the exact custom user order
      activeOrder.forEach(key => {
        if (chapterRenderers[key]) chapterRenderers[key]();
      });

      // Infer clean running-header title per page from its chapter heading
      pages.forEach(pg => {
        if (pg.isCover || pg.isToc || pg.isBackCover) return;
        const mTitle = pg.body && pg.body.match(/<h2[^>]*class="eb-ch-title"[^>]*>([\s\S]*?)<\/h2>/i);
        if (mTitle && mTitle[1]) {
          pg.runningTitle = mTitle[1]
            .replace(/<[^>]+>/g, '')
            .replace(/&amp;/g, '&')
            .replace(/&middot;/g, '·')
            .replace(/&nbsp;/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        }
      });

      // Booklet Bookbinding Assembly: Page 2 Inside Cover & TOC + Padding Notes + Back Cover
      if (isBooklet) {
        const buildNotesPage = (noteSeq) => {
          const lineCount = 19;
          const linesHtml = Array.from({ length: lineCount }, () => '<div class="eb-notes-line"></div>').join('');
          return {
            id: `ebPageNotes_${noteSeq}`,
            extraClass: 'eb-notes-page',
            runningTitle: `บันทึกเป้าหมายและข้อคิดประจำปี ${yrBe}`,
            body: `
              <div class="eb-ch-header">
                <div class="eb-ch-title-wrap">
                  <span class="eb-ch-kicker">PERSONAL NOTES &amp; REFLECTIONS · ${cfg.targetYear}</span>
                  <h2 class="eb-ch-title">บันทึกเป้าหมาย &amp; ข้อคิดประจำปี พ.ศ. ${yrBe}</h2>
                </div>
                <span class="eb-ch-zh">随笔</span>
              </div>
              <div class="eb-notes-prompt">
                <span><i class="fa-regular fa-compass"></i> ตั้งเจตนาหลักประจำปี</span>
                <span><i class="fa-regular fa-calendar-check"></i> บันทึกเหตุการณ์สำคัญในวันฤกษ์ดี</span>
                <span><i class="fa-regular fa-lightbulb"></i> ทบทวนบทเรียนทุกไตรมาส</span>
              </div>
              <div class="eb-notes-ruled">${linesHtml}</div>
            `
          };
        };

        // Determine target total page count (including Back Cover):
        // - booklet-print (saddle-stitch): multiple of 4 (e.g. 16, 20, 24, 28)
        // - booklet-spread (2-up reading): even number (multiple of 2)
        const minWithBack = pages.length + 1;
        const targetTotal = this.layoutMode === 'booklet-print'
          ? Math.ceil(minWithBack / 4) * 4
          : Math.ceil(minWithBack / 2) * 2;
        const padCount = Math.max(0, targetTotal - minWithBack);

        for (let p = 1; p <= padCount; p++) {
          pages.push(buildNotesPage(p));
        }

        // Append Luxury Midnight-Navy Back Cover (Final Page N)
        const favSummary = (chart.favorableElements || []).map(k => EL_TH[k] || k).join(' · ') || '-';
        const dmLabel = `${pDy.stem.zh}${pDy.branch.zh} (${pDy.stem.th || ''})`;
        pages.push({
          id: 'ebPageBackCover',
          extraClass: 'eb-back-cover-page',
          isBackCover: true,
          body: `
            <div class="eb-back-frame">
              <div class="eb-back-top">
                <div class="eb-back-kicker">BUMJI METAPHYSICAL ADVISORY</div>
                <div class="eb-back-prism"></div>
              </div>

              <div class="eb-back-center">
                <img src="assets/bumji-logo.jpg" alt="BUMJI" class="eb-back-logo">
                <div class="eb-back-wordmark">BUMJI</div>
                <div class="eb-back-tagline">KNOWLEDGE • INTUITION • CREATION</div>
                <blockquote class="eb-back-quote">
                  “เข้าใจจังหวะฟ้า รู้ศักยภาพในตน<br>
                  และวางก้าวเดินสำคัญในเวลาที่ใช่”
                </blockquote>
                <div class="eb-back-quote-en">ALIGNING CLASSICAL WISDOM WITH MODERN LIFE STRATEGY</div>
              </div>

              <div class="eb-back-colophon">
                <div class="eb-back-meta-grid">
                  <div><span>GUIDEBOOK</span><strong>PERSONAL ANNUAL GUIDEBOOK</strong></div>
                  <div><span>YEAR</span><strong>${cfg.targetYear} (พ.ศ. ${yrBe})</strong></div>
                  <div><span>PREPARED FOR</span><strong>${escapeHtml(cfg.name)}</strong></div>
                  <div><span>DAY MASTER</span><strong>${escapeHtml(dmLabel)}</strong></div>
                </div>
                <div class="eb-back-fav">ธาตุส่งเสริมประจำดวงชะตา: ${escapeHtml(favSummary)}</div>
                <div class="eb-back-foot-note">
                  เอกสารฉบับนี้จัดทำขึ้นเฉพาะบุคคลจากหลักโหราศาสตร์จีนปาจื่อ (BaZi) · ปฏิทินฤกษ์ยามทงซู (Tong Shu) · และฉีเหมินตุ้นเจี่ย (QiMen Zhirun)<br>
                  © ${cfg.targetYear} BUMJI STUDIO · ALL RIGHTS RESERVED
                </div>
              </div>
            </div>
          `
        });

        // Resolve EXACT rendered page numbers and populate Page 2 (Inside Front Cover & TOC)
        const tocPageObj = pages.find(p => p.id === 'ebPageToc');
        if (tocPageObj) {
          const favNames = (chart.favorableElements || []).map(k => EL_TH[k] || k).join(', ') || '-';
          const avoidNames = (chart.avoidElements || []).map(k => EL_TH[k] || k).join(', ') || '-';
          const patName = (chart.chartPattern && chart.chartPattern.nameTh) ? chart.chartPattern.nameTh : (chart.strengthText || '-');
          const chapterTocRows = tocEntries.filter(t => t.num !== '00').map(t => {
            const idx = pages.findIndex(p => p.id === t.id);
            const pNo = idx >= 0 ? String(idx + 1).padStart(2, '0') : '--';
            return `
              <a href="#${t.id}" class="eb-toc-book-row" data-toc-target="${t.id}">
                <span class="eb-toc-book-ch">${t.num}</span>
                <span class="eb-toc-book-title">${escapeHtml(t.label)}</span>
                <span class="eb-toc-book-dots"></span>
                <span class="eb-toc-book-pg">${pNo}</span>
              </a>
            `;
          }).join('');

          const notesIdx = pages.findIndex(p => p.id === 'ebPageNotes_1');
          const notesRowHtml = notesIdx >= 0 ? `
            <a href="#ebPageNotes_1" class="eb-toc-book-row is-minor" data-toc-target="ebPageNotes_1">
              <span class="eb-toc-book-ch">NT</span>
              <span class="eb-toc-book-title">บันทึกเป้าหมายและข้อคิดประจำปี (Personal Notes)</span>
              <span class="eb-toc-book-dots"></span>
              <span class="eb-toc-book-pg">${String(notesIdx + 1).padStart(2, '0')}</span>
            </a>
          ` : '';

          const sheetCount = pages.length / 2;
          const duplexSheets = Math.ceil(pages.length / 4);
          tocPageObj.body = `
            <div class="eb-toc-inside-wrap">
              <div class="eb-toc-kicker-bar">
                <span>EX-LIBRIS &amp; TABLE OF CONTENTS</span>
                <span>A5 BOOKLET · ${pages.length} PAGES</span>
              </div>

              <div class="eb-exlibris-card">
                <div class="eb-exlibris-eyebrow">THIS PERSONAL GUIDEBOOK BELONGS TO</div>
                <div class="eb-exlibris-name">${escapeHtml(cfg.name)}</div>
                <div class="eb-exlibris-sub">
                  จัดทำเฉพาะบุคคลสำหรับปี พ.ศ. ${yrBe} (${cfg.targetYear} · ปี${annualGz}) ·
                  วันเกิด ${formatThaiBirthDate(cfg.birthDate)}
                  ${cfg.isUnknownTime ? '(คำนวณ 3 เสาหลัก)' : `เวลา ${String(cfg.birthHour).padStart(2, '0')}:${String(cfg.birthMinute).padStart(2, '0')} น.`}
                </div>
              </div>

              <div class="eb-toc-snapshot">
                <div class="eb-toc-snap-item">
                  <span>ดิถีธาตุ (Day Master)</span>
                  <strong>${pDy.stem.zh} · ${escapeHtml(pDy.stem.th || '')}</strong>
                </div>
                <div class="eb-toc-snap-item">
                  <span>โครงสร้างดวง</span>
                  <strong>${escapeHtml(patName)}</strong>
                </div>
                <div class="eb-toc-snap-item">
                  <span>ธาตุให้คุณ (喜用神)</span>
                  <strong style="color:#065f46;">${escapeHtml(favNames)}</strong>
                </div>
                <div class="eb-toc-snap-item">
                  <span>ธาตุควรคุม (忌神)</span>
                  <strong style="color:#991b1b;">${escapeHtml(avoidNames)}</strong>
                </div>
              </div>

              <div class="eb-toc-book-head">
                <h2>สารบัญคู่มือประจำปี</h2>
                <span>CONTENTS · PAGE</span>
              </div>

              <div class="eb-toc-book-list">
                ${chapterTocRows}
                ${notesRowHtml}
              </div>

              <div class="eb-toc-colophon">
                <div><strong>วิธีคำนวณ:</strong> ปาจื่อสำนักลิ้มแชเล้ง (BaZi) · ปฏิทินฤกษ์ยามทงซู (Tong Shu) · ฉีเหมินตุ้นเจี่ยระบบจื้อรุ่น (QiMen Zhirun)</div>
                <div><strong>รูปเล่ม:</strong> ขนาด A5 Booklet (${pages.length} หน้า · ${sheetCount} หน้าคู่ A4 แนวนอน · พิมพ์เย็บเล่มใช้กระดาษ A4 เพียง ${duplexSheets} แผ่นหน้า–หลัง)</div>
              </div>
            </div>
          `;
        }
      }

      // Render Output Stage (Booklet Spread / Booklet Saddle-Stitch Print / A4 Portrait)
      const totalPages = pages.length;

      if (!isBooklet) {
        this.el.stage.innerHTML = pages.map((pg, idx) => `
          <article class="eb-page ${pg.extraClass || ''}" id="${pg.id}">
            <div class="eb-page-body">${pg.body}</div>
            ${pageFooter(idx + 1, totalPages, 'single', false)}
          </article>
        `).join('');
      } else {
        // Build spread pairs: each spread is [leftIndex, rightIndex] on one A4 Landscape sheet (297mm x 210mm)
        const spreads = [];
        if (this.layoutMode === 'booklet-print') {
          // Exact Saddle-Stitch Duplex Imposition (A4 Landscape, Flip on Short Edge, Fold in Half)
          // Sheet s (0..N/4-1):
          //   Front: [N - 2s, 2s + 1]   (0-based: [N - 1 - 2s, 2s])
          //   Back:  [2s + 2, N - 2s - 1] (0-based: [2s + 1, N - 2 - 2s])
          const physicalSheets = totalPages / 4;
          for (let s = 0; s < physicalSheets; s++) {
            const frontL = totalPages - 1 - (2 * s);
            const frontR = 2 * s;
            const backL = (2 * s) + 1;
            const backR = totalPages - 2 - (2 * s);
            spreads.push({
              leftIdx: frontL,
              rightIdx: frontR,
              sheetLabel: `แผ่นที่ ${s + 1}/${physicalSheets} · ด้านหน้า (Front)`,
              sideTag: `หน้า ${frontL + 1}${frontL === totalPages - 1 ? ' ปกหลัง' : ''}  |  หน้า ${frontR + 1}${frontR === 0 ? ' ปกหน้า' : ''}`
            });
            spreads.push({
              leftIdx: backL,
              rightIdx: backR,
              sheetLabel: `แผ่นที่ ${s + 1}/${physicalSheets} · ด้านหลัง (Back)`,
              sideTag: `หน้า ${backL + 1}  |  หน้า ${backR + 1}`
            });
          }
        } else {
          // Reading Spread Mode: sequential pairs [1|2], [3|4], ..., [N-1|N]
          for (let i = 0; i < totalPages; i += 2) {
            const l = i;
            const r = i + 1;
            let spName = `คู่หน้าที่ ${(i / 2) + 1}`;
            if (i === 0) spName = 'คู่หน้าเปิดเล่ม · ปกหน้า & สารบัญ';
            else if (r === totalPages - 1) spName = 'คู่หน้าปิดเล่ม · บันทึก & ปกหลัง';
            spreads.push({
              leftIdx: l,
              rightIdx: r,
              sheetLabel: spName,
              sideTag: `หน้า ${String(l + 1).padStart(2, '0')} – ${String(r + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`
            });
          }
        }

        const renderA5Slot = (pageIdx, side) => {
          const pg = pages[pageIdx];
          if (!pg) return `<div class="eb-a5-slot-wrap"><div class="eb-a5-slot eb-a5-${side} eb-a5-blank"></div></div>`;
          const isSpecial = !!(pg.isCover || pg.isBackCover);
          const isNoGutter = !!(pg.isCover || pg.isBackCover);
          return `
            <div class="eb-a5-slot-wrap">
              <div class="eb-a5-slot eb-a5-${side} ${isNoGutter ? 'eb-a5-fullbleed' : ''}">
                <article class="eb-page ${pg.extraClass || ''}" id="${pg.id}" data-page-no="${pageIdx + 1}">
                  ${runningHeader(pg, side)}
                  <div class="eb-page-body">${pg.body}</div>
                  ${pageFooter(pageIdx + 1, totalPages, side, isSpecial)}
                </article>
              </div>
            </div>
          `;
        };

        const physicalSheets = Math.ceil(totalPages / 4);
        const bannerHtml = this.layoutMode === 'booklet-print'
          ? `
            <div class="eb-booklet-banner is-print-mode">
              <div class="eb-bb-left">
                <span class="eb-bb-pill"><i class="fa-solid fa-print"></i> โหมดพร้อมพิมพ์เย็บมุงหลังคา (Saddle-Stitch A5)</span>
                <span class="eb-bb-desc">
                  จัดลำดับหน้าพิมพ์หน้า–หลังอัตโนมัติครบ <strong>${totalPages} หน้า A5</strong> (กระดาษ A4 แนวนอน <strong>${physicalSheets} แผ่น</strong> · ${spreads.length} ด้าน) —
                  ตอนสั่งพิมพ์ให้เลือก <strong>A4 แนวนอน (Landscape)</strong> · <strong>พิมพ์ 2 หน้า พลิกด้านสั้น (Flip on Short Edge)</strong> · ขอบกระดาษ <strong>None</strong> แล้วพับครึ่งตรงกลางเย็บเล่มได้เลยค่ะ
                </span>
              </div>
            </div>
          `
          : `
            <div class="eb-booklet-banner">
              <div class="eb-bb-left">
                <span class="eb-bb-pill"><i class="fa-solid fa-book-open"></i> A5 BOOKLET · A4 แนวนอน (ซ้าย–ขวา)</span>
                <span class="eb-bb-desc">
                  รูปเล่มหนังสือ <strong>${totalPages} หน้า A5</strong> (${spreads.length} หน้าคู่ A4 แนวนอน) พร้อมปกหน้า · ปกในสารบัญเลขหน้าจริง · ปกหลัง —
                  ต้องการพิมพ์เย็บเล่มพับครึ่ง สลับเป็น <strong>“พร้อมพิมพ์เย็บเล่ม”</strong> ที่แถบด้านบนได้ทันทีค่ะ
                </span>
              </div>
            </div>
          `;

        this.el.stage.innerHTML = bannerHtml + spreads.map((sp, spIdx) => `
          <section class="eb-spread-wrap" data-spread-index="${spIdx + 1}">
            <div class="eb-spread-meta">
              <span class="eb-spread-title">${escapeHtml(sp.sheetLabel)}</span>
              <span class="eb-spread-pages">${escapeHtml(sp.sideTag)}</span>
            </div>
            <div class="eb-spread-canvas">
              <div class="eb-spread-sheet ${this.layoutMode === 'booklet-print' ? 'is-imposition' : ''}">
                ${renderA5Slot(sp.leftIdx, 'left')}
                ${renderA5Slot(sp.rightIdx, 'right')}
              </div>
            </div>
          </section>
        `).join('');

        // Wire internal Page-2 TOC links to smooth-scroll cleanly to the spread containing the target page
        this.el.stage.querySelectorAll('.eb-toc-book-row[data-toc-target]').forEach(link => {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-toc-target');
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
              const wrap = targetEl.closest('.eb-spread-wrap') || targetEl;
              wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        });

        requestAnimationFrame(() => this.fitBookletStage());
      }

      // Populate Mode B Floating TOC Sidebar (with smooth spread scroll in Booklet modes)
      if (this.el.readerTocNav) {
        this.el.readerTocNav.innerHTML = tocEntries.map((t, i) => {
          const pIdx = pages.findIndex(p => p.id === t.id);
          const pBadge = (isBooklet && pIdx >= 0) ? `<span class="eb-toc-pg-pill">p.${String(pIdx + 1).padStart(2, '0')}</span>` : '';
          return `
            <a href="#${t.id}" class="eb-toc-link ${i === 0 ? 'active' : ''}" data-toc-id="${t.id}">
              <span style="font-family:'Outfit',sans-serif;font-weight:600;font-size:11px;">${t.num}</span>
              <span style="flex:1;">${escapeHtml(t.label)}</span>
              ${pBadge}
            </a>
          `;
        }).join('');
        this.el.readerTocNav.querySelectorAll('.eb-toc-link').forEach(a => {
          a.addEventListener('click', (e) => {
            this.el.readerTocNav.querySelectorAll('.eb-toc-link').forEach(x => x.classList.remove('active'));
            a.classList.add('active');
            if (isBooklet) {
              const targetId = a.getAttribute('data-toc-id');
              const targetEl = document.getElementById(targetId);
              if (targetEl) {
                e.preventDefault();
                const wrap = targetEl.closest('.eb-spread-wrap') || targetEl;
                wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }
          });
        });
      }
    }
  };

  window.EbookApp = EbookApp;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => EbookApp.init());
  } else {
    EbookApp.init();
  }
})();
