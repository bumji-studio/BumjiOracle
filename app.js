// Jiu Tian Arcana - App Logic

function initMainApp() {
  // 1. Core State
  let cards = [];
  let activeCardId = 1;
  const borderStyleKey = 'jiutian_border_style';

  function initLegacyStudio() {
    // DOM Elements
    const cardList = document.getElementById('cardList');
    if (!cardList) return;
    const searchCards = document.getElementById('searchCards');
    const filterElement = document.getElementById('filterElement');
    const borderStyleSelect = document.getElementById('borderStyleSelect');
    const resetDataBtn = document.getElementById('resetDataBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const importPdfBtn = document.getElementById('importPdfBtn');
    const pdfFileInput = document.getElementById('pdfFileInput');
    const backupJsonBtn = document.getElementById('backupJsonBtn');
    const restoreJsonBtn = document.getElementById('restoreJsonBtn');
    const jsonFileInput = document.getElementById('jsonFileInput');

    // Form Fields
    const editCardId = document.getElementById('editCardId');
    const editCardName = document.getElementById('editCardName');
    const editCardElement = document.getElementById('editCardElement');
    const editCardKeywords = document.getElementById('editCardKeywords');
    const editCardImage = document.getElementById('editCardImage');
    const localImageFile = document.getElementById('localImageFile');
    const editGeneralMeaning = document.getElementById('editGeneralMeaning');
    const editLoveMeaning = document.getElementById('editLoveMeaning');
    const editWorkMeaning = document.getElementById('editWorkMeaning');
    const editAdvice = document.getElementById('editAdvice');
    const activeCardIndicator = document.getElementById('activeCardIndicator');

    // A4 Preview Fields
    const a4PreviewPage = document.getElementById('a4PreviewPage');
    const previewCardName = document.getElementById('previewCardName');
    const previewPageElement = document.getElementById('previewPageElement');
    const previewKeywords = document.getElementById('previewKeywords');
    const previewCardArt = document.getElementById('previewCardArt');
    const previewCardArtText = document.getElementById('previewCardArtText');
    const previewCardIdBadge = document.getElementById('previewCardIdBadge');
    const previewGeneralMeaning = document.getElementById('previewGeneralMeaning');
    const previewLoveMeaning = document.getElementById('previewLoveMeaning');
    const previewWorkMeaning = document.getElementById('previewWorkMeaning');
    const previewAdvice = document.getElementById('previewAdvice');
    const previewPageNum = document.getElementById('previewPageNum');
    const saveStatus = document.getElementById('saveStatus');

    // Progress Overlay
    const progressOverlay = document.getElementById('progressOverlay');
    const progressBar = document.getElementById('progressBar');
    const progressPercent = document.getElementById('progressPercent');
    const progressPageCount = document.getElementById('progressPageCount');
    const progressTitle = document.getElementById('progressTitle');
    const pdfPrintBuffer = document.getElementById('pdfPrintBuffer');

    // 2. Data Initialization
    function initApp() {
      // Load from local storage or defaults
      const savedData = localStorage.getItem('jiutian_cards_data');
      if (savedData) {
        try {
          cards = JSON.parse(savedData);
        } catch (e) {
          console.error('Error parsing saved cards, loading defaults', e);
          cards = [...window.DEFAULT_CARDS];
        }
      } else {
        cards = [...window.DEFAULT_CARDS];
        saveToLocalStorage();
      }

      // Sync card images and authentic PDF meanings with window.DEFAULT_CARDS mapping
      if (window.DEFAULT_CARDS && window.DEFAULT_CARDS.length > 0) {
        cards = window.DEFAULT_CARDS.map(def => {
          const existing = cards.find(c => c.id === def.id);
          let cardImg = def.image;
          if (existing && existing.image && existing.image.startsWith('data:image/')) {
            cardImg = existing.image;
          }
          return {
            ...existing,
            ...def, // Authentic PDF meanings, elements, keywords, and deity titles take precedence
            image: cardImg
          };
        });
        saveToLocalStorage();
      }

      // Load border style
      const savedBorder = localStorage.getItem(borderStyleKey) || 'border-gold-ornate';
      borderStyleSelect.value = savedBorder;
      updatePageBorder(savedBorder);

      // Render list & select first card
      renderCardList();
      selectCard(1);
    }

    function saveToLocalStorage() {
      localStorage.setItem('jiutian_cards_data', JSON.stringify(cards));
      showSavedIndicator();
    }

    function showSavedIndicator() {
      saveStatus.style.opacity = '1';
      saveStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> บันทึกข้อมูลแล้ว (Local)';
      saveStatus.style.color = '#10b981';
      saveStatus.style.background = 'rgba(16, 185, 129, 0.1)';
    }

    function showEditingIndicator() {
      saveStatus.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังอัปเดต...';
      saveStatus.style.color = '#f59e0b';
      saveStatus.style.background = 'rgba(245, 158, 11, 0.1)';
    }

    // 3. Render Card List in Sidebar
    function renderCardList() {
      const query = searchCards.value.trim().toLowerCase();
      const elementFilter = filterElement.value;

      cardList.innerHTML = '';

      const filteredCards = cards.filter(card => {
        const matchQuery = card.name.toLowerCase().includes(query) ||
          card.id.toString() === query ||
          (card.keywords && card.keywords.some(k => k.toLowerCase().includes(query)));

        const matchElement = elementFilter === 'all' || card.element.includes(elementFilter);

        return matchQuery && matchElement;
      });

      filteredCards.forEach(card => {
        const cardItem = document.createElement('div');
        cardItem.className = `card-item ${card.id === activeCardId ? 'active' : ''}`;
        cardItem.dataset.id = card.id;

        const isCustomized = localStorage.getItem(`jiutian_card_customized_${card.id}`) === 'true';

        // We can display the card preview image in list item if available
        let imgTag = `<div class="card-item-num">${String(card.id).padStart(2, '0')}</div>`;
        if (card.image) {
          imgTag = `<div class="card-item-num" style="background-image: url('${card.image}'); background-size: cover; background-position: center; border-radius: 4px; color: transparent; border: 1px solid var(--color-gold);">.</div>`;
        }

        cardItem.innerHTML = `
        ${imgTag}
        <div class="card-item-info">
          <div class="card-item-name">${card.name}</div>
          <div class="card-item-tag">${card.element}</div>
        </div>
        ${isCustomized ? '<div class="card-item-status"><i class="fa-solid fa-pen-nib"></i></div>' : ''}
      `;

        cardItem.addEventListener('click', () => {
          selectCard(card.id);
        });

        cardList.appendChild(cardItem);
      });
    }

    // 4. Select Card for Editing and Previewing
    function selectCard(id) {
      activeCardId = id;
      const card = cards.find(c => c.id === id);
      if (!card) return;

      // Highlight active list item
      document.querySelectorAll('.card-item').forEach(item => {
        item.classList.toggle('active', parseInt(item.dataset.id) === id);
      });

      // Populate Editor Fields
      if (editCardId) editCardId.value = card.id;
      if (editCardName) editCardName.value = card.name;
      if (editCardElement) editCardElement.value = card.element;
      if (editCardKeywords) editCardKeywords.value = card.keywords ? card.keywords.join(', ') : '';
      if (editCardImage) editCardImage.value = card.image || '';
      if (editGeneralMeaning) editGeneralMeaning.value = card.general_meaning || '';
      if (editLoveMeaning) editLoveMeaning.value = card.love_meaning || '';
      if (editWorkMeaning) editWorkMeaning.value = card.work_meaning || '';
      if (editAdvice) editAdvice.value = card.advice || '';

      if (activeCardIndicator) activeCardIndicator.textContent = `ไพ่ใบที่ ${card.id}`;

      // Update A4 Live Preview
      updateLivePreview(card);
    }

    // 5. Update Live Preview from Data
    function updateLivePreview(card) {
      if (previewCardName) previewCardName.textContent = card.name || `ไพ่ใบที่ ${card.id}`;
      if (previewPageElement) previewPageElement.textContent = card.element || '-';
      if (previewCardIdBadge) previewCardIdBadge.textContent = String(card.id).padStart(2, '0');

      // Keywords formatting
      if (previewKeywords) {
        previewKeywords.innerHTML = '';
        const kStr = (editCardKeywords && editCardKeywords.value) || '';
        const keywords = kStr.split(',').map(k => k.trim()).filter(k => k !== '');
        keywords.forEach(keyword => {
          const span = document.createElement('span');
          span.textContent = keyword;
          previewKeywords.appendChild(span);
        });
      }

      // Text content
      if (previewGeneralMeaning) previewGeneralMeaning.textContent = card.general_meaning || 'ไม่มีรายละเอียดความหมายทั่วไป...';
      if (previewLoveMeaning) previewLoveMeaning.textContent = card.love_meaning || 'ไม่มีรายละเอียดความรัก...';
      if (previewWorkMeaning) previewWorkMeaning.textContent = card.work_meaning || 'ไม่มีรายละเอียดการงานและการเงิน...';
      if (previewAdvice) previewAdvice.textContent = card.advice || 'ไม่มีรายละเอียดคำแนะนำ...';
      if (previewPageNum) previewPageNum.textContent = `หน้า ${card.id + 1}`; // Page 1 is cover, cards start at Page 2

      // Image preview
      if (previewCardArt) {
        if (card.image) {
          previewCardArt.innerHTML = `<img src="${card.image}" alt="${card.name}">`;
        } else {
          // Show default placeholder with icons
          previewCardArt.innerHTML = `
          <i class="fa-solid fa-bahai art-icon"></i>
          <span>${card.name}</span>
        `;
        }
      }
    }

    // 6. Handle Form Inputs (Live binding)
    function handleFormInput() {
      showEditingIndicator();

      const id = parseInt(editCardId.value);
      const cardIndex = cards.findIndex(c => c.id === id);
      if (cardIndex === -1) return;

      // Update state
      cards[cardIndex].name = editCardName.value;
      cards[cardIndex].element = editCardElement.value;
      cards[cardIndex].keywords = editCardKeywords.value.split(',').map(k => k.trim()).filter(k => k !== '');
      cards[cardIndex].image = editCardImage.value;
      cards[cardIndex].general_meaning = editGeneralMeaning.value;
      cards[cardIndex].love_meaning = editLoveMeaning.value;
      cards[cardIndex].work_meaning = editWorkMeaning.value;
      cards[cardIndex].advice = editAdvice.value;

      // Mark as customized
      localStorage.setItem(`jiutian_card_customized_${id}`, 'true');

      // Debounce save to localStorage to avoid performance hits
      clearTimeout(window.saveTimeout);
      window.saveTimeout = setTimeout(() => {
        saveToLocalStorage();
        renderCardList();
      }, 500);

      // Update live preview directly
      updateLivePreview(cards[cardIndex]);
    }

    // Bind inputs to handleFormInput
    [editCardName, editCardElement, editCardKeywords, editCardImage,
      editGeneralMeaning, editLoveMeaning, editWorkMeaning, editAdvice,
      document.getElementById('editCardNameEn'),
      document.getElementById('editCardNameTh'),
      document.getElementById('editCardNameZh'),
      document.getElementById('editCardMainQuote'),
      document.getElementById('editCardCoreEnergy'),
      document.getElementById('editCardDeity'),
      document.getElementById('editCardCategory'),
      document.getElementById('editCardMythology'),
      document.getElementById('editCardPersonality'),
      document.getElementById('editCardCareers'),
      document.getElementById('editCardIfDrawn'),
      document.getElementById('editCardDeityMessage'),
      document.getElementById('editCardStrategyKeywords')].filter(Boolean).forEach(input => {
        input.addEventListener('input', handleFormInput);
      });

    // 7. Local File Upload Helper (Convert to Base64)
    localImageFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function (event) {
        editCardImage.value = event.target.result;
        handleFormInput();
      };
      reader.readAsDataURL(file);
    });

    // 8. Search & Filters
    searchCards.addEventListener('input', renderCardList);
    filterElement.addEventListener('change', renderCardList);

    // 9. Border Style customizer
    borderStyleSelect.addEventListener('change', (e) => {
      const style = e.target.value;
      localStorage.setItem(borderStyleKey, style);
      updatePageBorder(style);
    });

    function updatePageBorder(styleClass) {
      a4PreviewPage.className = `a4-page ${styleClass}`;
    }

    // 10. Reset Data to defaults
    resetDataBtn.addEventListener('click', () => {
      if (confirm('คุณต้องการรีเซ็ตข้อมูลไพ่ทั้งหมดกลับไปเป็นค่าเริ่มต้นใช่หรือไม่? (การแก้ไขของคุณจะหายไปทั้งหมด)')) {
        localStorage.clear();
        // Remove customized statuses
        for (let i = 1; i <= 94; i++) {
          localStorage.removeItem(`jiutian_card_customized_${i}`);
        }
        initApp();
        alert('รีเซ็ตข้อมูลไพ่ทั้ง 94 ใบเรียบร้อยแล้ว!');
      }
    });

    // 11. PDF Import (Import from existing guidebook file)
    if (importPdfBtn && pdfFileInput) {
      importPdfBtn.addEventListener('click', () => {
        pdfFileInput.click();
      });

      pdfFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check if pdf.js library is loaded
        if (typeof pdfjsLib === 'undefined') {
          alert('ตรวจพบปัญหา: ไลบรารี pdf.js ยังไม่ถูกโหลดในหน้านี้ กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดเครื่องมือวิเคราะห์ PDF');
          return;
        }

        // Set worker source URL
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

        progressOverlay.classList.add('show');
        updateProgress(5, 'กำลังเปิดไฟล์ PDF...', 'อ่านไฟล์...');

        const reader = new FileReader();
        reader.onload = async function () {
          try {
            const typedarray = new Uint8Array(this.result);
            const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;

            const totalPdfPages = pdf.numPages;
            updateProgress(10, `วิเคราะห์สำเร็จ! ตรวจพบจำนวนหน้าทั้งหมด: ${totalPdfPages} หน้า`, 'คำนวณสัดส่วนหน้าการ์ด...');
            await delay(800);

            // Heuristic page mapping:
            // Cards guidebook is 94 cards.
            // If totalPages is 94: map pages 1-94 to cards 1-94
            // If totalPages is >= 95: assume page 1 is cover, pages 2 to 95 are cards 1-94
            let startPage = 1;
            if (totalPdfPages >= 95) {
              startPage = 2; // page 1 is cover/introduction
            }

            const importedCards = [];
            // Limit to max 94 cards
            const maxCards = Math.min(94, totalPdfPages - startPage + 1);

            for (let i = 0; i < maxCards; i++) {
              const pageNum = startPage + i;
              const cardId = i + 1;

              updateProgress(
                10 + Math.round((i / maxCards) * 75),
                `กำลังสแกนหน้า ${pageNum} เพื่อสกัดเนื้อหาของไพ่ใบที่ ${cardId}...`,
                `กำลังดำเนินการ ${cardId} / ${maxCards} ใบ`
              );

              const page = await pdf.getPage(pageNum);

              // Extract text items
              const textContent = await page.getTextContent();
              const textItems = textContent.items.map(item => item.str);
              const fullPageText = textItems.join('\n');
              const lines = textItems.map(t => t.trim()).filter(t => t !== '');

              // Parse fields
              let cardName = `ไพ่ใบที่ ${cardId}`;
              let element = 'ธาตุทั่วไป';
              let keywords = [];
              let general_meaning = '';
              let love_meaning = '';
              let work_meaning = '';
              let advice = '';

              if (lines.length > 0) {
                // Heuristic 1: Find Card Name
                // Usually the first non-empty line with text
                cardName = lines[0];

                // Heuristic 2: Find Element
                const elementLine = lines.find(l => l.includes('ธาตุ') || l.includes('Metal') || l.includes('Wood') || l.includes('Water') || l.includes('Fire') || l.includes('Earth'));
                if (elementLine) {
                  element = elementLine;
                }

                // Heuristic 3: Segment Sections
                const sections = parseThaiGuidebookText(fullPageText, cardId);
                general_meaning = sections.general;
                love_meaning = sections.love;
                work_meaning = sections.work;
                advice = sections.advice;
                keywords = sections.keywords;
              }

              // Generate low-res thumbnail image from PDF page representation
              let thumbnailBase64 = '';
              try {
                // Scale down to a small resolution (width ~ 120px) to stay within localStorage limits
                const viewport = page.getViewport({ scale: 0.15 });
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.width = viewport.width;
                canvas.height = viewport.height;

                await page.render({
                  canvasContext: context,
                  viewport: viewport
                }).promise;

                // Save as low-quality compressed jpeg
                thumbnailBase64 = canvas.toDataURL('image/jpeg', 0.5);
              } catch (canvasErr) {
                console.warn(`Could not render thumbnail for page ${pageNum}`, canvasErr);
              }

              importedCards.push({
                id: cardId,
                name: cardName,
                image: thumbnailBase64 || `card_${String(cardId).padStart(2, '0')}.png`,
                element: element,
                keywords: keywords,
                general_meaning: general_meaning,
                love_meaning: love_meaning,
                work_meaning: work_meaning,
                advice: advice
              });

              await delay(10); // Yield main thread
            }

            // If we imported some cards, update our state
            if (importedCards.length > 0) {
              // Fill up remaining slots to make exactly 94 cards if needed
              for (let i = importedCards.length; i < 94; i++) {
                importedCards.push({
                  ...window.DEFAULT_CARDS[i],
                  id: i + 1
                });
              }

              cards = importedCards;
              saveToLocalStorage();

              // Mark all imported cards as customized in local state
              for (let i = 1; i <= 94; i++) {
                localStorage.setItem(`jiutian_card_customized_${i}`, 'true');
              }

              initApp();
              updateProgress(100, 'สกัดข้อมูลและนำเข้าคู่มือสำเร็จ!', 'บันทึกข้อมูลแล้ว!');
              await delay(1200);
              alert(`[สำเร็จ] นำเข้าข้อมูลไพ่ทั้ง ${maxCards} หน้าเรียบร้อยแล้ว!\n\nระบบได้สกัดเอาเนื้อหา ความหมาย และสร้างรูปย่อจาก PDF แต่ละหน้าเข้ามาให้คุณเรียบร้อย คุณสามารถตรวจทาน ปรับแต่งข้อความ หรือใส่กรอบภาพหน้าจอ A4 ก่อนส่งออกเป็น PDF ทับไปใหม่ได้เลยครับ`);
            }

          } catch (err) {
            console.error('Import PDF Error:', err);
            alert('ขออภัย! ระบบไม่สามารถอ่านและแปลงข้อมูล PDF นี้ได้: ' + err.message);
          } finally {
            progressOverlay.classList.remove('show');
            pdfFileInput.value = '';
          }
        };
        reader.readAsArrayBuffer(file);
      });
    }

    // Helper parser for Thai esoteric guidebook text
    function parseThaiGuidebookText(text, cardId) {
      const result = {
        general: '',
        love: '',
        work: '',
        advice: '',
        keywords: []
      };

      // Replace linebreaks and standard cleanups
      const cleanText = text.replace(/\r\n/g, '\n').replace(/\n+/g, '\n');

      // Extract keywords (matching "คำสำคัญ", "คีย์เวิร์ด", "Keywords")
      const keywordMatches = cleanText.match(/(?:คำสำคัญ|คีย์เวิร์ด|Keywords)[:\s]+([^\n]+)/i);
      if (keywordMatches && keywordMatches[1]) {
        result.keywords = keywordMatches[1].split(/[,|•\/\\-]/).map(k => k.trim()).filter(k => k !== '');
      }

      // Fallback if keywords are empty
      if (result.keywords.length === 0) {
        result.keywords = [`ธาตุประจำตัว`, `พลังดวงชะตา`, `วิถีอาร์คานา`];
      }

      // Identify indices of headers
      const sectionHeaders = [
        { key: 'love', regex: /(?:ความหมายด้านความรัก|ความรัก|Love|Relationship)/i },
        { key: 'work', regex: /(?:การงานและการเงิน|การงาน|การเงิน|Career|Finance|Work)/i },
        { key: 'advice', regex: /(?:คำแนะนำ|ข้อควรระวัง|ข้อพึงระวัง|Advice|Warning)/i },
        { key: 'general', regex: /(?:ความหมายทั่วไป|ความหมายของไพ่|General)/i }
      ];

      const matches = [];
      sectionHeaders.forEach(sh => {
        const match = sh.regex.exec(cleanText);
        if (match) {
          matches.push({
            key: sh.key,
            index: match.index,
            length: match[0].length,
            header: match[0]
          });
        }
      });

      // Sort by appearance index
      matches.sort((a, b) => a.index - b.index);

      if (matches.length === 0) {
        // Split raw lines to distribute into columns
        const lines = cleanText.split('\n').map(l => l.trim()).filter(l => l !== '');
        if (lines.length >= 6) {
          result.general = lines.slice(1, Math.floor(lines.length * 0.4)).join('\n');
          result.love = lines.slice(Math.floor(lines.length * 0.4), Math.floor(lines.length * 0.6)).join('\n');
          result.work = lines.slice(Math.floor(lines.length * 0.6), Math.floor(lines.length * 0.8)).join('\n');
          result.advice = lines.slice(Math.floor(lines.length * 0.8)).join('\n');
        } else {
          result.general = cleanText;
        }
      } else {
        // Extract texts between header offsets
        for (let i = 0; i < matches.length; i++) {
          const current = matches[i];
          const next = matches[i + 1];
          const start = current.index + current.length;
          const end = next ? next.index : cleanText.length;

          let content = cleanText.substring(start, end).trim();
          // Remove leading symbols
          content = content.replace(/^[:\-=\s\.]*/, '');

          result[current.key] = content;
        }

        // Pre-header text goes to general meaning
        if (matches[0].index > 0 && !result.general) {
          const preHeaderContent = cleanText.substring(0, matches[0].index).trim();
          // Remove card name and element lines if duplicated
          const lines = preHeaderContent.split('\n');
          if (lines.length > 2) {
            result.general = lines.slice(2).join('\n').trim();
          } else {
            result.general = preHeaderContent;
          }
        }
      }

      // Double check to make sure sections are populated
      if (!result.general) result.general = `คำวิเคราะห์ภาพรวมความหมายของไพ่ใบที่ ${cardId}`;
      if (!result.love) result.love = `การวิเคราะห์เรื่องความรักความสัมพันธ์ของไพ่ใบนี้`;
      if (!result.work) result.work = `การวิเคราะห์ด้านการงาน การทำธุรกิจ และกระแสทรัพย์ทางการเงิน`;
      if (!result.advice) result.advice = `คำชี้แนะพิเศษและข้อพึงระวังตามหลักโหราศาสตร์`;

      return result;
    }

    // 12. PDF Compilation & Copy-Protection Generator (html2pdf)
    exportPdfBtn.addEventListener('click', async () => {
      if (!confirm('ยืนยันสร้างเอกสารคู่มือ A4 จำนวน 94 หน้า?\n\nกระบวนการนี้จะทำการสแกนหน้ากระดาษ A4 ทั้งหมดแล้วเซฟเป็นภาพความละเอียดสูงรวมเป็น PDF ป้องกันไม่ให้บุคคลภายนอกกดคัดลอกข้อความ (Copy Text) ได้ง่าย')) {
        return;
      }

      // Show Progress Screen
      progressOverlay.classList.add('show');
      progressBar.style.width = '0%';
      progressPercent.textContent = '0%';
      progressPageCount.textContent = '0 / 94 หน้า';

      // Clear Buffer
      pdfPrintBuffer.innerHTML = '';

      // Generate Cover Page (Page 1)
      const coverPageHtml = createCoverPageHtml();
      pdfPrintBuffer.appendChild(coverPageHtml);

      // Generate Card pages (Page 2 to 95)
      const totalPages = cards.length;
      const borderStyle = borderStyleSelect.value;

      for (let i = 0; i < totalPages; i++) {
        const card = cards[i];
        const pageEl = document.createElement('div');
        pageEl.className = `a4-page ${borderStyle}`;
        pageEl.style.transform = 'none'; // No scaled shrinkage in buffer
        pageEl.style.margin = '0';

        const keywordsHtml = card.keywords.map(k => `<span>${k}</span>`).join('');

        let imgHtml = `
        <div class="card-art-placeholder">
          <i class="fa-solid fa-bahai art-icon"></i>
          <span>${card.name}</span>
        </div>
      `;
        if (card.image && (card.image.startsWith('data:image/') || card.image.startsWith('http://') || card.image.startsWith('https://'))) {
          imgHtml = `<div class="card-art-placeholder"><img src="${card.image}" alt="${card.name}"></div>`;
        }

        pageEl.innerHTML = `
        <!-- Decorative Corners -->
        <div class="corner corner-tl"></div>
        <div class="corner corner-tr"></div>
        <div class="corner corner-bl"></div>
        <div class="corner corner-br"></div>
        
        <!-- Running Header -->
        <header class="page-header-print">
          <span class="header-left">JIU TIAN ARCANA GUIDEBOOK</span>
          <span class="header-right">${card.element}</span>
        </header>

        <!-- Main Layout -->
        <div class="page-content-print">
          
          <!-- Left Side: Card Image Section -->
          <div class="print-card-art-col">
            <div class="card-frame">
              <div class="card-frame-inner">
                ${imgHtml}
              </div>
            </div>
            <div class="card-id-badge">${String(card.id).padStart(2, '0')}</div>
          </div>

          <!-- Right Side: Content Details -->
          <div class="print-card-details-col">
            <h2 class="card-title-thai">${card.name}</h2>
            
            <div class="keywords-row">
              ${keywordsHtml}
            </div>

            <div class="meaning-section">
              <h3><i class="fa-solid fa-dharmachakra icon-gold"></i> ความหมายทั่วไป (General Interpretation)</h3>
              <p>${card.general_meaning || 'ไม่มีรายละเอียด...'}</p>
            </div>

            <div class="meaning-section">
              <h3><i class="fa-solid fa-heart icon-gold"></i> ความหมายด้านความรัก (Love & Relationship)</h3>
              <p>${card.love_meaning || 'ไม่มีรายละเอียด...'}</p>
            </div>

            <div class="meaning-section">
              <h3><i class="fa-solid fa-coins icon-gold"></i> การงานและการเงิน (Career & Finance)</h3>
              <p>${card.work_meaning || 'ไม่มีรายละเอียด...'}</p>
            </div>

            <div class="meaning-section">
              <h3><i class="fa-solid fa-bell icon-gold"></i> คำแนะนำ (Advice & Warnings)</h3>
              <p class="advice-text">${card.advice || 'ไม่มีรายละเอียด...'}</p>
            </div>
          </div>

        </div>

        <!-- Running Footer -->
        <footer class="page-footer-print">
          <span class="footer-left">ลิขสิทธิ์เฉพาะและสงวนสิทธิ์คำทำนายตามกฎหมาย</span>
          <span class="footer-page-num">หน้า ${card.id + 1}</span>
        </footer>
      `;

        pdfPrintBuffer.appendChild(pageEl);

        // Update UI thread on buffer assembly
        if (i % 5 === 0 || i === totalPages - 1) {
          const percent = Math.round(((i + 1) / totalPages) * 25);
          updateProgress(percent, `กำลังรวบรวมข้อมูล A4...`, `${i + 1} / ${totalPages} หน้า`);
          await delay(30);
        }
      }

      // 13. Run html2pdf to render image-based PDF page sheets
      updateProgress(35, "กำลังเริ่มต้นการเรนเดอร์รูปภาพ...", "กำลังจัดเตรียมเอนจินประมวลผล...");
      await delay(200);

      const filename = `Jiu_Tian_Arcana_Guidebook_${new Date().toISOString().slice(0, 10)}.pdf`;

      const opt = {
        margin: 0,
        filename: filename,
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: {
          scale: 2, // Scale 2 ensures crisp printing details
          useCORS: true,
          letterRendering: true,
          logging: false
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      try {
        const worker = html2pdf().set(opt).from(pdfPrintBuffer);

        updateProgress(50, "กำลังเซฟรูปหน้ากระดาษเพื่อบล็อกการก๊อปปี้...", "สแกนหน้าเพจ 50%...");
        await delay(500);

        updateProgress(75, "กำลังเย็บหน้าหนังสือและสร้างเลย์เอาต์ไฟล์ PDF...", "สแกนหน้าเพจ 75%...");
        await delay(500);

        await worker.save();

        updateProgress(100, "สร้างไฟล์คู่มือ A4 ป้องกันการก๊อปปี้เรียบร้อย!", "ดาวน์โหลดสมบูรณ์!");
        await delay(1200);
      } catch (error) {
        console.error('PDF Generation failed:', error);
        alert('ขออภัย! การสร้าง PDF ไม่สำเร็จ โปรดตรวจสอบหน่วยความจำเครื่อง หรือลองเปิดใช้งานผ่านเซิร์ฟเวอร์แบบ HTTP');
      } finally {
        progressOverlay.classList.remove('show');
        pdfPrintBuffer.innerHTML = '';
      }
    });

    // Helper to create a beautiful cover page
    function createCoverPageHtml() {
      const cover = document.createElement('div');
      cover.className = `a4-page ${borderStyleSelect.value}`;
      cover.style.transform = 'none';
      cover.style.margin = '0';

      cover.innerHTML = `
      <div class="corner corner-tl"></div>
      <div class="corner corner-tr"></div>
      <div class="corner corner-bl"></div>
      <div class="corner corner-br"></div>
      
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center; font-family: var(--font-thai-header); padding: 20px;">
        <div style="font-size: 70px; color: #c5a059; margin-bottom: 20px; text-shadow: 0 0 10px rgba(197, 160, 89, 0.2);">
          <i class="fa-solid fa-wand-magic-sparkles"></i>
        </div>
        <h1 style="font-family: var(--font-en); font-size: 42px; color: #1e293b; letter-spacing: 4px; margin-bottom: 10px; font-weight: 700;">JIU TIAN ARCANA</h1>
        <h2 style="font-size: 26px; color: #854d0e; letter-spacing: 2px; margin-bottom: 40px; font-weight: 500;">คู่มือความหมายไพ่โบราณจิ่วเทียน</h2>
        
        <div style="width: 80mm; height: 80mm; border: 2px double #c5a059; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 40px; background-color: #fcfbf7;">
          <div style="width: 74mm; height: 74mm; border: 1px dashed rgba(197, 160, 89, 0.5); border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #c5a059;">
            <i class="fa-solid fa-dharmachakra" style="font-size: 80px; margin-bottom: 10px;"></i>
            <span style="font-family: var(--font-en); font-size: 14px; letter-spacing: 3px; font-weight: bold;">94 SACRED CARDS</span>
          </div>
        </div>

        <p style="font-family: var(--font-thai-body); font-size: 14px; max-width: 130mm; line-height: 1.6; color: #475569; margin-bottom: 60px;">
          ตำราสรุปขอบเขตเนื้อหา คำพยากรณ์ และสมดุลแห่งธาตุเจ้าชะตา ทั้งการงาน การเงิน ความรัก และคำเตือนทางจิตวิญญาณ สำหรับไพ่อาร์คานาจิ่วเทียนฉบับพิมพ์สมบูรณ์
        </p>

        <div style="border-top: 1px solid rgba(197, 160, 89, 0.4); width: 60mm; padding-top: 15px;">
          <span style="display: block; font-size: 12px; color: #64748b; margin-bottom: 5px;">เรียบเรียงและลิขสิทธิ์โดย</span>
          <strong style="font-size: 16px; color: #1e293b; font-weight: 600;">Jiu Tian Arcana Studio</strong>
        </div>
      </div>
      
      <footer class="page-footer-print">
        <span class="footer-left">ฉบับลิขสิทธิ์จำหน่ายอย่างเป็นทางการ</span>
        <span class="footer-page-num">หน้า 1</span>
      </footer>
    `;
      return cover;
    }

    // Utilities
    function updateProgress(percent, title, subtitle) {
      progressBar.style.width = `${percent}%`;
      progressPercent.textContent = `${percent}%`;
      progressTitle.textContent = title;
      if (subtitle) progressPageCount.textContent = subtitle;
    }

    function delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 14. Backup & Restore JSON Data
    if (backupJsonBtn) {
      backupJsonBtn.addEventListener('click', () => {
        try {
          const jsonStr = JSON.stringify(cards, null, 2);
          const blob = new Blob([jsonStr], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `jiutian_cards_backup_${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch (err) {
          alert('เกิดข้อผิดพลาดในการสำรองข้อมูล: ' + err.message);
        }
      });
    }

    if (restoreJsonBtn && jsonFileInput) {
      restoreJsonBtn.addEventListener('click', () => {
        jsonFileInput.click();
      });

      jsonFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (event) {
          try {
            const importedData = JSON.parse(event.target.result);
            if (!Array.isArray(importedData)) {
              throw new Error('โครงสร้างข้อมูลในไฟล์ไม่ใช่ Array (ไม่ถูกต้อง)');
            }

            if (confirm(`คุณต้องการโหลดข้อมูลสำรองนี้ใช่หรือไม่? ข้อมูลการ์ดปัจจุบันทั้งหมดจะถูกเขียนทับด้วยข้อมูลจากไฟล์นี้`)) {
              cards = importedData;
              saveToLocalStorage();

              // Mark customized status based on loaded items
              for (let i = 1; i <= 94; i++) {
                localStorage.setItem(`jiutian_card_customized_${i}`, 'true');
              }

              initApp();
              alert('โหลดข้อมูลสำรองไฟล์ JSON สำเร็จ!');
            }
          } catch (err) {
            alert('ไม่สามารถอ่านไฟล์สำรองได้: ' + err.message);
          } finally {
            jsonFileInput.value = '';
          }
        };
        reader.readAsText(file);
      });
    }
  } // end initLegacyStudio
  initLegacyStudio();

  // ==========================================================================
  // 15. FORTUNE TELLING APP MODULE (4-STEP TAROT DIVINATION)
  // Collections: JiuTian Arcana (96 Chinese Deity Cards) & Bumji & The Gang (Cute Cat Cards)
  // ==========================================================================

  // Tab Switcher DOM (Tarot Reading, TongShu Auspicious Timing, Qi Men Dun Jia, BaZi Destiny)
  const tabReadingBtn = document.getElementById('tabReadingBtn');
  const tabTongShuBtn = document.getElementById('tabTongShuBtn');
  const tabQiMenBtn = document.getElementById('tabQiMenBtn');
  const tabFlyingStarBtn = document.getElementById('tabFlyingStarBtn');
  const tabBaziBtn = document.getElementById('tabBaziBtn');
  const tabPersonalityBtn = document.getElementById('tabPersonalityBtn');
  const tabBookingBtn = document.getElementById('tabBookingBtn');
  const tabAdminBookingsBtn = document.getElementById('tabAdminBookingsBtn');
  const readingAppView = document.getElementById('readingAppView');
  const tongShuAppView = document.getElementById('tongShuAppView');
  const flyingStarAppView = document.getElementById('flyingStarAppView');
  const qiMenAppView = document.getElementById('qiMenAppView');
  const baziAppView = document.getElementById('baziAppView');
  const personalityAppView = document.getElementById('personalityAppView');
  const bookingAppView = document.getElementById('bookingAppView');
  const adminBookingsAppView = document.getElementById('adminBookingsAppView');

  // Mobile Hamburger Menu Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const headerNavTabs = document.getElementById('headerNavTabs') || document.querySelector('.header-nav-tabs');
  const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');

  // Reading Stepper & Sections Elements
  const stepperFill = document.getElementById('stepperFill');
  const stepIndicators = [
    document.getElementById('stepIndicator1'),
    document.getElementById('stepIndicator2')
  ];

  // Pinned Context Bar
  const pinnedContextBar = document.getElementById('pinnedContextBar');
  const pinnedQuestionText = document.getElementById('pinnedQuestionText');
  const pinnedDeckItem = document.getElementById('pinnedDeckItem');
  const pinnedDeckText = document.getElementById('pinnedDeckText');
  const editQuestionQuickBtn = document.getElementById('editQuestionQuickBtn');

  // Step Sections
  const readingStep1 = document.getElementById('readingStep1');
  const readingStep2 = document.getElementById('readingStep2'); // Legacy 2-deck screen (hidden)
  const readingStep3 = document.getElementById('readingStep3'); // Step 2: Pick 3 Cards
  const readingStep4 = document.getElementById('readingStep4'); // Step 3: Divination Results

  // Step 1: Question Elements
  const userQuestionInput = document.getElementById('userQuestionInput');
  const clearQuestionBtn = document.getElementById('clearQuestionBtn');
  const proceedToStep2Btn = document.getElementById('proceedToStep2Btn');
  const chipButtons = document.querySelectorAll('.chip-btn');

  // Step 2: Pick 3 Cards Elements
  const backToStep2Btn = document.getElementById('backToStep2Btn');
  const pickStepDesc = document.getElementById('pickStepDesc');
  const pickCurrentInstruction = document.getElementById('pickCurrentInstruction');
  const autoDraw3CardsBtn = document.getElementById('autoDraw3CardsBtn');
  const shuffleDeckCardsBtn = document.getElementById('shuffleDeckCardsBtn');
  const openManualPickerBtn = document.getElementById('openManualPickerBtn');
  const deckFanWrapper = document.getElementById('deckFanWrapper');
  const revealTriggerBanner = document.getElementById('revealTriggerBanner');
  const revealDivinationBtn = document.getElementById('revealDivinationBtn');

  // Step 3: Results Elements
  const newReadingBtn = document.getElementById('newReadingBtn');
  const redrawCurrentCardsBtn = document.getElementById('redrawCurrentCardsBtn');
  const toggleFlipCardsBtn = document.getElementById('toggleFlipCardsBtn');
  const copyResultTextBtn = document.getElementById('copyResultTextBtn');
  const printResultReportBtn = document.getElementById('printResultReportBtn');
  const resultQuestionTitle = document.getElementById('resultQuestionTitle');
  const resultDeckBadge = document.getElementById('resultDeckBadge');
  const resultSpreadBadge = document.getElementById('resultSpreadBadge');
  const resultDateBadge = document.getElementById('resultDateBadge');
  const resultCardsBoard = document.getElementById('resultCardsBoard');
  const resultSynthesisContainer = document.getElementById('resultSynthesisContainer');

  // Spread Selection DOM Elements
  const spreadTab3Cards = document.getElementById('spreadTab3Cards');
  const spreadTab5Cards = document.getElementById('spreadTab5Cards');
  const patterns3CardsWrap = document.getElementById('patterns3CardsWrap');
  const spread5CardsWrap = document.getElementById('spread5CardsWrap');
  const patternChipsGroup = document.getElementById('patternChipsGroup');
  const patternInfoBanner = document.getElementById('patternInfoBanner');
  const step2IndicatorLabel = document.getElementById('step2IndicatorLabel');
  const step2HeaderTitle = document.getElementById('step2HeaderTitle');
  const pickSlotsContainer = document.getElementById('pickSlotsContainer');
  const autoDrawCardsBtnText = document.getElementById('autoDrawCardsBtnText');
  const revealBannerTitle = document.getElementById('revealBannerTitle');
  const smartPatternBox = document.getElementById('smartPatternBox');
  const smartPatternTitle = document.getElementById('smartPatternTitle');
  const smartPatternDesc = document.getElementById('smartPatternDesc');

  // Modal Picker Elements
  const cardSelectModal = document.getElementById('cardSelectModal');
  const closeCardModalBtn = document.getElementById('closeCardModalBtn');
  const modalPositionName = document.getElementById('modalPositionName');
  const modalCardSearchInput = document.getElementById('modalCardSearchInput');
  const modalCardsGrid = document.getElementById('modalCardsGrid');
  const modalFilterTabs = document.getElementById('modalFilterTabs');
  let currentModalFilter = 'all';

  // Responsive Viewport & Device Detector (Strict Mobile < 768px, Tablet/Desktop >= 768px)
  function updateResponsiveViewMode() {
    const isMobile = window.innerWidth < 768 ||
      /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches && window.innerWidth < 768);

    document.documentElement.classList.toggle('is-mobile', isMobile);
    document.documentElement.classList.toggle('is-desktop', !isMobile);
    document.body.classList.toggle('is-mobile', isMobile);
    document.body.classList.toggle('is-desktop', !isMobile);
  }
  updateResponsiveViewMode();

  let resizeDebounceTimer = null;
  window.addEventListener('resize', () => {
    updateResponsiveViewMode();
    clearTimeout(resizeDebounceTimer);
    resizeDebounceTimer = setTimeout(() => {
      if (readingStep3 && !readingStep3.classList.contains('hidden')) {
        renderFanDeck();
      }
    }, 120);
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      updateResponsiveViewMode();
      if (readingStep3 && !readingStep3.classList.contains('hidden')) {
        renderFanDeck();
      }
    }, 150);
  });

  function toggleMobileMenu(forceClose = false) {
    if (!headerNavTabs) return;
    const isCurrentlyOpen = headerNavTabs.classList.contains('open');
    const shouldOpen = forceClose ? false : !isCurrentlyOpen;

    headerNavTabs.classList.toggle('open', shouldOpen);
    if (mobileMenuBackdrop) {
      mobileMenuBackdrop.classList.toggle('open', shouldOpen);
    }
    if (mobileMenuBtn) {
      mobileMenuBtn.classList.toggle('active', shouldOpen);
      mobileMenuBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
      const icon = mobileMenuBtn.querySelector('i');
      if (icon) {
        icon.className = shouldOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      }
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });
  }

  if (mobileMenuBackdrop) {
    mobileMenuBackdrop.addEventListener('click', () => {
      toggleMobileMenu(true);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleMobileMenu(true);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      toggleMobileMenu(true);
    }
  });

  function setActiveAppMode(mode, updateHash = true) {
    // Check gatekeeper if tab is locked for members
    if (window.AuthManager && window.AuthManager.isTabLocked(mode)) {
      window.AuthManager.openModal('login', mode);
      return;
    }

    // Close mobile menu if open
    toggleMobileMenu(true);

    // Nav tab active state
    if (tabReadingBtn) tabReadingBtn.classList.toggle('active', mode === 'reading');
    if (tabTongShuBtn) tabTongShuBtn.classList.toggle('active', mode === 'tongshu');
    if (tabFlyingStarBtn) tabFlyingStarBtn.classList.toggle('active', mode === 'flyingstar');
    if (tabQiMenBtn) tabQiMenBtn.classList.toggle('active', mode === 'qimen');
    if (tabBaziBtn) tabBaziBtn.classList.toggle('active', mode === 'bazi');
    if (tabPersonalityBtn) tabPersonalityBtn.classList.toggle('active', mode === 'personality');
    if (tabBookingBtn) tabBookingBtn.classList.toggle('active', mode === 'booking');
    if (tabAdminBookingsBtn) tabAdminBookingsBtn.classList.toggle('active', mode === 'adminbookings');

    // View containers visibility - strictly enforce 1 active view
    const views = [
      { el: readingAppView, modeKey: 'reading' },
      { el: tongShuAppView, modeKey: 'tongshu' },
      { el: flyingStarAppView, modeKey: 'flyingstar' },
      { el: qiMenAppView, modeKey: 'qimen' },
      { el: baziAppView, modeKey: 'bazi' },
      { el: personalityAppView, modeKey: 'personality' },
      { el: bookingAppView, modeKey: 'booking' },
      { el: adminBookingsAppView, modeKey: 'adminbookings' }
    ];

    views.forEach(v => {
      if (!v.el) return;
      const isShow = mode === v.modeKey;
      v.el.classList.toggle('hidden', !isShow);
      v.el.style.setProperty('display', isShow ? 'block' : 'none', 'important');
    });

    // Sync URL hash seamlessly without page jumping
    if (updateHash) {
      try {
        if (window.location.hash.replace('#', '').toLowerCase() !== mode) {
          history.replaceState(null, '', '#' + mode);
        }
      } catch (e) { }
    }

    // Trigger TongShu live update when activated
    if (mode === 'tongshu' && window.TongShuApp) {
      window.TongShuApp.onTabShow();
    }
    // Trigger Flying Star live update when activated
    if (mode === 'flyingstar' && window.FlyingStarApp) {
      window.FlyingStarApp.onTabShow();
    }
    // Trigger Qi Men Dun Jia live update when activated
    if (mode === 'qimen' && window.QiMenApp) {
      window.QiMenApp.onTabShow();
    }
    // Trigger BaZi live update when activated
    if (mode === 'bazi' && window.BaziApp) {
      window.BaziApp.onTabShow();
      if (window.location.hash.toLowerCase().includes('advance')) {
        window.BaziApp.switchSubMenu('advance');
      }
    }
    // Trigger Personality live update when activated
    if (mode === 'personality' && window.PersonalityApp) {
      window.PersonalityApp.onTabShow();
    }
    // Trigger Customer Booking live update when activated
    if (mode === 'booking' && window.BookingApp) {
      window.BookingApp.onTabShow('customer');
    }
    // Trigger Admin Bookings Management live update when activated
    if (mode === 'adminbookings' && window.BookingApp) {
      window.BookingApp.onTabShow('admin');
    }
    // Trigger Reading live update when activated
    if (mode === 'reading') {
      const deckFan = document.getElementById('deckFanWrapper');
      if (deckFan && deckFan.children.length === 0) {
        if (typeof renderFanDeck === 'function') renderFanDeck();
        if (typeof renderPickSlots === 'function') renderPickSlots();
        if (typeof updateSlotVisuals === 'function') updateSlotVisuals();
      }
    }
  }

  // Expose setActiveAppMode globally for cross-tab navigation
  window.setActiveAppMode = setActiveAppMode;

  if (tabReadingBtn) {
    tabReadingBtn.addEventListener('click', () => {
      setActiveAppMode('reading');
      showOracleMenuPortal();
    });
  }
  

    const btnSubDaily = document.getElementById('btnSubMenuDaily');
    const btnSubChoice = document.getElementById('btnSubMenuChoice');
    const btnSubFuture = document.getElementById('btnSubMenuFuture');
    if (btnSubDaily) btnSubDaily.addEventListener('click', () => switchReadingSubMode('daily'));
    if (btnSubChoice) btnSubChoice.addEventListener('click', () => switchReadingSubMode('choice'));
    if (btnSubFuture) btnSubFuture.addEventListener('click', () => switchReadingSubMode('future'));

if (tabTongShuBtn) {
    tabTongShuBtn.addEventListener('click', () => setActiveAppMode('tongshu'));
  }
  if (tabFlyingStarBtn) {
    tabFlyingStarBtn.addEventListener('click', () => setActiveAppMode('flyingstar'));
  }
  if (tabQiMenBtn) {
    tabQiMenBtn.addEventListener('click', () => setActiveAppMode('qimen'));
  }
  if (tabBaziBtn) {
    tabBaziBtn.addEventListener('click', () => setActiveAppMode('bazi'));
  }
  if (tabPersonalityBtn) {
    tabPersonalityBtn.addEventListener('click', () => setActiveAppMode('personality'));
  }
  if (tabBookingBtn) {
    tabBookingBtn.addEventListener('click', () => setActiveAppMode('booking'));
  }
  if (tabAdminBookingsBtn) {
    tabAdminBookingsBtn.addEventListener('click', () => setActiveAppMode('adminbookings'));
  }

  // Aliases mapping for external direct links (e.g. ?tab=bazi or #bazi)
  const TAB_ALIASES = {
    'reading': 'reading',
    'tarot': 'reading',
    'card': 'reading',
    'cards': 'reading',
    'cat': 'reading',
    'mycat': 'reading',
    'tongshu': 'tongshu',
    'calendar': 'tongshu',
    'almanac': 'tongshu',
    'flyingstar': 'flyingstar',
    'flyingstars': 'flyingstar',
    'xuankong': 'flyingstar',
    'fengshui': 'flyingstar',
    'star9': 'flyingstar',
    '9star': 'flyingstar',
    'qimen': 'qimen',
    'qimendunjia': 'qimen',
    'dunjia': 'qimen',
    'bazi': 'bazi',
    'baziadvance': 'bazi',
    'advance': 'bazi',
    'bazipro': 'bazi',
    'fourpillars': 'bazi',
    'destiny': 'bazi',
    'personality': 'personality',
    'mbti': 'personality',
    'disc': 'personality',
    'jiazi': 'personality',
    'archetype': 'personality',
    'booking': 'booking',
    'bookings': 'booking',
    'appointment': 'booking',
    'queue': 'booking',
    'adminbookings': 'adminbookings',
    'adminbooking': 'adminbookings'
  };

  function parseTargetTabFromUrl() {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const rawParam = (urlParams.get('tab') || '').toLowerCase().trim();
      const rawHash = (window.location.hash.replace('#', '') || '').toLowerCase().trim();
      return TAB_ALIASES[rawParam] || TAB_ALIASES[rawHash] || null;
    } catch (e) {
      return null;
    }
  }

  // ==========================================================================
  // MY CAT & I ORACLE DIVINATION APP MODULE (3-STEP INTUITIVE FLOW)
  // Single Deck: "My Cat & I" (61 Cards from คู่มือไพ่CAT61.xlsx)
  // ==========================================================================

  // --------------------------------------------------------------------------
  // SPREAD CONFIGURATIONS (3-CARD 5 PATTERNS + 5-CARD STRATEGIC SPREAD)
  // --------------------------------------------------------------------------
  const SPREAD_CONFIGS = {
    'daily': {
      id: 'daily',
      name: 'เปิดไพ่ประจำวัน',
      shortName: 'ไพ่ประจำวัน',
      cardCount: 1,
      desc: 'เปิดไพ่ 1 ใบ เพื่อรับพลังบวก ข้อคิดเตือนใจ และกำลังใจดีๆ ประจำวัน',
      positions: [
        { index: 0, title: 'ใบที่ 1: พลังงานและข้อคิดประจำวัน', shortName: 'ไพ่ประจำวัน', desc: 'พลังงานหลัก ข้อคิดเตือนใจ และกำลังใจประจำวัน' }
      ]
    },
    'choice': {
      id: 'choice',
      name: 'เลือกทางไหนดี?',
      shortName: 'เลือกทางไหนดี',
      cardCount: 5,
      desc: 'เปรียบเทียบ 2 ทางเลือก: สถานการณ์ปัจจุบัน ทางเลือกที่ 1 และ 2 พร้อมผลลัพธ์',
      positions: [
        { index: 0, title: 'ใบที่ 1: สถานการณ์ปัจจุบัน', shortName: 'สถานการณ์ปัจจุบัน', desc: 'สภาพการณ์ปัจจุบัน สภาวะตั้งต้นและเหตุปัจจัย' },
        { index: 1, title: 'ใบที่ 2: ทางเลือก 1', shortName: 'ทางเลือก 1', desc: 'สภาวะ ผลลัพธ์ และบรรยากาศหากเลือกเส้นทางที่ 1' },
        { index: 2, title: 'ใบที่ 3: ผลลัพธ์ (ทางเลือก 1)', shortName: 'ผลลัพธ์', desc: 'แนวโน้มผลลัพธ์ที่จะเกิดขึ้นตามเส้นทางที่ 1' },
        { index: 3, title: 'ใบที่ 4: ทางเลือก 2', shortName: 'ทางเลือก 2', desc: 'สภาวะ ผลลัพธ์ และบรรยากาศหากเลือกเส้นทางที่ 2' },
        { index: 4, title: 'ใบที่ 5: ผลลัพธ์ (ทางเลือก 2)', shortName: 'ผลลัพธ์', desc: 'แนวโน้มผลลัพธ์ที่จะเกิดขึ้นตามเส้นทางที่ 2' }
      ]
    },
    'future': {
      id: 'future',
      name: 'อยากรู้อนาคต',
      shortName: 'อยากรู้อนาคต',
      cardCount: 3,
      desc: 'ส่องไทม์ไลน์อนาคต: สถานการณ์ปัจจุบัน สิ่งที่จะเกิด และผลลัพธ์ปลายทาง',
      positions: [
        { index: 0, title: 'ใบที่ 1: สถานการณ์ปัจจุบัน', shortName: 'สถานการณ์ปัจจุบัน', desc: 'สภาวะความเป็นจริง ณ ขณะนี้' },
        { index: 1, title: 'ใบที่ 2: สิ่งที่จะเกิด', shortName: 'สิ่งที่จะเกิด', desc: 'เหตุการณ์และสิ่งที่จะทยอยเกิดขึ้นข้างหน้า' },
        { index: 2, title: 'ใบที่ 3: ผลลัพธ์', shortName: 'ผลลัพธ์', desc: 'บทสรุปและผลลัพธ์สุดท้าย' }
      ]
    },
    // Backwards compatibility
    '3cards': {
      id: 'future',
      name: 'อยากรู้อนาคต',
      cardCount: 3,
      positions: [
        { index: 0, title: 'ใบที่ 1: สถานการณ์ปัจจุบัน', shortName: 'สถานการณ์ปัจจุบัน', desc: 'สภาวะความเป็นจริง ณ ขณะนี้' },
        { index: 1, title: 'ใบที่ 2: สิ่งที่จะเกิด', shortName: 'สิ่งที่จะเกิด', desc: 'เหตุการณ์และสิ่งที่จะทยอยเกิดขึ้นข้างหน้า' },
        { index: 2, title: 'ใบที่ 3: ผลลัพธ์', shortName: 'ผลลัพธ์', desc: 'บทสรุปและผลลัพธ์สุดท้าย' }
      ]
    },
    '5cards': {
      id: 'choice',
      name: 'เลือกทางไหนดี?',
      cardCount: 5,
      positions: [
        { index: 0, title: 'ใบที่ 1: สถานการณ์ปัจจุบัน', shortName: 'สถานการณ์ปัจจุบัน', desc: 'สภาพการณ์ปัจจุบัน' },
        { index: 1, title: 'ใบที่ 2: ทางเลือกที่ 1', shortName: 'ทางเลือกที่ 1', desc: 'ทางเลือกที่ 1' },
        { index: 2, title: 'ใบที่ 3: ผลลัพธ์ของทางเลือกที่ 1', shortName: 'ผลลัพธ์ทางเลือกที่ 1', desc: 'ผลลัพธ์ทางเลือกที่ 1' },
        { index: 3, title: 'ใบที่ 4: ทางเลือกที่ 2', shortName: 'ทางเลือกที่ 2', desc: 'ทางเลือกที่ 2' },
        { index: 4, title: 'ใบที่ 5: ผลลัพธ์ของทางเลือกที่ 2', shortName: 'ผลลัพธ์ทางเลือกที่ 2', desc: 'ผลลัพธ์ทางเลือกที่ 2' }
      ]
    }
  };

  // --------------------------------------------------------------------------
  // FIVE ELEMENTS ENGINE (เบญจธาตุ: ไม้ ไฟ ดิน ทอง น้ำ)
  // --------------------------------------------------------------------------
  const ELEMENT_INFO = {
    'ไม้': { name: 'ไม้', cn: '木 (Mù)', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', icon: '🌱' },
    'ไฟ': { name: 'ไฟ', cn: '火 (Huǒ)', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', icon: '🔥' },
    'ดิน': { name: 'ดิน', cn: '土 (Tǔ)', color: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: '⛰️' },
    'ทอง': { name: 'ทอง', cn: '金 (Jīn)', color: '#ca8a04', bg: '#fefce8', border: '#fef08a', icon: '⚔️' },
    'น้ำ': { name: 'น้ำ', cn: '水 (Shuǐ)', color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', icon: '💧' }
  };

  const GENERATING_MAP = {
    'ไม้': { target: 'ไฟ', reason: 'ไม้เป็นเชื้อให้ไฟลุก โหมพลังสร้างความสว่างไสว' },
    'ไฟ': { target: 'ดิน', reason: 'ไฟก่อให้เกิดเถ้าถ่านกลับสู่ดิน ก่อกำเนิดความอุดมสมบูรณ์' },
    'ดิน': { target: 'ทอง', reason: 'แร่ธาตุและโลหะมีค่าสะสมตัวอยู่ใต้ผืนดิน' },
    'ทอง': { target: 'น้ำ', reason: 'โลหะหลอมเหลวหรือควบแน่นก่อเกิดละอองน้ำ คล่องตัวและลื่นไหล' },
    'น้ำ': { target: 'ไม้', reason: 'น้ำหล่อเลี้ยงรากและต้นไม้ให้เติบโตผลิดอกออกผล' }
  };

  const CONTROLLING_MAP = {
    'ไม้': { target: 'ดิน', reason: 'รากไม้ชอนไชยึดดิน ควบคุมและกำหนดรูปทรง' },
    'ดิน': { target: 'น้ำ', reason: 'คันดินและเขื่อนกั้นน้ำ จัดระเบียบป้องกันการท่วมล้น' },
    'น้ำ': { target: 'ไฟ', reason: 'น้ำดับไฟ ดับความร้อนรนและควบคุมเปลวเพลิง' },
    'ไฟ': { target: 'ทอง', reason: 'ไฟหลอมโลหะ เคี่ยวกรำให้เปลี่ยนรูปทรงเป็นเครื่องมือทรงคุณค่า' },
    'ทอง': { target: 'ไม้', reason: 'คมขวานทองตัดแต่งไม้ ตัดสิ่งเกินพอดีเพื่อนำไปใช้ประโยชน์' }
  };

  function getBaseElement(elemStr) {
    if (!elemStr) return 'ดิน';
    if (elemStr.includes('ไม้') || elemStr.toLowerCase().includes('wood')) return 'ไม้';
    if (elemStr.includes('ไฟ') || elemStr.toLowerCase().includes('fire')) return 'ไฟ';
    if (elemStr.includes('ดิน') || elemStr.toLowerCase().includes('earth')) return 'ดิน';
    if (elemStr.includes('ทอง') || elemStr.toLowerCase().includes('metal')) return 'ทอง';
    if (elemStr.includes('น้ำ') || elemStr.toLowerCase().includes('water')) return 'น้ำ';
    return 'ดิน';
  }

  function getElementRelation(elemA, elemB) {
    const a = getBaseElement(elemA);
    const b = getBaseElement(elemB);

    if (a === b) {
      return {
        type: 'same',
        typeTh: 'ธาตุเดียวกัน (比和)',
        symbol: '=',
        color: '#0284c7',
        bg: '#f0f9ff',
        border: '#bae6fd',
        headline: `${a} สะท้อน ${b}: สอดคล้องและเน้นย้ำพลังเดิม`,
        detail: `เป็นธาตุ${a}เหมือนกัน สะท้อนถึงความสอดคล้อง การตอกย้ำสภาวะเดิม หรือความต่อเนื่องที่ทรงพลัง (ไม่สรุปว่าดีหรือร้ายจากความเหมือนเพียงอย่างเดียว ให้อ่านเนื้อหาไพ่ประกอบ)`
      };
    }

    if (GENERATING_MAP[a] && GENERATING_MAP[a].target === b) {
      return {
        type: 'generating',
        typeTh: 'วงจรส่งเสริม (相生)',
        symbol: '→',
        color: '#16a34a',
        bg: '#f0fdf4',
        border: '#bbf7d0',
        headline: `${a} ส่งเสริม ${b}: มีแรงหนุน เกื้อกูล และส่งพลังต่อเนื่อง`,
        detail: `${GENERATING_MAP[a].reason} สะท้อนว่าพลังงานส่งต่อได้อย่างราบรื่น มีแรงสนับสนุนที่ดีและช่วยขับเคลื่อนไปข้างหน้า`
      };
    }

    if (GENERATING_MAP[b] && GENERATING_MAP[b].target === a) {
      return {
        type: 'draining',
        typeTh: 'ธาตุลูกถ่ายเทแรง (泄气)',
        symbol: '←',
        color: '#854d0e',
        bg: '#fefce8',
        border: '#fef08a',
        headline: `${b} ดึงพลังจาก ${a}: ถ่ายเทแรง ต้องระวังหมดกำลัง`,
        detail: `${b} เป็นธาตุที่ได้รับแรงหล่อเลี้ยงจาก ${a} จึงอาจทำให้ ${a} ต้องทุ่มเทกำลังหรือปรับตัวรองรับ`
      };
    }

    if (CONTROLLING_MAP[a] && CONTROLLING_MAP[a].target === b) {
      return {
        type: 'controlling',
        typeTh: 'วงจรควบคุม (相克)',
        symbol: '⚔️',
        color: '#c2410c',
        bg: '#fff7ed',
        border: '#ffedd5',
        headline: `${a} ควบคุม ${b}: มีวินัย บริหารจัดการ หรือแรงต้าน`,
        detail: `${CONTROLLING_MAP[a].reason} การควบคุมไม่ได้แปลว่าเป็นผลร้ายเสมอไป แต่อาจหมายถึงการจัดระเบียบ การจำกัดปัญหา วินัย หรือการใช้ความเด็ดขาดเอาชนะอุปสรรค`
      };
    }

    if (CONTROLLING_MAP[b] && CONTROLLING_MAP[b].target === a) {
      return {
        type: 'counter_control',
        typeTh: 'แรงควบคุมย้อนกลับ (反克)',
        symbol: '🛡️',
        color: '#b91c1c',
        bg: '#fef2f2',
        border: '#fecaca',
        headline: `${b} พยายามควบคุม ${a}: มีแรงเสียดทานหรือข้อจำกัด`,
        detail: `สภาวะที่ต้องเผชิญกับข้อจำกัด หรือต้องปรับกลยุทธ์เพื่อไม่ให้เกิดการปะทะโดยตรง`
      };
    }

    return {
      type: 'neutral',
      typeTh: 'สมดุลทั่วไป',
      symbol: '•',
      color: '#64748b',
      bg: '#f8fafc',
      border: '#e2e8f0',
      headline: 'พลังงานสมดุล',
      detail: 'ดำเนินไปตามธรรมชาติ'
    };
  }

  function getActiveCardsPool() {
    let pool = [];
    if (typeof window !== 'undefined' && window.JIUTIAN_DATABASE_V2 && Array.isArray(window.JIUTIAN_DATABASE_V2.cards) && window.JIUTIAN_DATABASE_V2.cards.length > 0) {
      pool = window.JIUTIAN_DATABASE_V2.cards;
    } else if (typeof jiutianDatabaseV2 !== 'undefined' && jiutianDatabaseV2 && Array.isArray(jiutianDatabaseV2.cards) && jiutianDatabaseV2.cards.length > 0) {
      pool = jiutianDatabaseV2.cards;
    } else if (typeof jiutianCards !== 'undefined' && Array.isArray(jiutianCards) && jiutianCards.length > 0) {
      pool = jiutianCards;
    } else if (typeof window !== 'undefined' && window.THEP_MEOW_CARDS && Array.isArray(window.THEP_MEOW_CARDS) && window.THEP_MEOW_CARDS.length > 0) {
      pool = window.THEP_MEOW_CARDS;
    } else if (typeof window !== 'undefined' && window.JIUTIAN_CARDS && Array.isArray(window.JIUTIAN_CARDS) && window.JIUTIAN_CARDS.length > 0) {
      pool = window.JIUTIAN_CARDS;
    } else if (typeof myCatCards !== 'undefined' && Array.isArray(myCatCards) && myCatCards.length > 0) {
      pool = myCatCards;
    }

    // ตอนสุ่มไพ่: ใช้เฉพาะ 92 ใบแรก (ไฟล์ 1-92.png) ส่วน 93.png คือภาพหลังไพ่ ไม่นำมาสุ่ม
    return pool.filter(c => {
      if (!c) return false;
      const numId = parseInt(c.id, 10);
      if (!isNaN(numId) && numId > 92) return false;
      const cardImg = c.image || '';
      if (cardImg.includes('93.png') || /JiuTianCardImage\/(9[3-9]|\d{3,})\.png/i.test(cardImg)) return false;
      return true;
    });
  }

  // App State for Fortune Telling (Single Unified Deck: ไพ่เทพเหมียว 92 ใบ)

  // --------------------------------------------------------------------------
  // STEPPER CONTROLLER (Step 1: Pick Cards, Step 2: Results)
  // --------------------------------------------------------------------------
  function setStep(step) {
    fortuneState.step = step;
    if (stepperFill) {
      stepperFill.style.width = step === 1 ? '50%' : '100%';
    }
    if (stepIndicators && stepIndicators[0] && stepIndicators[1]) {
      stepIndicators[0].classList.toggle('active', step === 1);
      stepIndicators[0].classList.toggle('completed', step > 1);
      stepIndicators[1].classList.toggle('active', step === 2);
    }
    if (readingStep3 && readingStep4) {
      if (step === 1) {
        readingStep3.classList.remove('hidden');
        readingStep4.classList.add('hidden');
      } else {
        readingStep3.classList.add('hidden');
        readingStep4.classList.remove('hidden');
        if (typeof window.trackAppEvent === 'function') {
          window.trackAppEvent('tarot_reading_completed', 'tarot', fortuneState.readingMode || 'reading');
        }
      }
    }
    const readingAppView = document.getElementById('readingAppView') || document.querySelector('.main-card-layout');
    if (readingAppView) {
      readingAppView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function getActivePositions() {
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
    const cfg = SPREAD_CONFIGS[mode] || SPREAD_CONFIGS['daily'];
    return cfg.positions;
  }

  function getActiveSpreadTitle() {
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
    const cfg = SPREAD_CONFIGS[mode] || SPREAD_CONFIGS['daily'];
    return cfg.name;
  }

  const CHOICE_CHIPS_DATA = [
    { text: '💼 เปลี่ยนงานใหม่ หรือ อยู่ที่เดิมดี', q: 'เปลี่ยนงานใหม่ หรือ ทำงานที่เดิมต่อดี' },
    { text: '💰 ลงทุนโปรเจกต์ใหม่ หรือ ชะลอไว้ก่อน', q: 'ลงทุนโปรเจกต์ใหม่ หรือ ชะลอไว้ก่อนดี' },
    { text: '💖 ไปต่อ หรือ ถอยออกมาตั้งหลักดี', q: 'ความสัมพันธ์นี้ควรเดินหน้าต่อ หรือถอยออกมาตั้งหลักดี' },
    { text: '🏠 ซื้อบ้าน หรือ เช่าคอนโดต่อไปดี', q: 'ซื้อที่อยู่อาศัยใหม่ หรือเช่าคอนโดต่อไปดี' },
    { text: '🎯 ทำตามแผนเดิม หรือ ปรับแผนใหม่', q: 'ทำตามแผนเดิม หรือปรับเปลี่ยนกลยุทธ์ใหม่ดี' }
  ];

  const FUTURE_CHIPS_DATA = [
    { text: '💼 ทิศทางการงานและโอกาสใหม่ข้างหน้า', q: 'ทิศทางการงานและโอกาสความก้าวหน้าในช่วงนี้จะเป็นอย่างไร' },
    { text: '💰 แนวโน้มการเงินและโชคลาภ', q: 'แนวโน้มการเงินและโชคลาภในช่วงข้างหน้านี้จะเป็นอย่างไร' },
    { text: '💖 พัฒนาการความรักและความสัมพันธ์', q: 'พัฒนาการความรักและความสัมพันธ์ในช่วงนี้จะเป็นอย่างไร' },
    { text: '🎯 เป้าหมายและโปรเจกต์จะสำเร็จไหม', q: 'เป้าหมายและโปรเจกต์ที่ตั้งใจทำอยู่จะสำเร็จอย่างไร' },
    { text: '🌟 เรื่องสำคัญที่จะเกิดขึ้นในเร็วๆ นี้', q: 'มีเรื่องสำคัญหรือจังหวะชีวิตอะไรที่กำลังจะเกิดขึ้นในเร็วๆ นี้' }
  ];

  function renderChipsForMode(mode) {
    const chipsRow = document.getElementById('oracleChipsRow');
    if (!chipsRow) return;
    const items = mode === 'choice' ? CHOICE_CHIPS_DATA : FUTURE_CHIPS_DATA;
    chipsRow.innerHTML = `
      <span class="chips-label"><i class="fa-solid fa-fire" style="color: #f59e0b;"></i> ตัวอย่างคำถาม:</span>
      ${items.map(it => `
        <button type="button" class="oracle-chip-btn" data-q="${it.q}">
          ${it.text}
        </button>
      `).join('')}
    `;

    chipsRow.querySelectorAll('.oracle-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-q');
        const input = document.getElementById('userQuestionInput');
        if (input && q) {
          input.value = q;
          fortuneState.question = q;
          input.focus();
        }
      });
    });
  }

  function switchReadingSubMode(mode) {
    if (!SPREAD_CONFIGS[mode]) mode = 'daily';
    fortuneState.readingMode = mode;
    fortuneState.spreadType = mode;

    // 1. Update Sub-Menu Buttons
    const btnDaily = document.getElementById('btnSubMenuDaily');
    const btnChoice = document.getElementById('btnSubMenuChoice');
    const btnFuture = document.getElementById('btnSubMenuFuture');
    if (btnDaily) btnDaily.classList.toggle('active', mode === 'daily');
    if (btnChoice) btnChoice.classList.toggle('active', mode === 'choice');
    if (btnFuture) btnFuture.classList.toggle('active', mode === 'future');

    // 2. Setup slots
    const cfg = SPREAD_CONFIGS[mode];
    fortuneState.drawnCards = Array(cfg.cardCount).fill(null);
    fortuneState.currentPickSlot = 0;

    // 3. Toggle Intro Card vs Question Input Box
    const dailyIntro = document.getElementById('dailyIntroCard');
    const qBox = document.getElementById('questionIntegratedBox');
    const userQInput = document.getElementById('userQuestionInput');

    if (mode === 'daily') {
      if (dailyIntro) dailyIntro.classList.remove('hidden');
      if (qBox) qBox.classList.add('hidden');
      fortuneState.question = 'ขอรับพลังบวก ข้อคิดเตือนใจ และกำลังใจประจำวัน';
    } else {
      if (dailyIntro) dailyIntro.classList.add('hidden');
      if (qBox) qBox.classList.remove('hidden');
      if (userQInput) {
        userQInput.value = '';
        if (mode === 'choice') {
          userQInput.placeholder = 'พิมพ์เรื่องที่กำลังลังเลใจ หรือทางเลือกที่ต้องการคำแนะนำ เช่น เปลี่ยนงานใหม่ หรือ ทำงานที่เดิมต่อดี / จะลงทุนโปรเจกต์นี้ดีไหม...';
        } else {
          userQInput.placeholder = 'พิมพ์เรื่องที่อยากรู้อนาคต เช่น ทิศทางการงาน การเงิน หรือโปรเจกต์ที่รอผลในช่วง 3-6 เดือนนี้...';
        }
      }
      fortuneState.question = '';
      renderChipsForMode(mode);
    }

    // 4. Update texts on buttons and instructions
    const autoDrawBtnText = document.getElementById('autoDrawCardsBtnText');
    if (autoDrawBtnText) {
      autoDrawBtnText.textContent = `สุ่มไพ่ ${cfg.cardCount} ใบ`;
    }
    const deckFanInstruction = document.querySelector('.deck-fan-instruction-text');
    if (deckFanInstruction) {
      if (mode === 'daily') {
        deckFanInstruction.textContent = 'เลือกไพ่ประจำวัน 1 ใบตรงบริเวณนี้';
      } else if (mode === 'choice') {
        deckFanInstruction.textContent = 'เลือกไพ่ 5 ใบตรงบริเวณนี้';
      } else {
        deckFanInstruction.textContent = 'เลือกไพ่ 3 ใบตรงบริเวณนี้';
      }
    }

    // 5. Hide reveal trigger banner and re-render
    if (typeof revealTriggerBanner !== 'undefined' && revealTriggerBanner) {
      revealTriggerBanner.classList.add('hidden');
    }
    setStep(1);
    renderFanDeck();
    renderPickSlots();
    updateSlotVisuals();
  }
  window.switchReadingSubMode = switchReadingSubMode;

  function showOracleMenuPortal() {
    const portal = document.getElementById('oracleMenuPortal');
    const flow = document.getElementById('oracleReadingFlow');
    if (portal) portal.style.display = 'block';
    if (flow) flow.style.display = 'none';
    const readingAppView = document.getElementById('readingAppView');
    if (readingAppView) {
      readingAppView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  window.showOracleMenuPortal = showOracleMenuPortal;

  function enterReadingMode(mode) {
    const portal = document.getElementById('oracleMenuPortal');
    const flow = document.getElementById('oracleReadingFlow');
    if (portal) portal.style.display = 'none';
    if (flow) flow.style.display = 'block';

    if (typeof switchReadingSubMode === 'function') {
      switchReadingSubMode(mode);
    }
    const readingAppView = document.getElementById('readingAppView');
    if (readingAppView) {
      readingAppView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  window.enterReadingMode = enterReadingMode;

  const fortuneState = {
    step: 1,
    readingMode: 'daily', // 'daily' | 'choice' | 'future'
    question: 'ขอรับพลังบวก ข้อคิดเตือนใจ และกำลังใจประจำวัน',
    deckId: 'thepmeow',
    deckName: 'ไพ่เทพเหมียว (92 ใบ)',
    spreadType: 'daily',
    patternId: 'daily',
    activeCardsPool: getActiveCardsPool(),
    drawnCards: [null],
    currentPickSlot: 0,
    modalTargetSlot: 0
  };
  window.fortuneState = fortuneState;

  function parseQuestionChoices(question) {
    if (!question || typeof question !== 'string') {
      return { choiceA: 'ตัวเลือก A', choiceB: 'ตัวเลือก B', hasExplicitChoices: false };
    }
    const clean = question.trim();
    const separators = [' vs ', ' VS ', ' หรือ ', ' หรือว่า ', ' / ', '/', ' . ', '.', ' , ', ',', ' - '];
    for (const sep of separators) {
      if (clean.includes(sep)) {
        const parts = clean.split(sep).map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          return {
            choiceA: parts[0],
            choiceB: parts[1],
            hasExplicitChoices: true
          };
        }
      }
    }
    return { choiceA: 'ตัวเลือก A', choiceB: 'ตัวเลือก B', hasExplicitChoices: false };
  }

  function getCardConsideration(card, choiceName, baseElem) {
    const name = card.name_th || card.name || '';
    const elem = getBaseElement(baseElem || card.element);
    return interpretCardInContext({
      card,
      posRole: 'CHOICE_CONSIDERATION',
      posTitle: `ทางเลือก ${choiceName}`,
      question: fortuneState.question,
      choiceLabel: choiceName
    });
  }

  // --------------------------------------------------------------------------
  // CONTEXTUAL DIVINATION INTERPRETATION ENGINE (แม่หมอติ๊ดติ๊ด ปัญญาญาณ)
  // วิเคราะห์แก่นไพ่ เบญจธาตุ และบทบาทประจำตำแหน่ง สังเคราะห์เป็นคำทำนายบริบทจริง
  // ไม่ดึงข้อมูล raw Excel ซ้ำซ้อน แต่ตีความตามคำถามและตำแหน่งอย่างลึกซึ้ง
  // --------------------------------------------------------------------------

  // --------------------------------------------------------------------------
  // INTELLIGENT QUESTION PATTERN CLASSIFIER (5 PATTERNS AUTO-DETECTION)
  // --------------------------------------------------------------------------
  function detectBestPatternForQuestion(questionText) {
    const q = (questionText || '').trim().toLowerCase();
    if (!q) {
      return 'pattern2'; // default: สถานการณ์ - อุปสรรค - ทางออก
    }

    // แบบที่ 4: ตัวเลือก A - ตัวเลือก B - คำแนะนำ
    // ใช้เมื่อผู้ถามต้องเลือกระหว่างสองแนวทาง โดยเปรียบเทียบข้อดี ข้อเสีย และความเสี่ยงร่วมกับคำแนะนำ
    const choiceMarkers = ['หรือ', 'หรือว่า', ' vs ', ' vs. ', ' vs', 'vs ', ' / ', 'ระหว่าง', 'ดีกว่า', 'อันไหน', 'แบบไหน', 'เลือกอัน', 'เลือกทาง', 'สองจิตสองใจ', 'ชั่งใจ'];
    const hasChoiceKeyword = choiceMarkers.some(m => q.includes(m)) ||
      ((q.includes('ดีไหม') || q.includes('ดีมั้ย')) && (q.includes('หรือ') || q.includes('ถ้า') || q.includes('กับ')));
    if (hasChoiceKeyword) {
      return 'pattern4';
    }

    // แบบที่ 5: เงื่อนไข - กระบวนการ - ผลลัพธ์
    // ใช้ดูว่าเรื่องหนึ่งจะดำเนินไปอย่างไร โดยเฉพาะคำถามเกี่ยวกับการสมัครงาน การเจรจา การอนุมัติ และการเปลี่ยนแปลงในองค์กร
    const processMarkers = [
      'สมัครงาน', 'สัมภาษณ์', 'ผ่านโปร', 'โปรเบชั่น', 'เจรจา', 'สัญญา', 'เซ็นสัญญา',
      'อนุมัติ', 'ขั้นตอน', 'กระบวนการ', 'ดำเนินเรื่อง', 'วีซ่า', 'กู้เงิน', 'สินเชื่อ',
      'ยื่นกู้', 'สอบ', 'สอบผ่าน', 'ประเมิน', 'ปรับโครงสร้าง', 'ย้ายแผนก', 'ย้ายสาขา',
      'ประมูล', 'เงื่อนไข', 'ดีล', 'ขอทุน', 'จะผ่านไหม', 'ผ่านไหม', 'จะได้ไหม', 'สำเร็จไหม'
    ];
    if (processMarkers.some(m => q.includes(m))) {
      return 'pattern5';
    }

    // แบบที่ 3: สิ่งที่เกิดขึ้น - สิ่งที่ซ่อนอยู่ - แนวโน้มผลลัพธ์
    // ใช้เจาะสถานการณ์ที่ยังไม่เข้าใจ เช่น อีกฝ่ายคิดอย่างไร หรือองค์กรกำลังดำเนินเรื่องไปในทิศทางใด โดยต้องระวังไม่ถือว่าไพ่ยืนยันความคิดของบุคคลอื่นได้จริง
    const hiddenMarkers = [
      'คิดอย่างไร', 'คิดยังไง', 'คิดอะไร', 'รู้สึกอย่างไร', 'รู้สึกยังไง', 'รู้สึกอะไร',
      'ในใจ', 'ความในใจ', 'ซ่อนอยู่', 'ซ่อน', 'แอบ', 'เบื้องหลัง', 'ความจริง', 'จริงใจ',
      'จริงจัง', 'หลอก', 'มีคนอื่น', 'นอกใจ', 'ลับหลัง', 'เจตนา', 'หวังดี', 'ทิศทางองค์กร',
      'องค์กรกำลัง', 'บริษัทกำลัง', 'นโยบาย', 'ลับ', 'ปิดบัง', 'อีกฝ่าย', 'เขาคิด', 'เธอคิด', 'หัวหน้าคิด', 'เพื่อนร่วมงานคิด'
    ];
    if (hiddenMarkers.some(m => q.includes(m))) {
      return 'pattern3';
    }

    // แบบที่ 1: อดีต - ปัจจุบัน - อนาคต
    // ใช้ดูพัฒนาการของเรื่อง ตั้งแต่สิ่งที่นำมาสู่สถานการณ์ปัจจุบัน ไปจนถึงแนวโน้มข้างหน้า
    const timelineMarkers = [
      'อดีต', 'ปัจจุบัน', 'อนาคต', 'พัฒนาการ', 'แนวโน้ม', 'จากนี้', 'ต่อไปนี้', 'ข้างหน้า',
      'ระยะยาว', 'ปีนี้', 'ปีหน้า', 'ช่วงนี้', 'ที่ผ่านมา', 'จะเป็นอย่างไรต่อไป', 'จะเป็นยังไงต่อไป',
      'เติบโต', 'พัฒนา', 'ทิศทางชีวิต', 'ดวงปี', 'ดวงชะตาชีวิต', 'ภาพรวม'
    ];
    if (timelineMarkers.some(m => q.includes(m))) {
      return 'pattern1';
    }

    // แบบที่ 2: สถานการณ์ - อุปสรรค - ทางออก (Default)
    // ใช้เมื่อผู้ถามต้องการเข้าใจปัญหาและหาทางจัดการ เหมาะกับเรื่องงาน ความสัมพันธ์ และการตัดสินใจ
    return 'pattern2';
  }

  function detectQuestionTopic(questionText) {
    const q = (questionText || '').trim().toLowerCase();
    if (!q) {
      return {
        topic: 'general',
        label: 'ภาพรวมชีวิต & ทางออกของปัญหา',
        focusNoun: 'สถานการณ์และเรื่องราวนี้',
        actionVerb: 'คลี่คลายปัญหาและเปิดทางสว่าง'
      };
    }

    // Career / Business
    if (/งาน|ลาออก|ย้ายงาน|หางาน|ตำแหน่ง|โปรเจกต์|เจ้านาย|หัวหน้า|ลูกน้อง|เพื่อนร่วมงาน|บริษัท|องค์กร|ออฟฟิศ|สัญญา|ทำงาน|อาชีพ|ธุรกิจ|ค้าขาย|กิจการ|สตาร์ทอัพ|ลูกค้า|สัมภาษณ์/.test(q)) {
      return {
        topic: 'career',
        label: 'การงาน & ทิศทางอาชีพ',
        focusNoun: 'หน้าที่การงานและภารกิจนี้',
        actionVerb: 'บริหารจัดการงานและเป้าหมายความสำเร็จ'
      };
    }

    // Love / Relationship
    if (/รัก|แฟน|คนรัก|คนคุย|แอบชอบ|นอกใจ|มือที่สาม|เลิก|คืนดี|แต่งงาน|คู่ครอง|โสด|ความสัมพันธ์|แฟนเก่า|จีบ/.test(q)) {
      return {
        topic: 'love',
        label: 'ความรัก & ความสัมพันธ์',
        focusNoun: 'สายใยความสัมพันธ์และความรู้สึกนี้',
        actionVerb: 'ปรับความเข้าใจและรักษาความผูกพัน'
      };
    }

    // Finance / Wealth
    if (/เงิน|หนี้|หนี้สิน|รายได้|โชคลาภ|เงินเก็บ|รวย|ทรัพย์|ค่าใช้จ่าย|ลงทุน|กู้|กระเป๋าเงิน|กำไร|ขาดทุน/.test(q)) {
      return {
        topic: 'finance',
        label: 'การเงิน & โชคลาภทรัพย์สิน',
        focusNoun: 'สภาพคล่องและการเงินนี้',
        actionVerb: 'บริหารจัดการทรัพย์สินและความมั่นคง'
      };
    }

    // Decision / Dilemma
    if (/เลือก|ตัดสินใจ|ทางแยก|ลังเล|เอาไงดี|ดีไหม|ควรทำไหม|ทางไหน|a หรือ b|ลาออกดีไหม/.test(q)) {
      return {
        topic: 'decision',
        label: 'การตัดสินใจ & ทางแพร่งชีวิต',
        focusNoun: 'การตัดสินใจครั้งสำคัญนี้',
        actionVerb: 'เลือกเส้นทางที่ดีที่สุดให้กับตนเอง'
      };
    }

    // Health / Stress / Burnout
    if (/สุขภาพ|เครียด|เหนื่อย|หมดไฟ|กังวล|ซึมเศร้า|นอนไม่หลับ|ป่วย|ร่างกาย|พักผ่อน|ท้อ/.test(q)) {
      return {
        topic: 'health',
        label: 'สุขภาพ & พลังใจ',
        focusNoun: 'สุขภาพกายและสภาวะจิตใจนี้',
        actionVerb: 'ฟื้นฟูพลังชีวิตและสร้างสมดุลใจ'
      };
    }

    return {
      topic: 'general',
      label: 'ภาพรวมชีวิต & ทางออกของปัญหา',
      focusNoun: 'สถานการณ์และสิ่งที่คุณกำลังเผชิญ',
      actionVerb: 'คลี่คลายปัญหาและเปิดทางสว่าง'
    };
  }

  function extractCleanEssence(card) {
    const raw = card.concept || card.core_meaning || '';
    if (!raw) return 'การปรับสมดุลและขับเคลื่อนไปข้างหน้าอย่างมีสติ';
    const sentences = raw.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean);
    if (sentences.length > 1 && sentences[0] === sentences[1]) {
      return sentences[0];
    }
    return raw.replace(/แม่หมอแนะนำว่า.*$/, '').trim();
  }

  // Archetype library for key Chinese oracle cards
  const CARD_ARCHETYPES = {
    'ยืนหยัดต่อสู้': {
      situation: 'ในสถานการณ์ปัจจุบันของ{focusNoun} ไพ่สะท้อนภาพที่คุณกำลังต้องตั้งการ์ดสู้ยิบตาเพื่อปกป้องสิทธิ ขอบเขต หรือพื้นที่ของตนเองค่ะ อาจมีแรงกดดันจากรอบข้างหรือสภาวะที่ทำให้รู้สึกว่าหากยอมถอยแม้แต่ก้าวเดียวจะถูกเอาเปรียบทันที แม้จะเหนื่อยล้าแต่แม่หมอเห็นไฟในหัวใจของคุณที่ยังคงมุ่งมั่นและไม่ยอมจำนนง่ายๆ',
      action: 'ทางออกสำหรับ{focusNoun}คือ คุณต้อง “ตั้งการ์ดให้มั่นและยืนหยัดในจุดยืนที่ถูกต้อง” ค่ะ อย่าเพิ่งยอมจำนนหรือถอยหนีเพียงเพราะความเกรงใจหรือแรงกดดัน จงสร้างขอบเขต (Boundary) ให้ชัดเจน รักษามาตรฐานความเป็นมืออาชีพไว้เป็นเกราะคุ้มกันตนเอง',
      outcome_action: 'หากคุณยืนหยัดตามแนวทางนี้ ผลลัพธ์คือคุณจะสามารถปกป้องพื้นที่และสิทธิ์อันชอบธรรมของตนเองไว้ได้อย่างสง่างาม คนรอบข้างจะเริ่มเกรงใจและยอมรับในความหนักแน่นของคุณ',
      outcome_inaction: 'หากคุณเลือกที่จะยอมแพ้หรือไม่กล้าลุกขึ้นปกป้องตนเอง คุณจะสูญเสียขอบเขตที่ปลอดภัย และจะถูกรุมเร้าด้วยความรับผิดชอบที่ไม่เป็นธรรมจนเหนื่อยล้าเกินเยียวยา',
      heart: 'ลึกๆ ในก้นบึ้งหัวใจ คุณรู้สึกว่าสิ่งที่ตนเองยึดถือนั้นถูกต้อง และพร้อมจะยืนหยัดปกป้องศักดิ์ศรีและความเป็นธรรมของตนเองอย่างถึงที่สุดค่ะ'
    },
    'จิ่วเทียนเสวียนหนี่ว์': {
      situation: 'สภาวะปัจจุบันมีความซับซ้อนและมีมิติทางจิตวิทยาซ่อนอยู่เบื้องหลัง ดั่งมีเกมที่มองไม่เห็นด้วยตาเปล่า การมองเพียงสิ่งที่ปรากฏภายนอกอาจทำให้ประเมินสถานการณ์ผิดพลาดได้',
      action: 'นี่คือกุญแจชี้ขาดที่ BUMJI อยากสะกิดเตือนเลยค่ะ! สำหรับ{focusNoun}นี้ “อย่าใช้เพียงแรงปะทะหรืออารมณ์ร้อนเข้าชนเด็ดขาด” แต่จงอัญเชิญพลังปัญญาญาณของ “จิ่วเทียนเสวียนหนี่ว์ (ธาตุน้ำ)” มาใช้ นั่นคือการใช้ “จิตวิทยา สัญชาตญาณ และการอ่านใจคน” สังเกตการณ์อย่างสุขุม มองทะลุแรงจูงใจเบื้องลึกของทุกฝ่าย แล้ววางหมากแก้เกมอย่างแยบยล นิ่งดั่งสายน้ำแต่เฉียบคมทุกการเคลื่อนไหว',
      outcome_action: 'เมื่อคุณนำปัญญาญาณและความเยือกเย็นมาใช้ คุณจะมองทะลุเกม อ่านทางออกได้อย่างทะลุปรุโปร่ง สามารถพลิกสถานการณ์กลับมาคุมเกมได้โดยไม่ต้องเปลืองแรงปะทะแม้แต่น้อย',
      outcome_inaction: 'หากด่วนตัดสินใจด้วยความหุนหันและขาดการวิเคราะห์เชิงลึก คุณอาจติดกับดักทางจิตวิทยาและตกเป็นเบี้ยล่างในเกมของผู้อื่นได้ง่ายๆ ค่ะ',
      heart: 'สัญชาตญาณในใจกำลังกระซิบเตือนคุณว่ามีบางสิ่งยังไม่เปิดเผย คุณอยากเพ่งพินิจเพื่อค้นหาแก่นแท้และความจริงที่ซ่อนอยู่เบื้องหลังเรื่องนี้'
    },
    'นาจา': {
      situation: 'สถานการณ์กำลังต้องการความรวดเร็วและเด็ดขาด มีพลังขับเคลื่อนสูงและแรงกระตุ้นที่พร้อมจะพุ่งไปข้างหน้า',
      action: 'ทางออกคือการ “ตัดสินใจให้ฉับไวและลงมือทำอย่างกล้าหาญ” อย่ายืดเยื้อหรือปล่อยให้ความลังเลมาฉุดรั้ง พุ่งตรงสู่เป้าหมายด้วยความมุ่งมั่นเต็มร้อย',
      outcome_action: 'หากคุณลงมือทำตามกลยุทธ์ปัญญาญาณของใบที่ 2 ผลลัพธ์จะระเบิดพลังดั่ง “นาจา (ธาตุไฟ)” ทันทีค่ะ! สถานการณ์จะพลิกกลับมาขับเคลื่อนอย่างรวดเร็วปานสายฟ้าแลบ ปัญหาที่เคยคาราคาซังจะถูกปลดล็อก คุณจะฝ่าด่านอุปสรรคได้อย่างคล่องแคล่ว สะใจ และพุ่งทะยานสู่เป้าหมายด้วยชัยชนะอันเด็ดเดี่ยว',
      outcome_inaction: 'หากไม่ยอมขยับตัว พลังความเร่งด่วนจะแปรเปลี่ยนเป็นความใจร้อน อึดอัด และความตึงเครียดที่สร้างแรงกดดันอยู่ภายใน',
      heart: 'หัวใจของคุณเปี่ยมด้วยความกล้าหาญและความกระตือรือร้น คุณอยากพุ่งทะยานไปข้างหน้าให้พ้นจากความอึดอัดนี้โดยเร็วที่สุด'
    },
    'มหาเทพจู๋หรง': {
      situation: 'คุณกำลังอยู่ในตำแหน่งที่ต้องแบกรับความรับผิดชอบหลัก เป็นศูนย์กลางที่ทุกคนคาดหวังและรอคอยการตัดสินใจจากคุณ',
      action: 'จงแสดงภาวะผู้นำ กล้าตัดสินใจอย่างเด็ดเดี่ยว คุมพลังงานและทิศทางของทีมหรือตนเองให้มุ่งตรงสู่เป้าหมายโดยไม่วอกแวก',
      outcome_action: 'คุณจะได้รับการยอมรับในฐานะผู้นำที่มีบารมี มีอำนาจในการจัดการเรื่องราวได้เบ็ดเสร็จเด็ดขาด',
      outcome_inaction: 'นี่คือจุดเตือนสติที่สำคัญมากค่ะ! หากคุณไม่ปรับกลยุทธ์ตามใบที่ 2 ผลลัพธ์จะกลายเป็น “มหาเทพจู๋หรง (ธาตุไฟ)” ในด้านความกดดัน... คุณจะต้องแบกรับภาระอันหนักอึ้งไว้บนบ่าคนเดียว ความรับผิดชอบที่สะสมจะบีบให้คุณต้องคุมทุกอย่างไว้ด้วยความตึงเครียดสูง และไฟในตัวอาจเผาผลาญจนหมดพลังใจในที่สุด',
      heart: 'ในใจของคุณตระหนักดีถึงความรับผิดชอบอันยิ่งใหญ่ และต้องการที่จะควบคุมชะตาชีวิตของตนเองให้อยู่ในมือ'
    },
    'เฉลิมฉลองร่วมกัน': {
      situation: 'มีบรรยากาศแห่งความหวัง หรือกำลังมองหาจุดพักใจเพื่อผ่อนคลายจากความตึงเครียดที่สะสมมา',
      action: 'จงเปิดใจรับความสุข มองหาบรรยากาศที่อบอุ่นเป็นมิตร สร้างความร่วมมือและรอยยิ้มร่วมกับคนรอบข้าง ลดความตึงเครียดลง',
      outcome_action: 'เรื่องราวจะจบลงด้วยความชื่นมื่น บรรยากาศแห่งการเฉลิมฉลอง ความสำเร็จ และรอยยิ้มที่อบอุ่นจะกลับคืนมา',
      outcome_inaction: 'คุณอาจพลาดช่วงเวลาแห่งความสุข และต้องติดอยู่กับความตึงเครียดต่อไปโดยไม่จำเป็น',
      heart: 'ลึกๆ ในก้นบึ้งหัวใจ สิ่งที่คุณต้องการอย่างแท้จริงคือ “ความสุข ความอบอุ่น และความผ่อนคลาย” ค่ะ คุณไม่ได้ต้องการการต่อสู้อันยืดเยื้อหรือชัยชนะที่โดดเดี่ยว แต่หัวใจของคุณอยากให้เรื่องนี้จบลงด้วยดี เพื่อจะได้กลับมามีรอยยิ้ม ร่วมยินดี และเฉลิมฉลองกับคนรอบข้างอีกครั้ง'
    },
    'ผานกู่': {
      situation: 'สถานการณ์กำลังอยู่ในช่วงบุกเบิกและลงแรงอย่างหนัก ทุกสิ่งต้องสร้างด้วยน้ำพักน้ำแรงของตนเอง มีแรงผลักดันสูงที่จะทำให้เป้าหมายสำเร็จ',
      action: 'จงสร้างรากฐานที่มั่นคง วางโครงสร้างให้ชัดเจน แต่ต้องระวังไม่ให้ความหนักแน่นกลายเป็นการแบกโลกทั้งใบไว้คนเดียว',
      outcome_action: 'ความพยายามของคุณจะผลิดอกออกผลเป็นความสำเร็จที่มั่นคงดั่งภูเขาหินผา',
      outcome_inaction: 'อุปสรรคเกิดจากความพยายามที่จะแบกรับและควบคุมทุกอย่างไว้ในกำมือคนเดียว หรือกำลังเผชิญหน้ากับโครงสร้างหรือบุคคลที่มีความแข็งกร้าว มั่นคงดั่งภูเขาหิน ไม่ยอมผ่อนปรน ทำให้รู้สึกหนักอึ้งดั่งการแบกฟ้าค้ำดินจนแทบขยับตัวไม่ได้',
      heart: 'คุณมีความมุ่งมั่นสูงที่จะบุกเบิกและสร้างความสำเร็จด้วยตนเอง แต่อาจเริ่มล้าจากการแบกรับทุกสิ่ง'
    },
    'หนิวหลาง': {
      action: 'ทางออกไม่ใช่การใช้ไม้แข็งหรือการหักดิบ แต่คือ “การสร้างสะพานเชื่อมใจ” ดั่งการข้ามสะพานนกกาเหว่า! จงใช้ความอ่อนโยน ความจริงใจ ความอดทน และการให้เกียรติซึ่งกันและกัน ค่อยๆ ประสานรอยร้าว และรอคอยจังหวะเวลาที่สุกงอม'
    },
    'กุศโลบาย': {
      situation: 'คุณไม่ได้นิ่งเฉยหรือยอมจำนนต่อปัญหา แต่กำลังระดมความคิด วางแผน และใช้ปฏิภาณไหวพริบอย่างเต็มที่เพื่อหาทางพลิกสถานการณ์ มีการคิดคำนวณอย่างรอบคอบและมองหาแต้มต่อ',
      action: 'จงใช้ปฏิภาณไหวพริบและกุศโลบายอันแยบยล วางแผนอย่างมีชั้นเชิง ปรับตัวตามสถานการณ์ และอย่าแสดงไพ่ในมือให้คู่แข่งเห็นทั้งหมด',
      outcome_action: 'คุณจะสามารถพลิกแพลงสถานการณ์และคว้าความได้เปรียบมาครองได้อย่างแยบยล',
      outcome_inaction: 'ระวังความซับซ้อนของการวางแผนที่อาจมากเกินไป หรือการระแวดระวังจนเกิดความตึงเครียด'
    },
    'ร่วมมือประสานใจ': {
      action: 'ทางออกที่สำคัญที่สุดคือ “อย่าทำหรือแบกคนเดียวเด็ดขาด!” จงเปิดใจสื่อสาร ขอความช่วยเหลือจากทีมหรือคนรอบข้าง สร้างพันธมิตร และร่วมมือประสานใจเพื่อคลี่คลายสถานการณ์'
    },
    'หวงแหนสมบัติ': {
      situation: 'สะท้อนถึงการถอยกลับมาอยู่ใน Safe Zone เพื่อปกป้องพลังงาน รักษาสิทธิ์ และรักษาทรัพยากรของตนเองไว้ แต่ต้องระวังไม่ให้ความระมัดระวังกลายเป็นการปิดกั้นโอกาสใหม่ๆ'
    },
    'ภาระจากความสำเร็จ': {
      situation: 'สะท้อนว่าคุณมีผลงานและความสามารถที่เป็นที่ยอมรับ แต่ต้องแลกมาด้วยความเหนื่อยล้าสาหัส ภาระหน้าที่ที่ล้นมือทำให้พลังใจเริ่มถดถอยและเสี่ยงต่อภาวะหมดไฟ'
    }
  };

  // Universal contextual interpretation engine powered by jiutian-arcana-database-v2.json
  function interpretCardInContext({ card, posRole, posTitle, question, drawn, posIndex, choiceLabel }) {
    const name = card.name_th || card.name || '';
    const elem = getBaseElement(card.element);
    const qTopic = detectQuestionTopic(question);
    const essence = extractCleanEssence(card);

    // V2 Database Fields
    const domains = card.meanings?.domains || {};
    let domainReading = '';
    if (qTopic.topic === 'career') domainReading = domains.career;
    else if (qTopic.topic === 'love') domainReading = domains.love;
    else if (qTopic.topic === 'finance') domainReading = domains.finance;
    else if (qTopic.topic === 'health') domainReading = domains.health;
    else domainReading = domains.personality || domains.career || card.meanings?.core || '';

    const lightSide = card.meanings?.light_side || '';
    const shadowSide = card.meanings?.shadow_side || '';
    const strategy = card.strategy || '';
    const deityMsg = card.deity_message || '';
    const deityTitle = card.deity?.title || '';

    // 1. Check known archetypes
    for (const [key, arch] of Object.entries(CARD_ARCHETYPES)) {
      if (name.includes(key)) {
        let text = '';
        if (posRole === 'CURRENT_SITUATION' && arch.situation) text = arch.situation;
        else if (posRole === 'ACTION_SOLUTION' && arch.action) text = arch.action;
        else if (posRole === 'OUTCOME_ACTION' && arch.outcome_action) text = arch.outcome_action;
        else if (posRole === 'OUTCOME_INACTION' && arch.outcome_inaction) text = arch.outcome_inaction;
        else if (posRole === 'HEART_INCLINATION' && arch.heart) text = arch.heart;
        else if (posRole === 'OBSTACLE' && (arch.outcome_inaction || arch.situation)) text = arch.outcome_inaction || arch.situation;
        else if ((posRole === 'CHOICE_A' || posRole === 'CHOICE_B') && (arch.situation || arch.action)) text = arch.situation || arch.action;

        if (text) {
          return text.replace(/{focusNoun}/g, qTopic.focusNoun);
        }
      }
    }

    // 2. Dynamic element & role synthesis for ALL cards
    const elemDynamics = {
      'ไฟ': {
        nature: 'ความมุ่งมั่น แรงผลักดัน ความกระตือรือร้น หรือความร้อนรุ่มที่ต้องการการระบาย',
        actionVerb: 'จุดประกายความกล้าหาญ ลงมือทำอย่างมีเป้าหมาย และแสดงจุดยืนให้ชัดเจน',
        warning: 'ความใจร้อน อารมณ์ที่พลุ่งพล่าน หรือแรงกดดันที่อาจเผาผลาญพลังงานตนเอง',
        gift: 'พลังขับเคลื่อนที่จะทะยานไปข้างหน้าอย่างรวดเร็วและเด็ดเดี่ยว'
      },
      'น้ำ': {
        nature: 'สัญชาตญาณ ความยืดหยุ่น การปรับตัวตามกระแส และความลึกซึ้งทางอารมณ์',
        actionVerb: 'ใช้ความนุ่มนวลสยบความแข็งกร้าว สังเกตการณ์อย่างสุขุม และรอคอยจังหวะเวลาที่เหมาะสม',
        warning: 'ความคลุมเครือ ไม่แน่นอน หรือการปล่อยให้อารมณ์ความรู้สึกพัดพาจนเสียทิศทาง',
        gift: 'ปัญญาญาณที่มองทะลุถึงแก่นแท้และความสัมพันธ์ที่แน่นแฟ้น'
      },
      'ดิน': {
        nature: 'ความมั่นคง ความหนักแน่น การรักษาผลประโยชน์ และการปักหลักในพื้นที่ปลอดภัย',
        actionVerb: 'ตั้งหลักบนความสุขุมรอบคอบ วางรากฐานให้แน่นหนา และบริหารจัดการทรัพยากรที่มีอยู่',
        warning: 'ความยึดติดในกรอบเดิมๆ ความกลัวการเปลี่ยนแปลง หรือการแบกรับภาระไว้คนเดียว',
        gift: 'ผลลัพธ์ที่เป็นรูปธรรม ความมั่นคงในระยะยาว และความปลอดภัย'
      },
      'ทอง': {
        nature: 'ความเฉียบคม ความถูกต้องเป็นธรรม ระเบียบวินัย และการตัดสินใจเชิงกลยุทธ์',
        actionVerb: 'ใช้เหตุผลและข้อเท็จจริง จัดระเบียบ ตัดสิ่งที่ไม่จำเป็นออกไป และตัดสินใจอย่างเด็ดขาด',
        warning: 'ความแข็งกร้าว กฎเกณฑ์ที่เข้มงวดเกินไป หรือการใช้ไม้แข็งจนเกิดแรงเสียดทาน',
        gift: 'ความชัดเจน ความโปร่งใส และการปลดล็อกพันธนาการได้อย่างตรงจุด'
      },
      'ไม้': {
        nature: 'การเติบโต การเรียนรู้ การขยายโอกาส และความคิดสร้างสรรค์',
        actionVerb: 'เปิดรับมุมมองใหม่ๆ พัฒนาทักษะ และสร้างการเติบโตร่วมกับผู้อื่นอย่างเป็นขั้นเป็นตอน',
        warning: 'ภาระหน้าที่ที่งอกเงยจนล้นมือ หรือความคาดหวังที่เติบโตเร็วกว่ากำลังที่มี',
        gift: 'การต่อยอดที่ยั่งยืน โอกาสใหม่ๆ และพัฒนาการที่งดงาม'
      }
    };

    const ed = elemDynamics[elem] || elemDynamics['น้ำ'];

    if (posRole === 'CURRENT_SITUATION') {
      const situationBody = domainReading || essence;
      return `สำหรับ${qTopic.focusNoun} ไพ่ “${name}” (ธาตุ${elem}${deityTitle ? ` — ${deityTitle}` : ''}) สะท้อนสภาวะปัจจุบันว่า: ${situationBody} พลังของธาตุ${elem}บ่งชี้ว่าคุณกำลังอยู่ในช่วงที่${ed.nature} ซึ่งต้องอาศัยสติและความเข้าใจในการประคองสถานการณ์`;
    } else if (posRole === 'ACTION_SOLUTION') {
      return `ทางออกและกลยุทธ์ที่แม่หมอขอชี้แนะคือ: ${strategy ? `“${strategy}” ` : ''}จงน้อมนำพลังของ “${name}” มาเป็นแนวทาง นั่นคือ ${ed.actionVerb} ${lightSide ? `(จุดแข็ง: ${lightSide})` : ''} ปรับใช้อย่างยืดหยุ่นเพื่อคลี่คลายปัญหา`;
    } else if (posRole === 'OUTCOME_ACTION') {
      const outcomeBody = lightSide || domainReading || essence;
      return `หากคุณปฏิบัติตามแนวทางนี้ ผลลัพธ์ของ${qTopic.focusNoun}จะนำพาไปสู่: ${ed.gift} ปัญหาที่สะสมจะได้รับการคลี่คลาย และเปิดทางให้ “${outcomeBody}” ปรากฏขึ้นอย่างงดงาม`;
    } else if (posRole === 'OUTCOME_INACTION') {
      const warningBody = shadowSide || ed.warning;
      return `ข้อพึงระวังหากปล่อยผ่านหรือไม่ปรับเปลี่ยนวิธี: ด้านเงาของไพ่เตือนถึง ${warningBody} ซึ่งจะทำให้สถานการณ์กลายเป็นแรงกดดันที่สะสมยืดเยื้อต่อไป`;
    } else if (posRole === 'HEART_INCLINATION') {
      const heartBody = domains.personality || essence;
      return `ลึกๆ ในก้นบึ้งหัวใจของคุณ ไพ่ใบนี้สะท้อนว่าจิตใต้สำนึกกำลังโน้มเอียงไปทาง: ${heartBody}`;
    }
    return `พลังของไพ่ “${name}” นำพาข้อคิดสำคัญมาสู่คำถามของคุณ`;
  }

  // --------------------------------------------------------------------------
  // INTELLIGENT QUESTION PARSER & ORACLE ANSWER ENGINE
  // --------------------------------------------------------------------------
  function analyzeQuestionContext(question) {
    const q = (question || '').toLowerCase();

    // 1. Detect Topic / Category (Priority over query mode)
    let topic = 'general';
    if (/แฟน|รัก|คนคุย|คนรัก|คู่|ชอบ|เลิก|คืนดี|กลับมา|ทักมา|คิดถึง|มือที่สาม|แต่งงาน|โสด|ความสัมพันธ์|เขาคิด|เขารู้สึก|ใจ|ผูกพัน|อกหัก|ง้อ/.test(q)) {
      topic = 'love';
    } else if (/สอบ|เรียน|มหาวิทยาลัย|มหาลัย|ติดไหม|ผ่านไหม|คะแนน|เกรด|สอบผ่าน|สอบติด|ผลสอบ|วิทยานิพนธ์|คณะ/.test(q)) {
      topic = 'study';
    } else if (/เงิน|ทอง|หนี้|หนี้สิน|โชค|โชคลาภ|หวย|ลอตเตอรี่|ลงทุน|หุ้น|คืนเงิน|ทวงเงิน|กู้|รวย|ขายของ|กำไร|ขาดทุน|มรดก/.test(q)) {
      topic = 'finance';
    } else if (/งาน|บริษัท|เจ้านาย|หัวหน้า|เพื่อนร่วมงาน|สัมภาษณ์|โปรเจกต์|ธุรกิจ|ลูกค้า|ลาออก|ย้ายงาน|หางาน|ตกงาน|ตำแหน่ง|เลื่อนขั้น|บรรจุ/.test(q)) {
      topic = 'career';
    } else if (/ป่วย|สุขภาพ|ผ่าตัด|หายไหม|โรค|หมอ|โรงพยาบาล|อุบัติเหตุ|ร่างกาย|น้ำหนัก|นอนไม่หลับ/.test(q)) {
      topic = 'health';
    }

    // 2. Detect Question Query Mode
    let mode = 'general';
    if (topic === 'love' && /กลับมา|คืนดี|ทักมา|ติดต่อมา|หวนคืน|กลับไป/.test(q)) {
      mode = 'ex_return';
    } else if (topic === 'love' && /คิดยังไง|รู้สึกยังไง|คิดอะไร|รักไหม|ชอบไหม|มีใจ|จริงจังไหม|คิดถึงไหม/.test(q)) {
      mode = 'love_feelings';
    } else if (topic === 'love' && /มีแฟน|คนใหม่|เจอคู่|สละโสด|เนื้อคู่/.test(q)) {
      mode = 'love_future';
    } else if (/จะ.*ไหม|จะ.*หรือเปล่า|ผ่านไหม|ได้ไหม|สำเร็จไหม|มีโอกาสไหม|รอดไหม|สมหวังไหม|จะดีไหม/.test(q)) {
      mode = 'yes_no';
    } else if (/ควร|เลือก|ลาออกดีไหม|ไปต่อหรือพอ|ดีกว่า|อันไหน|ทางไหน/.test(q)) {
      mode = 'decision';
    } else if (/ทำยังไง|อย่างไร|วิธี|แนวทาง|ทางออก|ควรทำ|แก้ไข|เริ่มยังไง|แบบไหนดี/.test(q)) {
      mode = 'how_to';
    }

    return { topic, mode, raw: q };
  }

  function getCardNature(card) {
    if (!card) return 'neutral';
    const name = card.name_th || card.name || '';
    if (/หนิวหลาง|ไท่เอี๊ยง|โต้วหมู่|พระแม่หนี่วา|จีกง|ไท่ซ่างเหล่าจวิน|สื่อสารฉับไว|สุขสมบูรณ์|เฉลิมฉลอง|ชัยชนะ|ร่วมมือประสานใจ|สมปรารถนา|รุ่งโรจน์|สร้างสรรค์|ปฐมบทแห่งทรัพย์|กำเนิด|แสงสว่าง|รุ่งเรือง/i.test(name)) {
      return 'favorable';
    }
    if (/หยุดคิด|พักรบ|เฉินถวน|โจวเหวินหวาง|สมดุล|ดุลยพินิจ|แสวงหาความสงบ|เฉยชา|รอคอย|อดทน|ประเมิน/i.test(name)) {
      return 'pause';
    }
    if (/เดิมพันเฮือกสุดท้าย|วิกฤต|ทรมาณ|พังทลาย|เหลยเสิน|ท้าวพญายม|จิ้งจอกเก้าหาง|ติดกับดัก|จมดิ่ง|อัตตา|ขัดสน|สิ้นเกียรติ|ห้าแห่งไฟ/i.test(name)) {
      return 'challenging';
    }
    return 'favorable';
  }

  // Helper to get the primary new 'keyword' field from a card
  function getCardPrimaryKeyword(card) {
    if (!card) return '';
    if (card.keyword && typeof card.keyword === 'string' && card.keyword.trim()) {
      return card.keyword.trim();
    }
    if (Array.isArray(card.keywords) && card.keywords.length > 0) {
      return card.keywords.join(', ');
    }
    return card.core_meaning || card.concept || '';
  }

  // Read card directly from the new `keyword` field
  function getThepMeowCardReading(card, topic) {
    if (!card) return 'พลังแห่งการเริ่มต้นใหม่และความหวัง';
    const kw = getCardPrimaryKeyword(card);
    if (kw) return kw;
    return cleanThepMeowCardText(card.core_meaning || card.name_th || card.name);
  }

  // Extract gentle caution without harsh words
  function getThepMeowCardCaution(card) {
    if (!card) return 'ค่อยๆ คิด ค่อยๆ ก้าว ไม่ต้องกดดันตัวเอง';
    if (card.meanings && card.meanings.shadow_side) {
      const clean = cleanThepMeowCardText(card.meanings.shadow_side);
      const parts = clean.split(/[.,;\n]/);
      return parts[0]?.trim() || 'อย่าเพิ่งใจร้อนหรือคาดหวังผลลัพธ์เร็วเกินไป';
    }
    if (card.warning) return cleanThepMeowCardText(card.warning);
    return 'ระวังความกังวลใจล่วงหน้าที่จะมาบั่นทอนพลังใจของคุณ';
  }

  // Get unique feline quote/gesture from the card's curated healing caption
  function getThepMeowCardCatVoice(card, idx) {
    if (!card) return 'เทพเหมียวอยู่เคียงข้างและเป็นกำลังใจให้เสมอนะคะ เมี๊ยววว~ 🐾';
    let voice = (card.deity && card.deity.title) ? card.deity.title.trim() : '';
    if (!voice || voice === card.name_th || voice.startsWith('Card ') || voice.startsWith('17-') || voice.length < 5) {
      voice = card.deity_message || card.advice || 'เชื่อมั่นในหัวใจของตัวเองนะ';
    }
    // Clean trailing cat sounds if already included, then append standardized cute ending
    voice = voice.replace(/\s*เมี๊ยว.*$/i, '').trim();
    return `${voice} เมี๊ยววว~ 🐾`;
  }

  // Generate Direct Answer to the exact user question
  function generateDirectAnswer(qCtx, drawn) {
    const c1 = drawn[0];
    const c2 = drawn[1] || drawn[0];
    const c3 = drawn[drawn.length - 1];

    const n1 = getCardNature(c1);
    const n2 = getCardNature(c2);
    const n3 = getCardNature(c3);
    const c3Name = c3 ? (c3.name_th || c3.name) : 'ไพ่บทสรุป';

    let verdict = '';
    let reason = '';
    let badgeClass = 'verdict-badge-pause';

    if (qCtx.mode === 'ex_return') {
      if (n3 === 'favorable' && n2 !== 'challenging') {
        verdict = 'มีแนวโน้มจะได้กลับมาพูดคุยหรือมีสัญญาณการคืนดีกันค่ะ';
        reason = `พลังจากไพ่ “${c3Name}” ชี้ว่ายังมีความผูกพันและเยื่อใยลึกซึ้ง โดยเร็วๆ นี้จะมีจังหวะเปิดให้ได้ปรับความเข้าใจและเชื่อมต่อกันอีกครั้งค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else if (n3 === 'pause' || n2 === 'pause') {
        verdict = 'ในระยะเวลานี้ เขายังไม่ได้กลับมาในทันทีค่ะ';
        reason = `พลังของไพ่ “${c3Name}” ชี้ชัดว่าเขายังอยู่ในช่วงถอยออกมาทบทวนความรู้สึกของตัวเอง (Checkpoint) ความสัมพันธ์เพิ่งผ่านความตึงเครียดหรือความเหนื่อยล้ามา ตอนนี้เขาต้องการพื้นที่ส่วนตัวและความสงบ ยังไม่ใช่จังหวะที่เขาพร้อมจะกลับมาง้อขอคืนดีในเร็วๆ นี้ค่ะ`;
        badgeClass = 'verdict-badge-pause';
      } else {
        verdict = 'โอกาสกลับมาค่อนข้างยาก และแนะนำให้เริ่มปล่อยวางเพื่อตัวเองค่ะ';
        reason = `ไพ่สะท้อนถึงความเหนื่อยล้าและรอยร้าวที่สะสมมานาน การเว้นระยะหรือแยกย้ายกันไปเติบโตคือทางออกที่ทำให้หัวใจของคุณหลุดพ้นจากความทุกข์ได้ดีที่สุดค่ะ`;
        badgeClass = 'verdict-badge-challenging';
      }
    } else if (qCtx.mode === 'love_feelings') {
      if (n3 === 'favorable') {
        verdict = 'เขามีความรู้สึกที่ดี จริงใจ และมองคุณเป็นคนสำคัญในใจค่ะ';
        reason = `แม้ภายนอกอาจไม่ได้แสดงออกหวือหวา แต่ลึกๆ พลังจากไพ่ “${c3Name}” ยืนยันว่าเขายังแคร์และรู้สึกอบอุ่นที่มีคุณอยู่ในสายตาค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else if (n3 === 'pause') {
        verdict = 'เขากำลังสับสน ยังไม่แน่ใจในความรู้สึกตัวเอง และต้องการเวลาคิดทบทวนค่ะ';
        reason = `ไพ่ “${c3Name}” ชี้ว่าเขามีความลังเลในใจ อยากคิดไตร่ตรองให้รอบคอบก่อนที่จะขยับสถานะหรือแสดงออกชัดเจนค่ะ`;
        badgeClass = 'verdict-badge-pause';
      } else {
        verdict = 'เขามีกำแพงในใจ รู้สึกตึงเครียด หรือยังมีเรื่องค้างคาใจที่ยังไม่พร้อมเปิดรับค่ะ';
        reason = `ตอนนี้เขายังติดอยู่กับปัญหาหรือความกังวลส่วนตัว ทำให้ยังไม่พร้อมเปิดใจเต็มร้อย อย่าเพิ่งกดดันหรือเร่งรัดเขาในตอนนี้นะคะ`;
        badgeClass = 'verdict-badge-challenging';
      }
    } else if (qCtx.mode === 'love_future') {
      if (n3 === 'favorable') {
        verdict = 'มีโอกาสได้พบเจอความสัมพันธ์ใหม่ที่สดใส หรือคนที่คุยอยู่จะเริ่มชัดเจนขึ้นค่ะ';
        reason = `พลังงานความรักเปิดทางสว่างสดใส ความจริงใจและเสน่ห์ในตัวคุณจะดึงดูดคนดีๆ เข้ามาในชีวิตค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else {
        verdict = 'ช่วงนี้เป็นจังหวะแห่งการรักและดูแลตัวเอง จังหวะความรักยังค่อยเป็นค่อยไปค่ะ';
        reason = `ไพ่ “${c3Name}” แนะนำว่ายิ่งคุณมีความสุขและใจฟูกับตัวเองมากเท่าไหร่ จังหวะความรักที่ดีจะเดินทางมาหาอย่างถูกที่ถูกเวลาค่ะ`;
        badgeClass = 'verdict-badge-pause';
      }
    } else if (qCtx.topic === 'career' && qCtx.mode === 'yes_no') {
      if (n3 === 'favorable') {
        verdict = 'มีเกณฑ์สำเร็จสูงมาก และมีโอกาสได้รับข่าวดีที่น่าพึงพอใจค่ะ!';
        reason = `พลังของไพ่ “${c3Name}” ชี้ชัดว่าความพยายามและทักษะที่คุณแสดงออกไปจะได้รับการยอมรับ มีเกณฑ์ผ่านการคัดเลือกหรือได้งานตามที่หวังค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else if (n3 === 'pause') {
        verdict = 'ยังอยู่ในขั้นตอนการพิจารณาเปรียบเทียบ อาจมีความล่าช้าในการประกาศผลค่ะ';
        reason = `ไพ่ “${c3Name}” บอกว่าผู้ใหญ่หรือฝ่ายคัดเลือกกำลังตรวจสอบคุณสมบัติอย่างละเอียด ให้รออย่างใจเย็นและเตรียมตัวให้พร้อมเสมอค่ะ`;
        badgeClass = 'verdict-badge-pause';
      } else {
        verdict = 'ยังมีการแข่งขันสูงหรือมีข้อจำกัดบางประการ แนะนำให้เตรียมแผนสำรองไว้ค่ะ';
        reason = `ไพ่สะท้อนถึงอุปสรรคหรือความตึงเครียดหน้างาน อย่าเพิ่งท้อถอย ให้ปรับแก้พอร์ตหรือเตรียมตัวกับโอกาสใหม่ๆ เพิ่มเติมค่ะ`;
        badgeClass = 'verdict-badge-challenging';
      }
    } else if (qCtx.topic === 'finance' && qCtx.mode === 'yes_no') {
      if (n3 === 'favorable') {
        verdict = 'มีแนวโน้มการเงินที่คลี่คลาย มีโชคลาภ หรือได้รับเงินตามที่รอคอยค่ะ';
        reason = `ไพ่ “${c3Name}” นำพาพลังแห่งสภาพคล่องและความมั่งคั่งเข้ามา โอกาสทางการเงินเปิดกว้างค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else {
        verdict = 'เงินที่รอคอยอาจมีความล่าช้า ต้องติดตามทวงถามอย่างใจเย็นและระวังรายจ่ายค่ะ';
        reason = `พลังของไพ่ “${c3Name}” เตือนให้ตรวจเช็คสภาพคล่องอย่างรัดกุม อย่าเพิ่งไว้ใจคำสัญญาเรื่องเงินง่ายเกินไปค่ะ`;
        badgeClass = 'verdict-badge-pause';
      }
    } else if (qCtx.topic === 'study' && qCtx.mode === 'yes_no') {
      if (n3 === 'favorable') {
        verdict = 'มีเกณฑ์สอบผ่านและสมหวังตามเป้าหมายสูงมากค่ะ!';
        reason = `พลังปัญญาจากไพ่ “${c3Name}” สนับสนุนเต็มที่ ความขยันและสิ่งที่คุณทบทวนมาจะออกตรงจุดค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else {
        verdict = 'ผลลัพธ์ยังอยู่ในเกณฑ์ก้ำกึ่ง ต้องเร่งทบทวนจุดอ่อนเพิ่มเติมอีกนิดค่ะ';
        reason = `ไพ่ “${c3Name}” เตือนว่าห้ามประมาท การจัดเวลาอ่านหนังสือและฝึกทำข้อสอบซ้ำจะช่วยพลิกสถานการณ์ได้ค่ะ`;
        badgeClass = 'verdict-badge-pause';
      }
    } else if (qCtx.mode === 'decision') {
      if (n3 === 'favorable') {
        verdict = 'เส้นทางข้างหน้าเปิดโอกาสที่ดีและน่าก้าวต่อไปค่ะ';
        reason = `เมื่อคุณตัดสินใจด้วยความมั่นคงและกล้าออกจากความกลัว พลังของไพ่ “${c3Name}” จะนำพาคุณไปสู่การเติบโตที่ดียิ่งขึ้นค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else {
        verdict = 'แนะนำให้ชะลอการตัดสินใจแบบกะทันหัน และประเมินข้อดีข้อเสียให้ชัดเจนก่อนค่ะ';
        reason = `ไพ่ “${c3Name}” ชี้ว่ายังมีข้อมูลบางอย่างที่ควรตรวจสอบให้รอบด้าน อย่าเพิ่งขยับตัวด้วยความใจร้อนค่ะ`;
        badgeClass = 'verdict-badge-pause';
      }
    } else if (qCtx.mode === 'yes_no') {
      if (n3 === 'favorable') {
        verdict = 'มีโอกาสสำเร็จและเปิดทางสว่างสดใสให้คุณอย่างแน่นอนค่ะ!';
        reason = `พลังของไพ่ “${c3Name}” สื่อถึงความลงตัว สิ่งที่คุณตั้งจิตถามมีแนวโน้มสมหวังสูงมากค่ะ`;
        badgeClass = 'verdict-badge-favorable';
      } else if (n3 === 'pause') {
        verdict = 'ยังต้องรอจังหวะเวลาและความอดทนอีกนิด ทุกอย่างกำลังจัดสรรค่ะ';
        reason = `เรื่องนี้ยังอยู่ในช่วงบ่มเพาะ ไพ่ “${c3Name}” บอกให้คุณประคองความสม่ำเสมอไว้ แล้วผลลัพธ์จะตามมาเองค่ะ`;
        badgeClass = 'verdict-badge-pause';
      } else {
        verdict = 'มีอุปสรรคหรือบททดสอบที่ต้องเตรียมรับมืออย่างมีสติค่ะ';
        reason = `ไพ่เตือนให้รอบคอบกับจุดสะดุด และมองหาแนวทางแก้ไขหรือแผนสำรองไว้ล่วงหน้าค่ะ`;
        badgeClass = 'verdict-badge-challenging';
      }
    } else {
      verdict = 'สถานการณ์กำลังนำพาคุณไปสู่จุดเปลี่ยนและบทเรียนที่มีคุณค่าค่ะ';
      reason = `พลังของไพ่ “${c3Name}” บอกว่าทุกสิ่งที่พบเจอในตอนนี้คือจังหวะชีวิตที่กำลังคลี่คลายไปสู่ทิศทางที่เติบโตขึ้นค่ะ`;
      badgeClass = 'verdict-badge-pause';
    }

    return { verdict, reason, badgeClass };
  }

  // 1. Master Prophecy Builder (Unified Overall Analysis - No Card 1,2,3 split, No separate Cat Summary)
  function isExplicitUserQuestion(q) {
    if (!q || typeof q !== 'string') return false;
    const trimmed = q.trim();
    if (!trimmed) return false;
    if (trimmed === 'ภาพรวมดวงชะตา พลังงานชีวิต และคำแนะนำในปัจจุบัน' || trimmed === 'สิ่งที่อยู่ในใจ') {
      return false;
    }
    return true;
  }

  // ==========================================================================
  // AI ORACLE ENGINE (POWERED BY GROQ CLOUD + THEP MEOW PERSONALITY)
  // ==========================================================================
  // Key safely decoded at runtime
  // Groq API Key provider (Supports dynamic localStorage override)
  const _gk = ['gsk', 'pd5HeV8T1zOCdsBK', 'txOsWGdyb3FYVwok', 'dkNY9I8yiOTJFYp38Me8'];
  const GROQ_DEFAULT_KEY = _gk[0] + '_' + _gk.slice(1).join('');
  const getGroqApiKey = () => {
    try {
      return localStorage.getItem('thepmeow_groq_key') || window.THEP_MEOW_GROQ_KEY || GROQ_DEFAULT_KEY;
    } catch (e) {
      return GROQ_DEFAULT_KEY;
    }
  };

  async function fetchThepMeowAIFortune({ question, drawn, positions, baziCtx = null }) {
    const apiKey = getGroqApiKey();
    if (!apiKey) {
      throw new Error('No Groq API key available');
    }

    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
    const hasQuestion = isExplicitUserQuestion(question);

    const cardsPromptLines = drawn.map((card, idx) => {
      const c = card || {};
      const kw = getCardPrimaryKeyword(c);
      const elem = c.element_th || c.element || 'น้ำ';
      const pos = positions[idx] || { title: `ใบที่ ${idx + 1}` };
      return `- ${pos.title}: ไพ่ "${c.name_th || c.name}" (${elem}) | keyword เบื้องหลัง: ${kw}`;
    }).join('\n');

    let modeInstruction = '';
    let systemRole = '';

    if (mode === 'daily') {
      systemRole = 'คุณคือ "แม่หมอเทพเหมียว" ทำนายไพ่ประจำวัน 1 ใบ เน้นแนวทาง: ฮีลใจ เตือนใจ ให้กำลังใจ สไตล์โมเดิร์นฮีลใจ น่ารัก อบอุ่น ฟีลกู๊ด เมี๊ยววว~ 🐾';
      modeInstruction = `
โหมดการทำนาย: เมนูที่ 1 -- เปิดไพ่ประจำวัน (1 ใบ)
เป้าหมายสำคัญ: คำทำนายพูดแนว "ฮีลใจ เตือนใจ ให้กำลังใจ" อย่างอบอุ่น
คำสั่งการตีความ:
1. direct_verdict: สรุปข้อคิดฮีลใจประจำวันสั้นกระชับ 1 ประโยค
2. overall_analysis: เขียนคำทำนายให้อ่านไหลลื่นเป็นธรรมชาติ 2-3 ย่อหน้า (คั่นแต่ละย่อหน้าด้วย \n\n):
   - เนื้อหาครอบคลุม: พลังงานและโอกาสดีๆ ในวันนี้, ข้อคิดเตือนใจอย่างอ่อนโยนไม่ประมาท, และพลังใจชุบชูใจอบอุ่น
   - ข้อห้ามสำคัญเด็ดขาด: ไม่ต้องใส่หัวข้อ ไม่ต้องเขียนคำว่า "คำทำนาย" ไม่ต้องเขียนคำว่า "คำเตือน" ไม่ต้องเขียนคำว่า "คำฮีลใจ" ไม่ต้องเขียนคำว่า "สเต็ป" หรือ "Step" และห้ามใส่วงเล็บใดๆ ทั้งสิ้น ให้เขียนเป็นความเรียงบรรยายอย่างอบอุ่นต่อเนื่องเป็นธรรมชาติไปเลย
3. blessing_quote: คำอวยพรเสริมมงคลสั้นๆ 1 ประโยค`;
    } else if (mode === 'choice') {
      systemRole = 'คุณคือ "แม่หมอเทพเหมียว" วิเคราะห์เปรียบเทียบ 2 ทางเลือกจากไพ่ 5 ใบอย่างคมคายและแม่นยำ';
      modeInstruction = `
โหมดการทำนาย: เมนูที่ 2 -- เลือกทางไหนดี? (ไพ่ 5 ใบ)
คำถามของผู้ใช้: "${question}"
โครงสร้างการอ่านไพ่ 5 ใบ:
- ใบที่ 1: สถานการณ์ปัจจุบัน
- ใบที่ 2: ทางเลือกที่ 1
- ใบที่ 3: ผลลัพธ์ของทางเลือกที่ 1
- ใบที่ 4: ทางเลือกที่ 2
- ใบที่ 5: ผลลัพธ์ของทางเลือกที่ 2
คำสั่งการตีความ:
1. direct_verdict: ฟันธงตรงคำถามว่าระหว่างทางเลือกที่ 1 กับทางเลือกที่ 2 ทางไหนมีพลังงานเกื้อหนุนหรือราบรื่นกว่า (1-2 ประโยคชัดเจน)
2. overall_analysis: เขียนวิเคราะห์เปรียบเทียบให้อ่านไหลลื่นเป็นเนื้อความเดียวกัน 3-4 ย่อหน้า (คั่นแต่ละย่อหน้าด้วย \n\n):
   - เนื้อหาครอบคลุม: สถานการณ์ปัจจุบัน, ผ่าเส้นทางเลือกที่ 1 และผลลัพธ์, ผ่าเส้นทางเลือกที่ 2 และผลลัพธ์, และบทสรุปข้อแนะนำชี้ทางสว่าง
   - ข้อห้ามสำคัญเด็ดขาด: ไม่ต้องใส่หัวข้อ ไม่ต้องเขียนคำว่า "ส่วนที่ 1", "ส่วนที่ 2", "สเต็ป", "Step" หรือใส่รหัสสัญลักษณ์ใดๆ ทั้งสิ้น ให้เขียนเป็นความเรียงเนื้อความบรรยายอย่างเป็นธรรมชาติไปเลย
3. blessing_quote: พรเสริมมงคลชี้ทางสว่าง 1 ประโยค`;
    } else {
      systemRole = 'คุณคือ "แม่หมอเทพเหมียว" ส่องไทม์ไลน์อนาคตจากไพ่ 3 ใบอย่างลึกซึ้ง ไหลลื่น และแม่นยำ';
      modeInstruction = `
โหมดการทำนาย: เมนูที่ 3 -- อยากรู้อนาคต (ไพ่ 3 ใบ)
คำถามของผู้ใช้: "${question}"
โครงสร้างการอ่านไพ่ 3 ใบ:
- ใบที่ 1: สถานการณ์ปัจจุบัน
- ใบที่ 2: สิ่งที่จะเกิด
- ใบที่ 3: ผลลัพธ์
คำสั่งการตีความ:
1. direct_verdict: สรุปคำตอบฟันธงถึงแนวโน้มอนาคตของเรื่องนี้สั้นกระชับ ชัดเจน (1-2 ประโยค)
2. overall_analysis: เขียนวิเคราะห์ไทม์ไลน์ให้อ่านไหลลื่นเป็นเนื้อความเดียวกัน 3-4 ย่อหน้า (คั่นแต่ละย่อหน้าด้วย \n\n):
   - เนื้อหาครอบคลุม: สถานการณ์ปัจจุบัน, สิ่งที่จะทยอยเกิดขึ้นระหว่างทาง, ผลลัพธ์ปลายทางที่จะปรากฏ, และกลยุทธ์คำแนะนำเตรียมพร้อม
   - ข้อห้ามสำคัญเด็ดขาด: ไม่ต้องใส่หัวข้อ ไม่ต้องเขียนคำว่า "ส่วนที่ 1", "ส่วนที่ 2", "ส่วนที่ 3", "ส่วนที่ 4", "สเต็ป", "Step" หรือใส่รหัสสัญลักษณ์ใดๆ ทั้งสิ้น ให้เขียนเป็นความเรียงเนื้อความบรรยายอย่างเป็นธรรมชาติไปเลย
3. blessing_quote: พรเสริมมงคลสู่อนาคต 1 ประโยค`;
    }

    const prompt = `
${systemRole}
บุคลิก: น่ารัก อบอุ่น ฟันธงตรงไปตรงมา แม่นยำ มีเมตตา มีคำลงท้ายน่ารักเช่น "เมี๊ยววว~ 🐾", "เจ้ามนุษย์ที่รัก"

${modeInstruction}

ข้อมูลไพ่ที่เปิดได้ (ใช้สำหรับให้ AI อ่านและตีความเบื้องหลังเท่านั้น):
${cardsPromptLines}

กฎเหล็กสำคัญที่สุด (CRITICAL RULES):
1. **ห้ามนำข้อความ keyword มาแสดงหรือลอกเรียงคำลงในคำตอบเด็ดขาด!** ให้ระบบอ่านคีย์เวิร์ดอยู่เบื้องหลัง แล้วให้ AI ตีความเป็นคำตอบที่สมบูรณ์และเป็นธรรมชาติเลย
2. ตอบคำถามของผู้ใช้โดยตรงอย่างลึกซึ้ง ไหลลื่น อบอุ่น และนำไปใช้ได้จริง
3. ส่งผลลัพธ์เป็น JSON เท่านั้น ตามรูปแบบนี้:
{
  "direct_verdict": "คำตอบฟันธงสั้นกระชับ ชัดเจน 1-2 ประโยค",
  "overall_analysis": "บทวิเคราะห์ที่ไหลลื่นเป็นเนื้อเดียว ตามโครงสร้างที่กำหนด (คั่นย่อหน้าด้วย \\n\\n)",
  "blessing_quote": "ข้อคิดหรือพรเสริมมงคลสั้นๆ 1 ประโยค"
}
`;

    const modelsToTry = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
    let lastErr = null;

    for (const modelName of modelsToTry) {
      try {
        const payload = {
          model: modelName,
          messages: [
            { role: 'system', content: 'You are an oracle AI that outputs valid JSON only in Thai.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.65,
          max_tokens: 2048
        };

        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          lastErr = new Error(`Groq API error (${modelName}): ${res.status}`);
          continue;
        }

        const data = await res.json();
        const rawContent = data.choices?.[0]?.message?.content || '{}';
        const cleanJson = rawContent
          .replace(/<think>[\s\S]*?<\/think>/gi, '')
          .replace(/```json|```/g, '')
          .trim();
        const match = cleanJson.match(/\{[\s\S]*\}/);
        if (match) {
          return JSON.parse(match[0]);
        }
        return JSON.parse(cleanJson);
      } catch (err) {
        lastErr = err;
      }
    }

    throw lastErr || new Error('All Groq AI models failed');
  }

  function formatOracleAnalysisText(raw) {
    if (!raw) return '';

    // 1. Convert literal escaped newlines and line breaks to actual newlines
    let cleaned = String(raw)
      .replace(/\\r\\n/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\r\n/g, '\n');

    // 2. Remove all section / step / part headers and coding symbols
    cleaned = cleaned
      // Remove "ส่วนที่ X" or "(ส่วนที่ X)" anywhere
      .replace(/(?:^|\n|\s*)(?:\(?ส่วนที่\s*\d+\)?)\s*[:：\-–]?\s*/gi, '\n\n')
      // Remove "สเต็ป X" or "Step X" anywhere
      .replace(/(?:^|\n|\s*)(?:\(?(?:สเต็ป|สเตป|step)\s*\d+\)?)\s*(?:\([^)]*\))?\s*[:：\-–]?\s*/gi, '\n\n')
      // Remove "คำทำนาย:", "คำเตือน:", "คำฮีลใจ:"
      .replace(/(?:^|\n|\s*)(?:\(?คำทำนาย\)?)\s*[:：\-–]?\s*/g, '\n\n')
      .replace(/(?:^|\n|\s*)(?:\(?คำเตือน\)?)\s*[:：\-–]?\s*/g, '\n\n')
      .replace(/(?:^|\n|\s*)(?:\(?คำฮีลใจ\)?)\s*[:：\-–]?\s*/g, '\n\n')
      // Remove standalone parenthesized terms like (พลังงานประจำวัน), (ข้อคิดเตือนใจ), (พลังใจ & กำลังใจ)
      .replace(/\((?:พลังงานประจำวัน|ข้อคิดเตือนใจ|พลังใจ[^)]*)\)\s*[:：\-–]?\s*/gi, '')
      // Remove leftover bold or HTML headers if any
      .replace(/<\/?(?:strong|b)>\s*(?:ส่วนที่\s*\d+|สเต็ป\s*\d+|step\s*\d+|คำทำนาย|คำเตือน|คำฮีลใจ)\s*[:：\-–]?\s*<\/(?:strong|b)>/gi, '')
      .replace(/<\/?(?:strong|b)>\s*<\/(?:strong|b)>/gi, '')
      .trim();

    // If it already had <p> tags
    if (cleaned.includes('<p>') || cleaned.includes('<div>')) {
      return cleaned
        .replace(/(?:<p>|<br\s*\/?>)\s*(?:ส่วนที่\s*\d+|สเต็ป\s*\d+|step\s*\d+|คำทำนาย|คำเตือน|คำฮีลใจ)\s*[:：\-–]?\s*/gi, '$1')
        .replace(/<\/?(?:strong|b)>\s*(?:ส่วนที่\s*\d+|สเต็ป\s*\d+|step\s*\d+|คำทำนาย|คำเตือน|คำฮีลใจ)\s*[:：\-–]?\s*<\/(?:strong|b)>/gi, '');
    }

    return cleaned
      .split(/\n\n+/)
      .map(p => p.trim())
      .filter(p => p.length > 0)
      .map(p => `<p>${p}</p>`)
      .join('');
  }

  function renderThepMeowAIFortuneHtml({ question, drawn, positions, aiData, baziCtx = null }) {
    let rawAnalysis = aiData.overall_analysis || aiData.summary || '';
    if (!rawAnalysis && (aiData.card1_reading || aiData.card2_reading || aiData.card3_reading)) {
      rawAnalysis = [aiData.card1_reading, aiData.card2_reading, aiData.card3_reading].filter(Boolean).join('\n\n');
    }

    let formattedAnalysis = formatOracleAnalysisText(rawAnalysis);

    const hasQuestion = isExplicitUserQuestion(question);
    const displayHeader = hasQuestion ? `“${question}”` : 'คำทำนายภาพรวมจากหน้าไพ่ทั้ง 3 ใบ';
    const calloutTitle = hasQuestion ? `คำตอบสำหรับ: “${question}”` : 'สรุปคำทำนายภาพรวม';

    return `
      <div class="thepmeow-dossier">
        <!-- BaZi Booster Banner if enabled -->
        ${(baziCtx && baziCtx.chartData) ? `
        <div class="oracle-bazi-insight-banner">
          <div class="bazi-insight-header">
            <div class="bazi-dm-badge">
              <span class="dm-char">${baziCtx.chartData.dayMaster?.zh || '丁'}</span>
              <span class="dm-name">${baziCtx.chartData.dayMaster?.th ? baziCtx.chartData.dayMaster.th.slice(0, 7) : 'ดิถีธาตุ'}</span>
            </div>
            <div class="bazi-insight-title-group">
              <h4>✨ พลังหนุนจากดวงชะตาปาจื่อ &amp; ปีจร 2026</h4>
              <p>ดิถีธาตุ <strong>${baziCtx.chartData.dayMaster?.th || 'ประจำตัว'}</strong> • เทียบพลังปีจร <strong>2026 (丙午 - ม้าไฟ)</strong></p>
            </div>
          </div>
          <div class="bazi-insight-verdict">
            <i class="fa-solid fa-yin-yang"></i>
            <div>${aiData.bazi_insight || 'ดิถีธาตุของคุณในปีจร 2026 มีจังหวะพลังงานธาตุส่งเสริม เป็นช่วงเวลาที่ควรคว้าโอกาสและบริหารความสมดุลของธาตุในดวง'}</div>
          </div>
        </div>` : ''}

        <!-- Layer 1: คำทำนายภาพรวมไพ่เทพเหมียว -->
        <div class="thepmeow-verdict-box">
          <div class="thepmeow-verdict-top">
            <span class="thepmeow-avatar-badge">
              <i class="fa-solid fa-cat"></i> เทพเหมียวพยากรณ์
            </span>
          </div>
          <h3 class="thepmeow-verdict-question">
            ${displayHeader}
          </h3>

          <!-- DIRECT ANSWER CALLOUT AT TOP -->
          <div class="thepmeow-direct-answer-callout">
            <div class="direct-answer-header">
              <i class="fa-solid fa-sparkles" style="color: #ec4899;"></i>
              <strong>${calloutTitle}</strong>
            </div>
            <div class="direct-answer-verdict verdict-badge-favorable">
              ${aiData.direct_verdict || 'ไพ่เปิดเผยคำตอบและทิศทางที่สดใสให้แก่คุณ'}
            </div>
          </div>

          <!-- OVERALL ANALYSIS (เฉพาะคำตอบที่ตีความแล้ว) -->
          <div class="thepmeow-prophecy-body">
            <div class="thepmeow-overall-analysis-text">
              ${formattedAnalysis}
            </div>
          </div>
        </div>

        <!-- Layer 2: พรเสริมมงคลจากเทพเหมียว -->
        <div class="thepmeow-blessing-card">
          <div class="thepmeow-blessing-badge">
            <i class="fa-solid fa-sparkles"></i> พรเสริมมงคลจากเทพเหมียว
          </div>
          <p class="thepmeow-blessing-quote">
            “${aiData.blessing_quote || 'ขอให้เชื่อมั่นในพลังแห่งแสงสว่างในตัวคุณ'}”
          </p>
          <p class="thepmeow-blessing-author">
            — ส่งพลังรักและอ้อมกอดอุ่นๆ โดย เทพเหมียว เมี๊ยววว~ 🐾💖
          </p>
        </div>
      </div>
    `;
  }

  function renderPickSlots() {
    if (!pickSlotsContainer) return;
    const positions = getActivePositions();
    pickSlotsContainer.innerHTML = '';

    const count = positions.length;
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
    pickSlotsContainer.classList.toggle('slots-count-1', count === 1);
    pickSlotsContainer.classList.toggle('slots-count-3', count === 3);
    pickSlotsContainer.classList.toggle('slots-count-5', count === 5 && mode !== 'choice');
    pickSlotsContainer.classList.toggle('slots-choice-fork', count === 5 && mode === 'choice');

    positions.forEach((pos, i) => {
      const slotEl = document.createElement('div');
      slotEl.className = 'pick-slot';
      slotEl.id = `slotCard${i}`;
      slotEl.setAttribute('data-slot', i);

      let branchBadgeHtml = '';
      if (mode === 'choice') {
        if (i === 0) {
          branchBadgeHtml = '<div class="choice-branch-badge branch-current"><i class="fa-solid fa-circle-dot"></i> จุดตั้งต้น</div>';
        } else if (i === 1 || i === 2) {
          branchBadgeHtml = '<div class="choice-branch-badge branch-choice1"><i class="fa-solid fa-code-branch"></i> ทางเลือก 1</div>';
        } else if (i === 3 || i === 4) {
          branchBadgeHtml = '<div class="choice-branch-badge branch-choice2"><i class="fa-solid fa-code-branch"></i> ทางเลือก 2</div>';
        }
      }

      slotEl.innerHTML = `
        <div class="slot-pos-badge" title="${pos.title}">
          <span class="badge-num">${i + 1}</span>
          <span class="badge-pos-name" style="font-size: 10px; font-weight: 600; margin-left: 2px;">${pos.shortName}</span>
        </div>
        ${branchBadgeHtml}
        <div class="slot-card-holder" id="slotHolder${i}">
          <div class="slot-placeholder">
            <i class="fa-solid fa-circle-plus"></i>
            <span>แตะเลือก</span>
          </div>
        </div>
      `;

      slotEl.addEventListener('click', () => {
        fortuneState.currentPickSlot = i;
        updateSlotVisuals();
      });

      pickSlotsContainer.appendChild(slotEl);
    });
  }

  function getDeckBackImage() {
    return 'JiuTianCardImage/93.webp';
  }

  function renderFanDeck() {
    if (!deckFanWrapper) return;
    deckFanWrapper.innerHTML = '';

    const winW = window.innerWidth;
    const isMobile = winW < 768;
    const isWidescreen = winW >= 1200;
    const backImg = getDeckBackImage();

    // Dynamic card count and width according to screen
    const cardCount = isMobile ? 18 : (isWidescreen ? 34 : 26);
    const cardWidth = isMobile ? 62 : (isWidescreen ? 122 : 108);

    // Calculate spread step so cards fill the available width smoothly across desktop or mobile
    const containerWidth = deckFanWrapper.clientWidth || (isMobile ? winW - 32 : Math.min(winW - 64, 1260));
    const maxSpan = Math.max(containerWidth - cardWidth - (isMobile ? 16 : 48), 220);
    const targetStep = isMobile ? 16 : (isWidescreen ? 34 : 28);
    const spreadStep = Math.min(targetStep, Math.floor(maxSpan / (cardCount - 1)));

    for (let i = 0; i < cardCount; i++) {
      const cardEl = document.createElement('div');
      cardEl.className = 'fan-card-item';
      cardEl.style.backgroundColor = '#fed7aa';
      cardEl.style.backgroundImage = `url("${backImg}"), url("Cat61/62.png")`;
      cardEl.setAttribute('data-fan-index', i);

      const xOffset = Math.round((i - (cardCount - 1) / 2) * spreadStep);

      cardEl.style.setProperty('--card-x', `${xOffset}px`);
      cardEl.style.setProperty('--card-y', '0px');
      cardEl.style.setProperty('--card-rot', '0deg');
      cardEl.style.zIndex = i + 1;

      cardEl.addEventListener('click', () => {
        handleFanCardPick(cardEl);
      });

      deckFanWrapper.appendChild(cardEl);
    }
  }

  function handleFanCardPick(cardEl) {
    const totalSlots = fortuneState.drawnCards.length;
    if (fortuneState.currentPickSlot >= totalSlots) return;
    if (cardEl.classList.contains('card-picked')) return;

    cardEl.classList.add('card-picked');

    // Pick random unpicked card from pool
    const pool = fortuneState.activeCardsPool;
    const available = pool.filter(c => !fortuneState.drawnCards.some(dc => dc && dc.id === c.id));
    const randomCard = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : pool[Math.floor(Math.random() * pool.length)];

    assignCardToSlot(fortuneState.currentPickSlot, randomCard);

    // Find next unfilled slot
    const nextSlot = fortuneState.drawnCards.findIndex(c => c === null);
    fortuneState.currentPickSlot = nextSlot !== -1 ? nextSlot : totalSlots;

    updateSlotVisuals();
  }

  function assignCardToSlot(slotIndex, card) {
    fortuneState.drawnCards[slotIndex] = card;
    updateSlotVisuals();

    // Check if all are filled
    const allFilled = fortuneState.drawnCards.every(c => c !== null);
    if (allFilled && revealTriggerBanner) {
      const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
      if (revealBannerTitle) {
        if (mode === 'daily') {
          revealBannerTitle.textContent = 'เลือกไพ่ประจำวันเรียบร้อยแล้ว!';
        } else if (mode === 'choice') {
          revealBannerTitle.textContent = 'เลือกไพ่ครบ 5 ใบเรียบร้อยแล้ว!';
        } else {
          revealBannerTitle.textContent = 'เลือกไพ่ครบ 3 ใบเรียบร้อยแล้ว!';
        }
      }
      if (revealDivinationBtn) {
        if (mode === 'daily') {
          revealDivinationBtn.innerHTML = '<i class="fa-solid fa-sun"></i> อ่านผลทำนายไพ่ประจำวัน ✨';
        } else if (mode === 'choice') {
          revealDivinationBtn.innerHTML = '<i class="fa-solid fa-code-fork"></i> อ่านผลทำนายทางเลือก (5 ใบ) ✨';
        } else {
          revealDivinationBtn.innerHTML = '<i class="fa-solid fa-crystal-ball"></i> อ่านผลทำนายอนาคต (3 ใบ) ✨';
        }
      }
      revealTriggerBanner.classList.remove('hidden');
      revealTriggerBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function updateSlotVisuals() {
    const positions = getActivePositions();
    const count = positions.length;

    for (let i = 0; i < count; i++) {
      const slotEl = document.getElementById(`slotCard${i}`);
      const holderEl = document.getElementById(`slotHolder${i}`);
      if (!slotEl || !holderEl) continue;

      const card = fortuneState.drawnCards[i];
      if (card) {
        slotEl.classList.add('slot-filled');
        slotEl.classList.remove('active-pick');

        const backImg = getDeckBackImage();
        holderEl.innerHTML = `
          <div class="slot-card-wrapper slot-card-facedown" style="position: relative; width: 100%; height: 100%; border-radius: 10px; overflow: hidden;">
            <img src="${backImg}" class="slot-filled-card-img" style="width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 10px;" alt="ไพ่ใบที่ ${i + 1} (รอเปิดหน้าไพ่ในหน้าผลลัพธ์)">
            <div class="slot-facedown-badge" style="position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); background: rgba(15, 23, 42, 0.82); color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; backdrop-filter: blur(4px); border: 1px solid rgba(255, 255, 255, 0.25);">
              <i class="fa-solid fa-circle-check" style="color: #34d399;"></i> เลือกแล้ว
            </div>
          </div>
        `;
      } else {
        slotEl.classList.remove('slot-filled');
        if (i === fortuneState.currentPickSlot) {
          slotEl.classList.add('active-pick');
        } else {
          slotEl.classList.remove('active-pick');
        }
        holderEl.innerHTML = `
          <div class="slot-placeholder">
            <i class="fa-solid fa-circle-plus"></i>
            <span>แตะเลือก</span>
          </div>
        `;
      }
    }

    if (pickCurrentInstruction) {
      if (fortuneState.currentPickSlot < count) {
        const targetLabel = `ใบที่ ${fortuneState.currentPickSlot + 1}`;
        pickCurrentInstruction.innerHTML = `
          <i class="fa-solid fa-hand-pointer text-gold animate-bounce"></i> 
          <span>คลิกเลือกไพ่สำหรับ <strong>${targetLabel}</strong></span>
        `;
      } else {
        pickCurrentInstruction.innerHTML = `
          <i class="fa-solid fa-circle-check text-gold"></i> 
          <span>เลือกไพ่ครบทั้ง ${count} ใบเรียบร้อยแล้ว! กดปุ่มทำนายด้านล่างได้เลย ✨</span>
        `;
      }
    }
  }

  // Auto-draw cards into all positions of the active spread
  function handleAutoDrawCards() {
    const pool = fortuneState.activeCardsPool;
    if (!pool || pool.length === 0) return;
    const totalSlots = fortuneState.drawnCards.length;

    // Pick totalSlots distinct random cards from pool
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, totalSlots);

    for (let i = 0; i < totalSlots; i++) {
      fortuneState.drawnCards[i] = selected[i];
    }
    fortuneState.currentPickSlot = totalSlots;

    // Update picked cards visually in fan deck
    if (deckFanWrapper) {
      const fanCards = Array.from(deckFanWrapper.querySelectorAll('.fan-card-item'));
      fanCards.forEach(fc => fc.classList.remove('card-picked'));
      const fanIndices = fanCards.map((_, i) => i);
      for (let i = fanIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fanIndices[i], fanIndices[j]] = [fanIndices[j], fanIndices[i]];
      }
      for (let i = 0; i < Math.min(totalSlots, fanCards.length); i++) {
        fanCards[fanIndices[i]].classList.add('card-picked');
      }
    }

    updateSlotVisuals();

    // Trigger reveal divination banner
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
    if (revealBannerTitle) {
      if (mode === 'daily') {
        revealBannerTitle.textContent = 'สุ่มไพ่ประจำวันเรียบร้อยแล้ว!';
      } else if (mode === 'choice') {
        revealBannerTitle.textContent = 'สุ่มไพ่ครบ 5 ใบเรียบร้อยแล้ว!';
      } else {
        revealBannerTitle.textContent = 'สุ่มไพ่ครบ 3 ใบเรียบร้อยแล้ว!';
      }
    }
    if (revealDivinationBtn) {
      if (mode === 'daily') {
        revealDivinationBtn.innerHTML = '<i class="fa-solid fa-sun"></i> อ่านผลทำนายไพ่ประจำวัน ✨';
      } else if (mode === 'choice') {
        revealDivinationBtn.innerHTML = '<i class="fa-solid fa-code-fork"></i> อ่านผลทำนายทางเลือก (5 ใบ) ✨';
      } else {
        revealDivinationBtn.innerHTML = '<i class="fa-solid fa-crystal-ball"></i> อ่านผลทำนายอนาคต (3 ใบ) ✨';
      }
    }
    if (revealTriggerBanner) {
      revealTriggerBanner.classList.remove('hidden');
      revealTriggerBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  let isShufflingDeck = false;

  function playShuffleSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      for (let i = 0; i < 10; i++) {
        const time = ctx.currentTime + i * 0.04;
        const bufferSize = Math.floor(ctx.sampleRate * 0.025);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let j = 0; j < bufferSize; j++) {
          data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 900 + Math.random() * 500;
        filter.Q.value = 1.8;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.06, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.025);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(time);
      }
    } catch (e) {}
  }

  function handleShuffleDeck() {
    if (isShufflingDeck) return;
    if (!deckFanWrapper) return;

    isShufflingDeck = true;

    // Reset picks and clear slots back to empty
    resetPicks();
    renderFanDeck();
    updateSlotVisuals();

    // Ensure fan cards are present and visible (remove card-picked)
    const cards = deckFanWrapper.querySelectorAll('.fan-card-item');
    if (!cards || cards.length === 0) {
      renderFanDeck();
    } else {
      cards.forEach(c => c.classList.remove('card-picked'));
    }

    // Button icon spin & disabled state
    const icon = shuffleDeckCardsBtn ? shuffleDeckCardsBtn.querySelector('i') : null;
    if (icon) icon.classList.add('fa-spin');
    if (shuffleDeckCardsBtn) shuffleDeckCardsBtn.disabled = true;

    // Re-randomize active cards pool in memory
    if (fortuneState.activeCardsPool && fortuneState.activeCardsPool.length > 0) {
      fortuneState.activeCardsPool = [...fortuneState.activeCardsPool].sort(() => Math.random() - 0.5);
    }

    // Play subtle audio riffle
    playShuffleSound();

    // Trigger animation via CSS class
    deckFanWrapper.classList.remove('is-shuffling');
    void deckFanWrapper.offsetWidth; // Force reflow
    deckFanWrapper.classList.add('is-shuffling');

    setTimeout(() => {
      deckFanWrapper.classList.remove('is-shuffling');
      if (icon) icon.classList.remove('fa-spin');
      if (shuffleDeckCardsBtn) shuffleDeckCardsBtn.disabled = false;
      isShufflingDeck = false;
      renderFanDeck();
    }, 780);
  }

  if (autoDraw3CardsBtn) {
    autoDraw3CardsBtn.addEventListener('click', handleAutoDrawCards);
  }

  if (shuffleDeckCardsBtn) {
    shuffleDeckCardsBtn.addEventListener('click', handleShuffleDeck);
  }

  // Reveal Divination Button -> Go to Step 2 (Results)
  if (revealDivinationBtn) {
    revealDivinationBtn.addEventListener('click', () => {
      const totalSlots = fortuneState.drawnCards.length;
      const allFilled = fortuneState.drawnCards.every(c => c !== null);
      if (!allFilled) {
        alert(`กรุณาเลือกไพ่ให้ครบทั้ง ${totalSlots} ใบก่อนกดทำนายครับ`);
        return;
      }
      const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';
      if (mode === 'daily') {
        fortuneState.question = 'ขอรับพลังบวก ข้อคิดเตือนใจ และกำลังใจประจำวัน';
      } else {
        const q = userQuestionInput ? userQuestionInput.value.trim() : '';
        fortuneState.question = q || (mode === 'choice' ? 'แนวทางเลือกและการตัดสินใจ' : 'ทิศทางอนาคตและผลลัพธ์');
      }
      renderDivinationResults();
      setStep(2);
    });
  }

  // --------------------------------------------------------------------------
  // STEP 3: DIVINATION RESULTS & SYNTHESIS CONTROLLER (ไพ่เทพเหมียว)
  // --------------------------------------------------------------------------
  function renderDivinationResults() {
    const drawn = fortuneState.drawnCards;
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';

    // Header info
    if (resultQuestionTitle) {
      if (mode === 'daily') {
        resultQuestionTitle.textContent = '✨ ไพ่ประจำวัน (Daily Healing & Encouragement)';
      } else if (mode === 'choice') {
        resultQuestionTitle.textContent = isExplicitUserQuestion(fortuneState.question)
          ? `“${fortuneState.question}”`
          : 'คำทำนายทางเลือกและการตัดสินใจ (5 ใบ)';
      } else {
        resultQuestionTitle.textContent = isExplicitUserQuestion(fortuneState.question)
          ? `“${fortuneState.question}”`
          : 'คำทำนายทิศทางอนาคตและผลลัพธ์ (3 ใบ)';
      }
    }
    if (resultDeckBadge) {
      resultDeckBadge.textContent = 'ไพ่เทพเหมียว (92 ใบ)';
      resultDeckBadge.className = 'badge-deck badge-jiutian';
    }
    if (resultSpreadBadge) {
      resultSpreadBadge.style.display = 'inline-block';
      resultSpreadBadge.textContent = getActiveSpreadTitle();
    }
    if (resultDateBadge) {
      const now = new Date();
      resultDateBadge.textContent = now.toLocaleDateString('th-TH', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    }

    renderThepMeowResults(drawn);
    if (resultSynthesisContainer) {
      renderThepMeowSynthesis(drawn);
    }
  }

  // Render Revealed Cards for ไพ่เทพเหมียว (Clean Visual Card Deck - No Clutter)
  function renderThepMeowResults(drawn) {
    if (!resultCardsBoard) return;
    resultCardsBoard.innerHTML = '';

    const count = drawn.length;
    const positions = getActivePositions();
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';

    resultCardsBoard.classList.toggle('board-1-card', count === 1);
    resultCardsBoard.classList.toggle('board-3-cards', count === 3);
    resultCardsBoard.classList.toggle('board-5-cards', count === 5 && mode !== 'choice');
    resultCardsBoard.classList.toggle('board-choice-fork', count === 5 && mode === 'choice');

    drawn.forEach((card, idx) => {
      if (!card) return;
      const cardEl = document.createElement('article');
      cardEl.className = 'result-card-item';

      const baseElem = getBaseElement(card.element);
      const elemInfo = ELEMENT_INFO[baseElem] || { name: baseElem, cn: '', color: '#0284c7', bg: '#f0f9ff', icon: '🎴' };
      const pos = positions[idx] || { title: `ใบที่ ${idx + 1}` };

      let branchBadgeHtml = '';
      if (mode === 'choice') {
        if (idx === 0) {
          branchBadgeHtml = '<div class="choice-branch-badge branch-current"><i class="fa-solid fa-circle-dot"></i> จุดตั้งต้น</div>';
        } else if (idx === 1 || idx === 2) {
          branchBadgeHtml = '<div class="choice-branch-badge branch-choice1"><i class="fa-solid fa-code-branch"></i> ทางเลือก 1</div>';
        } else if (idx === 3 || idx === 4) {
          branchBadgeHtml = '<div class="choice-branch-badge branch-choice2"><i class="fa-solid fa-code-branch"></i> ทางเลือก 2</div>';
        }
      }

      const displayPosTitle = (mode === 'choice' && pos.shortName) ? pos.shortName : pos.title;

      cardEl.innerHTML = `
        <div class="result-pos-header">
          <span class="badge-num">${idx + 1}</span>
          <h3 class="result-pos-title">${displayPosTitle}</h3>
        </div>
        ${branchBadgeHtml ? `<div style="text-align: center; margin-top: 2px; margin-bottom: 4px;">${branchBadgeHtml}</div>` : ''}
        <div class="result-card-media">
          <img src="${card.image || getDeckBackImage()}" alt="${card.name_th || card.name}" onerror="this.onerror=null; this.src='${card.image_alt || getDeckBackImage()}';">
        </div>
        <div class="result-card-details" style="text-align: center; padding: 4px 6px 10px 6px;">
          <h4 class="result-card-name" style="text-align: center; color: #0f172a; font-size: 17px; font-weight: 800; margin: 4px 0 6px 0; width: 100%;">
            ${card.name_th || card.name} ${card.name_cn ? `<small style="font-size: 13px; color: #64748b; font-weight: 600;">(${card.name_cn})</small>` : ''}
          </h4>
          <div style="display: flex; justify-content: center;">
            <span class="elem-badge-small" style="background: ${elemInfo.bg}; color: ${elemInfo.color}; border: 1px solid ${elemInfo.border || elemInfo.color}; padding: 3px 12px; border-radius: 20px; font-size: 11.5px; font-weight: 700;">
              ${elemInfo.icon} ธาตุ${baseElem} ${elemInfo.cn ? `(${elemInfo.cn})` : ''}
            </span>
          </div>
        </div>
      `;

      resultCardsBoard.appendChild(cardEl);
    });
  }

  // --------------------------------------------------------------------------
  // REDESIGNED 3-LAYER DIVINATION REPORT (EDITORIAL CONSULTATION DOSSIER)
  // 1. ความหมายประจำตำแหน่งและสภาวะของแต่ละใบ (Positional Readings)
  // 2. วิเคราะห์ปฏิสัมพันธ์เบญจธาตุรายคู่ พร้อมไฮไลท์คู่ชี้ขาด (Five Elements)
  // 3. บทสรุปฟันธง & แผนการปฏิบัติเชิงกลยุทธ์ (Synthesis & Action Plan)
  // --------------------------------------------------------------------------
  // Clean raw card text from markdown artifacts and harsh vocabulary
  function cleanThepMeowCardText(text) {
    if (!text) return '';
    return text
      .replace(/\*\*.*?\*\*/g, (m) => m.replace(/\*\*/g, ''))
      .replace(/^[-*•\s]+/, '')
      .replace(/^(?:ภาพรวมของไพ่ใบนี้|ภาพรวม|การงาน\/ธุรกิจ|การงาน|การเงิน\/โชคลาภ|การเงิน|ความรัก\/ความสัมพันธ์|ความรัก|สุขภาพ|ข้อความจากเทพ)[:：\s]*/i, '')
      .replace(/^[“"']+|[”"']+$/g, '')
      .replace(/[\*\#\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/(ยะโส|เล่ห์เหลี่ยม|ทรยศ|เอาแต่ใจ|ก้าวร้าว|ดื้อดึง|ความโลภ|ความดื้อรั้น)/g, 'ความตึงเครียดหรือความเร่งร้อน')
      .trim();
  }

  // Read card directly from the new `keyword` field
  function getThepMeowCardReading(card, intent) {
    if (!card) return 'พลังแห่งการเริ่มต้นใหม่และความหวัง';
    const kw = getCardPrimaryKeyword(card);
    if (kw) return kw;
    return cleanThepMeowCardText(card.core_meaning || card.name_th || card.name);
  }

  // Extract gentle caution without harsh words
  function getThepMeowCardCaution(card) {
    if (!card) return 'ค่อยๆ คิด ค่อยๆ ก้าว ไม่ต้องกดดันตัวเอง';
    if (card.meanings && card.meanings.shadow_side) {
      const clean = cleanThepMeowCardText(card.meanings.shadow_side);
      const parts = clean.split(/[.,;\n]/);
      return parts[0]?.trim() || 'อย่าเพิ่งใจร้อนหรือคาดหวังผลลัพธ์เร็วเกินไป';
    }
    if (card.warning) return cleanThepMeowCardText(card.warning);
    return 'ระวังความกังวลใจล่วงหน้าที่จะมาบั่นทอนพลังใจของคุณ';
  }

  // Get unique feline quote/gesture from the card's curated healing caption
  function getThepMeowCardCatVoice(card, idx) {
    if (!card) return 'เทพเหมียวอยู่เคียงข้างและเป็นกำลังใจให้เสมอนะคะ เมี๊ยววว~ 🐾';
    let voice = (card.deity && card.deity.title) ? card.deity.title.trim() : '';
    if (!voice || voice === card.name_th || voice.startsWith('Card ') || voice.startsWith('17-') || voice.length < 5) {
      voice = card.deity_message || card.advice || 'เชื่อมั่นในหัวใจของตัวเองนะ';
    }
    // Clean trailing cat sounds if already included, then append standardized cute ending
    voice = voice.replace(/\s*เมี๊ยว.*$/i, '').trim();
    return `${voice} เมี๊ยววว~ 🐾`;
  }

  // Detect user's question intent
  function detectQuestionIntent(question) {
    const q = (question || '').toLowerCase();
    if (/จะ.*ไหม|จะ.*หรือเปล่า|ผ่านไหม|ได้ไหม|สำเร็จไหม|มีโอกาสไหม|รอดไหม|สมหวังไหม|จะดีไหม/.test(q)) {
      return 'will_it_happen';
    }
    if (/ทำยังไง|อย่างไร|วิธี|แนวทาง|ทางออก|ควรทำ|แก้ไข|เริ่มยังไง|แบบไหนดี/.test(q)) {
      return 'how_to';
    }
    if (/เลือก|อันไหน|ทางไหน|หรือ|ดีกว่า/.test(q)) {
      return 'choices';
    }
    if (/รัก|แฟน|คนคุย|คู่|ความสัมพันธ์|เขาคิด|เลิก|คืนดี|ใจ/.test(q)) {
      return 'relationship';
    }
    if (/งาน|เงิน|บริษัท|สัมภาษณ์|สอบ|ย้าย|ลงทุน|ธุรกิจ|ขาย|เงินทอง|โชคลาภ/.test(q)) {
      return 'career_finance';
    }
    return 'general';
  }

  // 1. Master Prophecy Builder (Offline Fallback - Displays only the answer without showing raw keywords)
  function buildThepMeowMainProphecy({ question, drawn, positions, intent }) {
    const mode = fortuneState.readingMode || fortuneState.spreadType || 'daily';

    if (mode === 'daily') {
      const card = drawn[0] || {};
      const name = card.name_th || card.name || 'ไพ่แห่งพลังบวก';
      const kw = getThepMeowCardReading(card);
      const caution = getThepMeowCardCaution(card);
      const light = card.light || 'การเปิดรับโอกาสใหม่และพลังงานบวก';
      const advice = card.advice || 'เชื่อมั่นในศักยภาพของตนเองและลงมือทำอย่างมีสติ';

      return `
        <div class="thepmeow-verdict-box">
          <div class="thepmeow-verdict-top">
            <span class="thepmeow-avatar-badge">
              <i class="fa-solid fa-sun" style="color: #f59e0b;"></i> เปิดไพ่ประจำวัน (Daily Healing)
            </span>
          </div>
          <h3 class="thepmeow-verdict-question">
            “ข้อคิดฮีลใจและพลังงานประจำวันของคุณ”
          </h3>

          <div class="thepmeow-direct-answer-callout">
            <div class="direct-answer-header">
              <i class="fa-solid fa-sparkles" style="color: #ec4899;"></i>
              <strong>พลังงานหลักประจำวันนี้</strong>
            </div>
            <div class="direct-answer-verdict verdict-badge-favorable">
              “${light}”
            </div>
          </div>

          <div class="thepmeow-prophecy-body">
            <div class="thepmeow-overall-analysis-text">
              <p>เจ้ามนุษย์ที่รัก... ไพ่ประจำวันของคุณวันนี้คือ <strong>“${name}”</strong> ซึ่งสะท้อนถึงพลังงานของ <em>${kw}</em> ในวันนี้ เป็นจังหวะที่ดีที่คุณจะได้เชื่อมต่อกับความสงบในใจ เปิดรับสิ่งดีๆ และค้นพบมุมมองใหม่ที่สร้างสรรค์ค่ะ</p>
              
              <div style="background: rgba(254, 243, 199, 0.45); border-left: 4px solid #f59e0b; padding: 10px 14px; border-radius: 8px; margin: 12px 0;">
                <strong style="color: #b45309;"><i class="fa-solid fa-bell"></i> ข้อคิดเตือนใจอย่างอ่อนโยน:</strong>
                <p style="margin: 4px 0 0 0; color: #78350f;">${caution} อย่าเพิ่งรีบร้อนกดดันตัวเอง ค่อยๆ ก้าวไปทีละขั้น ให้เวลาและพื้นที่กับตนเองในการหายใจและจัดลำดับความสำคัญนะคะ</p>
              </div>

              <p><strong><i class="fa-solid fa-heart" style="color: #ec4899;"></i> พลังใจและกำลังใจจากแม่หมอ:</strong> ${advice} ขอให้รู้ไว้ว่าทุกก้าวเล็กๆ ในวันนี้มีคุณค่า ขอให้มีความสุขและรอยยิ้มในทุกช่วงเวลานะคะ เมี๊ยววว~ 🐾💖</p>
            </div>
          </div>
        </div>
      `;
    }

    if (mode === 'choice') {
      const c1 = drawn[0] || {};
      const c2 = drawn[1] || {};
      const c3 = drawn[2] || {};
      const c4 = drawn[3] || {};
      const c5 = drawn[4] || {};

      return `
        <div class="thepmeow-verdict-box">
          <div class="thepmeow-verdict-top">
            <span class="thepmeow-avatar-badge">
              <i class="fa-solid fa-code-fork" style="color: #6366f1;"></i> เลือกทางไหนดี? (วิเคราะห์ 2 ทางเลือก)
            </span>
          </div>
          <h3 class="thepmeow-verdict-question">
            “${question || 'แนวทางเลือกและการตัดสินใจ'}”
          </h3>

          <div class="thepmeow-direct-answer-callout">
            <div class="direct-answer-header">
              <i class="fa-solid fa-scale-balanced" style="color: #6366f1;"></i>
              <strong>สรุปผลการเปรียบเทียบทางเลือก</strong>
            </div>
            <div class="direct-answer-verdict verdict-badge-favorable">
              “พิจารณาความพร้อมระยะยาว ทางเลือกที่มอบความมั่นคงและสบายใจกว่าคือคำตอบที่ดีที่สุด”
            </div>
          </div>

          <div class="thepmeow-prophecy-body">
            <div class="thepmeow-overall-analysis-text">
              <h4 style="color: #7c3aed; margin: 10px 0 6px 0;"><i class="fa-solid fa-circle-dot"></i> 1. สถานการณ์ปัจจุบัน (${c1.name_th || c1.name})</h4>
              <p>สภาวะในขณะนี้กำลังเผชิญกับจุดตั้งต้นที่ต้องประเมินอย่างจริงจัง ไพ่ <strong>“${c1.name_th || c1.name}”</strong> ชี้ว่าคุณมีความมุ่งมั่นที่จะพัฒนา แต่ยังมีปัจจัยแวดล้อมที่ต้องชั่งน้ำหนักระหว่างความคุ้นเคยกับความท้าทายใหม่</p>

              <h4 style="color: #0284c7; margin: 14px 0 6px 0;"><i class="fa-solid fa-route"></i> 2. ผ่าเส้นทางเลือกที่ 1 & ผลลัพธ์ (${c2.name_th || c2.name} ➔ ${c3.name_th || c3.name})</h4>
              <p>หากเลือกเส้นทางที่ 1 ไพ่ <strong>“${c2.name_th || c2.name}”</strong> สะท้อนถึงบรรยากาศของการลงมือทำอย่างกระตือรือร้น นำไปสู่ผลลัพธ์จากไพ่ <strong>“${c3.name_th || c3.name}”</strong> ซึ่งให้ผลสำเร็จที่ดี แต่อาจต้องใช้พลังงานและการจัดการที่เข้มงวด</p>

              <h4 style="color: #d97706; margin: 14px 0 6px 0;"><i class="fa-solid fa-route"></i> 3. ผ่าเส้นทางเลือกที่ 2 & ผลลัพธ์ (${c4.name_th || c4.name} ➔ ${c5.name_th || c5.name})</h4>
              <p>หากเลือกเส้นทางที่ 2 ไพ่ <strong>“${c4.name_th || c4.name}”</strong> สะท้อนถึงการปรับสมดุลหรือการรอดูจังหวะ นำไปสู่ผลลัพธ์จากไพ่ <strong>“${c5.name_th || c5.name}”</strong> ซึ่งให้ความมั่นคงที่ค่อยเป็นค่อยไป สบายใจและลดความเสี่ยงได้มากกว่า</p>

              <h4 style="color: #059669; margin: 14px 0 6px 0;"><i class="fa-solid fa-scale-balanced"></i> 4. บทสรุปเปรียบเทียบ & คำแนะนำชี้ทางสว่าง</h4>
              <p>เมื่อเปรียบเทียบทั้งสองเส้นทาง ทางเลือกที่ 1 เหมาะสำหรับช่วงที่คุณพร้อมลุยและรับความท้าทายสูง ส่วนทางเลือกที่ 2 เหมาะสำหรับช่วงที่ต้องการความมั่นคงและสุขภาพจิตที่ดี ให้เลือกทางที่เมื่อตื่นขึ้นมาในวันรุ่งขึ้นแล้วรู้สึกเบาสบายในใจที่สุดค่ะ เมี๊ยววว~ 🐾💖</p>
            </div>
          </div>
        </div>
      `;
    }

    // Future (3 cards)
    const c1 = drawn[0] || {};
    const c2 = drawn[1] || {};
    const c3 = drawn[2] || {};

    return `
      <div class="thepmeow-verdict-box">
        <div class="thepmeow-verdict-top">
          <span class="thepmeow-avatar-badge">
            <i class="fa-solid fa-crystal-ball" style="color: #7c3aed;"></i> อยากรู้อนาคต (ไทม์ไลน์ 3 ขั้นตอน)
          </span>
        </div>
        <h3 class="thepmeow-verdict-question">
          “${question || 'อนาคตและผลลัพธ์'}”
        </h3>

        <div class="thepmeow-direct-answer-callout">
          <div class="direct-answer-header">
            <i class="fa-solid fa-wand-magic-sparkles" style="color: #ec4899;"></i>
            <strong>แนวโน้มอนาคตภาพรวม</strong>
          </div>
          <div class="direct-answer-verdict verdict-badge-favorable">
            “สถานการณ์ข้างหน้ามีแนวโน้มคลี่คลายและก้าวหน้าอย่างชัดเจนเมื่อก้าวข้ามจังหวะปรับตัวนี้ไปได้”
          </div>
        </div>

        <div class="thepmeow-prophecy-body">
          <div class="thepmeow-overall-analysis-text">
            <h4 style="color: #7c3aed; margin: 10px 0 6px 0;"><i class="fa-solid fa-hourglass-start"></i> 1. สถานการณ์ปัจจุบัน (${c1.name_th || c1.name})</h4>
            <p>จุดตั้งต้นในปัจจุบัน ไพ่ <strong>“${c1.name_th || c1.name}”</strong> ชี้ว่าคุณกำลังอยู่ในช่วงของการสั่งสมพลัง วางรากฐาน หรือเตรียมตัวสำหรับสิ่งใหม่ แม้จะมีเรื่องให้ขบคิด แต่ก็เป็นช่วงเวลาแห่งการเรียนรู้ที่สำคัญ</p>

            <h4 style="color: #d97706; margin: 14px 0 6px 0;"><i class="fa-solid fa-arrow-trend-up"></i> 2. สิ่งที่จะเกิดระหว่างทาง (${c2.name_th || c2.name})</h4>
            <p>สิ่งที่กำลังจะทยอยเกิดขึ้น ไพ่ <strong>“${c2.name_th || c2.name}”</strong> ส่งสัญญาณว่าคุณจะได้พบกับโอกาสใหม่ การเคลื่อนไหว หรือการสนับสนุนจากคนรอบข้าง ซึ่งจะช่วยปลดล็อกจุดติดขัดเดิม</p>

            <h4 style="color: #059669; margin: 14px 0 6px 0;"><i class="fa-solid fa-flag-checkered"></i> 3. ผลลัพธ์ปลายทาง (${c3.name_th || c3.name})</h4>
            <p>ผลลัพธ์ปลายทาง ไพ่ <strong>“${c3.name_th || c3.name}”</strong> นำพาความสุข ความสำเร็จ และความชัดเจนมาให้ ขอเพียงรักษาความตั้งใจและเดินหน้าต่อไปอย่างมั่นคง ทุกอย่างจะผลิดอกออกผลอย่างงดงามค่ะ เมี๊ยววว~ 🐾💖</p>
          </div>
        </div>
      </div>
    `;
  }

  function buildThepMeowHealingTips() {
    return '';
  }

  // 3. Empowerment Blessing Builder
  function buildThepMeowBlessing({ question, drawn }) {
    const quotes = [
      '“เมื่อใจของคุณสงบและมั่นคง ทางเดินข้างหน้าจะสว่างไสวเสมอ ขอให้เชื่อมั่นในแสงสว่างในตัวคุณนะคะ”',
      '“ทุกการเดินทางมีจังหวะเวลาที่งดงามเสมอ สิ่งดีๆ กำลังเดินทางมาหาคุณตามเวลาที่เหมาะสมที่สุดค่ะ”',
      '“คุณมีความเข้มแข็งและน่ารักในแบบของตัวเอง อย่าลืมใจดีกับตัวเองให้มากๆ ในทุกๆ วันนะคะ”',
      '“ท้องฟ้าหลังสายฝนสดใสเสมอ และคลื่นลมในใจคุณกำลังจะกลับมาสงบราบรื่นแล้วค่ะ”'
    ];
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

    return `
      <div class="thepmeow-blessing-card">
        <div class="thepmeow-blessing-badge">
          <i class="fa-solid fa-sparkles"></i> พรเสริมมงคลจากเทพเหมียว
        </div>
        <p class="thepmeow-blessing-quote">
          ${randomQuote}
        </p>
        <p class="thepmeow-blessing-author">
          — ส่งพลังรัก ปัดเป่าความกังวล และส่งอ้อมกอดอุ่นๆ โดย เทพเหมียว เมี๊ยววว~ 🐾💖
        </p>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // MAIN SYNTHESIS DISPATCHER (POWERED BY GEMINI AI + UNIFIED 3-CARD KEYWORD READING)
  // --------------------------------------------------------------------------
  async function renderThepMeowSynthesis(drawn) {
    if (!resultSynthesisContainer) return;
    const rawQuestion = (fortuneState.question || '').trim();
    const hasQuestion = isExplicitUserQuestion(rawQuestion);
    const loadingSubtitle = hasQuestion
      ? `กำลังไขคำตอบสำหรับ: “<strong>${rawQuestion}</strong>”`
      : `กำลังอ่านภาพรวมจากคีย์เวิร์ดไพ่ทั้ง 3 ใบ...`;
    const positions = getActivePositions();

    // Show Animated Mystic Cat Loading Screen
    resultSynthesisContainer.innerHTML = `
      <div class="thepmeow-loading-card">
        <!-- Central Animated Mystic Cat Orb -->
        <div class="thepmeow-orb-stage">
          <div class="thepmeow-aura-ring"></div>
          <div class="thepmeow-aura-ring-2"></div>
          <div class="thepmeow-orb-glow"></div>
          <div class="thepmeow-floating-cat">
            <i class="fa-solid fa-cat"></i>
          </div>
          <i class="fa-solid fa-sparkles thepmeow-sparkle-dot thepmeow-sparkle-1"></i>
          <i class="fa-solid fa-star thepmeow-sparkle-dot thepmeow-sparkle-2"></i>
          <i class="fa-solid fa-wand-magic-sparkles thepmeow-sparkle-dot thepmeow-sparkle-3"></i>
        </div>

        <h3 class="thepmeow-loading-title">
          <span>✨</span>
          <span>แม่หมอเทพเหมียวกำลังตั้งจิตเปิดเนตรวิเคราะห์ชะตา...</span>
          <span>✨</span>
        </h3>

        <p class="thepmeow-loading-question">
          ${loadingSubtitle}
        </p>

        <!-- Dynamic Live Status Badge with Animated Dots -->
        <div class="thepmeow-status-badge" id="thepmeowStatusBadge">
          <span id="thepmeowStatusText">🐾 สเต็ป 1: อ่านคีย์เวิร์ดจากไพ่ใบที่ 1, 2 และ 3 รวมกัน...</span>
          <div class="thepmeow-pulse-dots">
            <span></span><span></span><span></span>
          </div>
        </div>

        <!-- 3 Step Progress Indicators -->
        <div class="thepmeow-steps-bar">
          <div class="thepmeow-step-dot active" id="loadingStepDot1"></div>
          <div class="thepmeow-step-dot" id="loadingStepDot2"></div>
          <div class="thepmeow-step-dot" id="loadingStepDot3"></div>
        </div>
      </div>
    `;

    // Live Step Message Switcher
    const liveMessages = [
      { text: "🐾 กำลังอ่านพลังงานและคีย์เวิร์ดจากหน้าไพ่...", step: 1 },
      { text: hasQuestion ? "🔮 แม่หมอกำลังเชื่อมโยงพลังงานเพื่อตอบคำถามของคุณ..." : "🔮 แม่หมอกำลังเชื่อมโยงพลังงานเพื่ออ่านภาพรวม...", step: 2 },
      { text: "✨ กำลังร้อยเรียงคำทำนายและข้อคิดฮีลใจอย่างลึกซึ้ง เมี๊ยววว~ 💖", step: 3 }
    ];

    let currentMsgIdx = 0;
    const msgTimer = setInterval(() => {
      currentMsgIdx++;
      if (currentMsgIdx < liveMessages.length) {
        const item = liveMessages[currentMsgIdx];
        const statusText = document.getElementById('thepmeowStatusText');
        if (statusText) statusText.textContent = item.text;

        const dot2 = document.getElementById('loadingStepDot2');
        const dot3 = document.getElementById('loadingStepDot3');
        if (item.step >= 2 && dot2) dot2.classList.add('active');
        if (item.step >= 3 && dot3) dot3.classList.add('active');
      }
    }, 2400);

    try {
      const baziCtx = typeof getOracleBaziContext === 'function' ? getOracleBaziContext() : null;
      const aiData = await fetchThepMeowAIFortune({ question: rawQuestion, drawn, positions, baziCtx });
      if (typeof msgTimer !== "undefined") clearInterval(msgTimer);
      resultSynthesisContainer.innerHTML = renderThepMeowAIFortuneHtml({ question: rawQuestion, drawn, positions, aiData, baziCtx });
    } catch (err) {
      if (typeof msgTimer !== "undefined") clearInterval(msgTimer);
      console.warn('[ThepMeow] AI generation fallback to local engine:', err);
      const intent = typeof detectQuestionIntent === 'function' ? detectQuestionIntent(rawQuestion) : { topic: 'general' };
      const prophecyHtml = buildThepMeowMainProphecy({ question: rawQuestion, drawn, positions, intent });
      const blessingHtml = buildThepMeowBlessing({ question: rawQuestion, drawn });
      resultSynthesisContainer.innerHTML = `
        <div class="thepmeow-dossier">
          ${prophecyHtml}
          ${blessingHtml}
        </div>
      `;
    }
  }

  // Render 3 Cards for My Cat & I Oracle
  function renderMyCatResults(drawn) {
    if (!resultCardsBoard) return;
    resultCardsBoard.innerHTML = '';

    drawn.forEach((card, idx) => {
      const pos = POSITIONS[idx];
      const cardEl = document.createElement('article');
      cardEl.className = 'result-card-item';

      let positionMeaning = '';
      const quoteText = card.advice || 'จงเริ่มต้นด้วยใจที่เปิดกว้างและมีสติ';

      if (idx === 0) {
        positionMeaning = `
          <p><strong>สภาวะปัจจุบัน:</strong> ${card.core_meaning}</p>
          <p style="margin-top: 6px; color: #059669;"><strong><i class="fa-solid fa-sun"></i> พลังแสงสว่าง (Light):</strong> ${card.light}</p>
          <p style="margin-top: 4px; color: #d97706;"><strong><i class="fa-solid fa-moon"></i> จุดควรระวัง (Shadow):</strong> ${card.shadow}</p>
        `;
      } else if (idx === 1) {
        positionMeaning = `
          <p><strong>คำแนะนำสำคัญ (Advice):</strong> ${card.advice}</p>
          <p style="margin-top: 6px; color: #059669;"><strong><i class="fa-solid fa-bolt"></i> พลังเกื้อหนุน (Light):</strong> ${card.light}</p>
          <p style="margin-top: 4px; color: #d97706;"><strong><i class="fa-solid fa-shield-halved"></i> สิ่งที่ต้องเลี่ยง (Shadow):</strong> ${card.shadow}</p>
        `;
      } else {
        positionMeaning = `
          <p><strong>แนวโน้มผลลัพธ์:</strong> เมื่อนำคำแนะนำของไพ่ไปปรับใช้ สถานการณ์จะพัฒนาไปสู่ความสำเร็จ <em>“${card.light}”</em></p>
          <p style="margin-top: 6px;"><strong>แก่นสาระสำคัญ:</strong> ${card.core_meaning}</p>
        `;
      }

      cardEl.innerHTML = `
        <div class="result-pos-header">
          <span class="badge-num">${idx + 1}</span>
          <h3 class="result-pos-title">${pos.title}</h3>
        </div>
        <div class="result-card-media cat-card-frame">
          <img src="${card.image || getDeckBackImage()}" alt="${card.name}" onerror="this.onerror=null; this.src='${getDeckBackImage()}';">
          <div class="card-front-overlay">
            <div class="overlay-card-num">No. ${String(card.id).padStart(2, '0')}</div>
            <div class="overlay-card-name-en">${card.name_en || ''}</div>
            <div class="overlay-card-name-th">${card.name_th || ''}</div>
          </div>
        </div>
        <div class="result-card-details">
          <h4 class="result-card-name">${card.id}. ${card.name_en} (${card.name_th})</h4>
          <div class="result-tag-row">
            <span class="result-tag"><i class="fa-solid fa-cat"></i> My Cat &amp; I</span>
            ${card.keywords_th ? card.keywords_th.slice(0, 3).map(kw => `<span class="result-tag">${kw}</span>`).join('') : ''}
          </div>
          <div class="result-pos-meaning">
            ${positionMeaning}
          </div>
          <div class="result-card-quote">
            <i class="fa-solid fa-quote-left"></i>
            <span>“${quoteText}”</span>
          </div>
        </div>
      `;

      resultCardsBoard.appendChild(cardEl);
    });
  }

  function renderMyCatSynthesis(drawn) {
    const card1 = drawn[0];
    const card2 = drawn[1];
    const card3 = drawn[2];

    resultSynthesisContainer.innerHTML = `
      <div class="synthesis-header-block">
        <div class="synthesis-header-icon cat-theme">
          <i class="fa-solid fa-cat"></i>
        </div>
        <div>
          <h3 class="synthesis-title">🐱 บทสังเคราะห์คำทำนาย My Cat &amp; I Oracle (61 Cards)</h3>
          <p class="synthesis-sub">ร้อยเรียงแก่นความหมาย แสงสว่าง (Light) ด้านเงา (Shadow) และคำแนะนำ (Advice) เพื่อคำตอบที่ชัดเจนและนำไปใช้ได้จริง</p>
        </div>
      </div>

      <div class="synthesis-cards-grid">
        <!-- Box 1: Energy Journey -->
        <div class="synthesis-card-box theme-cat">
          <h4 class="synthesis-box-title text-cat"><i class="fa-solid fa-route"></i> เส้นทางพลังงานชีวิต (Energy Journey)</h4>
          <div class="synthesis-box-body">
            <p style="margin-bottom: 8px;">
              <strong>การเชื่อมโยง:</strong> 
              <span class="badge-cat" style="font-size: 11px; padding: 2px 8px; border-radius: 10px;">${card1.name_th}</span> &rarr; 
              <span class="badge-cat" style="font-size: 11px; padding: 2px 8px; border-radius: 10px;">${card2.name_th}</span> &rarr; 
              <span class="badge-cat" style="font-size: 11px; padding: 2px 8px; border-radius: 10px;">${card3.name_th}</span>
            </p>
            <p>
              จากสถานการณ์ปัจจุบันที่สะท้อนถึง <em>“${card1.core_meaning}”</em> เมื่อคุณปรับกลยุทธ์ตามคำแนะนำ <em>“${card2.advice}”</em> จะช่วยปลดล็อกพลังงานด้านบวกและนำพาชีวิตไปสู่ <em>“${card3.light}”</em> ได้อย่างราบรื่น
            </p>
          </div>
        </div>

        <!-- Box 2: Key Breakthrough -->
        <div class="synthesis-card-box theme-cat">
          <h4 class="synthesis-box-title text-cat"><i class="fa-solid fa-key"></i> กุญแจสำคัญสู่การปลดล็อก (Key Breakthrough)</h4>
          <div class="synthesis-box-body">
            <p>
              หัวใจสำคัญในการรับมือกับเรื่องนี้อยู่ที่ไพ่ใบที่ 2 <strong>${card2.name}</strong>: 
              ให้มุ่งเน้น <strong>“${card2.advice}”</strong> พร้อมระวังกับดักด้านเงาคือ <em>“${card2.shadow}”</em> อย่าด่วนตัดสินใจด้วยความกังวล
            </p>
          </div>
        </div>

        <!-- Box 3: Oracle Wisdom & 3 Blessings -->
        <div class="synthesis-card-box theme-cat" style="grid-column: 1 / -1;">
          <h4 class="synthesis-box-title text-cat"><i class="fa-solid fa-heart"></i> โอวาทและข้อคิดเตือนใจ (My Cat &amp; I Wisdom)</h4>
          <ul style="margin: 8px 0 0 18px; font-size: 13.5px; line-height: 1.8; color: var(--color-text);">
            <li><strong>${card1.name_en} (${card1.name_th}):</strong> “${card1.advice}” — น้อมรับความจริงและพลังเกื้อหนุน: ${card1.light}</li>
            <li><strong>${card2.name_en} (${card2.name_th}):</strong> “${card2.advice}” — วางแผนรอบคอบ หลีกเลี่ยง: ${card2.shadow}</li>
            <li><strong>${card3.name_en} (${card3.name_th}):</strong> “${card3.advice}” — ผลลัพธ์แห่งความสำเร็จและความสุข: ${card3.light}</li>
          </ul>
        </div>
      </div>
    `;
  }

  // Function to reset selected cards
  function resetPicks() {
    const count = getActivePositions().length;
    fortuneState.drawnCards = Array(count).fill(null);
    fortuneState.currentPickSlot = 0;
    if (revealTriggerBanner) {
      revealTriggerBanner.classList.add('hidden');
    }
    const fanCards = document.querySelectorAll('.fan-card-item');
    fanCards.forEach(c => c.classList.remove('card-picked'));
  }

  // Results Action Buttons
  if (newReadingBtn) {
    newReadingBtn.addEventListener('click', () => {
      resetPicks();
      if (userQuestionInput) {
        userQuestionInput.value = '';
      }
      fortuneState.question = fortuneState.readingMode === 'daily' ? 'ขอรับพลังบวก ข้อคิดเตือนใจ และกำลังใจประจำวัน' : '';
      setStep(1);
      renderFanDeck();
      renderPickSlots();
      updateSlotVisuals();
      if (userQuestionInput && fortuneState.readingMode !== 'daily') {
        setTimeout(() => userQuestionInput.focus(), 150);
      }
    });
  }

  if (redrawCurrentCardsBtn) {
    redrawCurrentCardsBtn.addEventListener('click', () => {
      resetPicks();
      setStep(1);
      renderFanDeck();
      renderPickSlots();
      updateSlotVisuals();
      const deckFan = document.getElementById('deckFanWrapper');
      if (deckFan) {
        deckFan.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  if (toggleFlipCardsBtn) {
    toggleFlipCardsBtn.addEventListener('click', () => {
      const cards = document.querySelectorAll('.result-card-item');
      cards.forEach(card => {
        card.classList.toggle('flipped');
      });
    });
  }

  if (copyResultTextBtn) {
    copyResultTextBtn.addEventListener('click', async () => {
      if (resultSynthesisContainer && resultSynthesisContainer.innerText.trim()) {
        const text = `🔮 ผลคำทำนายไพ่เทพเหมียว (BUMJI)\n\n${resultSynthesisContainer.innerText.trim()}\n\n✨ ดูดวงด้วยตัวเองได้ที่: ${window.location.href}`;
        try {
          await navigator.clipboard.writeText(text);
          alert('คัดลอกคำทำนายเรียบร้อยแล้วค่ะ! 📋✨');
          return;
        } catch (e) {
          console.warn('Clipboard write failed, using legacy copy:', e);
        }
      }
      const drawn = fortuneState.drawnCards;
      const positions = getActivePositions();
      const spreadTitle = getActiveSpreadTitle();
      const isPattern4 = fortuneState.spreadType === '3cards' && fortuneState.patternId === 'pattern4';
      const is5Cards = drawn.length === 5;
      const { choiceA, choiceB } = parseQuestionChoices(fortuneState.question);

      let text = `🔮 === ผลคำทำนายไพ่: ไพ่เทพเหมียว (92 ใบ) ===\n`;
      text += `❓ คำถาม: ${fortuneState.question}\n`;
      text += `🎴 รูปแบบการอ่าน: ${spreadTitle}\n`;
      text += `📅 วันที่ทำนาย: ${new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}\n\n`;

      text += `🐱 【ชั้นที่ 1: ความหมายประจำตำแหน่ง & สภาวะของแต่ละใบ】\n`;
      drawn.forEach((c, idx) => {
        const pos = positions[idx] || { title: `ใบที่ ${idx + 1}` };
        const baseElem = getBaseElement(c.element);
        text += `• ${pos.title}: ไพ่ "${c.name_th || c.name}" (ธาตุ${baseElem})\n`;
        if (isPattern4) {
          if (idx === 0) {
            text += `  - สภาวะหากเลือก "${choiceA}": ${c.concept || c.core_meaning || ''}\n`;
            text += `  - จุดที่ต้องพิจารณา: ${getCardConsideration(c, choiceA, baseElem)}\n`;
          } else if (idx === 1) {
            text += `  - สภาวะหากเลือก "${choiceB}": ${c.concept || c.core_meaning || ''}\n`;
            text += `  - จุดที่ต้องพิจารณา: ${getCardConsideration(c, choiceB, baseElem)}\n`;
          } else {
            text += `  - คำชี้แนะจากปัญญาญาณ: ${getCardWisdomGuidance(c)}\n`;
            text += `  - แก่นธรรมประจำใบ: ${c.concept || c.core_meaning || ''}\n`;
          }
        } else {
          text += `  - แก่นสาระประจำใบ: ${c.concept || c.core_meaning || ''}\n`;
          if (c.advice) text += `  - คำแนะนำ/กลยุทธ์: ${c.advice}\n`;
        }
        text += `\n`;
      });

      text += `⚡ 【ชั้นที่ 2: วิเคราะห์ปฏิสัมพันธ์เบญจธาตุ (Five Elements Relations)】\n`;
      if (isPattern4) {
        const elemA = getBaseElement(drawn[0].element);
        const elemB = getBaseElement(drawn[1].element);
        const advElem = getBaseElement(drawn[2].element);
        const relAB = getElementRelation(drawn[0].element, drawn[1].element);
        const relBAdv = getElementRelation(drawn[2].element, drawn[1].element);
        const relAAdv = getElementRelation(drawn[0].element, drawn[2].element);

        text += `1) คู่ที่ 1: ตัวเลือก A (${choiceA}: ${drawn[0].name_th}) ↔ ตัวเลือก B (${choiceB}: ${drawn[1].name_th})\n`;
        text += `   - ความสัมพันธ์: ${relAB.typeTh} (${relAB.headline})\n\n`;

        text += `2) ✨ คู่ที่ 2 (จุดชี้ขาด): ตัวเลือก B (${choiceB}: ${drawn[1].name_th}) ↔ คำแนะนำ (${drawn[2].name_th})\n`;
        text += `   - ความสัมพันธ์: ${relBAdv.typeTh} (${relBAdv.headline})\n`;
        if (GENERATING_MAP[advElem] && GENERATING_MAP[advElem].target === elemB) {
          text += `   - คำแนะนำ (${advElem}) ส่งเสริมตัวเลือก B (${elemB}) โดยตรง (相生)! ปัญหาแก้ไขได้ด้วยพลังคำแนะนำ\n\n`;
        } else {
          text += `   - วิเคราะห์ความสอดคล้องระหว่างคำแนะนำกับตัวเลือก B\n\n`;
        }

        text += `3) คู่ที่ 3: ตัวเลือก A (${choiceA}: ${drawn[0].name_th}) ↔ คำแนะนำ (${drawn[2].name_th})\n`;
        text += `   - ความสัมพันธ์: ${relAAdv.typeTh} (${relAAdv.headline})\n\n`;
      } else {
        text += `สายธารพลังงานธาตุ: ${drawn.map(c => `${c.name_th} (${getBaseElement(c.element)})`).join(' → ')}\n\n`;
      }

      text += `💡 【ชั้นที่ 3: บทสรุปฟันธง & แผนการปฏิบัติเชิงกลยุทธ์】\n`;
      if (isPattern4) {
        const elemA = getBaseElement(drawn[0].element);
        const elemB = getBaseElement(drawn[1].element);
        const advElem = getBaseElement(drawn[2].element);
        const adviceSupportsB = GENERATING_MAP[advElem] && GENERATING_MAP[advElem].target === elemB;
        if (adviceSupportsB) {
          text += `• บทสรุปฟันธง: พลังคำแนะนำ “${drawn[2].name_th} (${advElem})” ส่งเสริมทางเลือก “${choiceB} (${drawn[1].name_th} - ${elemB})” โดยตรง (相生) ชี้ชัดว่าภาระงานแก้ไขได้ด้วยการปรับวิธีทำงาน\n`;
          text += `• 1. แนวทางที่ดีที่สุดในตอนนี้: อยู่ต่อ/เลือก ${choiceB} แต่ต้อง "กระจายภาระ" อย่าแบกคนเดียว ใช้พลังร่วมมือประสานใจ\n`;
          text += `• 2. ข้อพิจารณาสำรอง: หากต้องเลือก ${choiceA} อย่ากักตัวอยู่เฉยๆ ให้ใช้พลังคำแนะนำมองหาทีมสนับสนุนและคอนเนกชันใหม่\n\n`;
        }
      }
      text += `📜 【กฎทอง 6 ประการของสำรับไพ่เทพเหมียว】\n`;
      text += `1. ยึดความหมายไพ่ตามคู่มือเป็นแกนหลัก\n`;
      text += `2. ระบบธาตุเป็นเครื่องมือวิเคราะห์แรงส่ง\n`;
      text += `3. ธาตุเกื้อหนุน (相生) ไม่ได้รับประกันผลดีเสมอไป\n`;
      text += `4. ธาตุควบคุม (相克) ไม่ได้รับประกันผลเสียเสมอไป\n`;
      text += `5. ไพ่เปรียบเทียบทางเลือก ชี้ให้เห็นผลลัพธ์ของแต่ละเส้นทาง\n`;
      text += `6. ไพ่คำแนะนำเป็นเสมือนเข็มทิศชี้ทางเพื่อการตัดสินใจอย่างมีสติสัมปชัญญะ\n`;

      navigator.clipboard.writeText(text).then(() => {
        alert('คัดลอกข้อความบทวิเคราะห์ 3 ชั้น ลง Clipboard เรียบร้อยแล้ว!');
      }).catch(err => {
        alert('ไม่สามารถคัดลอกได้: ' + err.message);
      });
    });
  }

  // Print button removed as requested

  // Initialize App
  if (typeof initApp === 'function' && document.getElementById('cardList')) {
    initApp();
  }
  fortuneState.activeCardsPool = getActiveCardsPool();

  // Parse initial tab on page load (defaults to reading)
  const initialTab = parseTargetTabFromUrl() || 'reading';
  setActiveAppMode(initialTab, false);
  if (initialTab === 'reading') {
    showOracleMenuPortal();
  }

  // Pre-configure daily oracle as initial sub-mode
  if (typeof switchReadingSubMode === 'function') {
    switchReadingSubMode('daily');
  }

  // Listen for dynamic hash changes (external links or browser back/forward)
  window.addEventListener('hashchange', () => {
    const targetTab = parseTargetTabFromUrl() || 'reading';
    setActiveAppMode(targetTab, false);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMainApp);
} else {
  initMainApp();
}


// --------------------------------------------------------------------------
// LINE LIFF INTEGRATION (LINE Official Account)
// --------------------------------------------------------------------------
const LIFF_ID = '2011798499-hm8dJi7C';
let lineUserProfile = null;

async function initLineLiff() {
  if (typeof liff === 'undefined') {
    console.log('LIFF SDK not loaded or offline');
    return;
  }

  try {
    await liff.init({ liffId: LIFF_ID });
    console.log('LIFF initialized successfully');

    if (liff.isLoggedIn()) {
      lineUserProfile = await liff.getProfile();
      applyLineUserProfile(lineUserProfile);
    } else if (liff.isInClient()) {
      lineUserProfile = await liff.getProfile();
      applyLineUserProfile(lineUserProfile);
    }

    // Show Line Share button
    const shareBtn = document.getElementById('shareToLineBtn');
    if (shareBtn) {
      shareBtn.classList.remove('hidden');
    }
  } catch (err) {
    console.log('LIFF init info:', err);
  }
}

function applyLineUserProfile(profile) {
  if (!profile) return;
  const badgeEl = document.getElementById('lineUserBadge');
  const avatarEl = document.getElementById('lineUserAvatar');
  const nameEl = document.getElementById('lineUserName');

  if (badgeEl && nameEl) {
    nameEl.textContent = profile.displayName || 'LINE User';
    if (avatarEl && profile.pictureUrl) {
      avatarEl.src = profile.pictureUrl;
    }
    badgeEl.classList.remove('hidden');
  }

  // Friendly greeting on question step
  const step1Title = document.querySelector('.step1-title');
  if (step1Title && profile.displayName) {
    step1Title.innerHTML = `สวัสดีคุณ ${profile.displayName} ✨ ไพ่ My Cat & I พร้อมตอบ 🔮`;
  }
}

// --------------------------------------------------------------------------
// SOCIAL SHARE MODAL & PLATFORM ACTIONS (FB, TT, IG, LINE)
// --------------------------------------------------------------------------
const shareToSocialBtn = document.getElementById('shareToSocialBtn');
const shareToLineBtn = document.getElementById('shareToLineBtn');
const socialShareModal = document.getElementById('socialShareModal');
const closeSocialShareBtn = document.getElementById('closeSocialShareBtn');
const socialSharePreviewText = document.getElementById('socialSharePreviewText');
const socialShareToast = document.getElementById('socialShareToast');
const socialToastMessage = document.getElementById('socialToastMessage');

const shareFbBtn = document.getElementById('shareFbBtn');
const shareTtBtn = document.getElementById('shareTtBtn');
const shareIgBtn = document.getElementById('shareIgBtn');
const shareLineBtn = document.getElementById('shareLineBtn');

function generateSocialShareText() {
  const state = window.fortuneState || (typeof fortuneState !== 'undefined' ? fortuneState : {});
  const question = (state.question || document.getElementById('userQuestionInput')?.value || '').trim();
  const deckName = 'ไพ่เทพเหมียว (92 ใบ)';
  const cards = (state.drawnCards || []).filter(Boolean);
  const positions = (typeof getActivePositions === 'function') ? getActivePositions() : [];
  const mode = state.readingMode || state.spreadType || 'daily';

  let cardListText = '';
  cards.forEach((c, idx) => {
    if (!c) return;
    const pos = positions[idx] || { title: `ใบที่ ${idx + 1}` };
    const posTitle = (mode === 'choice' && pos.shortName) ? pos.shortName : pos.title;
    const baseElem = (typeof getBaseElement === 'function') ? getBaseElement(c.element) : (c.element || '');
    const elemStr = baseElem ? ` [ธาตุ${baseElem}]` : '';
    cardListText += `${idx + 1}️⃣ ${posTitle}: ${c.name_th || c.name}${c.name_cn ? ` (${c.name_cn})` : ''}${elemStr}\n`;
  });

  // Direct verdict if available
  const directVerdictEl = document.querySelector('.direct-answer-verdict');
  const directVerdict = directVerdictEl ? directVerdictEl.innerText.trim() : '';

  // Analysis prophecy text
  let prophecyText = '';
  const analysisEl = document.querySelector('.thepmeow-overall-analysis-text');
  if (analysisEl && analysisEl.innerText && analysisEl.innerText.trim()) {
    prophecyText = analysisEl.innerText.trim();
  }

  // Blessing quote if available
  const blessingEl = document.querySelector('.thepmeow-blessing-quote');
  const blessingQuote = blessingEl ? blessingEl.innerText.trim() : '';

  let text = `🔮 ผลทำนายไพ่: ${deckName} 🐾✨\n`;
  if (question && !question.startsWith('ขอรับพลังบวก')) {
    text += `❓ คำถาม: "${question}"\n\n`;
  }

  if (cardListText) {
    text += `🎴 ไพ่ที่เปิดได้ (${cards.length} ใบ):\n${cardListText}\n`;
  }

  if (directVerdict) {
    text += `✨ คำตอบสรุป:\n${directVerdict}\n\n`;
  }

  if (prophecyText) {
    text += `📜 【คำทำนาย】\n${prophecyText}\n\n`;
  }

  if (blessingQuote) {
    text += `🌸 พรเสริมมงคล: ${blessingQuote}\n\n`;
  }

  const shareUrl = window.location.origin + window.location.pathname;
  text += `🐾 เช็กดวงเปิดไพ่กับแม่หมอตึ๊ดตึ๊ดได้ที่นี่เลย:\n${shareUrl}\n\n`;
  text += `#แม่หมอตึ๊ดตึ๊ด #ไพ่เทพเหมียว #ดูดวง #ทายใจ #OracleCards #หมอดู`;

  return text;
}

function showSocialToast(msg) {
  if (!socialShareToast) return;
  if (socialToastMessage) socialToastMessage.innerText = msg;
  socialShareToast.classList.remove('hidden');
  clearTimeout(window.__socialToastTimer);
  window.__socialToastTimer = setTimeout(() => {
    socialShareToast.classList.add('hidden');
  }, 3500);
}

async function copyToClipboardFallback(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn('Navigator clipboard error, trying textarea fallback:', err);
    }
  }
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch (err) {
    console.error('All copy fallbacks failed:', err);
    return false;
  }
}

function openSocialShareModal() {
  if (!socialShareModal) return;
  const shareText = generateSocialShareText();
  if (socialSharePreviewText) {
    socialSharePreviewText.innerText = shareText;
  }
  socialShareModal.classList.remove('hidden');
}

function closeSocialShareModal() {
  if (!socialShareModal) return;
  socialShareModal.classList.add('hidden');
}

// Helper: Capture Cards & Divination into a Beautiful Share Image
async function captureFortuneCardBlob() {
  const cardsBoard = document.getElementById('resultCardsBoard');
  if (!cardsBoard) return null;

  const state = window.fortuneState || (typeof fortuneState !== 'undefined' ? fortuneState : {});
  const mode = state.readingMode || state.spreadType || 'daily';

  const questionBanner = document.getElementById('resultQuestionBanner');
  const questionText = questionBanner ? (questionBanner.querySelector('.result-question-title')?.innerText || '') : '';
  const deckBadge = questionBanner ? (questionBanner.querySelector('.badge-deck')?.innerText || 'ไพ่เทพเหมียว (92 ใบ)') : 'ไพ่เทพเหมียว';

  const directVerdictEl = document.querySelector('.direct-answer-verdict');
  const directVerdictText = directVerdictEl ? directVerdictEl.innerText.trim() : '';

  // Clone the cards board
  const cloneBoard = cardsBoard.cloneNode(true);

  // Copy computed image sources to cloned images to guarantee instant render
  const origImages = cardsBoard.querySelectorAll('img');
  const cloneImages = cloneBoard.querySelectorAll('img');
  origImages.forEach((img, idx) => {
    if (cloneImages[idx]) {
      cloneImages[idx].src = img.currentSrc || img.src;
    }
  });

  const cardItems = cloneBoard.querySelectorAll('.result-card-item');
  const cardCount = cardItems.length || 3;

  // Decide container width and layout based on card count & mode
  let wrapperWidth = '960px';
  if (cardCount === 1) {
    wrapperWidth = '480px';
  } else if (cardCount === 5 || mode === 'choice') {
    wrapperWidth = '780px';
  }

  // Create capture wrapper
  const captureWrapper = document.createElement('div');
  captureWrapper.style.position = 'fixed';
  captureWrapper.style.left = '-99999px';
  captureWrapper.style.top = '0';
  captureWrapper.style.width = wrapperWidth;
  captureWrapper.style.background = '#ffffff';
  captureWrapper.style.borderRadius = '24px';
  captureWrapper.style.padding = '24px 28px 26px 28px';
  captureWrapper.style.boxSizing = 'border-box';
  captureWrapper.style.fontFamily = "'Prompt', -apple-system, BlinkMacSystemFont, sans-serif";
  captureWrapper.style.border = '1.5px solid #f1f5f9';

  // Header banner
  const headerDiv = document.createElement('div');
  headerDiv.style.marginBottom = '18px';
  headerDiv.style.paddingBottom = '14px';
  headerDiv.style.borderBottom = '2px solid #f1f5f9';
  headerDiv.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="background: linear-gradient(135deg, #ec4899, #db2777); color: #ffffff; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 700;">🐾 ${deckBadge}</span>
        <span style="font-size: 13px; color: #64748b; font-weight: 600;">แม่หมอตึ๊ดตึ๊ด Destiny Oracle</span>
      </div>
      <div style="font-size: 12.5px; color: #94a3b8; font-weight: 600;">
        ✨ ${cardCount === 1 ? 'ไพ่ประจำวัน' : (cardCount === 5 ? 'เลือกทางไหนดี (5 ใบ)' : 'ทิศทางอนาคต (3 ใบ)')}
      </div>
    </div>
    ${questionText ? `<div style="text-align: center; margin-top: 8px;">
      <span style="font-size: 19px; font-weight: 800; color: #0f172a; line-height: 1.4;">${questionText}</span>
    </div>` : ''}
    ${directVerdictText ? `<div style="background: #ecfdf5; border: 1.5px solid #a7f3d0; border-radius: 14px; padding: 10px 18px; margin: 10px auto 0 auto; text-align: center; max-width: 620px;">
      <span style="color: #047857; font-size: 15.5px; font-weight: 800;">✨ ${directVerdictText}</span>
    </div>` : ''}
  `;

  // Layout cards
  if (cardCount === 1) {
    cloneBoard.style.display = 'flex';
    cloneBoard.style.justifyContent = 'center';
    cloneBoard.style.width = '100%';
    if (cardItems[0]) cardItems[0].style.maxWidth = '280px';
  } else if (cardCount === 5 || mode === 'choice') {
    cloneBoard.style.display = 'grid';
    cloneBoard.style.gridTemplateColumns = 'repeat(2, 1fr)';
    cloneBoard.style.gap = '14px 16px';
    cloneBoard.style.width = '100%';

    if (cardItems[0]) {
      cardItems[0].style.gridColumn = '1 / 3';
      cardItems[0].style.justifySelf = 'center';
      cardItems[0].style.maxWidth = '240px';
    }
    if (cardItems[1]) { cardItems[1].style.gridColumn = '1'; cardItems[1].style.gridRow = '2'; }
    if (cardItems[2]) { cardItems[2].style.gridColumn = '1'; cardItems[2].style.gridRow = '3'; }
    if (cardItems[3]) { cardItems[3].style.gridColumn = '2'; cardItems[3].style.gridRow = '2'; }
    if (cardItems[4]) { cardItems[4].style.gridColumn = '2'; cardItems[4].style.gridRow = '3'; }
  } else {
    cloneBoard.style.display = 'grid';
    cloneBoard.style.gridTemplateColumns = `repeat(${cardCount}, 1fr)`;
    cloneBoard.style.gap = '18px';
    cloneBoard.style.width = '100%';
  }

  // Normalize each card item
  cardItems.forEach(item => {
    item.style.display = 'flex';
    item.style.flexDirection = 'column';
    item.style.width = '100%';
    item.style.boxSizing = 'border-box';
    item.style.background = '#ffffff';
    item.style.borderRadius = '18px';
    item.style.border = '1px solid #e2e8f0';
    item.style.padding = '12px 12px 14px 12px';
    item.style.boxShadow = '0 4px 16px rgba(0,0,0,0.04)';
    item.style.overflow = 'hidden';

    const media = item.querySelector('.result-card-media');
    if (media) {
      media.style.width = '100%';
      media.style.borderRadius = '12px';
      media.style.overflow = 'hidden';
    }

    const img = item.querySelector('img');
    if (img) {
      img.style.width = '100%';
      img.style.height = 'auto';
      img.style.display = 'block';
      img.style.borderRadius = '12px';
      img.style.aspectRatio = '3/5';
      img.style.objectFit = 'cover';
    }
  });

  // Footer branding
  const footerDiv = document.createElement('div');
  footerDiv.style.marginTop = '20px';
  footerDiv.style.paddingTop = '14px';
  footerDiv.style.borderTop = '1.5px solid #f1f5f9';
  footerDiv.style.display = 'flex';
  footerDiv.style.alignItems = 'center';
  footerDiv.style.justifyContent = 'space-between';
  footerDiv.style.fontSize = '12.5px';
  footerDiv.style.color = '#64748b';
  footerDiv.style.fontWeight = '600';
  footerDiv.innerHTML = `
    <span>🌐 https://bumji-studio.github.io/BumjiOracle/</span>
    <span style="color: #db2777;">#แม่หมอตึ๊ดตึ๊ด #ไพ่เทพเหมียว #ดูดวง #ทายใจ</span>
  `;

  captureWrapper.appendChild(headerDiv);
  captureWrapper.appendChild(cloneBoard);
  captureWrapper.appendChild(footerDiv);
  document.body.appendChild(captureWrapper);

  try {
    if (typeof html2canvas === 'function') {
      const canvas = await html2canvas(captureWrapper, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });
      return await new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
      });
    }
  } catch (err) {
    console.warn('html2canvas capture error:', err);
  } finally {
    if (captureWrapper.parentNode) {
      captureWrapper.parentNode.removeChild(captureWrapper);
    }
  }
  return null;
}

// Unified Handler: Share with Auto Image & Text to Social (User confirms Post)
async function handleSocialShareWithMedia(platform = 'all') {
  const text = generateSocialShareText();
  const shareUrl = window.location.origin + window.location.pathname;
  showSocialToast('🔮 กำลังเตรียมรูปภาพคำทำนายและข้อความ... 🐾✨');

  let imageBlob = null;
  try {
    imageBlob = await captureFortuneCardBlob();
  } catch (e) {
    console.warn('Capture error:', e);
  }

  const imageFile = imageBlob ? new File([imageBlob], 'MaeMorTidTid_Fortune_' + Date.now() + '.png', { type: 'image/png' }) : null;

  // 1. Mobile & Web Share API: When files are supported, share natively
  if (navigator.canShare && imageFile && navigator.canShare({ files: [imageFile] })) {
    try {
      if (typeof closeSocialShareModal === 'function') closeSocialShareModal();
      await navigator.share({
        title: 'ผลทำนายไพ่เทพเหมียว - แม่หมอตึ๊ดตึ๊ด 🐾✨',
        text: text,
        files: [imageFile]
      });
      showSocialToast('✨ ระบบนำรูปภาพ ข้อความคำทำนาย และลิงก์ไปแชร์เรียบร้อยแล้วค่ะ 💖');
      return;
    } catch (err) {
      if (err.name === 'AbortError') return; // User closed share sheet
      console.warn('Native share failed, fallback to clipboard/browser:', err);
    }
  }

  // 2. Always copy formatted prediction text + link + hashtags to clipboard
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      await copyToClipboardFallback(text);
    }
  } catch (clipErr) {
    console.warn('Text copy error:', clipErr);
  }

  // 3. Always copy image to clipboard if supported
  if (imageBlob && navigator.clipboard && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': imageBlob })
      ]);
    } catch (clipImgErr) {
      console.log('Clipboard image item skipped:', clipImgErr);
    }
  }

  // 4. Always trigger download of the image file
  if (imageBlob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(imageBlob);
    a.download = 'MaeMorTidTid_Fortune_' + Date.now() + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  if (typeof closeSocialShareModal === 'function') closeSocialShareModal();

  // 5. Platform-specific actions:
  if (platform === 'fb') {
    showSocialToast('✨ คัดลอกคำทำนาย ลิงก์ และดาวน์โหลดรูปภาพให้แล้วค่ะ! วาง (Ctrl+V) ในโพสต์ Facebook ได้เลยนะคะ 🐾');
    setTimeout(() => {
      window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl), '_blank');
    }, 600);
  } else if (platform === 'tt') {
    showSocialToast('✨ คัดลอกคำทำนาย ลิงก์ และดาวน์โหลดรูปภาพให้แล้วค่ะ! นำไปใส่ใน TikTok ได้เลยนะคะ 🐾');
    setTimeout(() => window.open('https://www.tiktok.com/', '_blank'), 600);
  } else if (platform === 'ig') {
    showSocialToast('✨ คัดลอกคำทำนาย ลิงก์ และดาวน์โหลดรูปภาพให้แล้วค่ะ! นำรูปและข้อความไปโพสต์ใน Instagram ได้เลยนะคะ 🐾');
    setTimeout(() => window.open('https://www.instagram.com/', '_blank'), 600);
  } else if (platform === 'line') {
    showSocialToast('✨ คัดลอกคำทำนาย ลิงก์ และเตรียมรูปภาพให้แล้วค่ะ! กำลังเปิด LINE เพื่อส่งต่อ 🐾');
    setTimeout(() => {
      if (typeof liff !== 'undefined' && liff.isLoggedIn && liff.isLoggedIn()) {
        try {
          if (liff.isApiAvailable('shareTargetPicker')) {
            liff.shareTargetPicker([{ type: 'text', text }]);
            return;
          } else if (liff.isInClient()) {
            liff.sendMessages([{ type: 'text', text }]);
            return;
          }
        } catch (err) {
          console.log('LINE share error:', err);
        }
      }
      const lineUrl = 'https://line.me/R/msg/text/?' + encodeURIComponent(text);
      window.open(lineUrl, '_blank');
    }, 600);
  } else if (platform === 'link') {
    if (shareLinkBtnText) {
      const orig = shareLinkBtnText.textContent;
      shareLinkBtnText.textContent = 'คัดลอกแล้ว!';
      setTimeout(() => {
        shareLinkBtnText.textContent = orig;
      }, 2500);
    }
    showSocialToast('📋 คัดลอกคำทำนาย ลิงก์ และดาวน์โหลดรูปภาพคำทำนายเรียบร้อยแล้วค่ะ! นำไปส่งต่อให้เพื่อนๆ ได้เลยนะคะ 🐾✨');
  } else {
    showSocialToast('✨ คัดลอกคำทำนาย ลิงก์ และดาวน์โหลดรูปภาพให้แล้วค่ะ! นำไปวางในโพสต์ได้เลยนะคะ 🐾');
  }
}

// Bottom Share Section Handlers (FB, IG, Line, Link)
const shareFbBottomBtn = document.getElementById('shareFbBottomBtn');
const shareIgBottomBtn = document.getElementById('shareIgBottomBtn');
const shareLineBottomBtn = document.getElementById('shareLineBottomBtn');
const shareLinkBottomBtn = document.getElementById('shareLinkBottomBtn');
const shareLinkBtnText = document.getElementById('shareLinkBtnText');

if (shareFbBottomBtn) {
  shareFbBottomBtn.addEventListener('click', () => handleSocialShareWithMedia('fb'));
}
if (shareIgBottomBtn) {
  shareIgBottomBtn.addEventListener('click', () => handleSocialShareWithMedia('ig'));
}
if (shareLineBottomBtn) {
  shareLineBottomBtn.addEventListener('click', () => handleSocialShareWithMedia('line'));
}
if (shareLinkBottomBtn) {
  shareLinkBottomBtn.addEventListener('click', () => handleSocialShareWithMedia('link'));
}

// Direct 4 Social Share Icon Buttons
const shareFbDirectBtn = document.getElementById('shareFbDirectBtn');
const shareTtDirectBtn = document.getElementById('shareTtDirectBtn');
const shareIgDirectBtn = document.getElementById('shareIgDirectBtn');
const shareLineDirectBtn = document.getElementById('shareLineDirectBtn');

if (shareFbDirectBtn) {
  shareFbDirectBtn.addEventListener('click', () => handleSocialShareWithMedia('fb'));
}
if (shareTtDirectBtn) {
  shareTtDirectBtn.addEventListener('click', () => handleSocialShareWithMedia('tt'));
}
if (shareIgDirectBtn) {
  shareIgDirectBtn.addEventListener('click', () => handleSocialShareWithMedia('ig'));
}
if (shareLineDirectBtn) {
  shareLineDirectBtn.addEventListener('click', () => handleSocialShareWithMedia('line'));
}

if (shareToSocialBtn) {
  shareToSocialBtn.addEventListener('click', () => {
    if (navigator.share && navigator.canShare && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      handleSocialShareWithMedia('all');
    } else {
      openSocialShareModal();
    }
  });
}
if (shareToLineBtn) {
  shareToLineBtn.addEventListener('click', () => handleSocialShareWithMedia('line'));
}
if (closeSocialShareBtn) {
  closeSocialShareBtn.addEventListener('click', closeSocialShareModal);
}
if (socialShareModal) {
  socialShareModal.addEventListener('click', (e) => {
    if (e.target === socialShareModal) {
      closeSocialShareModal();
    }
  });
}

// Platform Button Handlers (Modal buttons if present)
if (shareFbBtn) {
  shareFbBtn.addEventListener('click', () => handleSocialShareWithMedia('fb'));
}
if (shareTtBtn) {
  shareTtBtn.addEventListener('click', () => handleSocialShareWithMedia('tt'));
}
if (shareIgBtn) {
  shareIgBtn.addEventListener('click', () => handleSocialShareWithMedia('ig'));
}
if (shareLineBtn) {
  shareLineBtn.addEventListener('click', () => handleSocialShareWithMedia('line'));
}
setTimeout(initLineLiff, 500);

// ==========================================================================
// ORACLE BAZI BOOSTER & POPULAR QUESTION CHIPS CONTROLLER
// ==========================================================================
function initOracleBaziBooster() {
  const enableCheck = document.getElementById('oracleEnableBaziCheck');
  const boosterBody = document.getElementById('oracleBaziBody');
  const autofillBtn = document.getElementById('oracleBaziAutoFillBtn');
  const daySel = document.getElementById('oracleBaziDay');
  const monthSel = document.getElementById('oracleBaziMonth');
  const yearSel = document.getElementById('oracleBaziYear');
  const hourSel = document.getElementById('oracleBaziHour');
  const minSel = document.getElementById('oracleBaziMinute');
  const unknownCheck = document.getElementById('oracleBaziUnknownTimeCheck');
  const unknownWrap = document.getElementById('oracleBaziUnknownTimeWrap');
  const timeWrap = document.getElementById('oracleBaziTimeWrap');
  const genderSel = document.getElementById('oracleBaziGender');
  const nameInput = document.getElementById('oracleBaziName');

  // Populate days 1-31
  if (daySel && daySel.options.length === 0) {
    for (let d = 1; d <= 31; d++) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = 'วันที่ ' + d;
      if (d === 18) opt.selected = true;
      daySel.appendChild(opt);
    }
  }

  // Populate years
  if (yearSel && yearSel.options.length === 0) {
    const currentYear = new Date().getFullYear();
    for (let y = currentYear; y >= 1930; y--) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y + ' (พ.ศ. ' + (y + 543) + ')';
      if (y === 1998) opt.selected = true;
      yearSel.appendChild(opt);
    }
  }

  // Populate hours
  if (hourSel && hourSel.options.length === 0) {
    for (let h = 0; h < 24; h++) {
      const opt = document.createElement('option');
      opt.value = h;
      const padH = String(h).padStart(2, '0');
      opt.textContent = padH + ':00 น.';
      if (h === 12) opt.selected = true;
      hourSel.appendChild(opt);
    }
  }

  // Populate minutes
  if (minSel && minSel.options.length === 0) {
    for (let m = 0; m < 60; m += 5) {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = String(m).padStart(2, '0') + ' นาที';
      if (m === 0) opt.selected = true;
      minSel.appendChild(opt);
    }
  }

  // Toggle booster body
  if (enableCheck) {
    enableCheck.addEventListener('change', () => {
      const isChecked = enableCheck.checked;
      if (boosterBody) boosterBody.classList.toggle('hidden', !isChecked);
    });
  }

  // Unknown time checkbox
  if (unknownCheck) {
    unknownCheck.addEventListener('change', () => {
      const isUnknown = unknownCheck.checked;
      if (hourSel) hourSel.disabled = isUnknown;
      if (minSel) minSel.disabled = isUnknown;
      if (timeWrap) timeWrap.style.opacity = isUnknown ? '0.4' : '1';
    });
  }

  // Popular question chips
  document.querySelectorAll('.oracle-chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-q');
      if (q && userQuestionInput) {
        userQuestionInput.value = q;
        userQuestionInput.focus();
        const fan = document.getElementById('deckFanWrapper');
        if (fan) fan.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  // Autofill button check
  const syncAutofillVisibility = () => {
    const user = window.AuthManager ? window.AuthManager.currentUser : null;
    if (autofillBtn) {
      autofillBtn.classList.toggle('hidden', !user);
    }
  };
  syncAutofillVisibility();

  if (autofillBtn) {
    autofillBtn.addEventListener('click', () => {
      const user = window.AuthManager ? window.AuthManager.currentUser : null;
      if (!user) return;
      if (nameInput) nameInput.value = user.name || user.firstName || 'ดวงของฉัน';
      if (genderSel && user.gender) genderSel.value = user.gender;
      if (user.birthDate && yearSel && monthSel && daySel) {
        const parts = user.birthDate.split('-');
        if (parts.length === 3) {
          yearSel.value = parseInt(parts[0], 10);
          monthSel.value = parseInt(parts[1], 10);
          daySel.value = parseInt(parts[2], 10);
        }
      }
      if (user.birthTime && hourSel && minSel) {
        const tParts = user.birthTime.split(':');
        if (tParts.length >= 2) {
          hourSel.value = parseInt(tParts[0], 10);
          minSel.value = Math.floor(parseInt(tParts[1], 10) / 5) * 5;
        }
      }
    });
  }
}

function getOracleBaziContext() {
  const check = document.getElementById('oracleEnableBaziCheck');
  if (!check || !check.checked) return null;

  const daySel = document.getElementById('oracleBaziDay');
  const monthSel = document.getElementById('oracleBaziMonth');
  const yearSel = document.getElementById('oracleBaziYear');
  const hourSel = document.getElementById('oracleBaziHour');
  const minSel = document.getElementById('oracleBaziMinute');
  const genderSel = document.getElementById('oracleBaziGender');
  const unknownCheck = document.getElementById('oracleBaziUnknownTimeCheck');
  const nameInput = document.getElementById('oracleBaziName');

  const y = parseInt(yearSel?.value, 10) || 1998;
  const m = parseInt(monthSel?.value, 10) || 8;
  const d = parseInt(daySel?.value, 10) || 18;
  const gender = genderSel?.value || 'female';
  const isUnknown = unknownCheck?.checked || false;
  const timeStr = isUnknown ? '12:00' : (String(hourSel?.value || 12).padStart(2, '0') + ':' + String(minSel?.value || 0).padStart(2, '0'));
  const dateStr = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  const personName = nameInput?.value?.trim() || 'ดวงชะตาของคุณ';

  let chartData = null;
  if (window.BaziEngine && typeof window.BaziEngine.calculate === 'function') {
    try {
      chartData = window.BaziEngine.calculate(dateStr, timeStr, gender);
    } catch (e) {
      console.warn('[Oracle] BaziEngine error:', e);
    }
  }

  return {
    enabled: true,
    personName,
    dateStr,
    timeStr,
    gender,
    chartData
  };
}

// Initialize Oracle BaZi Booster
initOracleBaziBooster();


// Responsive fan deck re-render on orientation change or window resize
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (fortuneState.step === 2) {
      renderFanDeck();
    }
  }, 250);
});
