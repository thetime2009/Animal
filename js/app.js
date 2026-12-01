window.AnimalBoard = window.AnimalBoard || {};

(function (ns) {
  const PASTEL_COLORS = ['#FEF3C7', '#FFEDD5', '#DCFCE7', '#DBEAFE', '#FCE7F3', '#F3E8FF'];

  const state = {
    pages: [],
    currentPageId: 'page-1',
    style: 'modern', // 'classic' | 'modern' | 'focus'
    cols: 4,
    duration: 2.0,
    bilingual: true,
    speakWord: true,
    editMode: false,
    darkTheme: false,
    focusIndex: 0,
    quizMode: false,
    quizTargetId: null,
    quizScore: 0,
    // Modal draft state
    editingCardId: null,
    draftImgUrl: null,
    draftSvg: null,
    draftAudioUrl: null,
    splitterDataUrl: null,
    mediaRecorder: null,
    audioChunks: []
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getCurrentPage() {
    return state.pages.find((p) => p.id === state.currentPageId) || state.pages[0];
  }

  function showToast(msg, icon = '✅') {
    const toast = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    document.getElementById('toast-icon').textContent = icon;
    toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  async function persistPages() {
    await ns.db.savePages(state.pages);
  }

  function persistSettings() {
    ns.db.saveSettings({
      currentPageId: state.currentPageId,
      style: state.style,
      cols: state.cols,
      duration: state.duration,
      bilingual: state.bilingual,
      speakWord: state.speakWord,
      darkTheme: state.darkTheme
    });
  }

  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.darkTheme);
    const btn = document.getElementById('btn-theme');
    if (btn) btn.textContent = state.darkTheme ? '☀️' : '🌙';
  }

  ns.toggleTheme = function () {
    state.darkTheme = !state.darkTheme;
    applyTheme();
    persistSettings();
  };

  function renderPageTabs() {
    const container = document.getElementById('page-tabs');
    container.innerHTML = state.pages.map((p) => {
      const active = p.id === state.currentPageId;
      return `
        <button class="page-tab ${active ? 'active' : ''}" onclick="window.AnimalBoard.switchPage('${esc(p.id)}')">
          <span>📄</span>
          <span>${esc(p.name)}</span>
          <span style="opacity:0.75;">(${p.items.length})</span>
        </button>
      `;
    }).join('');
  }

  function renderToolbarButtons() {
    document.querySelectorAll('.style-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.style === state.style);
    });
    document.querySelectorAll('.col-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.col) === state.cols);
    });
    document.getElementById('dur-slider').value = state.duration;
    document.getElementById('dur-label').textContent = `${state.duration.toFixed(1)} วินาที`;
    document.getElementById('toggle-bilingual').checked = state.bilingual;
    document.getElementById('toggle-tts').checked = state.speakWord;
    document.getElementById('toggle-edit').checked = state.editMode;
  }

  function renderVisual(item) {
    if (item.imgUrl) {
      return `<img src="${item.imgUrl}" alt="${esc(item.th)}" />`;
    }
    return item.svg || '';
  }

  function renderBoard() {
    const page = getCurrentPage();
    if (!page) return;
    const wrapper = document.getElementById('board-wrapper');
    const content = document.getElementById('board-content');

    document.getElementById('board-title').textContent = page.name;
    document.getElementById('board-count').textContent = `${page.items.length} ภาพ`;
    wrapper.classList.toggle('classic-mode', state.style === 'classic');

    if (page.items.length === 0) {
      content.innerHTML = `
        <div style="padding:56px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;">
          <div style="font-size:44px;">🖼️</div>
          <div style="font-size:15px;font-weight:700;">หน้านี้ยังไม่มีภาพ</div>
          <button class="btn btn-primary" onclick="window.AnimalBoard.openAddModal()">＋ เพิ่มภาพแรก</button>
        </div>
      `;
      return;
    }

    if (state.style === 'focus') {
      if (state.focusIndex >= page.items.length) state.focusIndex = 0;
      const item = page.items[state.focusIndex];
      content.innerHTML = `
        <div class="focus-stage">
          <div class="focus-nav">
            <button class="btn btn-sm" onclick="window.AnimalBoard.moveFocus(-1)">◀ ภาพก่อนหน้า</button>
            <span style="font-size:12px;font-family:monospace;color:var(--muted);">${state.focusIndex + 1} / ${page.items.length}</span>
            <button class="btn btn-sm" onclick="window.AnimalBoard.moveFocus(1)">ภาพถัดไป ▶</button>
          </div>
          <div id="card-${esc(item.id)}" class="animal-card focus-card" style="background:${item.color || '#FEF3C7'}" onclick="window.AnimalBoard.triggerCard('${esc(item.id)}')">
            <div id="badge-${esc(item.id)}" class="anim-badge hidden">🎵✨</div>
            <div id="visual-${esc(item.id)}" class="card-visual">${renderVisual(item)}</div>
            <div class="th">${esc(item.th)}</div>
            ${state.bilingual && item.en ? `<div class="en">${esc(item.en)}</div>` : ''}
            <div style="margin-top:12px;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,0.85);color:#1e293b;font-size:12px;font-weight:700;">
              🔊 แตะที่ภาพเพื่อฟังเสียง &amp; เคลื่อนไหว
            </div>
          </div>
        </div>
      `;
      return;
    }

    const colsClass = state.cols === 2 ? 'cols-2' : state.cols === 3 ? 'cols-3' : 'cols-4';
    content.innerHTML = `<div class="cards-grid ${colsClass}">${page.items.map((item) => {
      const editBtns = state.editMode
        ? `<div class="card-edit-actions no-print">
             <button class="icon-circle-btn btn-edit-card" title="แก้ไขการ์ด" onclick="event.stopPropagation(); window.AnimalBoard.openEditCard('${esc(item.id)}')">✎</button>
             <button class="icon-circle-btn btn-del-card" title="ลบภาพนี้" onclick="event.stopPropagation(); window.AnimalBoard.deleteCard('${esc(item.id)}')">✕</button>
           </div>`
        : '';

      if (state.style === 'classic') {
        return `
          <div id="card-${esc(item.id)}" class="animal-card card-classic" onclick="window.AnimalBoard.triggerCard('${esc(item.id)}')">
            ${editBtns}
            <div id="badge-${esc(item.id)}" class="anim-badge hidden">🔊🎵</div>
            <div id="visual-${esc(item.id)}" class="card-visual">${renderVisual(item)}</div>
            <div class="yellow-tag">
              <div class="th">${esc(item.th)}</div>
              ${state.bilingual && item.en ? `<div class="en">${esc(item.en)}</div>` : ''}
            </div>
          </div>
        `;
      }

      return `
        <div id="card-${esc(item.id)}" class="animal-card card-modern" onclick="window.AnimalBoard.triggerCard('${esc(item.id)}')">
          ${editBtns}
          <div id="badge-${esc(item.id)}" class="anim-badge hidden">🎵✨</div>
          <div class="card-stage" style="background:${item.color || '#F1F5F9'}">
            <div id="visual-${esc(item.id)}" class="card-visual">${renderVisual(item)}</div>
            <span class="speaker-pill no-print">🔊</span>
          </div>
          <div class="card-label-modern">
            <div class="th">${esc(item.th)}</div>
            ${state.bilingual && item.en ? `<div class="en">${esc(item.en)}</div>` : ''}
          </div>
        </div>
      `;
    }).join('')}</div>`;
  }

  function renderAll() {
    renderPageTabs();
    renderToolbarButtons();
    renderBoard();
  }

  function animateCardElement(id, animClass) {
    const card = document.getElementById(`card-${id}`);
    const visual = document.getElementById(`visual-${id}`);
    const badge = document.getElementById(`badge-${id}`);
    if (!card || !visual) return;

    card.style.setProperty('--anim-dur', `${state.duration}s`);
    visual.style.setProperty('--anim-dur', `${state.duration}s`);

    card.classList.remove('card-active');
    visual.classList.remove('anim-bounce', 'anim-wiggle', 'anim-flap', 'anim-slither', 'anim-stomp');
    void visual.offsetWidth;

    card.classList.add('card-active');
    visual.classList.add(animClass || 'anim-bounce');
    if (badge) {
      badge.classList.remove('hidden');
      badge.classList.add('note-float');
    }

    clearTimeout(card._timer);
    card._timer = setTimeout(() => {
      card.classList.remove('card-active');
      visual.classList.remove(animClass || 'anim-bounce');
      if (badge) {
        badge.classList.add('hidden');
        badge.classList.remove('note-float');
      }
    }, state.duration * 1000);
  }

  ns.triggerCard = function (id) {
    const page = getCurrentPage();
    const item = page.items.find((i) => i.id === id);
    if (!item) return;

    if (state.quizMode) {
      if (id === state.quizTargetId) {
        state.quizScore += 1;
        ns.audio.playSynthSound(item);
        animateCardElement(id, item.anim);
        document.getElementById('quiz-score').textContent = `คะแนน: ${state.quizScore} ดาว ⭐`;
        document.getElementById('quiz-prompt').textContent = `เก่งมาก! นี่คือ "${item.th}" 🎉`;
        showToast(`ถูกต้อง! "${item.th}" (+1 ดาว)`, '🌟');
        setTimeout(() => {
          if (state.quizMode) ns.nextQuizQuestion();
        }, 1500);
      } else {
        showToast(`ยังไม่ใช่ "${item.th}" ลองกดตัวอื่นดูนะ`, '💡');
        animateCardElement(id, 'anim-wiggle');
      }
      return;
    }

    document.getElementById('now-playing').textContent = `กำลังเล่น: ${item.th} (${state.duration.toFixed(1)} วิ)`;
    ns.audio.playSynthSound(item, {
      durationSec: state.duration,
      onDone: () => {
        if (state.speakWord) ns.audio.speakWord(item, state.bilingual);
      }
    });
    animateCardElement(id, item.anim);
  };

  // Page Controls
  ns.switchPage = function (pageId) {
    state.currentPageId = pageId;
    state.focusIndex = 0;
    persistSettings();
    renderAll();
  };

  ns.addNewPage = async function () {
    const idx = state.pages.length + 1;
    const newPage = {
      id: `page-${Date.now()}`,
      name: `หน้า ${idx}: หมวดหมู่ใหม่`,
      items: []
    };
    state.pages.push(newPage);
    state.currentPageId = newPage.id;
    await persistPages();
    persistSettings();
    renderAll();
    showToast(`สร้าง "${newPage.name}" แล้ว`, '📄');
  };

  ns.renameCurrentPage = async function () {
    const page = getCurrentPage();
    const nextName = prompt('ตั้งชื่อหน้าใหม่:', page.name);
    if (nextName && nextName.trim()) {
      page.name = nextName.trim();
      await persistPages();
      renderAll();
      showToast('เปลี่ยนชื่อหน้าเรียบร้อย', '✏️');
    }
  };

  ns.deleteCurrentPage = async function () {
    if (state.pages.length <= 1) {
      showToast('ต้องมีอย่างน้อย 1 หน้าครับ', '⚠️');
      return;
    }
    const page = getCurrentPage();
    if (!confirm(`ต้องการลบ "${page.name}" ใช่ไหม?`)) return;
    state.pages = state.pages.filter((p) => p.id !== page.id);
    state.currentPageId = state.pages[0].id;
    await persistPages();
    persistSettings();
    renderAll();
    showToast('ลบหน้าแล้ว', '🗑️');
  };

  // Toolbar Controls
  ns.setStyle = function (style) {
    state.style = style;
    persistSettings();
    renderAll();
  };

  ns.setCols = function (cols) {
    state.cols = cols;
    if (state.style === 'focus') state.style = 'modern';
    persistSettings();
    renderAll();
  };

  ns.setDuration = function (val) {
    state.duration = Number(val);
    document.getElementById('dur-label').textContent = `${state.duration.toFixed(1)} วินาที`;
    persistSettings();
  };

  ns.toggleBilingual = function (checked) {
    state.bilingual = checked;
    persistSettings();
    renderBoard();
  };

  ns.toggleSpeakWord = function (checked) {
    state.speakWord = checked;
    persistSettings();
  };

  ns.toggleEditMode = function (checked) {
    state.editMode = checked;
    renderBoard();
  };

  ns.moveFocus = function (delta) {
    const page = getCurrentPage();
    if (!page.items.length) return;
    state.focusIndex = (state.focusIndex + delta + page.items.length) % page.items.length;
    renderBoard();
  };

  ns.deleteCard = async function (id) {
    const page = getCurrentPage();
    page.items = page.items.filter((i) => i.id !== id);
    await persistPages();
    renderAll();
    showToast('ลบการ์ดแล้ว', '🗑️');
  };

  // Quiz Mode
  ns.toggleQuizMode = function () {
    state.quizMode = !state.quizMode;
    const banner = document.getElementById('quiz-banner');
    const label = document.getElementById('btn-quiz-label');
    if (state.quizMode) {
      if (state.style === 'focus') state.style = 'modern';
      banner.classList.remove('hidden');
      label.textContent = 'ออกจากเกม';
      ns.nextQuizQuestion();
    } else {
      banner.classList.add('hidden');
      label.textContent = 'เกมทายเสียง';
      state.quizTargetId = null;
    }
    renderAll();
  };

  ns.nextQuizQuestion = function () {
    const page = getCurrentPage();
    if (!page.items.length) return;
    const pick = page.items[Math.floor(Math.random() * page.items.length)];
    state.quizTargetId = pick.id;
    document.getElementById('quiz-prompt').textContent = 'ฟังเสียงดีๆ นะ... ภาพไหนร้องแบบนี้?';
    ns.playQuizQuestion();
  };

  ns.playQuizQuestion = function () {
    const page = getCurrentPage();
    const target = page.items.find((i) => i.id === state.quizTargetId);
    if (target) ns.audio.playSynthSound(target);
  };

  // Modal Management
  ns.switchModalTab = function (tab) {
    document.querySelectorAll('.modal-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    ['library', 'upload', 'splitter', 'ai'].forEach((name) => {
      const pane = document.getElementById(`tab-${name}`);
      if (pane) pane.classList.toggle('hidden', name !== tab);
    });
    if (tab === 'library') ns.renderLibrary();
  };

  function resetCardDraft() {
    state.editingCardId = null;
    state.draftImgUrl = null;
    state.draftSvg = null;
    state.draftAudioUrl = null;
    document.getElementById('card-modal-title').textContent = 'เพิ่มภาพสัตว์ / สิ่งของลงหน้านี้';
    document.getElementById('modal-tab-strip').classList.remove('hidden');
    document.getElementById('card-th').value = '';
    document.getElementById('card-en').value = '';
    document.getElementById('card-anim').value = 'anim-bounce';
    document.getElementById('card-sound').value = 'dog';
    document.getElementById('card-color').value = PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
    document.getElementById('card-file-input').value = '';
    document.getElementById('card-audio-input').value = '';
    updatePreviewImage(null);
    updateAudioStatus();
  }

  function updatePreviewImage(src) {
    const img = document.getElementById('card-preview-img');
    const hint = document.getElementById('card-drop-hint');
    if (src) {
      img.src = src;
      img.classList.remove('hidden');
      hint.textContent = 'เปลี่ยนรูปภาพได้ (คลิกหรือกด Ctrl+V ทับ)';
    } else {
      img.classList.add('hidden');
      img.removeAttribute('src');
      hint.textContent = 'คลิกเลือกรูปภาพ หรือกด Ctrl+V เพื่อวางภาพจาก Clipboard';
    }
  }

  function updateAudioStatus() {
    const status = document.getElementById('audio-status');
    const clearBtn = document.getElementById('btn-clear-audio');
    if (state.draftAudioUrl) {
      status.textContent = '✅ มีไฟล์เสียง/เสียงที่อัดไว้แล้ว';
      clearBtn.classList.remove('hidden');
    } else {
      status.textContent = 'ใช้เสียงจำลองที่เลือก';
      clearBtn.classList.add('hidden');
    }
  }

  ns.openAddModal = function (defaultTab = 'library') {
    resetCardDraft();
    document.getElementById('ai-api-key').value = ns.db.loadGeminiKey();
    document.getElementById('card-modal').classList.remove('hidden');
    ns.switchModalTab(defaultTab);
  };

  ns.openEditCard = function (id) {
    const page = getCurrentPage();
    const item = page.items.find((i) => i.id === id);
    if (!item) return;

    resetCardDraft();
    state.editingCardId = item.id;
    state.draftImgUrl = item.imgUrl || null;
    state.draftSvg = item.svg || null;
    state.draftAudioUrl = item.audioUrl || null;

    document.getElementById('card-modal-title').textContent = `แก้ไขการ์ด: ${item.th}`;
    document.getElementById('modal-tab-strip').classList.add('hidden');
    document.getElementById('card-th').value = item.th || '';
    document.getElementById('card-en').value = item.en || '';
    document.getElementById('card-anim').value = item.anim || 'anim-bounce';
    document.getElementById('card-sound').value = item.sound || 'chime';
    document.getElementById('card-color').value = item.color || '#FEF3C7';
    updatePreviewImage(item.imgUrl || null);
    updateAudioStatus();

    document.getElementById('card-modal').classList.remove('hidden');
    ns.switchModalTab('upload');
  };

  ns.closeAddModal = function () {
    document.getElementById('card-modal').classList.add('hidden');
  };

  // Built-in Library
  ns.renderLibrary = function () {
    const query = (document.getElementById('lib-search').value || '').trim().toLowerCase();
    const cat = document.getElementById('lib-cat').value;
    const grid = document.getElementById('library-grid');

    const filtered = ns.BUILTIN_LIBRARY.filter((item) => {
      const catOk = cat === 'all' || item.cat === cat;
      const qOk = !query || item.th.toLowerCase().includes(query) || (item.en && item.en.toLowerCase().includes(query));
      return catOk && qOk;
    });

    grid.innerHTML = filtered.map((item) => `
      <button type="button" class="lib-item" onclick="window.AnimalBoard.addFromLibrary('${esc(item.id)}')">
        <div class="lib-item-visual">
          ${item.imgUrl ? `<img src="${item.imgUrl}" alt="${esc(item.th)}" />` : item.svg}
        </div>
        <div>${esc(item.th)}</div>
        <div style="font-size:11px;color:var(--muted);font-weight:500;">${esc(item.en || '')}</div>
      </button>
    `).join('');
  };

  ns.addFromLibrary = async function (libId) {
    const found = ns.BUILTIN_LIBRARY.find((i) => i.id === libId);
    if (!found) return;
    const page = getCurrentPage();
    const clone = JSON.parse(JSON.stringify(found));
    clone.id = `${found.id}-${Date.now()}`;
    page.items.push(clone);
    await persistPages();
    renderAll();
    showToast(`เพิ่ม "${found.th}" ลงในหน้านี้แล้ว`, '🎉');
  };

  // Single Image Upload / Paste
  ns.handleSingleImageFile = async function (file) {
    if (!file) return;
    try {
      const raw = await ns.imageTools.fileToDataUrl(file);
      const removeWhite = document.getElementById('card-auto-cutout').checked;
      const processed = await ns.imageTools.processImageDataUrl(raw, { removeWhite, maxSize: 420 });
      state.draftImgUrl = processed;
      state.draftSvg = null;
      updatePreviewImage(processed);

      const thInput = document.getElementById('card-th');
      if (!thInput.value.trim() && file.name) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (cleanName && cleanName.toLowerCase() !== 'image') thInput.value = cleanName;
      }
    } catch (err) {
      showToast('ไม่สามารถอ่านไฟล์ภาพได้', '❌');
    }
  };

  ns.handleCustomAudioFile = async function (file) {
    if (!file) return;
    state.draftAudioUrl = await ns.imageTools.fileToDataUrl(file);
    updateAudioStatus();
    showToast('อัปโหลดไฟล์เสียงแล้ว', '🔊');
  };

  ns.clearCustomAudio = function () {
    state.draftAudioUrl = null;
    document.getElementById('card-audio-input').value = '';
    updateAudioStatus();
  };

  ns.toggleMicRecording = async function () {
    const btn = document.getElementById('btn-record-audio');
    if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
      state.mediaRecorder.stop();
      btn.textContent = '🎙️ อัดเสียง';
      btn.classList.remove('btn-danger');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('เบราว์เซอร์นี้ไม่รองรับการอัดเสียงผ่านไมค์', '⚠️');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.audioChunks = [];
      const recorder = new MediaRecorder(stream);
      state.mediaRecorder = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) state.audioChunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(state.audioChunks, { type: recorder.mimeType || 'audio/webm' });
        state.draftAudioUrl = await ns.imageTools.fileToDataUrl(blob);
        updateAudioStatus();
        showToast('บันทึกเสียงจากไมค์เรียบร้อย', '🎙️');
      };
      recorder.start();
      btn.textContent = '⏹️ หยุดอัด';
      btn.classList.add('btn-danger');
      showToast('กำลังอัดเสียง... กดอีกครั้งเพื่อหยุด', '🎙️');
    } catch (err) {
      showToast('ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน', '❌');
    }
  };

  ns.submitCardForm = async function (e) {
    e.preventDefault();
    const th = document.getElementById('card-th').value.trim();
    const en = document.getElementById('card-en').value.trim();
    const anim = document.getElementById('card-anim').value;
    const sound = document.getElementById('card-sound').value;
    const color = document.getElementById('card-color').value;

    if (!th) return;
    if (!state.draftImgUrl && !state.draftSvg) {
      showToast('กรุณาเลือกรูปภาพหรือวางรูปด้วย Ctrl+V ก่อนครับ', '⚠️');
      return;
    }

    const page = getCurrentPage();
    if (state.editingCardId) {
      const item = page.items.find((i) => i.id === state.editingCardId);
      if (item) {
        item.th = th;
        item.en = en;
        item.anim = anim;
        item.sound = sound;
        item.color = color;
        item.imgUrl = state.draftImgUrl;
        item.svg = state.draftSvg;
        item.audioUrl = state.draftAudioUrl;
      }
      showToast(`บันทึกการแก้ไข "${th}" แล้ว`, '✅');
    } else {
      page.items.push({
        id: `card-${Date.now()}`,
        th,
        en,
        imgUrl: state.draftImgUrl,
        svg: state.draftSvg,
        audioUrl: state.draftAudioUrl,
        anim,
        sound,
        color
      });
      showToast(`เพิ่ม "${th}" ลงใน ${page.name} แล้ว`, '🎉');
    }

    await persistPages();
    ns.closeAddModal();
    renderAll();
  };

  // Smart Grid Splitter
  ns.loadSplitterImage = async function (file) {
    if (!file) return;
    state.splitterDataUrl = await ns.imageTools.fileToDataUrl(file);
    ns.updateSplitterGrid();
  };

  ns.updateSplitterGrid = function () {
    const wrap = document.getElementById('splitter-preview-container');
    if (!state.splitterDataUrl) {
      wrap.innerHTML = '';
      return;
    }
    const rows = Math.max(1, Math.min(8, Number(document.getElementById('split-rows').value) || 3));
    const cols = Math.max(1, Math.min(8, Number(document.getElementById('split-cols').value) || 4));
    const cells = Array.from({ length: rows * cols }, () => '<div class="splitter-cell"></div>').join('');
    wrap.innerHTML = `
      <div class="splitter-preview-wrap">
        <img src="${state.splitterDataUrl}" alt="ภาพตาราง" />
        <div class="splitter-overlay" style="grid-template-rows:repeat(${rows},1fr);grid-template-columns:repeat(${cols},1fr);">
          ${cells}
        </div>
      </div>
    `;
  };

  ns.runSplitter = async function () {
    if (!state.splitterDataUrl) {
      showToast('กรุณาอัปโหลดภาพตารางก่อนครับ', '⚠️');
      return;
    }
    const rows = Math.max(1, Math.min(8, Number(document.getElementById('split-rows').value) || 3));
    const cols = Math.max(1, Math.min(8, Number(document.getElementById('split-cols').value) || 4));
    const removeWhite = document.getElementById('split-cutout').checked;
    const namesRaw = document.getElementById('split-names').value.trim();
    const names = namesRaw ? namesRaw.split(',').map((s) => s.trim()) : [];

    const slices = await ns.imageTools.splitGridSheet(state.splitterDataUrl, rows, cols, removeWhite);
    const page = getCurrentPage();
    slices.forEach((imgUrl, idx) => {
      page.items.push({
        id: `slice-${Date.now()}-${idx}`,
        th: names[idx] || `ภาพที่ ${page.items.length + 1}`,
        en: '',
        imgUrl,
        anim: 'anim-bounce',
        sound: 'chime',
        color: PASTEL_COLORS[idx % PASTEL_COLORS.length]
      });
    });

    await persistPages();
    ns.closeAddModal();
    renderAll();
    showToast(`ตัดแบ่งเพิ่ม ${slices.length} การ์ดเรียบร้อย`, '✂️');
  };

  // Optional AI Image Generation (BYOK)
  ns.saveGeminiKey = function (key) {
    ns.db.saveGeminiKey(key);
    showToast('บันทึก API Key ไว้ในเบราว์เซอร์ของคุณแล้ว', '🔑');
  };

  ns.generateWithAI = async function () {
    const apiKey = (document.getElementById('ai-api-key').value || '').trim();
    const model = document.getElementById('ai-model').value;
    const nameTh = (document.getElementById('ai-name-th').value || '').trim();
    const nameEn = (document.getElementById('ai-name-en').value || '').trim();
    const status = document.getElementById('ai-status');
    const btn = document.getElementById('btn-ai-gen');

    if (!apiKey) {
      showToast('กรุณาใส่ Gemini API Key ก่อนครับ', '🔑');
      return;
    }
    if (!nameTh) {
      showToast('กรุณากรอกชื่อภาษาไทยของการ์ดครับ', '⚠️');
      return;
    }

    ns.db.saveGeminiKey(apiKey);
    btn.disabled = true;
    status.textContent = '⏳ กำลังให้ AI วาดภาพสไตล์ 3D...';
    try {
      const imgUrl = await ns.imageTools.generateAnimalImageWithGemini({ apiKey, model, nameTh, nameEn });
      const page = getCurrentPage();
      page.items.push({
        id: `ai-${Date.now()}`,
        th: nameTh,
        en: nameEn,
        imgUrl,
        anim: 'anim-bounce',
        sound: 'chime',
        color: PASTEL_COLORS[page.items.length % PASTEL_COLORS.length]
      });
      await persistPages();
      ns.closeAddModal();
      renderAll();
      showToast(`สร้างภาพ "${nameTh}" สำเร็จ!`, '✨');
    } catch (err) {
      status.textContent = `❌ ${err.message}`;
      showToast('สร้างภาพไม่สำเร็จ ตรวจสอบ API Key หรือลองใหม่อีกครั้ง', '❌');
    } finally {
      btn.disabled = false;
    }
  };

  // Share / Backup Modal
  ns.openShareModal = function () {
    document.getElementById('share-modal').classList.remove('hidden');
  };

  ns.closeShareModal = function () {
    document.getElementById('share-modal').classList.add('hidden');
  };

  ns.exportProjectJson = function () {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      pages: state.pages
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animal-board-pages-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ส่งออกไฟล์แชร์เพื่อนเรียบร้อย', '📤');
  };

  ns.importProjectJson = async function (file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const importedPages = Array.isArray(parsed) ? parsed : parsed.pages;
      if (!Array.isArray(importedPages) || importedPages.length === 0) {
        throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
      }
      state.pages = importedPages;
      state.currentPageId = state.pages[0].id;
      await persistPages();
      persistSettings();
      ns.closeShareModal();
      renderAll();
      showToast(`นำเข้า ${importedPages.length} หน้าเรียบร้อย!`, '📥');
    } catch (err) {
      showToast('ไฟล์ .json ไม่ถูกต้อง', '❌');
    }
  };

  ns.resetToDefaults = async function () {
    if (!confirm('รีเซ็ตทุกหน้ากลับเป็นค่าเริ่มต้นของเว็บใช่ไหม?')) return;
    state.pages = ns.getDefaultPages();
    state.currentPageId = state.pages[0].id;
    await persistPages();
    persistSettings();
    ns.closeShareModal();
    renderAll();
    showToast('รีเซ็ตเป็นค่าเริ่มต้นแล้ว', '🔄');
  };

  // Global Ctrl+V Paste handler
  document.addEventListener('paste', async (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (!file) continue;
        const modalHidden = document.getElementById('card-modal').classList.contains('hidden');
        if (modalHidden) {
          ns.openAddModal('upload');
        } else {
          ns.switchModalTab('upload');
        }
        await ns.handleSingleImageFile(file);
        showToast('วางภาพจาก Clipboard แล้ว ตั้งชื่อแล้วกดบันทึกได้เลย', '📋');
        break;
      }
    }
  });

  // Init
  async function init() {
    const savedSettings = ns.db.loadSettings();
    if (savedSettings) {
      Object.assign(state, savedSettings);
    }
    applyTheme();

    const savedPages = await ns.db.loadPages();
    state.pages = savedPages || ns.getDefaultPages();
    if (!state.pages.some((p) => p.id === state.currentPageId)) {
      state.currentPageId = state.pages[0].id;
    }
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.AnimalBoard);
