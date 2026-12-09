/**
 * ============================================================================
 * BUMJI UNIFIED DATE SELECTOR ([วัน][เดือน][ปี พ.ศ. (ค.ศ.)])
 * Automatically upgrades every visible <input type="date"> and
 * [data-bumji-date="true"] across the entire site into a clean 3-dropdown
 * Thai/Gregorian date selector with transparent two-way value sync.
 * ============================================================================
 */
(function () {
  'use strict';

  const MONTHS_TH = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  const nativeValueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  function getMaxDays(year, month1) {
    const y = parseInt(year, 10) || 2000;
    const m = parseInt(month1, 10) || 1;
    return new Date(y, m, 0).getDate();
  }

  function parseYMD(val) {
    if (!val || typeof val !== 'string') return null;
    const m = val.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return null;
    return {
      y: parseInt(m[1], 10),
      m: parseInt(m[2], 10),
      d: parseInt(m[3], 10)
    };
  }

  function shouldEnhance(input) {
    if (!input || input.tagName !== 'INPUT') return false;
    if (input.dataset.bumjiDmyInit === '1') return false;
    if (input.dataset.noDmy === 'true') return false;

    // Explicitly opted-in inputs (e.g. #personalityBirthDate, #tsDatePicker)
    if (input.dataset.bumjiDate === 'true') return true;

    if (input.type !== 'date') return false;

    // Skip intentionally hidden native pickers
    if (input.classList.contains('ts-date-native-hidden')) return false;
    if (input.classList.contains('hidden-native-picker')) return false;
    if (input.style && input.style.display === 'none') return false;
    if (input.getAttribute('aria-hidden') === 'true') return false;

    return true;
  }

  function getYearRange(input) {
    const id = (input.id || '').toLowerCase();
    const isRangeOrCal = id.includes('start') || id.includes('end') || id.includes('blocked') || id.includes('tsdate');
    if (isRangeOrCal) {
      return { start: 2020, end: 2045, descending: false };
    }
    // Birth dates & general dates: 2035 down to 1925 for fast selection
    return { start: 1925, end: 2035, descending: true };
  }

  function enhanceInput(input) {
    if (!shouldEnhance(input)) return;
    input.dataset.bumjiDmyInit = '1';

    const wasRequired = input.hasAttribute('required');
    if (wasRequired) {
      input.removeAttribute('required');
      input.dataset.bumjiRequired = '1';
    }

    // Create unified [วัน][เดือน][ปี พ.ศ. (ค.ศ.)] wrapper
    const group = document.createElement('div');
    group.className = 'bj-dmy-group';
    if (input.id) group.setAttribute('data-for-id', input.id);

    const daySel = document.createElement('select');
    daySel.className = 'bj-dmy-select bj-dmy-day';
    daySel.setAttribute('aria-label', 'เลือกวัน');

    const monthSel = document.createElement('select');
    monthSel.className = 'bj-dmy-select bj-dmy-month';
    monthSel.setAttribute('aria-label', 'เลือกเดือน');

    const yearSel = document.createElement('select');
    yearSel.className = 'bj-dmy-select bj-dmy-year';
    yearSel.setAttribute('aria-label', 'เลือกปี พ.ศ. (ค.ศ.)');

    // Populate Month options
    const mPh = document.createElement('option');
    mPh.value = '';
    mPh.textContent = 'เดือน';
    monthSel.appendChild(mPh);
    MONTHS_TH.forEach((mName, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx + 1);
      opt.textContent = mName;
      monthSel.appendChild(opt);
    });

    // Populate Year options (พ.ศ. / ค.ศ.)
    const yPh = document.createElement('option');
    yPh.value = '';
    yPh.textContent = 'ปี พ.ศ. (ค.ศ.)';
    yearSel.appendChild(yPh);

    const yrRange = getYearRange(input);
    const years = [];
    if (yrRange.descending) {
      for (let y = yrRange.end; y >= yrRange.start; y--) years.push(y);
    } else {
      for (let y = yrRange.start; y <= yrRange.end; y++) years.push(y);
    }
    years.forEach(y => {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = `พ.ศ. ${y + 543} (${y})`;
      yearSel.appendChild(opt);
    });

    function populateDays(maxD, keepVal) {
      const prev = keepVal !== undefined ? String(keepVal) : daySel.value;
      daySel.innerHTML = '';
      const dPh = document.createElement('option');
      dPh.value = '';
      dPh.textContent = 'วัน';
      daySel.appendChild(dPh);
      for (let d = 1; d <= maxD; d++) {
        const opt = document.createElement('option');
        opt.value = String(d);
        opt.textContent = String(d).padStart(2, '0');
        daySel.appendChild(opt);
      }
      if (prev) {
        const clamped = Math.min(parseInt(prev, 10) || 1, maxD);
        daySel.value = String(clamped);
      } else {
        daySel.value = '';
      }
    }

    function ensureYearOption(y) {
      const yStr = String(y);
      if (!Array.from(yearSel.options).some(o => o.value === yStr)) {
        const opt = document.createElement('option');
        opt.value = yStr;
        opt.textContent = `พ.ศ. ${y + 543} (${y})`;
        yearSel.appendChild(opt);
      }
    }

    let internalSyncing = false;

    function syncDropdownsFromValue(rawVal) {
      if (internalSyncing) return;
      const parsed = parseYMD(rawVal);
      if (!parsed) {
        populateDays(31, '');
        monthSel.value = '';
        yearSel.value = '';
        return;
      }
      ensureYearOption(parsed.y);
      yearSel.value = String(parsed.y);
      monthSel.value = String(parsed.m);
      populateDays(getMaxDays(parsed.y, parsed.m), parsed.d);
    }

    function syncValueFromDropdowns() {
      const y = parseInt(yearSel.value, 10);
      const m = parseInt(monthSel.value, 10);
      if (m) {
        const maxD = getMaxDays(y || 2000, m);
        populateDays(maxD);
      }
      const d = parseInt(daySel.value, 10);

      internalSyncing = true;
      if (y && m && d) {
        const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        nativeValueDesc.set.call(input, iso);
        internalSyncing = false;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        nativeValueDesc.set.call(input, '');
        internalSyncing = false;
      }
    }

    // Initial populate
    populateDays(31, '');
    const initialVal = nativeValueDesc.get.call(input);
    if (initialVal) {
      syncDropdownsFromValue(initialVal);
    }

    daySel.addEventListener('change', syncValueFromDropdowns);
    monthSel.addEventListener('change', syncValueFromDropdowns);
    yearSel.addEventListener('change', syncValueFromDropdowns);

    // Intercept programmatic `input.value = 'YYYY-MM-DD'` so dropdowns always stay synced!
    try {
      Object.defineProperty(input, 'value', {
        configurable: true,
        enumerable: true,
        get: function () {
          return nativeValueDesc.get.call(this);
        },
        set: function (newVal) {
          nativeValueDesc.set.call(this, newVal == null ? '' : String(newVal));
          syncDropdownsFromValue(nativeValueDesc.get.call(this));
        }
      });
    } catch (err) {
      // Fallback: listen to input/change
      input.addEventListener('change', () => syncDropdownsFromValue(input.value));
    }

    // Assemble DOM
    group.appendChild(daySel);
    group.appendChild(monthSel);
    group.appendChild(yearSel);

    input.classList.add('bj-dmy-native-hidden');
    input.setAttribute('tabindex', '-1');
    input.setAttribute('aria-hidden', 'true');

    if (input.parentNode) {
      input.parentNode.insertBefore(group, input.nextSibling);
    }

    // Hide companion hybrid picker button on Personality page if present
    if (input.id === 'personalityBirthDate') {
      const hybridBtn = document.getElementById('personalityDatePickerBtn');
      if (hybridBtn) hybridBtn.style.display = 'none';
    }
  }

  function scanAndEnhance(root) {
    const scope = root || document;
    if (!scope || !scope.querySelectorAll) return;
    const candidates = scope.querySelectorAll('input[type="date"], input[data-bumji-date="true"]');
    candidates.forEach(enhanceInput);
  }

  function init() {
    scanAndEnhance(document);

    // Watch for dynamically injected date inputs (e.g., #baziAdvDateInput in BaZi Advance)
    if (typeof MutationObserver !== 'undefined' && document.body) {
      const observer = new MutationObserver((mutations) => {
        for (const mut of mutations) {
          for (const node of mut.addedNodes) {
            if (node.nodeType === 1) {
              if (node.tagName === 'INPUT') {
                enhanceInput(node);
              } else if (node.querySelectorAll) {
                scanAndEnhance(node);
              }
            }
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.BumjiDateSelect = {
    enhance: enhanceInput,
    scan: scanAndEnhance
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
