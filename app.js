(() => {
  'use strict';

  const SPEEDS = [0.75, 1, 1.25];

  const LEVEL_GROUPS = [
    { id: 'L5', title: 'Level 5 · Magic e（魔法 e）', cls: 'lvl-5' },
    { id: 'L6', title: 'Level 6 · Vowel Teams（元音组合）', cls: 'lvl-6' },
    { id: 'L7', title: 'Level 7 · R-controlled（R控制元音）', cls: 'lvl-7' }
  ];

  const DAYS = [
    { day: 1,  key: 'a_e',      level: 'L5', levelName: 'Level 5', pattern: 'a_e',       shortLabel: 'a_e',     desc: '魔法 e 长元音 · cake / lake / plane' },
    { day: 2,  key: 'i_e',      level: 'L5', levelName: 'Level 5', pattern: 'i_e',       shortLabel: 'i_e',     desc: '魔法 e 长元音 · bike / kite / slide' },
    { day: 3,  key: 'o_e',      level: 'L5', levelName: 'Level 5', pattern: 'o_e',       shortLabel: 'o_e',     desc: '魔法 e 长元音 · home / nose / bone' },
    { day: 4,  key: 'u_e',      level: 'L5', levelName: 'Level 5', pattern: 'u_e',       shortLabel: 'u_e',     desc: '魔法 e 长元音 · cube / cute / flute' },
    { day: 5,  key: 'ai_ay',    level: 'L6', levelName: 'Level 6', pattern: 'ai / ay',   shortLabel: 'ai / ay', desc: '元音组合 /eɪ/ · rain / train / play' },
    { day: 6,  key: 'ee_ea',    level: 'L6', levelName: 'Level 6', pattern: 'ee / ea',   shortLabel: 'ee / ea', desc: '元音组合 /iː/ · bee / green / leaf' },
    { day: 7,  key: 'oa_ow',    level: 'L6', levelName: 'Level 6', pattern: 'oa / ow',   shortLabel: 'oa / ow', desc: '元音组合 /oʊ/ · boat / snow / window' },
    { day: 8,  key: 'igh_y',    level: 'L6', levelName: 'Level 6', pattern: 'igh / y',   shortLabel: 'igh / y', desc: '元音组合 /aɪ/ · night / light / sky' },
    { day: 9,  key: 'oo_long',  level: 'L6', levelName: 'Level 6', pattern: 'oo (长音)', shortLabel: 'oo 长音', desc: '长音 /uː/ · moon / spoon / zoo' },
    { day: 10, key: 'oo_short', level: 'L6', levelName: 'Level 6', pattern: 'oo (短音)', shortLabel: 'oo 短音', desc: '短音 /ʊ/ · book / foot / wood' },
    { day: 11, key: 'ar',       level: 'L7', levelName: 'Level 7', pattern: 'ar',        shortLabel: 'ar',      desc: 'R控制元音 /ɑːr/ · car / star / park' },
    { day: 12, key: 'or',       level: 'L7', levelName: 'Level 7', pattern: 'or',        shortLabel: 'or',      desc: 'R控制元音 /ɔːr/ · fork / corn / horse' },
    { day: 13, key: 'er',       level: 'L7', levelName: 'Level 7', pattern: 'er',        shortLabel: 'er',      desc: 'R控制元音 /ɜːr/ · her / term / fern' },
    { day: 14, key: 'ir',       level: 'L7', levelName: 'Level 7', pattern: 'ir',        shortLabel: 'ir',      desc: 'R控制元音 /ɜːr/ · bird / girl / shirt' },
    { day: 15, key: 'ur',       level: 'L7', levelName: 'Level 7', pattern: 'ur',        shortLabel: 'ur',      desc: 'R控制元音 /ɜːr/ · nurse / purse / turn' }
  ];

  const SECTIONS = [
    {
      slot: '1',
      title: '单词和读音',
      en: 'Words & Sounds',
      theme: 'theme-vocab',
      art: './assets/vocabulary.svg'
    },
    {
      slot: '2',
      title: '开口说句子',
      en: "Let's Speak",
      theme: 'theme-speak',
      art: './assets/speaking.svg'
    },
    {
      slot: '3',
      title: '单词小火车',
      en: 'Phonics Train',
      theme: 'theme-train',
      art: './assets/train.svg'
    }
  ];

  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.14-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.5" height="15" rx="1.5"/><rect x="13.5" y="4.5" width="4.5" height="15" rx="1.5"/></svg>';

  const dayGroupsEl = document.getElementById('day-groups');
  const currentLevelEl = document.getElementById('current-level');
  const currentPatternEl = document.getElementById('current-pattern');
  const currentDescEl = document.getElementById('current-desc');
  const cardsContainerEl = document.getElementById('cards-container');

  let manifest = { days: {} };
  let currentDayObj = DAYS[0];
  let activeSlot = null;

  const cardRefs = {};
  const audioPool = {};
  const slotSettings = {
    '1': { loop: false, rate: 1 },
    '2': { loop: false, rate: 1 },
    '3': { loop: false, rate: 1 }
  };

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function getInitialDay() {
    const params = new URLSearchParams(window.location.search);
    const dayParam = parseInt(params.get('day') || '', 10);
    if (Number.isInteger(dayParam) && dayParam >= 1 && dayParam <= DAYS.length) {
      return DAYS[dayParam - 1];
    }
    const patParam = (params.get('pattern') || params.get('key') || '').trim().toLowerCase();
    if (patParam) {
      const hit = DAYS.find(d => d.key === patParam || d.pattern.toLowerCase() === patParam);
      if (hit) return hit;
    }
    return DAYS[0];
  }

  function getAudioPath(dayKey, slot) {
    const entry = manifest.days && manifest.days[dayKey];
    const rel = entry && entry[slot];
    return rel ? `./${rel.replace(/^\.\//, '')}` : null;
  }

  function hasAnyAudio(dayKey) {
    return Boolean(getAudioPath(dayKey, '1') || getAudioPath(dayKey, '2') || getAudioPath(dayKey, '3'));
  }

  function stopSlot(slot, resetTime = false) {
    const audio = audioPool[slot];
    const ui = cardRefs[slot];
    if (audio) {
      audio.pause();
      if (resetTime) {
        try { audio.currentTime = 0; } catch {}
      }
    }
    if (ui) {
      ui.card.classList.remove('is-playing');
      ui.playBtn.innerHTML = ICON_PLAY;
      ui.playBtn.setAttribute('aria-label', `播放${ui.section.title}`);
      if (resetTime) {
        ui.slider.value = '0';
        ui.curTime.textContent = '0:00';
      }
    }
    if (activeSlot === slot) activeSlot = null;
  }

  function stopAllAudio(resetTime = true) {
    for (const sec of SECTIONS) {
      stopSlot(sec.slot, resetTime);
      if (audioPool[sec.slot]) {
        audioPool[sec.slot].removeAttribute('src');
        audioPool[sec.slot].load();
        delete audioPool[sec.slot];
      }
    }
    activeSlot = null;
  }

  function ensureAudio(slot) {
    const src = getAudioPath(currentDayObj.key, slot);
    if (!src) return null;

    if (!audioPool[slot]) {
      const audio = new Audio();
      audio.preload = 'none';
      audio.playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('webkit-playsinline', '');
      audio.src = src;
      audio.loop = slotSettings[slot].loop;
      audio.playbackRate = slotSettings[slot].rate;

      audio.addEventListener('loadedmetadata', () => {
        const ui = cardRefs[slot];
        if (ui && Number.isFinite(audio.duration)) {
          ui.durTime.textContent = formatTime(audio.duration);
        }
      });

      audio.addEventListener('timeupdate', () => {
        const ui = cardRefs[slot];
        if (!ui || ui.isSeeking) return;
        const dur = audio.duration;
        ui.curTime.textContent = formatTime(audio.currentTime);
        if (Number.isFinite(dur) && dur > 0) {
          ui.slider.value = String((audio.currentTime / dur) * 100);
        }
      });

      audio.addEventListener('ended', () => {
        if (!audio.loop) stopSlot(slot, true);
      });

      audio.addEventListener('error', () => {
        const ui = cardRefs[slot];
        stopSlot(slot, false);
        if (ui) {
          ui.status.textContent = '音频加载失败，请稍后重试';
          ui.status.classList.add('is-error');
        }
      });

      audioPool[slot] = audio;
    }
    return audioPool[slot];
  }

  async function togglePlay(slot) {
    const ui = cardRefs[slot];
    if (!ui || ui.disabled) return;

    const audio = ensureAudio(slot);
    if (!audio) return;

    if (activeSlot === slot && !audio.paused) {
      stopSlot(slot, false);
      return;
    }

    for (const sec of SECTIONS) {
      if (sec.slot !== slot) stopSlot(sec.slot, false);
    }

    ui.status.textContent = '';
    ui.status.classList.remove('is-error');
    audio.playbackRate = slotSettings[slot].rate;
    audio.loop = slotSettings[slot].loop;

    try {
      await audio.play();
      activeSlot = slot;
      ui.card.classList.add('is-playing');
      ui.playBtn.innerHTML = ICON_PAUSE;
      ui.playBtn.setAttribute('aria-label', `暂停${ui.section.title}`);
    } catch {
      stopSlot(slot, false);
      ui.status.textContent = '音频暂时无法播放，请再点一次试试';
      ui.status.classList.add('is-error');
    }
  }

  function renderDayGroups() {
    dayGroupsEl.innerHTML = '';
    for (const grp of LEVEL_GROUPS) {
      const wrap = document.createElement('div');
      wrap.className = `level-group ${grp.cls}`;

      const heading = document.createElement('div');
      heading.className = 'level-group-title';
      heading.textContent = grp.title;
      wrap.appendChild(heading);

      const grid = document.createElement('div');
      grid.className = 'day-grid';

      for (const d of DAYS.filter(x => x.level === grp.id)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'day-btn';
        btn.dataset.day = String(d.day);
        btn.setAttribute('role', 'tab');
        const active = d.day === currentDayObj.day;
        btn.setAttribute('aria-selected', String(active));
        if (active) btn.classList.add('is-active');
        if (!hasAnyAudio(d.key)) btn.classList.add('is-empty');

        btn.innerHTML = `<span class="day-btn-no">Day ${String(d.day).padStart(2, '0')}</span><strong class="day-btn-pat" lang="en">${d.shortLabel}</strong>`;
        btn.addEventListener('click', () => selectDay(d.day));
        grid.appendChild(btn);
      }

      wrap.appendChild(grid);
      dayGroupsEl.appendChild(wrap);
    }
  }

  function renderCards() {
    cardsContainerEl.innerHTML = '';
    for (const sec of SECTIONS) {
      const src = getAudioPath(currentDayObj.key, sec.slot);
      const disabled = !src;

      const card = document.createElement('article');
      card.className = `audio-card ${sec.theme}${disabled ? ' is-disabled' : ''}`;

      card.innerHTML = `
        <div class="card-header">
          <div class="card-art">
            <img src="${sec.art}" alt="${sec.title}插画" width="76" height="76">
          </div>
          <div class="card-meta">
            <div class="card-title-row">
              <h2 class="card-title">${sec.title}</h2>
              <span class="playing-notes" aria-hidden="true"><span></span><span></span><span></span></span>
            </div>
            <p class="card-en" lang="en">${sec.en}</p>
            <p class="card-status">${disabled ? '音频准备中' : ''}</p>
          </div>
          <button type="button" class="play-btn" ${disabled ? 'disabled' : ''} aria-label="播放${sec.title}">
            ${ICON_PLAY}
          </button>
        </div>

        <div class="player-body">
          <div class="progress-row">
            <span class="time-text time-cur">0:00</span>
            <input type="range" class="progress-slider" min="0" max="100" step="0.2" value="0" ${disabled ? 'disabled' : ''} aria-label="${sec.title}播放进度">
            <span class="time-text time-dur">0:00</span>
          </div>

          <div class="controls-row">
            <div class="control-group">
              <button type="button" class="pill-btn btn-replay" ${disabled ? 'disabled' : ''}>重播</button>
              <button type="button" class="pill-btn btn-loop${slotSettings[sec.slot].loop ? ' is-on' : ''}" ${disabled ? 'disabled' : ''} aria-pressed="${slotSettings[sec.slot].loop}">单曲循环</button>
            </div>
            <div class="speed-group" role="group" aria-label="播放倍速">
              ${SPEEDS.map(sp => `<button type="button" class="speed-btn${slotSettings[sec.slot].rate === sp ? ' is-on' : ''}" data-rate="${sp}" ${disabled ? 'disabled' : ''}>${sp}x</button>`).join('')}
            </div>
          </div>
        </div>
      `;

      const ui = {
        section: sec,
        card,
        disabled,
        isSeeking: false,
        playBtn: card.querySelector('.play-btn'),
        slider: card.querySelector('.progress-slider'),
        curTime: card.querySelector('.time-cur'),
        durTime: card.querySelector('.time-dur'),
        status: card.querySelector('.card-status'),
        replayBtn: card.querySelector('.btn-replay'),
        loopBtn: card.querySelector('.btn-loop'),
        speedBtns: [...card.querySelectorAll('.speed-btn')]
      };

      ui.playBtn.addEventListener('click', () => togglePlay(sec.slot));

      ui.replayBtn.addEventListener('click', async () => {
        if (disabled) return;
        const audio = ensureAudio(sec.slot);
        if (!audio) return;
        try { audio.currentTime = 0; } catch {}
        ui.slider.value = '0';
        ui.curTime.textContent = '0:00';
        if (activeSlot !== sec.slot || audio.paused) {
          await togglePlay(sec.slot);
        }
      });

      ui.loopBtn.addEventListener('click', () => {
        if (disabled) return;
        const next = !slotSettings[sec.slot].loop;
        slotSettings[sec.slot].loop = next;
        ui.loopBtn.classList.toggle('is-on', next);
        ui.loopBtn.setAttribute('aria-pressed', String(next));
        if (audioPool[sec.slot]) audioPool[sec.slot].loop = next;
      });

      ui.speedBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (disabled) return;
          const next = Number(btn.dataset.rate);
          slotSettings[sec.slot].rate = next;
          ui.speedBtns.forEach(b => b.classList.toggle('is-on', Number(b.dataset.rate) === next));
          if (audioPool[sec.slot]) audioPool[sec.slot].playbackRate = next;
        });
      });

      const startSeek = () => { ui.isSeeking = true; };
      const applySeek = () => {
        const audio = audioPool[sec.slot];
        if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          const target = (Number(ui.slider.value) / 100) * audio.duration;
          audio.currentTime = target;
          ui.curTime.textContent = formatTime(target);
        }
        ui.isSeeking = false;
      };
      ui.slider.addEventListener('pointerdown', startSeek);
      ui.slider.addEventListener('input', () => {
        const audio = audioPool[sec.slot];
        if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          ui.curTime.textContent = formatTime((Number(ui.slider.value) / 100) * audio.duration);
        }
      });
      ui.slider.addEventListener('change', applySeek);

      cardRefs[sec.slot] = ui;
      cardsContainerEl.appendChild(card);
    }
  }

  function updateBanner() {
    const d = currentDayObj;
    currentLevelEl.textContent = `${d.levelName} · Day ${String(d.day).padStart(2, '0')}`;
    currentPatternEl.textContent = d.pattern;
    currentDescEl.textContent = d.desc;
  }

  function selectDay(dayNum, syncUrl = true) {
    const target = DAYS.find(d => d.day === dayNum) || DAYS[0];
    if (target.day !== currentDayObj.day) {
      stopAllAudio(true);
      currentDayObj = target;
    }
    document.querySelectorAll('.day-btn').forEach(btn => {
      const isAct = Number(btn.dataset.day) === currentDayObj.day;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    updateBanner();
    renderCards();

    if (syncUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('day', String(currentDayObj.day));
      window.history.replaceState({}, '', url);
    }
  }

  async function init() {
    try {
      const res = await fetch('./audio-manifest.json', { cache: 'no-cache' });
      if (res.ok) manifest = await res.json();
    } catch {
      manifest = { days: {} };
    }
    currentDayObj = getInitialDay();
    renderDayGroups();
    updateBanner();
    renderCards();
  }

  init();
})();
