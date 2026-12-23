/* =========================================================================
   SANTA'S NORTH POLE COTTAGE — LIVING WORLD ENGINE, WEATHER & 12 SECRETS
   Enhanced with Interactive Hearth, Tree Twinkles, Gift Rattles, Snow Puffs,
   Moonlit Sleigh, Dynamic Hints, Filterable Drawers & Scenic Photo Mode
   ========================================================================= */
(function () {
  const STORAGE_KEY = 'santas_cottage_v8_storybook';

  const GAMES_META = [
    { id: 'sleigh',  view: 'outside', thumb: './assets/sleigh.png',      name: 'Sleigh Dash Over Rooftops', sub: '45s Flight • Chimney Drops', max: 185 },
    { id: 'fair',    view: 'outside', thumb: './assets/target.png',      name: 'North Pole Snowball Fair',  sub: '45s Carnival Gallery',       max: 180 },
    { id: 'snowman', view: 'outside', thumb: './assets/snowman.png',     name: 'Snowman Atelier',           sub: '4 Memory Rounds',            max: 180 },
    { id: 'bakery',  view: 'outside', thumb: './assets/gingerbread.png', name: 'Gingerbread Decorator',     sub: '4 Timed Cookie Orders',      max: 180 },
    { id: 'catch',   view: 'inside',  thumb: './assets/cocoa.png',       name: 'Cocoa Catch Express',       sub: '50s Catch • 2x Fever',       max: 185 },
    { id: 'tree',    view: 'inside',  thumb: './assets/roof-elf.png',    name: 'Workshop Wire-Up',          sub: '4 Circuit Rounds',           max: 185 },
    { id: 'sort',    view: 'inside',  thumb: './assets/gift.png',        name: "Santa's Wrapping Line",     sub: '24 Conveyor Items',          max: 175 },
    { id: 'match',   view: 'inside',  thumb: './assets/train.png',       name: 'Toy Shelf Match',           sub: '2 Heirloom Boards',          max: 175 }
  ];

  const SECRETS_META = [
    { id: 'santa',     view: 'outside', thumb: './assets/santa.png',       name: "Mini Santa's Lantern",      pts: 25, hint: 'Tap Mini Santa patrolling the snowy front path.' },
    { id: 'tinsel',    view: 'outside', thumb: './assets/roof-elf.png',    name: "Tinsel's Fairy Light Rush", pts: 50, hint: 'Click Tinsel on the roof, then tap 4 glowing bulbs in 14s.' },
    { id: 'crow',      view: 'outside', thumb: './assets/crow.png',        name: 'Carrot Nose Rescue',        pts: 45, hint: 'Tap the Snowman, then catch the flying Crow with his carrot!' },
    { id: 'rudolph',   view: 'outside', thumb: './assets/rudolph.png',     name: "Rudolph's Glowing Beacon",  pts: 25, hint: 'Tap Rudolph in the left paddock to light his red nose.' },
    { id: 'owl',       view: 'outside', thumb: './assets/owl.png',         name: 'Wise Chimney Snow Owl',     pts: 25, hint: 'Tap the spectacled Snow Owl on the chimney twice.' },
    { id: 'mailbox',   view: 'outside', thumb: './assets/gift.png',        name: 'Red North Pole Mailbox',    pts: 20, hint: 'Open the vintage red mailbox by the garden fence.' },
    { id: 'cat',       view: 'inside',  thumb: './assets/cat.png',         name: 'Hearth Ginger Cat',         pts: 35, hint: 'Pet the sleeping ginger cat on the rug 3 times.' },
    { id: 'ginger',    view: 'inside',  thumb: './assets/gingerbread.png', name: 'Sneaky Gingerbread Man',    pts: 30, hint: 'Catch the gingerbread man peeking out around the workshop!' },
    { id: 'boots',     view: 'inside',  thumb: './assets/santa.png',       name: "Santa's Chimney Boots",     pts: 25, hint: 'Tap Santa’s wiggling boots when they peek down the fireplace!' },
    { id: 'cocoa',     view: 'inside',  thumb: './assets/cocoa.png',       name: 'Steaming Nordic Cocoa',     pts: 20, hint: 'Click the steaming cocoa mug on the workbench to stir hearts.' },
    { id: 'globe',     view: 'inside',  thumb: './assets/snowglobe.png',   name: 'Enchanted Snow Globe',      pts: 20, hint: 'Click the antique snow globe on the arched window sill.' },
    { id: 'stockings', view: 'inside',  thumb: './assets/gift.png',        name: 'Lucky Fair-Isle Stocking',  pts: 20, hint: 'Click the knitted stockings hanging on the fireplace mantle.' }
  ];

  const WEATHERS = [
    { id: 'snow',      label: 'Snow' },
    { id: 'aurora',    label: 'Aurora' },
    { id: 'blizzard',  label: 'Blizzard' },
    { id: 'starlight', label: 'Starlight' }
  ];

  const TREE_PALETTES = [
    { name: 'Candlelight Gold', colors: ['#FFF4C2', '#F5C76B', '#FFD87A'] },
    { name: 'Holly & Gold',     colors: ['#FF5E57', '#F5C76B', '#4CD98B'] },
    { name: 'Northern Aurora',  colors: ['#5EF2D6', '#8DB7FF', '#D18CFF'] },
    { name: 'Frost Starlight',  colors: ['#FFFFFF', '#A9E4F5', '#FFEFA8'] }
  ];

  const GIFT_WHISPERS = [
    '🎁 *Rattle!* Sounds like tiny wooden train wheels inside!',
    '🎁 *Soft rustle!* Feels cozy like a knitted cashmere scarf!',
    '🎁 *Clink!* Gently tinkles like a crystal snow globe!',
    '🎁 *Jingle!* Something sparkly with miniature brass bells!',
    '🎁 *Scent of peppermint & spiced cocoa wafts from the bow!*'
  ];

  // Preload all 16 transparent PNG sprites
  const SpriteCache = {};
  [
    'santa', 'elf', 'roof-elf', 'rudolph', 'cat', 'gingerbread',
    'sleigh', 'snowman', 'crow', 'owl', 'cocoa', 'snowglobe',
    'gift', 'train', 'coal', 'target'
  ].forEach(name => {
    const img = new Image();
    img.src = `./assets/${name}.png`;
    SpriteCache[name] = img;
  });
  window.SpriteCache = SpriteCache;

  function defaultState() {
    return {
      view: 'outside',
      weather: 'snow',
      playerName: '',
      welcomed: false,
      games: { sleigh: 0, fair: 0, snowman: 0, bakery: 0, catch: 0, tree: 0, sort: 0, match: 0 },
      played: { sleigh: false, fair: false, snowman: false, bakery: false, catch: false, tree: false, sort: false, match: false },
      secrets: {},
      wishCaught: false,
      elapsedSec: 0,
      lastTier: 'small'
    };
  }

  let state = defaultState();
  let gameFilter = 'all';
  let prevTotalScore = 0;
  let treeMoodOutside = 0;
  let treeMoodInside = 0;

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.games) {
      state = {
        ...defaultState(),
        ...saved,
        games: { ...defaultState().games, ...saved.games },
        played: { ...defaultState().played, ...saved.played },
        secrets: { ...(saved.secrets || {}) }
      };
    }
  } catch (e) {}

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function getGamesTotal() { return Object.values(state.games).reduce((a, b) => a + b, 0); }
  function getSecretsTotal() {
    const secPts = SECRETS_META.reduce((sum, s) => sum + (state.secrets[s.id] ? s.pts : 0), 0);
    return secPts + (state.wishCaught ? 35 : 0);
  }
  function getTotalScore() { return getGamesTotal() + getSecretsTotal(); }
  function getTierInfo(score) {
    if (score >= 1350) {
      return { id: 'large', label: 'LARGE PRIZE', title: "Santa's Favorite Tier", short: "Large • Santa's Favorite", next: 'Top Tier Unlocked! ✦', color: '#B92B27' };
    }
    if (score >= 900) {
      return { id: 'medium', label: 'MEDIUM PRIZE', title: 'North Pole VIP Tier', short: 'Medium • North Pole VIP', next: `${1350 - score} pts to Large`, color: '#C8923B' };
    }
    return { id: 'small', label: 'SMALL PRIZE', title: 'Cozy Elf Tier', short: 'Small • Cozy Elf', next: `${900 - score} pts to Medium`, color: '#1E4D3B' };
  }
  function formatTime(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  /* =========================================================================
     STORYBOOK WELCOME COVER & SCENIC PHOTO MODE
     ========================================================================= */
  function enterCottage(withMusic) {
    state.welcomed = true;
    saveState();
    const overlay = document.getElementById('welcome-overlay');
    if (overlay) overlay.classList.add('hidden');
    Sound.sparkle();
    spawnConfetti(40);
    if (withMusic) {
      const on = Sound.toggleMusic(true);
      syncMusicBtn(on);
    }
    updateDynamicHint();
  }

  function toggleScenicMode() {
    Sound.pop();
    closeDrawers();
    document.body.classList.toggle('scenic-mode');
  }

  function syncMusicBtn(on) {
    const btn = document.getElementById('btn-music');
    if (!btn) return;
    btn.classList.toggle('hud-btn-music-on', !!on);
    btn.setAttribute('title', on ? 'Winter Music Box Playing (Click to pause)' : 'Toggle Winter Music Box');
  }

  /* =========================================================================
     HUD, DYNAMIC COMPASS HINTS, DRAWERS & FLOATING POPUPS
     ========================================================================= */
  function updateDynamicHint() {
    const el = document.getElementById('dock-hint-text');
    if (!el) return;
    const playedCount = Object.values(state.played).filter(Boolean).length;
    const unplayedHere = GAMES_META.filter(g => g.view === state.view && !state.played[g.id]);
    const unfoundHere = SECRETS_META.filter(s => s.view === state.view && !state.secrets[s.id]);

    if (playedCount >= 4 && getTotalScore() >= 1350) {
      el.textContent = 'Large Prize Tier unlocked! Click Claim in the top bar to download your Golden Ticket!';
    } else if (unplayedHere.length > 0 && Math.random() < 0.55) {
      el.textContent = `Try "${unplayedHere[0].name}" here, or explore ${unfoundHere.length} hidden secret${unfoundHere.length === 1 ? '' : 's'}!`;
    } else if (unfoundHere.length > 0) {
      el.textContent = `Secret Hint: ${unfoundHere[0].hint}`;
    } else {
      const otherView = state.view === 'outside' ? 'Inside Santa’s Workshop' : 'Outside Courtyard';
      el.textContent = `Everything explored here! Step into ${otherView} for more games & secrets.`;
    }
  }

  function updateHUD() {
    const total = getTotalScore();
    const tier = getTierInfo(total);

    if (total > prevTotalScore && prevTotalScore >= 0 && state.welcomed) {
      const deltaEl = document.getElementById('score-delta');
      if (deltaEl) {
        deltaEl.textContent = `+${total - prevTotalScore}`;
        deltaEl.classList.remove('pop');
        void deltaEl.offsetWidth;
        deltaEl.classList.add('pop');
      }
    }
    prevTotalScore = total;

    document.getElementById('hud-score').textContent = total;
    document.getElementById('hud-tier-name').textContent = tier.short;
    document.getElementById('hud-next-tier').textContent = tier.next;
    document.getElementById('hud-meter-fill').style.width = `${Math.min(100, (total / 1500) * 100)}%`;

    document.getElementById('pip-med').classList.toggle('reached', total >= 900);
    document.getElementById('pip-lg').classList.toggle('reached', total >= 1350);

    const giftImg = document.getElementById('hud-gift-img');
    giftImg.className = `hud-gift-img tier-${tier.id}`;

    if (tier.id !== state.lastTier) {
      const rank = { small: 0, medium: 1, large: 2 };
      if (rank[tier.id] > rank[state.lastTier]) {
        Sound.tierUp();
        spawnConfetti(80);
        showToast(`✦ Gift Tier Upgraded! ${tier.label} — ${tier.title}!`);
      }
      state.lastTier = tier.id;
      saveState();
    }

    const playedCount = Object.values(state.played).filter(Boolean).length;
    const secretsCount = Object.keys(state.secrets).length;
    document.getElementById('hud-games-count').textContent = `${playedCount}/8`;
    document.getElementById('hud-log-count').textContent = `${secretsCount}/12`;

    const ticketBtn = document.getElementById('btn-ticket');
    if (playedCount >= 4) {
      ticketBtn.className = 'hud-btn hud-btn-unlocked';
      ticketBtn.innerHTML = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/></svg><span>Claim</span>`;
    } else {
      ticketBtn.className = 'hud-btn hud-btn-locked';
      ticketBtn.innerHTML = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>${playedCount}/4</span>`;
    }

    renderDrawers();
    updateDynamicHint();
  }

  function setGameFilter(filter) {
    Sound.pop();
    gameFilter = filter;
    ['all', 'outside', 'inside'].forEach(k => {
      const btn = document.getElementById(`gtab-${k}`);
      if (btn) btn.classList.toggle('active', k === filter);
    });
    renderDrawers();
  }

  function renderDrawers() {
    const playedCount = Object.values(state.played).filter(Boolean).length;
    const secretsCount = Object.keys(state.secrets).length;
    const gamesTotal = getGamesTotal();
    const secretsTotal = getSecretsTotal();

    const gSum = document.getElementById('games-summary-card');
    if (gSum) {
      gSum.innerHTML = `
        <div class="ds-top"><span>🎮 ${playedCount}/8 Games Played</span><span class="font-mono" style="color:var(--gold-bright);">${gamesTotal} pts earned</span></div>
        <div class="ds-bar"><div class="ds-fill" style="width:${(playedCount / 8) * 100}%;"></div></div>
      `;
    }

    const filtered = gameFilter === 'all' ? GAMES_META : GAMES_META.filter(g => g.view === gameFilter);
    const listEl = document.getElementById('launcher-list');
    if (listEl) {
      listEl.innerHTML = filtered.map(g => `
        <div class="log-row click-row ${state.played[g.id] ? 'done' : ''}" onclick="window.CottageWorld.closeDrawers(); window.CottageGames.open('${g.id}')">
          <div class="log-row-left">
            <img src="${g.thumb}" alt="" class="log-sprite-thumb" />
            <div>
              <div class="log-row-title">${state.played[g.id] ? '✓ ' : ''}${g.name}</div>
              <div class="log-row-sub">${g.view === 'outside' ? 'Outside Courtyard' : 'Inside Workshop'} • ${g.sub}</div>
            </div>
          </div>
          ${state.played[g.id]
            ? `<div class="log-row-pts font-mono">★ ${state.games[g.id]}</div>`
            : `<span class="badge-play">Play ▶</span>`}
        </div>
      `).join('');
    }

    const sSum = document.getElementById('secrets-summary-card');
    if (sSum) {
      sSum.innerHTML = `
        <div class="ds-top">
          <span>✦ ${secretsCount}/12 Secrets Found</span>
          <span class="font-mono" style="color:var(--gold-bright);">+${secretsTotal} pts</span>
        </div>
        <div class="ds-bar"><div class="ds-fill" style="width:${(secretsCount / 12) * 100}%;"></div></div>
        <div style="font-size:0.69rem; color:var(--gold-soft); margin-top:6px;">
          🌠 Starlight Shooting Star Wish: <strong>${state.wishCaught ? 'Caught! (+35 pts)' : 'Switch to Starlight weather (+35 pts)'}</strong>
        </div>
      `;
    }

    const renderSecrets = list => list.map(s => {
      const done = !!state.secrets[s.id];
      return `
        <div class="log-row ${done ? 'done' : ''}">
          <div class="log-row-left">
            <img src="${s.thumb}" alt="" class="log-sprite-thumb" style="${done ? '' : 'filter:brightness(0.25) opacity(0.5);'}" />
            <div>
              <div class="log-row-title">${done ? '✓ ' + s.name : 'Hidden Cottage Secret'}</div>
              <div class="log-row-sub">${done ? 'Discovered!' : s.hint}</div>
            </div>
          </div>
          <div class="log-row-pts font-mono">+${s.pts}</div>
        </div>
      `;
    }).join('');
    document.getElementById('log-outside-list').innerHTML = renderSecrets(SECRETS_META.filter(s => s.view === 'outside'));
    document.getElementById('log-inside-list').innerHTML = renderSecrets(SECRETS_META.filter(s => s.view === 'inside'));
  }

  function showToast(text) {
    const c = document.getElementById('toast-container');
    while (c.children.length >= 2) c.firstChild.remove();
    const div = document.createElement('div');
    div.className = 'toast-msg';
    div.textContent = text;
    c.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transform = 'translateY(10px)';
      div.style.transition = 'all 0.25s ease';
      setTimeout(() => div.remove(), 260);
    }, 3000);
  }

  function showSpeech(pctX, pctY, text) {
    const layer = document.getElementById('speech-layer');
    const b = document.createElement('div');
    b.className = 'speech-bubble';
    b.style.left = `${Math.max(12, Math.min(88, pctX))}%`;
    b.style.top = `${Math.max(14, Math.min(84, pctY))}%`;
    b.textContent = text;
    layer.appendChild(b);
    setTimeout(() => {
      b.style.opacity = '0';
      b.style.transition = 'opacity 0.28s ease';
      setTimeout(() => b.remove(), 280);
    }, 2400);
  }

  function spawnWorldScore(pctX, pctY, pts) {
    const layer = document.getElementById('speech-layer');
    const el = document.createElement('div');
    el.className = 'world-score-pop';
    el.style.left = `${pctX}%`;
    el.style.top = `${pctY}%`;
    el.textContent = `+${pts} pts ✦`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1350);
  }

  function recordGameScore(id, score) {
    state.played[id] = true;
    const meta = GAMES_META.find(g => g.id === id);
    const capped = meta ? Math.min(meta.max, Math.max(0, Math.round(score))) : Math.max(0, Math.round(score));
    if (capped > state.games[id]) state.games[id] = capped;
    saveState();
    updateHUD();
  }

  function awardSecret(id, msg, pctX = 50, pctY = 50) {
    const meta = SECRETS_META.find(s => s.id === id);
    if (!meta || state.secrets[id]) return false;
    state.secrets[id] = true;
    saveState();
    Sound.fanfare();
    spawnConfetti(42);
    spawnWorldScore(pctX, pctY, meta.pts);
    showToast(`✦ ${msg} (+${meta.pts} pts!)`);
    updateHUD();
    return true;
  }

  function closeDrawers() {
    document.getElementById('games-drawer').classList.remove('open');
    document.getElementById('logbook-drawer').classList.remove('open');
  }
  function toggleDrawer(id) {
    Sound.pop();
    const el = document.getElementById(id);
    const wasOpen = el.classList.contains('open');
    closeDrawers();
    if (!wasOpen) el.classList.add('open');
  }
  function openModal(id) {
    tooltipEl.style.display = 'none';
    document.getElementById(id).classList.add('open');
  }
  function closeModal(id) {
    tooltipEl.style.display = 'none';
    document.getElementById(id).classList.remove('open');
  }

  /* =========================================================================
     VIEW SWITCHER, 16:9 RESPONSIVE PANNING & MOUSE PARALLAX
     ========================================================================= */
  function applyViewInstant(target) {
    state.view = target;
    document.getElementById('speech-layer').innerHTML = '';
    tooltipEl.style.display = 'none';
    document.getElementById('scene-outside').classList.toggle('hidden', target !== 'outside');
    document.getElementById('scene-inside').classList.toggle('hidden', target !== 'inside');

    const lbl = document.getElementById('btn-view-label');
    if (lbl) lbl.textContent = target === 'outside' ? 'Step Inside' : 'Step Outside';

    const tOut = document.getElementById('dock-tab-outside');
    const tIn = document.getElementById('dock-tab-inside');
    if (tOut) tOut.classList.toggle('active', target === 'outside');
    if (tIn) tIn.classList.toggle('active', target === 'inside');

    updateDynamicHint();
    saveState();
  }

  function switchView(target) {
    if (state.view === target) return;
    Sound.doorCreak();
    closeDrawers();
    const curtain = document.getElementById('view-transition');
    document.getElementById('curtain-text').textContent = target === 'inside'
      ? "Stepping Inside Santa's Workshop…"
      : 'Stepping Outside to the Snowy Courtyard…';
    curtain.classList.add('active');
    setTimeout(() => {
      applyViewInstant(target);
      setTimeout(() => curtain.classList.remove('active'), 190);
    }, 340);
  }
  function toggleView() { switchView(state.view === 'outside' ? 'inside' : 'outside'); }

  const panLayer = document.getElementById('pan-layer');
  let panX = 0, maxPan = 0, isMobilePan = false, paraX = 0, paraY = 0;

  function updateViewportLayout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const overscan = vw > 860 ? 1.025 : 1.0;
    const baseW = Math.max(vw, Math.round(vh * (16 / 9)));
    const targetW = Math.round(baseW * overscan);
    const targetH = Math.round(Math.max(vh, targetW * (9 / 16)));
    panLayer.style.width = `${targetW}px`;
    panLayer.style.height = `${targetH}px`;
    panLayer.style.top = `${Math.round((vh - targetH) / 2)}px`;

    maxPan = Math.max(0, targetW - vw);
    isMobilePan = vw <= 860 && maxPan > 28;
    if (isMobilePan) {
      panX = Math.max(-maxPan, Math.min(0, panX === 0 ? -maxPan / 2 : panX));
      document.getElementById('pan-left').style.display = 'flex';
      document.getElementById('pan-right').style.display = 'flex';
    } else {
      panX = -Math.round((targetW - vw) / 2);
      document.getElementById('pan-left').style.display = 'none';
      document.getElementById('pan-right').style.display = 'none';
    }
    applyPanTransform();
    resizeCanvases();
  }

  function applyPanTransform() { panLayer.style.transform = `translate3d(${panX + paraX}px, ${paraY}px, 0)`; }
  function nudgePan(delta) {
    if (!isMobilePan) return;
    panX = Math.max(-maxPan, Math.min(0, panX - delta));
    panLayer.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
    applyPanTransform();
    setTimeout(() => { panLayer.style.transition = 'none'; }, 290);
  }

  let dragStartX = 0, startPanX = 0, dragging = false;
  const stageEl = document.getElementById('stage-viewport');
  stageEl.addEventListener('touchstart', e => {
    if (!isMobilePan) return;
    dragging = true; dragStartX = e.touches[0].clientX; startPanX = panX;
  }, { passive: true });
  stageEl.addEventListener('touchmove', e => {
    if (!dragging || !isMobilePan) return;
    panX = Math.max(-maxPan, Math.min(0, startPanX + (e.touches[0].clientX - dragStartX)));
    applyPanTransform();
  }, { passive: true });
  stageEl.addEventListener('touchend', () => { dragging = false; });

  const tooltipEl = document.getElementById('hover-tooltip');
  document.addEventListener('mousemove', e => {
    const tipTarget = e.target.closest('[data-tip]');
    if (tipTarget && !document.body.classList.contains('scenic-mode')) {
      tooltipEl.textContent = tipTarget.getAttribute('data-tip');
      tooltipEl.style.left = `${e.clientX}px`;
      tooltipEl.style.top = `${e.clientY}px`;
      tooltipEl.style.display = 'block';
    } else {
      tooltipEl.style.display = 'none';
    }

    if (!isMobilePan) {
      paraX = ((e.clientX / window.innerWidth) - 0.5) * -14;
      paraY = ((e.clientY / window.innerHeight) - 0.5) * -8;
      applyPanTransform();
    }

    if (Math.random() < 0.34) {
      sparkles.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.9, vy: 0.35 + Math.random() * 0.75, r: 1.4 + Math.random() * 2.1, life: 26 });
    }
  });
  window.addEventListener('resize', updateViewportLayout);

  /* =========================================================================
     5 HANGING BAUBLES & MUSIC BOX
     ========================================================================= */
  const BAUBLE_NOTES = [523.25, 659.25, 783.99, 987.77, 1046.5];
  function triggerBauble(el, idx, burst) {
    Sound.bell(BAUBLE_NOTES[idx % BAUBLE_NOTES.length]);
    el.classList.remove('jingle');
    void el.offsetWidth;
    el.classList.add('jingle');
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.bottom - 12;
    for (let i = 0; i < (burst ? 18 : 7); i++) {
      sparkles.push({ x: cx + (Math.random() - 0.5) * 18, y: cy + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 3.6, vy: -1 + Math.random() * 3.2, r: 1.8 + Math.random() * 2.5, life: 32 });
    }
  }
  function ringBauble(el, idx) { triggerBauble(el, idx, true); }
  function nudgeBauble(el, idx) { triggerBauble(el, idx, false); }

  function toggleMusic(fromGramophone = false) {
    const on = Sound.toggleMusic();
    syncMusicBtn(on);
    if (fromGramophone) showSpeech(78.5, 41, on ? '🎵 Winter Music Box playing!' : '🎵 Music Box paused');
    else showToast(on ? '🎶 Winter Music Box enabled!' : '🎵 Winter Music Box paused');
  }

  /* =========================================================================
     NEW INTERACTIVE AMBIENT WORLD DELIGHTS (OUTSIDE & INSIDE)
     ========================================================================= */
  function onSnowBackdropClick(e) {
    if (state.view !== 'outside') return;
    if (e.target.closest('button')) return;
    Sound.snowPuff();
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      sparkles.push({
        x: e.clientX, y: e.clientY,
        vx: Math.cos(ang) * (1.2 + Math.random() * 2.4),
        vy: Math.sin(ang) * (1.2 + Math.random() * 2.4) - 0.8,
        r: 2 + Math.random() * 2.6, life: 24, snow: true
      });
    }
  }

  function clickCottageWindow(x, y, which) {
    Sound.chime();
    if (which === 'attic') {
      showSpeech(x, y, '✨ Warm elves are sorting wish letters in the attic!');
    } else {
      showSpeech(x, y, '🕯️ A crackling fire glows warmly inside!');
    }
  }

  function cycleTreeLights(scene) {
    Sound.sparkle();
    if (scene === 'outside') {
      treeMoodOutside = (treeMoodOutside + 1) % TREE_PALETTES.length;
      showSpeech(84, 34, `🎄 Courtyard Tree: ${TREE_PALETTES[treeMoodOutside].name}!`);
    } else {
      treeMoodInside = (treeMoodInside + 1) % TREE_PALETTES.length;
      showSpeech(65.5, 25, `🎄 Workshop Tree: ${TREE_PALETTES[treeMoodInside].name}!`);
    }
  }

  const hearthEmbers = [];
  function stokeFireplace() {
    Sound.crackle();
    const glow = document.getElementById('glow-hearth');
    if (glow) {
      glow.classList.add('stoked');
      setTimeout(() => glow.classList.remove('stoked'), 1100);
    }
    for (let i = 0; i < 24; i++) {
      hearthEmbers.push({
        x: 0.14 + Math.random() * 0.075,
        y: 0.68 + Math.random() * 0.05,
        vx: (Math.random() - 0.5) * 0.0018,
        vy: -0.0022 - Math.random() * 0.0038,
        r: 1.5 + Math.random() * 2.8,
        life: 48 + Math.random() * 30
      });
    }
    showSpeech(18.5, 52, '🔥 *Crackle!* The hearth glows extra cozy!');
  }

  let giftWhisperIdx = 0;
  function shakeTreeGifts() {
    Sound.rattle();
    const msg = GIFT_WHISPERS[giftWhisperIdx % GIFT_WHISPERS.length];
    giftWhisperIdx++;
    showSpeech(61, 63, msg);
  }

  // Periodic Distant Moonlit Sleigh flying across outside twilight sky
  let skySleighActive = false;
  setInterval(() => {
    if (state.view !== 'outside' || skySleighActive) return;
    skySleighActive = true;
    const el = document.getElementById('sky-sleigh-btn');
    el.style.display = 'block';
    let sx = -10;
    const iv = setInterval(() => {
      sx += 0.36;
      el.style.left = `${sx}%`;
      el.style.top = `${13 + Math.sin(sx * 0.08) * 2.6}%`;
      if (sx > 108 || !skySleighActive) {
        clearInterval(iv);
        skySleighActive = false;
        el.style.display = 'none';
      }
    }, 30);
  }, 15000);

  function clickSkySleigh() {
    if (!skySleighActive) return;
    skySleighActive = false;
    document.getElementById('sky-sleigh-btn').style.display = 'none';
    Sound.sparkle();
    spawnConfetti(36);
    showToast("🛷 Stardust shower from Santa's test-flight sleigh!");
  }

  /* =========================================================================
     AUTONOMOUS ROAMING CHARACTERS & 12 HIDDEN SECRETS
     ========================================================================= */
  const roam = {
    santa:   { x: 56, y: 80, min: 45, max: 66, dir: 1, speed: 0.042 },
    rudolph: { x: 16, y: 66.5, min: 10, max: 25, dir: 1, speed: 0.036 },
    tinsel:  { x: 53.5, y: 28, min: 45, max: 61, dir: 1, speed: 0.045 },
    crow:    { x: 82, y: 25, heist: false, vx: -0.22 },
    elf:     { x: 49, y: 75, min: 41, max: 60, dir: 1, speed: 0.052 },
    ginger:  { spots: [{ x: 59.5, y: 71.5 }, { x: 69.5, y: 79.5 }, { x: 31.2, y: 65.8 }], idx: 0, visible: true, timer: 0 }
  };

  function updateRoamingSprites(now) {
    const t = now * 0.005;
    if (state.view === 'outside') {
      const s = roam.santa;
      s.x += s.dir * s.speed; if (s.x > s.max) s.dir = -1; if (s.x < s.min) s.dir = 1;
      const santaEl = document.getElementById('out-char-santa');
      santaEl.style.left = `${s.x}%`;
      santaEl.style.top = `${s.y - Math.abs(Math.sin(t * 1.4)) * 0.65}%`;
      santaEl.querySelector('img').style.transform = `scaleX(${s.dir})`;

      const r = roam.rudolph;
      r.x += r.dir * r.speed; if (r.x > r.max) r.dir = -1; if (r.x < r.min) r.dir = 1;
      const rudEl = document.getElementById('out-char-rudolph');
      rudEl.style.left = `${r.x}%`;
      rudEl.style.top = `${r.y - Math.abs(Math.sin(t * 1.8)) * 0.5}%`;
      rudEl.querySelector('img').style.transform = `scaleX(${r.dir})`;

      const tn = roam.tinsel;
      tn.x += tn.dir * tn.speed; if (tn.x > tn.max) tn.dir = -1; if (tn.x < tn.min) tn.dir = 1;
      const gableY = 23.5 + Math.abs(tn.x - 53.5) * 1.45;
      const tinEl = document.getElementById('out-char-tinsel');
      tinEl.style.left = `${tn.x}%`;
      tinEl.style.top = `${gableY}%`;
      tinEl.querySelector('img').style.transform = `scaleX(${tn.dir})`;

      const cr = roam.crow;
      const crowEl = document.getElementById('out-char-crow');
      if (cr.heist) {
        cr.x += cr.vx; cr.y = 26 + Math.sin(t * 2.4) * 7.5;
        if (cr.x < 10) cr.vx = 0.26; if (cr.x > 90) cr.vx = -0.26;
        crowEl.style.left = `${cr.x}%`; crowEl.style.top = `${cr.y}%`;
        crowEl.querySelector('img').style.transform = `scaleX(${cr.vx > 0 ? 1 : -1})`;
      } else {
        const cx = 82 + Math.sin(t * 0.5) * 3.5, cy = 24 + Math.cos(t * 0.85) * 2.2;
        crowEl.style.left = `${cx}%`; crowEl.style.top = `${cy}%`;
        crowEl.querySelector('img').style.transform = `scaleX(${Math.cos(t * 0.5) >= 0 ? 1 : -1})`;
      }
    } else {
      const e = roam.elf;
      e.x += e.dir * e.speed; if (e.x > e.max) e.dir = -1; if (e.x < e.min) e.dir = 1;
      const elfEl = document.getElementById('in-char-elf');
      elfEl.style.left = `${e.x}%`;
      elfEl.style.top = `${e.y - Math.abs(Math.sin(t * 2.1)) * 0.65}%`;
      elfEl.querySelector('img').style.transform = `scaleX(${e.dir})`;

      const g = roam.ginger;
      g.timer++;
      if (g.timer > 210) {
        g.timer = 0; g.visible = !g.visible;
        if (g.visible) g.idx = (g.idx + 1) % g.spots.length;
        const spot = g.spots[g.idx];
        const gEl = document.getElementById('in-char-ginger');
        gEl.style.left = `${spot.x}%`; gEl.style.top = `${spot.y}%`;
        gEl.style.opacity = g.visible ? '1' : '0';
        gEl.style.pointerEvents = g.visible ? 'auto' : 'none';
      }
    }
  }

  // --- OUTSIDE SECRETS (1–6) ---
  function clickSanta() {
    Sound.hohoho();
    showSpeech(roam.santa.x, roam.santa.y - 9, '🎅 Ho Ho Ho! May your Secret Santa gift grow BIG!');
    awardSecret('santa', "Received Mini Santa's Warm Lantern Blessing!", roam.santa.x, roam.santa.y - 4);
  }

  let tinselQuestOn = false, tinselTimer = null, tinselBulbs = new Set();
  function clickTinsel() {
    if (state.secrets.tinsel) { Sound.chime(); showSpeech(roam.tinsel.x, 22, '🧝 Our roof fairy lights sparkle bright!'); return; }
    if (tinselQuestOn) return;
    Sound.sparkle(); tinselQuestOn = true; tinselBulbs.clear();
    showSpeech(roam.tinsel.x, 22, '🧝 Quick! Tap all 4 glowing golden roof bulbs!');
    document.getElementById('quest-banner').classList.add('active');
    document.getElementById('quest-banner-sub').textContent = '0 / 4 bulbs lit';
    [1, 2, 3, 4].forEach(n => {
      const b = document.getElementById(`out-bulb-${n}`);
      b.classList.remove('quest-lit'); b.classList.add('quest-active');
    });
    const start = Date.now(), dur = 14000;
    tinselTimer = setInterval(() => {
      const pct = Math.max(0, 100 - ((Date.now() - start) / dur) * 100);
      document.getElementById('quest-timer-fill').style.width = `${pct}%`;
      if (pct <= 0) finishTinselQuest(false);
    }, 70);
  }
  function tapOutBulb(n) {
    if (!tinselQuestOn || tinselBulbs.has(n)) return;
    tinselBulbs.add(n); Sound.chime();
    const b = document.getElementById(`out-bulb-${n}`);
    b.classList.remove('quest-active'); b.classList.add('quest-lit');
    document.getElementById('quest-banner-sub').textContent = `${tinselBulbs.size} / 4 bulbs lit`;
    if (tinselBulbs.size === 4) finishTinselQuest(true);
  }
  function finishTinselQuest(win) {
    clearInterval(tinselTimer); tinselQuestOn = false;
    document.getElementById('quest-banner').classList.remove('active');
    [1, 2, 3, 4].forEach(n => {
      const b = document.getElementById(`out-bulb-${n}`);
      b.classList.remove('quest-active');
      if (!win) b.classList.remove('quest-lit');
    });
    if (win) awardSecret('tinsel', "Tinsel's Fairy Light Rush Complete!", 53.5, 26);
    else { Sound.wrong(); showToast('🧝 Almost! Tap Tinsel on the roof to try lighting the 4 bulbs again.'); }
  }

  function clickSnowman() {
    if (state.secrets.crow) { Sound.pop(); showSpeech(73.2, 70, '⛄ Thanks for rescuing my carrot nose!'); return; }
    if (roam.crow.heist) { showSpeech(73.2, 70, '⛄ Catch that crow flying across the sky!'); return; }
    Sound.whoosh(); roam.crow.heist = true; roam.crow.x = 76; roam.crow.vx = -0.25;
    showSpeech(73.2, 70, '⛄ Hey! The Crow swooped off with my carrot! Click it!');
    showToast('🐦 The Mischievous Crow took the snowman’s carrot! Click the flying Crow!');
  }
  function clickCrow() {
    if (!roam.crow.heist) { Sound.pop(); showSpeech(80, 22, '🐦 Caw! What a tasty orange carrot down by the snowman…'); return; }
    roam.crow.heist = false;
    showSpeech(73.2, 70, '⛄ Hurray! My carrot nose is safely back!');
    awardSecret('crow', "Rescued the Snowman's Carrot from the Crow!", roam.crow.x, roam.crow.y);
  }

  function clickRudolph() {
    Sound.bell(1174.66);
    const glow = document.getElementById('rudolph-glow');
    glow.classList.add('beacon');
    setTimeout(() => glow.classList.remove('beacon'), 1600);
    showSpeech(roam.rudolph.x, roam.rudolph.y - 9, '🦌 *Jingle!* My bright red nose is ready to fly!');
    awardSecret('rudolph', "Lit Rudolph's Glowing Red Beacon!", roam.rudolph.x, roam.rudolph.y - 5);
  }

  let owlTaps = 0;
  function clickOwl() {
    Sound.hoot();
    if (state.secrets.owl) { showSpeech(39.2, 13, '🦉 Hoo-hoo! Wise explorers earn the largest gifts!'); return; }
    owlTaps++;
    if (owlTaps >= 2) {
      showSpeech(39.2, 13, '🦉 Hoo-hoo! A golden snow-owl feather for you!');
      awardSecret('owl', 'Befriended the Wise Chimney Snow Owl!', 39.2, 16);
    } else {
      showSpeech(39.2, 13, '🦉 Hoo? Tap once more to ruffle my feathers! (1/2)');
    }
  }

  function clickMailbox() {
    Sound.chime();
    openModal('postcard-modal');
    awardSecret('mailbox', 'Opened the Red North Pole Mailbox Postcard!', 40, 68);
  }

  // --- INSIDE SECRETS (7–12) ---
  let catPets = 0;
  function clickCat() {
    Sound.meow();
    if (state.secrets.cat) { showSpeech(29.5, 75, '🐱 Purrrrr… so warm by the fire.'); return; }
    catPets++;
    if (catPets >= 3) {
      Sound.bell(1318.5);
      showSpeech(29.5, 75, '🐱 *Purrs loudly & bats a golden bell!*');
      awardSecret('cat', "Hearth Ginger Cat's Golden Bell!", 29.5, 78);
    } else {
      showSpeech(29.5, 75, `🐱 *Soft purr…* (${catPets}/3 pets)`);
    }
  }

  function clickGingerbread() {
    Sound.pop();
    const spot = roam.ginger.spots[roam.ginger.idx];
    showSpeech(spot.x, spot.y - 8, '🍪 Hehe! You caught the fastest cookie in the workshop!');
    awardSecret('ginger', 'Caught the Sneaky Gingerbread Man!', spot.x, spot.y - 3);
  }

  let bootsShowing = false;
  setInterval(() => {
    if (state.view !== 'inside' || state.secrets.boots) return;
    bootsShowing = true;
    document.getElementById('in-chimney-boots').style.display = 'block';
    setTimeout(() => { bootsShowing = false; document.getElementById('in-chimney-boots').style.display = 'none'; }, 3800);
  }, 9500);

  function clickChimneyBoots() {
    if (!bootsShowing) return;
    bootsShowing = false;
    document.getElementById('in-chimney-boots').style.display = 'none';
    Sound.hohoho();
    showSpeech(19, 53, '🎅 Whoa! Almost got stuck in the soot!');
    awardSecret('boots', "Tapped Santa's Wiggling Chimney Boots!", 18, 57);
  }

  function clickCocoa() {
    Sound.sparkle();
    showSpeech(71.8, 56, '☕ Marshmallow hearts swirled! Play Cocoa Catch above!');
    awardSecret('cocoa', 'Stirred Marshmallow Hearts into Nordic Cocoa!', 71.8, 61);
  }

  function clickSnowGlobe() {
    Sound.sparkle();
    const el = document.getElementById('in-prop-globe');
    el.animate([
      { transform: 'translate(-50%, -50%) rotate(0deg)' },
      { transform: 'translate(-50%, -50%) rotate(-12deg)' },
      { transform: 'translate(-50%, -50%) rotate(12deg)' },
      { transform: 'translate(-50%, -50%) rotate(0deg)' }
    ], { duration: 480, easing: 'ease-in-out' });
    showSpeech(47.3, 47, '🔮 Golden snow swirls magically inside the globe!');
    awardSecret('globe', 'Shook the Enchanted Snow Globe!', 47.3, 52);
  }

  function clickStockings() {
    Sound.chime();
    showSpeech(20, 41, '🧦 Pop! A striped peppermint candy cane tumbled out!');
    awardSecret('stockings', 'Found a Candy Cane in the Fair-Isle Stockings!', 20, 46);
  }

  function clickWorkshopElf() {
    Sound.chime();
    const missing = SECRETS_META.find(s => s.view === 'inside' && !state.secrets[s.id]);
    const unplayed = GAMES_META.find(g => g.view === 'inside' && !state.played[g.id]);
    if (missing) showSpeech(roam.elf.x, roam.elf.y - 10, `🧝 Psst! ${missing.hint}`);
    else if (unplayed) showSpeech(roam.elf.x, roam.elf.y - 10, `🧝 Try "${unplayed.name}" right here in the workshop!`);
    else showSpeech(roam.elf.x, roam.elf.y - 10, '🧝 You mastered the entire workshop! Amazing work!');
  }

  /* =========================================================================
     4-MODE LIVE WEATHER CANVAS + AMBIENT SMOKE, EMBERS & TWINKLE LIGHTS
     ========================================================================= */
  function setWeather(mode) {
    state.weather = mode;
    const w = WEATHERS.find(x => x.id === mode) || WEATHERS[0];
    const lbl = document.getElementById('btn-weather-label');
    if (lbl) lbl.textContent = w.label;
    document.getElementById('vignette-overlay').classList.toggle('blizzard-frost', mode === 'blizzard');
    saveState();
  }
  function cycleWeather() {
    Sound.chime();
    const idx = (WEATHERS.findIndex(x => x.id === state.weather) + 1) % WEATHERS.length;
    setWeather(WEATHERS[idx].id);
    if (WEATHERS[idx].id === 'starlight' && !state.wishCaught) {
      showToast('🌠 Starlight & Wishes! Watch the sky for a clickable Shooting Star (+35 pts)!');
    }
  }

  let starActive = false;
  setInterval(() => {
    if (state.weather !== 'starlight' || starActive || state.wishCaught) return;
    starActive = true;
    const el = document.getElementById('shooting-star-btn');
    el.style.display = 'flex';
    let sx = 10, sy = 14;
    const iv = setInterval(() => {
      sx += 1.25; sy += 0.28;
      el.style.left = `${sx}vw`; el.style.top = `${sy}vh`;
      if (sx > 94 || !starActive) { clearInterval(iv); starActive = false; el.style.display = 'none'; }
    }, 28);
  }, 8000);

  function catchShootingStar() {
    if (!starActive || state.wishCaught) return;
    starActive = false;
    document.getElementById('shooting-star-btn').style.display = 'none';
    state.wishCaught = true; saveState();
    Sound.tierUp(); spawnConfetti(60);
    showToast('🌠 Shooting Star Wish Granted! (+35 bonus pts!)');
    updateHUD();
  }

  const wCanvas = document.getElementById('weather-canvas'), wCtx = wCanvas.getContext('2d');
  const aCanvas = document.getElementById('ambient-canvas'), aCtx = aCanvas.getContext('2d');
  const fxCanvas = document.getElementById('fx-canvas'), fxCtx = fxCanvas.getContext('2d');
  let fxW = window.innerWidth, fxH = window.innerHeight;

  function resizeCanvases() {
    const pw = panLayer.clientWidth || window.innerWidth, ph = panLayer.clientHeight || window.innerHeight;
    wCanvas.width = pw; wCanvas.height = ph;
    aCanvas.width = pw; aCanvas.height = ph;
    fxW = fxCanvas.width = window.innerWidth; fxH = fxCanvas.height = window.innerHeight;
  }

  const flakes = Array.from({ length: 115 }, () => {
    const depth = 0.4 + Math.random() * 0.9;
    return { x: Math.random(), y: Math.random(), r: (1.2 + Math.random() * 2.4) * depth, vy: (0.0008 + Math.random() * 0.0016) * depth, vx: (Math.random() - 0.5) * 0.0005, a: 0.28 + Math.random() * 0.55 };
  });
  const stars = Array.from({ length: 58 }, () => ({ x: Math.random(), y: Math.random() * 0.42, r: 0.9 + Math.random() * 1.9, phase: Math.random() * Math.PI * 2 }));
  const smokePuffs = Array.from({ length: 12 }, (_, i) => ({ t: i / 12, drift: (Math.random() - 0.5) * 0.015 }));
  const dustMotes = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), r: 1.0 + Math.random() * 2.2, vy: -0.00025 - Math.random() * 0.00045, phase: Math.random() * Math.PI * 2 }));

  // Tree fairy twinkle bulb coordinates mapped onto the painted trees (Outside right tree, Inside right-center tree)
  const OUT_TREE_BULBS = [
    [0.84, 0.28], [0.81, 0.36], [0.86, 0.38], [0.79, 0.46], [0.85, 0.48],
    [0.89, 0.52], [0.78, 0.57], [0.84, 0.59], [0.90, 0.62], [0.77, 0.68], [0.86, 0.69]
  ];
  const IN_TREE_BULBS = [
    [0.66, 0.27], [0.64, 0.34], [0.68, 0.36], [0.62, 0.43], [0.67, 0.46],
    [0.70, 0.49], [0.61, 0.54], [0.66, 0.57], [0.71, 0.59], [0.63, 0.64], [0.69, 0.65]
  ];
  // Inside exposed ceiling beam garland fairy lights
  const CEILING_BULBS = [
    [0.19, 0.12], [0.26, 0.16], [0.34, 0.15], [0.43, 0.18], [0.53, 0.15],
    [0.63, 0.16], [0.73, 0.14], [0.82, 0.16], [0.91, 0.12]
  ];

  const sparkles = [], confetti = [];

  function spawnConfetti(count = 55) {
    const cols = ['#B92B27', '#F5C76B', '#2B6D54', '#FAF3E3', '#B6E8F7', '#E8884A'];
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: fxW * 0.5 + (Math.random() - 0.5) * 280, y: fxH * 0.28,
        vx: (Math.random() - 0.5) * 12, vy: -5 - Math.random() * 7.5,
        sz: 6 + Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)],
        rot: Math.random() * 360, vrot: (Math.random() - 0.5) * 14, life: 125
      });
    }
  }

  function mainLoop(now) {
    updateRoamingSprites(now);

    const ww = wCanvas.width, wh = wCanvas.height;
    wCtx.clearRect(0, 0, ww, wh);
    wCtx.save();

    if (state.view === 'inside') {
      const wx = ww * 0.343, wy = wh * 0.298, wWidth = ww * 0.258, wHeight = wh * 0.292;
      wCtx.beginPath();
      wCtx.moveTo(wx, wy + wHeight);
      wCtx.lineTo(wx, wy + wHeight * 0.26);
      wCtx.quadraticCurveTo(wx + wWidth * 0.5, wy - wHeight * 0.14, wx + wWidth, wy + wHeight * 0.26);
      wCtx.lineTo(wx + wWidth, wy + wHeight);
      wCtx.closePath();
      wCtx.clip();
    }

    if (state.weather === 'aurora') {
      const wave1 = Math.sin(now * 0.0009) * 0.04, wave2 = Math.cos(now * 0.0012) * 0.04;
      const g = wCtx.createLinearGradient(0, wh * 0.04, ww, wh * 0.44);
      g.addColorStop(0, 'rgba(46, 224, 184, 0.28)'); g.addColorStop(0.45, 'rgba(92, 168, 255, 0.24)');
      g.addColorStop(0.75, 'rgba(176, 108, 245, 0.22)'); g.addColorStop(1, 'rgba(72, 232, 198, 0.18)');
      wCtx.fillStyle = g;
      wCtx.beginPath();
      wCtx.moveTo(0, wh * (0.14 + wave1));
      wCtx.bezierCurveTo(ww * 0.28, wh * (0.04 + wave2), ww * 0.62, wh * (0.24 - wave1), ww, wh * (0.10 + wave2));
      wCtx.lineTo(ww, wh * 0.40);
      wCtx.bezierCurveTo(ww * 0.65, wh * (0.44 + wave1), ww * 0.32, wh * (0.26 - wave2), 0, wh * 0.36);
      wCtx.closePath(); wCtx.fill();
    }

    if (state.weather === 'starlight') {
      stars.forEach(st => {
        const a = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(now * 0.003 + st.phase));
        wCtx.fillStyle = `rgba(255, 246, 212, ${a})`;
        wCtx.beginPath(); wCtx.arc(st.x * ww, st.y * wh, st.r, 0, Math.PI * 2); wCtx.fill();
      });
    }

    const isBliz = state.weather === 'blizzard';
    const snowScale = state.weather === 'starlight' ? 0.45 : 1;
    flakes.forEach((f, idx) => {
      if (snowScale < 1 && idx % 2 === 0) return;
      f.y += f.vy * (isBliz ? 2.5 : 1);
      f.x += f.vx + (isBliz ? -0.0038 : Math.sin(now * 0.001 + f.y * 7) * 0.00045);
      if (f.y > 1) { f.y = 0; f.x = Math.random(); }
      if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0;
      const px = f.x * ww, py = f.y * wh;
      wCtx.fillStyle = `rgba(248, 252, 255, ${f.a})`;
      wCtx.beginPath();
      if (isBliz) wCtx.ellipse(px, py, f.r * 1.9, f.r * 0.7, -0.45, 0, Math.PI * 2);
      else wCtx.arc(px, py, f.r, 0, Math.PI * 2);
      wCtx.fill();
    });
    wCtx.restore();

    // Ambient Canvas: Smoke, Twinkling Tree Lights, Lantern Fireflies, Hearth Embers & Dust Motes
    aCtx.clearRect(0, 0, ww, wh);
    if (state.view === 'outside') {
      // Rising chimney smoke
      smokePuffs.forEach(p => {
        p.t += 0.0032; if (p.t > 1) p.t = 0;
        const sx = ww * (0.395 + p.t * 0.055 + Math.sin(p.t * 5 + p.drift * 80) * 0.008);
        const sy = wh * (0.172 - p.t * 0.16);
        const rad = (10 + p.t * 36) * (ww / 1600);
        const alpha = Math.sin(p.t * Math.PI) * 0.24;
        const g = aCtx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        g.addColorStop(0, `rgba(240, 245, 252, ${alpha})`); g.addColorStop(1, 'rgba(240, 245, 252, 0)');
        aCtx.fillStyle = g; aCtx.beginPath(); aCtx.arc(sx, sy, rad, 0, Math.PI * 2); aCtx.fill();
      });
      // Twinkling Courtyard Tree fairy lights (live palette cycling!)
      const pal = TREE_PALETTES[treeMoodOutside].colors;
      OUT_TREE_BULBS.forEach(([bx, by], i) => {
        const pulse = 0.45 + 0.55 * Math.sin(now * 0.004 + i * 1.3);
        const x = bx * ww, y = by * wh;
        aCtx.save();
        aCtx.globalAlpha = pulse;
        aCtx.fillStyle = pal[i % pal.length];
        aCtx.shadowColor = pal[i % pal.length]; aCtx.shadowBlur = 14;
        aCtx.beginPath(); aCtx.arc(x, y, 3.6 + pulse * 1.8, 0, Math.PI * 2); aCtx.fill();
        aCtx.restore();
      });
    } else {
      // Warm fireplace dust motes
      dustMotes.forEach(m => {
        m.y += m.vy; m.x += Math.sin(now * 0.0008 + m.phase) * 0.00018;
        if (m.y < 0.08) { m.y = 0.94; m.x = Math.random(); }
        const a = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(now * 0.002 + m.phase));
        aCtx.fillStyle = `rgba(255, 224, 150, ${a})`;
        aCtx.beginPath(); aCtx.arc(m.x * ww, m.y * wh, m.r, 0, Math.PI * 2); aCtx.fill();
      });
      // Ceiling beam & indoor tree fairy twinkles
      const pal = TREE_PALETTES[treeMoodInside].colors;
      IN_TREE_BULBS.forEach(([bx, by], i) => {
        const pulse = 0.45 + 0.55 * Math.sin(now * 0.0042 + i * 1.1);
        aCtx.save();
        aCtx.globalAlpha = pulse; aCtx.fillStyle = pal[i % pal.length];
        aCtx.shadowColor = pal[i % pal.length]; aCtx.shadowBlur = 13;
        aCtx.beginPath(); aCtx.arc(bx * ww, by * wh, 3.2 + pulse * 1.5, 0, Math.PI * 2); aCtx.fill();
        aCtx.restore();
      });
      CEILING_BULBS.forEach(([bx, by], i) => {
        const pulse = 0.4 + 0.6 * Math.sin(now * 0.003 + i * 0.9);
        aCtx.save();
        aCtx.globalAlpha = pulse * 0.85; aCtx.fillStyle = '#FFE9A3';
        aCtx.shadowColor = '#F5C76B'; aCtx.shadowBlur = 10;
        aCtx.beginPath(); aCtx.arc(bx * ww, by * wh, 2.8, 0, Math.PI * 2); aCtx.fill();
        aCtx.restore();
      });
      // Stoked Hearth Embers
      for (let i = hearthEmbers.length - 1; i >= 0; i--) {
        const em = hearthEmbers[i];
        em.x += em.vx + Math.sin(now * 0.01 + i) * 0.0004;
        em.y += em.vy;
        em.life--;
        aCtx.save();
        aCtx.fillStyle = `rgba(255, 196, 86, ${Math.min(1, em.life / 35)})`;
        aCtx.shadowColor = '#FF7B29'; aCtx.shadowBlur = 10;
        aCtx.beginPath(); aCtx.arc(em.x * ww, em.y * wh, em.r, 0, Math.PI * 2); aCtx.fill();
        aCtx.restore();
        if (em.life <= 0) hearthEmbers.splice(i, 1);
      }
    }

    // Global Sparkles & Confetti FX
    fxCtx.clearRect(0, 0, fxW, fxH);
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i]; s.x += s.vx; s.y += s.vy; s.life--;
      fxCtx.fillStyle = s.snow
        ? `rgba(240, 249, 255, ${Math.max(0, s.life / 24)})`
        : `rgba(245, 199, 107, ${Math.max(0, s.life / 26)})`;
      fxCtx.beginPath(); fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); fxCtx.fill();
      if (s.life <= 0) sparkles.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i]; c.x += c.vx; c.y += c.vy; c.vy += 0.22; c.rot += c.vrot; c.life--;
      fxCtx.save(); fxCtx.translate(c.x, c.y); fxCtx.rotate((c.rot * Math.PI) / 180);
      fxCtx.fillStyle = c.col; fxCtx.fillRect(-c.sz / 2, -c.sz / 2, c.sz, c.sz * 0.62);
      fxCtx.restore();
      if (c.life <= 0 || c.y > fxH + 30) confetti.splice(i, 1);
    }

    requestAnimationFrame(mainLoop);
  }

  function resetAllProgress() {
    state = defaultState();
    state.welcomed = true;
    saveState();
    prevTotalScore = 0;
    owlTaps = 0; catPets = 0; roam.crow.heist = false;
    setWeather('snow');
    applyViewInstant('outside');
    updateHUD();
    closeDrawers();
    showToast('↺ Fresh Secret Santa run started!');
  }

  setInterval(() => {
    if (!state.welcomed) return;
    state.elapsedSec++;
    const el = document.getElementById('hud-watch');
    if (el) el.textContent = formatTime(state.elapsedSec);
    if (state.elapsedSec % 10 === 0) saveState();
  }, 1000);

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDrawers();
      if (document.getElementById('game-modal').classList.contains('open')) window.CottageGames.close();
      closeModal('ticket-modal');
      closeModal('postcard-modal');
    } else if (e.key.toLowerCase() === 'm' && document.activeElement?.tagName !== 'INPUT') {
      toggleMusic(false);
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    updateViewportLayout();
    setWeather(state.weather || 'snow');
    applyViewInstant(state.view || 'outside');
    document.getElementById('hud-watch').textContent = formatTime(state.elapsedSec);
    prevTotalScore = getTotalScore();
    if (state.welcomed) {
      const ov = document.getElementById('welcome-overlay');
      if (ov) ov.classList.add('hidden');
    }
    updateHUD();
    requestAnimationFrame(mainLoop);
  });

  window.CottageWorld = {
    get state() { return state; },
    GAMES_META, SECRETS_META,
    getGamesTotal, getSecretsTotal, getTotalScore, getTierInfo, formatTime,
    saveState, updateHUD, recordGameScore, showToast, showSpeech, spawnConfetti,
    enterCottage, toggleScenicMode, setGameFilter,
    toggleView, switchView, nudgePan, cycleWeather, toggleMusic,
    toggleDrawer, closeDrawers, openModal, closeModal,
    ringBauble, nudgeBauble, catchShootingStar,
    onSnowBackdropClick, clickCottageWindow, cycleTreeLights, stokeFireplace, shakeTreeGifts, clickSkySleigh,
    clickSanta, clickTinsel, tapOutBulb, clickSnowman, clickCrow, clickRudolph, clickOwl, clickMailbox,
    clickCat, clickGingerbread, clickChimneyBoots, clickCocoa, clickSnowGlobe, clickStockings, clickWorkshopElf,
    resetAllProgress
  };
})();
