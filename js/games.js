/* =========================================================================
   SANTA'S NORTH POLE COTTAGE — ALL 8 SPRITE-POWERED MINI-GAMES
   4 Outside Courtyard Games + 4 Inside Workshop Games
   ========================================================================= */
(function () {
  let activeCleanup = null;

  function drawSpriteCentered(ctx, name, x, y, w, h, fallbackEmoji = '✨') {
    const img = window.SpriteCache && window.SpriteCache[name];
    if (img && img.complete && img.naturalWidth > 0) {
      const aspect = img.naturalWidth / img.naturalHeight;
      let dw = w, dh = h;
      if (w / h > aspect) dw = h * aspect;
      else dh = w / aspect;
      ctx.drawImage(img, x - dw / 2, y - dh / 2, dw, dh);
    } else {
      ctx.font = `${Math.round(Math.min(w, h) * 0.72)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallbackEmoji, x, y);
    }
  }

  function open(type) {
    Sound.pop();
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }
    window.CottageWorld.openModal('game-modal');
    if (type === 'sleigh') startSleighGame();
    else if (type === 'fair') startFairGame();
    else if (type === 'snowman') startSnowmanGame();
    else if (type === 'bakery') startBakeryGame();
    else if (type === 'catch') startCatchGame();
    else if (type === 'tree') startTreeGame();
    else if (type === 'sort') startSortGame();
    else if (type === 'match') startMatchGame();
  }

  function close() {
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }
    window.CottageWorld.closeModal('game-modal');
  }

  function showSummary(id, spriteName, title, score, restartType) {
    window.CottageWorld.recordGameScore(id, score);
    const best = window.CottageWorld.state.games[id];
    Sound.fanfare();
    window.CottageWorld.spawnConfetti(54);
    document.getElementById('game-modal-body').innerHTML = `
      <div style="text-align:center; padding: 20px 10px;">
        <img src="./assets/${spriteName}.png" alt="" style="width:94px; height:94px; object-fit:contain; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.22)); margin-bottom:6px;" />
        <h3 class="font-serif" style="font-size:1.62rem; color:var(--crimson); margin:4px 0 6px;">${title}: ${score} pts!</h3>
        <p style="color:var(--ink-muted); margin:0 0 16px; font-weight:600;">
          Saved Best Score for this game: <strong class="font-mono" style="color:var(--pine);">${best} pts</strong>
        </p>
        <div class="modal-actions">
          <button class="btn-primary btn-gold-foil" type="button" onclick="window.CottageGames.open('${restartType}')">🔄 Play Again</button>
          <button class="btn-primary" type="button" onclick="window.CottageGames.close()">Back to Cottage</button>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     GAME 1 (OUTSIDE): SLEIGH DASH OVER ROOFTOPS (45s, 3 Waves, Max 185)
     ========================================================================= */
  function startSleighGame() {
    document.getElementById('game-modal-title').textContent = '🛷 Sleigh Dash Over Rooftops';
    document.getElementById('game-modal-body').innerHTML = `
      <div class="mg-hud">
        <span>Score: <strong id="sl-score">0</strong></span>
        <span>Wave: <strong id="sl-wave">1/3</strong></span>
        <span>Time: <strong id="sl-time">45</strong>s</span>
        <button type="button" class="hud-btn hud-btn-gold" style="padding:4px 10px; font-size:0.74rem;" onclick="window._slDrop()">🎁 Drop Gift</button>
      </div>
      <canvas id="sleigh-canvas" class="game-canvas" style="cursor:ns-resize;"></canvas>
      <p class="mg-tip">Move mouse/touch or ↑/↓ to fly! Click or press Space to drop gifts into glowing chimneys (+20)! Collect Presents (+15) &amp; Stars (+25); dodge Coal (-20)!</p>
    `;

    const canvas = document.getElementById('sleigh-canvas'), ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.clientWidth || 720, H = canvas.height = 385;
    let score = 0, timeLeft = 45, sy = H * 0.44, targetY = H * 0.44, vy = 0;
    let running = true, tick = 0, raf = null, scrollX = 0, shake = 0;
    const objs = [], drops = [], trail = [], popups = [], keys = { u: false, d: false };
    const bgStars = Array.from({ length: 42 }, () => ({ x: Math.random() * W, y: Math.random() * (H * 0.6), r: 0.9 + Math.random() * 1.8 }));
    const snow = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2, vx: -1.6 - Math.random() * 1.5, vy: 0.7 + Math.random() * 1 }));

    window._slDrop = () => {
      if (!running || drops.length > 4) return;
      Sound.pop();
      drops.push({ x: 122, y: sy + 18, vy: 5.5 });
    };

    const onKD = e => {
      if (e.key === 'ArrowUp' || e.key === 'w') keys.u = true;
      if (e.key === 'ArrowDown' || e.key === 's') keys.d = true;
      if (e.code === 'Space') { e.preventDefault(); window._slDrop(); }
    };
    const onKU = e => { if (e.key === 'ArrowUp' || e.key === 'w') keys.u = false; if (e.key === 'ArrowDown' || e.key === 's') keys.d = false; };
    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);

    function setTY(cy) {
      const r = canvas.getBoundingClientRect();
      targetY = Math.max(44, Math.min(H - 105, ((cy - r.top) / r.height) * H));
    }
    canvas.addEventListener('mousemove', e => setTY(e.clientY));
    canvas.addEventListener('mousedown', () => window._slDrop());
    canvas.addEventListener('touchmove', e => { e.preventDefault(); setTY(e.touches[0].clientY); }, { passive: false });

    const iv = setInterval(() => {
      if (!running) return;
      timeLeft--;
      const tEl = document.getElementById('sl-time');
      const wEl = document.getElementById('sl-wave');
      if (tEl) tEl.textContent = timeLeft;
      if (wEl) wEl.textContent = timeLeft > 30 ? '1/3' : timeLeft > 15 ? '2/3' : '3/3 Aurora!';
      if (timeLeft <= 0) {
        running = false; clearInterval(iv); cancelAnimationFrame(raf);
        showSummary('sleigh', 'sleigh', 'Sleigh Dash Complete', Math.min(185, score), 'sleigh');
      }
    }, 1000);

    function loop() {
      if (!running) return;
      const waveMult = timeLeft > 30 ? 1.0 : timeLeft > 15 ? 1.24 : 1.48;
      scrollX += 2.6 * waveMult;

      ctx.save();
      if (shake > 0.4) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.84; }

      // Twilight sky gradient + Aurora ribbon in Wave 3
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0A1328'); sky.addColorStop(0.65, '#193058'); sky.addColorStop(1, '#2D4B7A');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      if (timeLeft <= 15) {
        const ag = ctx.createLinearGradient(0, 20, W, 140);
        ag.addColorStop(0, 'rgba(64, 232, 196, 0.22)');
        ag.addColorStop(0.5, 'rgba(130, 160, 255, 0.22)');
        ag.addColorStop(1, 'rgba(186, 114, 255, 0.18)');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, 56 + Math.sin(scrollX * 0.02) * 12);
        ctx.quadraticCurveTo(W * 0.5, 16 + Math.cos(scrollX * 0.02) * 18, W, 62);
        ctx.lineTo(W, 138); ctx.quadraticCurveTo(W * 0.5, 100, 0, 132);
        ctx.closePath(); ctx.fill();
      }

      ctx.fillStyle = '#FFF5CC';
      ctx.beginPath(); ctx.arc(W - 92, 62, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#112242';
      ctx.beginPath(); ctx.arc(W - 81, 56, 22, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = 'rgba(255, 248, 224, 0.82)';
      bgStars.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });

      // Gentle falling snow in sky
      ctx.fillStyle = 'rgba(245, 252, 255, 0.6)';
      snow.forEach(fl => {
        fl.x += fl.vx * waveMult; fl.y += fl.vy;
        if (fl.x < 0) fl.x = W; if (fl.y > H) fl.y = 0;
        ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2); ctx.fill();
      });

      // Distant snow-capped hills parallax layer
      ctx.fillStyle = '#182D50';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let hx = 0; hx <= W + 60; hx += 60) {
        const hy = H - 86 - Math.sin((hx + scrollX * 0.35) * 0.011) * 26 - Math.cos((hx + scrollX * 0.2) * 0.022) * 14;
        ctx.lineTo(hx, hy);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // Varied storybook village cottages & snow-dusted pines + glowing target chimneys
      const tileW = 165;
      const offset = scrollX % tileW;
      const firstTile = Math.floor(scrollX / tileW);
      for (let i = -1; i < Math.ceil(W / tileW) + 2; i++) {
        const bx = i * tileW - offset;
        const idx = firstTile + i;
        const hVar = 48 + ((Math.abs(idx * 37) % 3) * 14);
        const roofH = 32 + ((Math.abs(idx * 19) % 2) * 12);
        const chimX = bx + 114;
        const chimY = H - hVar - roofH + 4;

        ctx.fillStyle = '#14382B';
        ctx.beginPath();
        ctx.moveTo(bx - 6, H - 12); ctx.lineTo(bx + 12, H - 64); ctx.lineTo(bx + 30, H - 12);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#152544';
        ctx.fillRect(bx + 32, H - hVar, 108, hVar);
        ctx.fillStyle = '#2B3A54';
        ctx.fillRect(bx + 106, chimY, 16, roofH);
        // Golden rim highlight on chimney top
        ctx.fillStyle = '#F5C76B';
        ctx.fillRect(bx + 103, chimY - 3, 22, 5);

        ctx.fillStyle = '#0F1B33';
        ctx.beginPath();
        ctx.moveTo(bx + 22, H - hVar + 2); ctx.lineTo(bx + 86, H - hVar - roofH); ctx.lineTo(bx + 150, H - hVar + 2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#EAF4FC'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx + 24, H - hVar + 1); ctx.lineTo(bx + 86, H - hVar - roofH); ctx.lineTo(bx + 148, H - hVar + 1);
        ctx.stroke();

        ctx.fillStyle = '#F5C76B';
        ctx.fillRect(bx + 54, H - hVar + 14, 22, 22);
        ctx.fillRect(bx + 94, H - hVar + 14, 22, 22);
        ctx.strokeStyle = '#3A2013'; ctx.lineWidth = 2;
        ctx.strokeRect(bx + 54, H - hVar + 14, 22, 22);
        ctx.strokeRect(bx + 94, H - hVar + 14, 22, 22);

        // Check dropped gifts landing on this chimney
        for (let di = drops.length - 1; di >= 0; di--) {
          const d = drops[di];
          if (Math.abs(d.x - chimX) < 28 && Math.abs(d.y - chimY) < 24) {
            drops.splice(di, 1);
            score = Math.min(185, score + 20);
            Sound.sparkle();
            popups.push({ x: chimX, y: chimY - 14, text: 'Chimney +20! 🎁', col: '#FFE894', life: 34 });
            const sEl = document.getElementById('sl-score');
            if (sEl) sEl.textContent = score;
          }
        }
      }

      if (keys.u) targetY = Math.max(44, targetY - 7.5);
      if (keys.d) targetY = Math.min(H - 105, targetY + 7.5);
      const prevY = sy;
      sy += (targetY - sy) * 0.22;
      vy = sy - prevY;

      // Dropped presents falling toward chimneys
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.vy;
        drawSpriteCentered(ctx, 'gift', d.x, d.y, 28, 28, '🎁');
        if (d.y > H) drops.splice(i, 1);
      }

      // Golden sparkle trail behind sleigh
      trail.push({ x: 82, y: sy + 10 + (Math.random() - 0.5) * 12, r: 2.2 + Math.random() * 2.5, life: 22 });
      for (let i = trail.length - 1; i >= 0; i--) {
        const t = trail[i]; t.x -= 4.2 * waveMult; t.life--;
        ctx.fillStyle = `rgba(245, 199, 107, ${t.life / 22})`;
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
        if (t.life <= 0) trail.splice(i, 1);
      }

      // Spawn collectibles & obstacles
      const spawnFreq = Math.round(34 / waveMult);
      if (++tick >= spawnFreq) {
        tick = 0;
        const r = Math.random();
        const y = 48 + Math.random() * (H - 148);
        if (r < 0.44) objs.push({ kind: 'gift', x: W + 40, y, pts: 15, good: true });
        else if (r < 0.64) objs.push({ kind: 'star', x: W + 40, y, pts: 25, good: true });
        else if (r < 0.84) objs.push({ kind: 'coal', x: W + 40, y, pts: -20, good: false });
        else objs.push({ kind: 'cloud', x: W + 40, y, pts: -15, good: false });
      }

      // Draw Player Sleigh
      ctx.save();
      ctx.translate(122, sy);
      ctx.rotate(Math.max(-0.22, Math.min(0.22, vy * 0.025)));
      drawSpriteCentered(ctx, 'sleigh', 0, 0, 108, 78, '🛷');
      ctx.restore();

      // Update & draw objects
      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i];
        o.x -= 4.8 * waveMult;
        if (o.kind === 'gift') {
          drawSpriteCentered(ctx, 'gift', o.x, o.y, 48, 48, '🎁');
        } else if (o.kind === 'star') {
          ctx.save();
          ctx.shadowColor = '#F5C76B'; ctx.shadowBlur = 16;
          ctx.fillStyle = '#FFF3B8'; ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('✦', o.x, o.y);
          ctx.restore();
        } else if (o.kind === 'coal') {
          drawSpriteCentered(ctx, 'coal', o.x, o.y, 48, 48, '🪨');
        } else {
          ctx.fillStyle = 'rgba(72, 86, 108, 0.92)';
          ctx.beginPath();
          ctx.arc(o.x - 14, o.y + 4, 18, 0, Math.PI * 2);
          ctx.arc(o.x + 6, o.y - 4, 22, 0, Math.PI * 2);
          ctx.arc(o.x + 24, o.y + 6, 16, 0, Math.PI * 2);
          ctx.fill();
        }

        if (Math.abs(o.x - 122) < 48 && Math.abs(o.y - sy) < 36) {
          score = Math.max(0, Math.min(185, score + o.pts));
          if (o.good) {
            if (o.kind === 'star') Sound.sparkle(); else Sound.chime();
            popups.push({ x: o.x, y: o.y - 18, text: `+${o.pts}`, col: '#F5C76B', life: 30 });
          } else {
            Sound.wrong(); shake = 10;
            popups.push({ x: o.x, y: o.y - 18, text: `${o.pts}`, col: '#FF7575', life: 32 });
          }
          const sEl = document.getElementById('sl-score');
          if (sEl) sEl.textContent = score;
          objs.splice(i, 1);
          continue;
        }
        if (o.x < -60) objs.splice(i, 1);
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.y -= 1.4; p.life--;
        ctx.font = '800 18px "DM Sans", sans-serif'; ctx.fillStyle = p.col; ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        if (p.life <= 0) popups.splice(i, 1);
      }

      ctx.restore();
      raf = requestAnimationFrame(loop);
    }

    activeCleanup = () => {
      running = false; clearInterval(iv); cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      delete window._slDrop;
    };
    raf = requestAnimationFrame(loop);
  }

  /* =========================================================================
     GAME 2 (OUTSIDE): NORTH POLE SNOWBALL FAIR (45s Carnival Gallery, Max 180)
     ========================================================================= */
  function startFairGame() {
    document.getElementById('game-modal-title').textContent = '🎯 North Pole Snowball Fair';
    document.getElementById('game-modal-body').innerHTML = `
      <div class="mg-hud">
        <span>Score: <strong id="fr-score">0</strong></span>
        <span>Combo: <strong id="fr-combo">0×</strong></span>
        <span>Time: <strong id="fr-time">45</strong>s</span>
      </div>
      <canvas id="fair-canvas" class="game-canvas" style="cursor:crosshair;"></canvas>
      <p class="mg-tip">Click or tap to toss snowballs at Wreath Targets (+15), Gingerbread Cutouts (+20) &amp; Bonus Elves (+25)! Don't hit friendly Owls (-15)!</p>
    `;

    const canvas = document.getElementById('fair-canvas'), ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.clientWidth || 720, H = canvas.height = 380;
    let score = 0, combo = 0, timeLeft = 45, running = true, tick = 0, raf = null;
    const targets = [], balls = [], splats = [], popups = [];

    function spawnTarget() {
      const row = Math.floor(Math.random() * 3);
      const y = [92, 188, 282][row];
      const dir = row % 2 === 0 ? 1 : -1;
      const r = Math.random();
      let t;
      if (r < 0.45) t = { sprite: 'target', pts: 15, good: true, sz: 58, sp: 2.3 + row * 0.55 };
      else if (r < 0.68) t = { sprite: 'gingerbread', pts: 20, good: true, sz: 56, sp: 3.1 + row * 0.6 };
      else if (r < 0.84) t = { sprite: 'elf', pts: 25, good: true, sz: 62, sp: 2.8 + row * 0.5 };
      else t = { sprite: 'owl', pts: -15, good: false, sz: 56, sp: 2.2 + row * 0.45 };
      targets.push({ ...t, x: dir === 1 ? -40 : W + 40, y, vx: dir * t.sp });
    }

    function toss(cx, cy) {
      if (!running) return;
      const r = canvas.getBoundingClientRect();
      Sound.pop();
      balls.push({
        sx: W / 2, sy: H + 12,
        tx: ((cx - r.left) / r.width) * W,
        ty: ((cy - r.top) / r.height) * H,
        t: 0
      });
    }
    canvas.addEventListener('mousedown', e => toss(e.clientX, e.clientY));
    canvas.addEventListener('touchstart', e => { e.preventDefault(); toss(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });

    const iv = setInterval(() => {
      if (!running) return;
      timeLeft--;
      const tEl = document.getElementById('fr-time');
      if (tEl) tEl.textContent = timeLeft;
      if (timeLeft <= 0) {
        running = false; clearInterval(iv); cancelAnimationFrame(raf);
        showSummary('fair', 'target', 'Snowball Fair Complete', Math.min(180, score), 'fair');
      }
    }, 1000);

    function loop() {
      if (!running) return;
      // Cozy carnival booth timber backdrop + scalloped red & cream awning
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#132342'); bg.addColorStop(1, '#243C66');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Scalloped red & cream carnival valence along top edge
      const stripeW = 48;
      for (let sx = 0; sx < W + stripeW; sx += stripeW) {
        ctx.fillStyle = (Math.floor(sx / stripeW) % 2 === 0) ? '#B92B27' : '#FAF3E3';
        ctx.fillRect(sx, 0, stripeW, 24);
        ctx.beginPath();
        ctx.arc(sx + stripeW / 2, 24, stripeW / 2, 0, Math.PI);
        ctx.fill();
      }
      // Warm hanging carnival bulbs under awning
      for (let lx = 24; lx < W; lx += 48) {
        ctx.save();
        ctx.shadowColor = '#F5C76B'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#FFF3B8';
        ctx.beginPath(); ctx.arc(lx, 42, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 3 wooden gallery track ledges
      [122, 218, 312].forEach(ry => {
        ctx.fillStyle = '#5B341E'; ctx.fillRect(0, ry, W, 16);
        ctx.fillStyle = '#8C5835'; ctx.fillRect(0, ry, W, 4);
      });

      if (++tick >= 30) { tick = 0; spawnTarget(); }

      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i];
        tg.x += tg.vx;
        drawSpriteCentered(ctx, tg.sprite, tg.x, tg.y, tg.sz, tg.sz, '🎯');
        if (tg.x < -60 || tg.x > W + 60) targets.splice(i, 1);
      }

      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.t += 0.1;
        const x = b.sx + (b.tx - b.sx) * b.t;
        const y = b.sy + (b.ty - b.sy) * b.t - Math.sin(b.t * Math.PI) * 62;
        const rad = 18 * (1 - b.t * 0.45);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(182,232,247,0.8)'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        if (b.t >= 1) {
          Sound.splat();
          for (let p = 0; p < 10; p++) {
            const ang = (p / 10) * Math.PI * 2;
            splats.push({ x: b.tx, y: b.ty, vx: Math.cos(ang) * (1.5 + Math.random() * 2.5), vy: Math.sin(ang) * (1.5 + Math.random() * 2.5), r: 3 + Math.random() * 4, life: 18 });
          }
          let hit = false;
          for (let j = targets.length - 1; j >= 0; j--) {
            const tg = targets[j];
            if (Math.hypot(tg.x - b.tx, tg.y - b.ty) < 38) {
              hit = true;
              if (tg.good) {
                combo++;
                const bonus = Math.min(10, Math.floor(combo / 3) * 5);
                const gain = tg.pts + bonus;
                score = Math.min(180, score + gain);
                Sound.chime();
                popups.push({ x: tg.x, y: tg.y - 22, text: `+${gain}`, col: '#F5C76B', life: 28 });
              } else {
                combo = 0;
                score = Math.max(0, score + tg.pts);
                Sound.wrong();
                popups.push({ x: tg.x, y: tg.y - 22, text: 'Oops! -15', col: '#FF7575', life: 32 });
              }
              targets.splice(j, 1);
              break;
            }
          }
          if (!hit) combo = 0;
          const sEl = document.getElementById('fr-score');
          const cEl = document.getElementById('fr-combo');
          if (sEl) sEl.textContent = score;
          if (cEl) cEl.textContent = `${combo}×`;
          balls.splice(i, 1);
        }
      }

      for (let i = splats.length - 1; i >= 0; i--) {
        const s = splats[i]; s.x += s.vx; s.y += s.vy; s.life--;
        ctx.fillStyle = `rgba(255,255,255,${s.life / 18})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        if (s.life <= 0) splats.splice(i, 1);
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.y -= 1.3; p.life--;
        ctx.font = '800 18px "DM Sans", sans-serif'; ctx.fillStyle = p.col; ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        if (p.life <= 0) popups.splice(i, 1);
      }

      raf = requestAnimationFrame(loop);
    }

    activeCleanup = () => { running = false; clearInterval(iv); cancelAnimationFrame(raf); };
    spawnTarget(); spawnTarget();
    raf = requestAnimationFrame(loop);
  }

  /* =========================================================================
     GAME 3 (OUTSIDE): SNOWMAN ATELIER (4 Progressive Memory Rounds, Max 180)
     ========================================================================= */
  function startSnowmanGame() {
    document.getElementById('game-modal-title').textContent = '⛄ Snowman Atelier';
    const OPTS = {
      hat: ['Top Hat', 'Knit Beanie', 'Santa Cap', 'Gold Crown'],
      scarf: ['Holly Red', 'Nordic Blue', 'Pine Green', 'Honey Gold'],
      nose: ['Carrot', 'Coal Dot', 'Peppermint', 'Acorn'],
      eyes: ['Cheerful', 'Wink', 'Starry', 'Cozy'],
      buttons: ['Coal', 'Ruby', 'Gold', 'Emerald'],
      accessory: ['Twig Broom', 'Lantern', 'Candy Cane', 'Cocoa Mug']
    };
    const ROUNDS = [
      { cats: ['hat', 'scarf', 'nose'], peek: 4000, sec: 20 },
      { cats: ['hat', 'scarf', 'nose', 'eyes'], peek: 4000, sec: 22 },
      { cats: ['hat', 'scarf', 'nose', 'eyes', 'buttons'], peek: 4000, sec: 24 },
      { cats: ['hat', 'scarf', 'nose', 'eyes', 'buttons', 'accessory'], peek: 4000, sec: 26 }
    ];
    let round = 1, totalScore = 0, target = {}, guess = {}, phase = 'peek', timeLeft = 20, timerIv = null, peekIv = null;

    function snowmanSVG(c, cats) {
      const hats = [
        `<rect x="44" y="29" width="62" height="7" rx="3" fill="#232024"/><rect x="53" y="7" width="44" height="24" rx="3" fill="#232024"/><rect x="53" y="23" width="44" height="6" fill="#B92B27"/>`,
        `<path d="M48 33 A27 25 0 0 1 102 33 Z" fill="#2E638C" stroke="#1E120B" stroke-width="2.5"/><rect x="45" y="29" width="60" height="8" rx="4" fill="#F5C76B" stroke="#1E120B" stroke-width="2"/><circle cx="75" cy="8" r="7" fill="#FAF3E3" stroke="#1E120B" stroke-width="2"/>`,
        `<path d="M47 33 Q75 0 103 33 Z" fill="#B92B27" stroke="#1E120B" stroke-width="2.5"/><rect x="44" y="29" width="62" height="8" rx="4" fill="#FAF3E3" stroke="#1E120B" stroke-width="2"/><circle cx="105" cy="24" r="6" fill="#FAF3E3" stroke="#1E120B" stroke-width="2"/>`,
        `<polygon points="48,33 53,10 64,23 75,7 86,23 97,10 102,33" fill="#F5C76B" stroke="#6E4412" stroke-width="2.5"/>`
      ][c.hat || 0];
      const sc = ['#B92B27', '#2E638C', '#1E4D3B', '#E5A83B'][c.scarf || 0];
      const bt = ['#231D1A', '#B92B27', '#E5A83B', '#1E4D3B'][c.buttons || 0];
      const ns = [
        `<polygon points="75,58 104,63 75,67" fill="#E87D24" stroke="#5A280A" stroke-width="2"/>`,
        `<circle cx="75" cy="62" r="5.5" fill="#231D1A"/>`,
        `<path d="M75 62 L94 62 Q99 62 99 68" fill="none" stroke="#B92B27" stroke-width="5" stroke-linecap="round"/>`,
        `<ellipse cx="81" cy="62" rx="8" ry="5.5" fill="#8A512A" stroke="#3A1D12" stroke-width="2"/>`
      ][c.nose || 0];
      const eyes = !cats.includes('eyes')
        ? `<circle cx="67" cy="51" r="3" fill="#1E120B"/><circle cx="83" cy="51" r="3" fill="#1E120B"/>`
        : [
          `<circle cx="67" cy="51" r="3.4" fill="#1E120B"/><circle cx="83" cy="51" r="3.4" fill="#1E120B"/>`,
          `<circle cx="67" cy="51" r="3.4" fill="#1E120B"/><path d="M79 51 Q83 47 87 51" fill="none" stroke="#1E120B" stroke-width="2.5" stroke-linecap="round"/>`,
          `<text x="61" y="55" font-size="11">✦</text><text x="77" y="55" font-size="11">✦</text>`,
          `<path d="M63 51 Q67 55 71 51 M79 51 Q83 55 87 51" fill="none" stroke="#1E120B" stroke-width="2.5" stroke-linecap="round"/>`
        ][c.eyes || 0];
      const acc = !cats.includes('accessory') ? '' : [
        `<line x1="118" y1="68" x2="118" y2="140" stroke="#5A341C" stroke-width="4.5" stroke-linecap="round"/><polygon points="107,140 129,140 124,158 112,158" fill="#E0A84C" stroke="#4A2B14" stroke-width="2"/>`,
        `<rect x="111" y="98" width="16" height="22" rx="3" fill="#F5C76B" stroke="#4A2B14" stroke-width="2"/><circle cx="119" cy="109" r="4" fill="#FFFDF2"/>`,
        `<path d="M118 134 L118 92 Q118 82 128 87" fill="none" stroke="#B92B27" stroke-width="5.5" stroke-linecap="round"/>`,
        `<rect x="109" y="104" width="18" height="18" rx="4" fill="#B92B27" stroke="#3A1512" stroke-width="2"/>`
      ][c.accessory || 0];
      return `
        <svg viewBox="0 0 150 185" width="160" height="196">
          <defs>
            <radialGradient id="smSnow" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="70%" stop-color="#EAF3FA"/><stop offset="100%" stop-color="#BDD3E6"/>
            </radialGradient>
          </defs>
          <path d="M46 95 L22 76 M104 95 L126 76" stroke="#5A361E" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="75" cy="134" r="38" fill="url(#smSnow)" stroke="#485C72" stroke-width="2.8"/>
          <circle cx="75" cy="87" r="27" fill="url(#smSnow)" stroke="#485C72" stroke-width="2.8"/>
          <circle cx="75" cy="54" r="21" fill="url(#smSnow)" stroke="#485C72" stroke-width="2.8"/>
          ${eyes}${ns}
          <path d="M54 73 Q75 82 96 73" stroke="${sc}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M87 76 L95 102" stroke="${sc}" stroke-width="9" stroke-linecap="round"/>
          ${cats.includes('buttons') ? `<circle cx="75" cy="105" r="4.5" fill="${bt}"/><circle cx="75" cy="123" r="4.5" fill="${bt}"/>` : ''}
          ${hats}${acc}
        </svg>
      `;
    }

    function startRound() {
      clearInterval(timerIv); clearInterval(peekIv);
      const rCfg = ROUNDS[round - 1];
      target = {}; guess = {};
      rCfg.cats.forEach(k => { target[k] = Math.floor(Math.random() * 4); guess[k] = 0; });
      phase = 'peek'; timeLeft = rCfg.sec;
      render();
      const start = Date.now();
      peekIv = setInterval(() => {
        const pct = Math.max(0, 100 - ((Date.now() - start) / rCfg.peek) * 100);
        const bar = document.getElementById('frost-fill');
        if (bar) bar.style.width = `${pct}%`;
        if (pct <= 0) {
          clearInterval(peekIv); phase = 'build'; Sound.pop(); render();
          timerIv = setInterval(() => {
            timeLeft--;
            const el = document.getElementById('at-time');
            if (el) el.textContent = timeLeft;
            if (timeLeft <= 0) window._submitAtelier();
          }, 1000);
        }
      }, 60);
    }

    function render() {
      const rCfg = ROUNDS[round - 1], body = document.getElementById('game-modal-body');
      if (phase === 'peek') {
        body.innerHTML = `
          <div class="mg-hud">
            <span>Round: <strong>${round}/4</strong> (${rCfg.cats.length} details)</span>
            <span style="color:var(--gold);">👀 Memorize this Snowman!</span>
          </div>
          <div class="builder-stage" style="max-width:280px; margin:0 auto;">
            ${snowmanSVG(target, rCfg.cats)}
            <div class="frost-bar"><div class="frost-fill" id="frost-fill" style="width:100%;"></div></div>
          </div>
          <p class="mg-tip">Study the outfit closely — the snow flurry will clear in 4 seconds!</p>
        `;
        return;
      }
      body.innerHTML = `
        <div class="mg-hud">
          <span>Round: <strong>${round}/4</strong></span>
          <span>Score: <strong>${totalScore}</strong></span>
          <span>Time: <strong id="at-time">${timeLeft}</strong>s</span>
        </div>
        <div class="builder-layout">
          <div class="builder-stage">
            <img src="./assets/snowman.png" alt="" style="position:absolute; top:8px; right:8px; width:34px; opacity:0.85;" title="Atelier Host" />
            ${snowmanSVG(guess, rCfg.cats)}
          </div>
          <div>
            ${rCfg.cats.map(cat => `
              <div class="wardrobe-group">
                <div class="wardrobe-lbl">${cat}</div>
                <div class="wardrobe-row">
                  ${OPTS[cat].map((lbl, i) => `<button type="button" class="wardrobe-btn ${guess[cat] === i ? 'selected' : ''}" onclick="window._pickAt('${cat}', ${i})">${lbl}</button>`).join('')}
                </div>
              </div>
            `).join('')}
            <button type="button" class="btn-primary" style="width:100%; margin-top:6px;" onclick="window._submitAtelier()">✨ Submit Snowman!</button>
          </div>
        </div>
      `;
    }

    window._pickAt = (cat, i) => { Sound.pop(); guess[cat] = i; render(); };
    window._submitAtelier = () => {
      clearInterval(timerIv);
      const rCfg = ROUNDS[round - 1];
      let match = 0;
      rCfg.cats.forEach(k => { if (guess[k] === target[k]) match++; });
      const pts = Math.round((match / rCfg.cats.length) * 45);
      totalScore = Math.min(180, totalScore + pts);
      if (match === rCfg.cats.length) Sound.sparkle(); else Sound.chime();
      if (round < 4) {
        window.CottageWorld.showToast(`⛄ Round ${round}: ${match}/${rCfg.cats.length} matched! (+${pts} pts)`);
        round++;
        startRound();
      } else {
        showSummary('snowman', 'snowman', 'Snowman Atelier Complete', totalScore, 'snowman');
      }
    };

    activeCleanup = () => {
      clearInterval(timerIv); clearInterval(peekIv);
      delete window._pickAt; delete window._submitAtelier;
    };
    startRound();
  }

  /* =========================================================================
     GAME 4 (OUTSIDE): GINGERBREAD DECORATOR (4 Timed Cookie Orders, Max 180)
     ========================================================================= */
  function startBakeryGame() {
    document.getElementById('game-modal-title').textContent = '🍪 Gingerbread Decorator';
    const OPTS = {
      icing:    ['Vanilla', 'Frost Mint', 'Berry Pink', 'Honey Gold'],
      gumdrops: ['Ruby Red', 'Pine Green', 'Butter Gold', 'Ice Blue'],
      neckwear: ['Plain', 'Red Bowtie', 'Green Scarf', 'Gold Ribbon'],
      smile:    ['Cheerful', 'Cheeky Wink', 'Surprised', 'Rosy Smile']
    };
    let order = 1, timeLeft = 60, score = 0, target = {}, curr = {}, timerIv = null;

    function cookieSVG(c, size = 126) {
      const ic = ['#FFFDF5', '#9CE6F2', '#F5A3B8', '#F5C76B'][c.icing];
      const gd = ['#B92B27', '#1E4D3B', '#F5C76B', '#88D4EE'][c.gumdrops];
      const neck = [
        '',
        `<polygon points="75,74 58,65 58,83" fill="#B92B27" stroke="#3A1512" stroke-width="2"/><polygon points="75,74 92,65 92,83" fill="#B92B27" stroke="#3A1512" stroke-width="2"/><circle cx="75" cy="74" r="4.5" fill="#F5C76B"/>`,
        `<path d="M55 72 Q75 81 95 72" fill="none" stroke="#1E4D3B" stroke-width="9" stroke-linecap="round"/>`,
        `<path d="M56 72 Q75 80 94 72" fill="none" stroke="#F5C76B" stroke-width="7" stroke-linecap="round"/>`
      ][c.neckwear];
      const face = [
        `<circle cx="66" cy="48" r="3" fill="#2A150B"/><circle cx="84" cy="48" r="3" fill="#2A150B"/><path d="M66 59 Q75 66 84 59" fill="none" stroke="${ic}" stroke-width="3.5" stroke-linecap="round"/>`,
        `<circle cx="66" cy="48" r="3" fill="#2A150B"/><path d="M80 48 Q84 44 88 48" fill="none" stroke="#2A150B" stroke-width="2.8" stroke-linecap="round"/><path d="M66 59 Q75 66 84 59" fill="none" stroke="${ic}" stroke-width="3.5" stroke-linecap="round"/>`,
        `<circle cx="66" cy="48" r="3" fill="#2A150B"/><circle cx="84" cy="48" r="3" fill="#2A150B"/><circle cx="75" cy="60" r="4.5" fill="none" stroke="${ic}" stroke-width="3"/>`,
        `<circle cx="66" cy="48" r="3" fill="#2A150B"/><circle cx="84" cy="48" r="3" fill="#2A150B"/><circle cx="59" cy="54" r="4" fill="#E8726E" opacity="0.75"/><circle cx="91" cy="54" r="4" fill="#E8726E" opacity="0.75"/><path d="M67 59 Q75 64 83 59" fill="none" stroke="${ic}" stroke-width="3.2" stroke-linecap="round"/>`
      ][c.smile];
      return `
        <svg viewBox="0 0 150 172" width="${size}" height="${Math.round(size * 1.14)}">
          <defs>
            <radialGradient id="gingerBake" cx="40%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#D98B44"/><stop offset="65%" stop-color="#B06022"/><stop offset="100%" stop-color="#753911"/>
            </radialGradient>
          </defs>
          <path d="M44 78 L106 78 A11 11 0 0 1 106 98 L94 98 L102 152 A11 11 0 0 1 83 156 L75 126 L67 156 A11 11 0 0 1 48 152 L56 98 L44 98 A11 11 0 0 1 44 78 Z"
                fill="url(#gingerBake)" stroke="#4A220D" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="75" cy="50" r="23" fill="url(#gingerBake)" stroke="#4A220D" stroke-width="3.5"/>
          <path d="M40 88 L50 88 M100 88 L110 88 M51 144 L61 144 M89 144 L99 144" stroke="${ic}" stroke-width="4.5" stroke-linecap="round"/>
          ${face}${neck}
          <circle cx="75" cy="94" r="5.5" fill="${gd}" stroke="#3A1A10" stroke-width="1.6"/>
          <circle cx="75" cy="112" r="5.5" fill="${gd}" stroke="#3A1A10" stroke-width="1.6"/>
        </svg>
      `;
    }

    function nextOrder() {
      target = {}; curr = {};
      Object.keys(OPTS).forEach(k => { target[k] = Math.floor(Math.random() * 4); curr[k] = 0; });
      render();
    }

    function render() {
      document.getElementById('game-modal-body').innerHTML = `
        <div class="mg-hud">
          <span>Cookie Order: <strong>${order}/4</strong></span>
          <span>Score: <strong>${score}</strong></span>
          <span>Time: <strong id="bk-time">${timeLeft}</strong>s</span>
        </div>
        <div class="builder-layout">
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="bakery-card-box">
              <div class="mini-tag" style="color:var(--gold);">📜 Elf Order Card</div>
              ${cookieSVG(target, 114)}
            </div>
            <div class="bakery-plate-box">
              <div class="mini-tag" style="color:var(--pine);">🍪 Your Cookie</div>
              ${cookieSVG(curr, 114)}
            </div>
          </div>
          <div>
            ${Object.keys(OPTS).map(cat => `
              <div class="wardrobe-group">
                <div class="wardrobe-lbl">${cat}</div>
                <div class="wardrobe-row">
                  ${OPTS[cat].map((lbl, i) => `<button type="button" class="wardrobe-btn ${curr[cat] === i ? 'selected' : ''}" onclick="window._pickCookie('${cat}', ${i})">${lbl}</button>`).join('')}
                </div>
              </div>
            `).join('')}
            <button type="button" class="btn-primary" style="width:100%; margin-top:8px;" onclick="window._serveCookie()">🍪 Serve Warm Cookie!</button>
          </div>
        </div>
      `;
    }

    window._pickCookie = (cat, i) => { Sound.pop(); curr[cat] = i; render(); };
    window._serveCookie = () => {
      let match = 0;
      Object.keys(OPTS).forEach(k => { if (curr[k] === target[k]) match++; });
      const pts = match * 10 + (match === 4 ? 5 : 0);
      score = Math.min(180, score + pts);
      if (match === 4) { Sound.sparkle(); window.CottageWorld.spawnConfetti(26); window.CottageWorld.showToast(`🍪 Perfect Bake! (+${pts} pts)`); }
      else { Sound.chime(); window.CottageWorld.showToast(`🍪 ${match}/4 details matched! (+${pts} pts)`); }
      if (order < 4) { order++; nextOrder(); }
      else { clearInterval(timerIv); showSummary('bakery', 'gingerbread', 'Bakery Shift Complete', score, 'bakery'); }
    };

    timerIv = setInterval(() => {
      timeLeft--;
      const el = document.getElementById('bk-time');
      if (el) el.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timerIv);
        showSummary('bakery', 'gingerbread', 'Bakery Shift Complete', score, 'bakery');
      }
    }, 1000);

    activeCleanup = () => { clearInterval(timerIv); delete window._pickCookie; delete window._serveCookie; };
    nextOrder();
  }

  /* =========================================================================
     GAME 5 (INSIDE): COCOA CATCH EXPRESS (50s, 3 Waves, 2x Fever, Max 185)
     ========================================================================= */
  function startCatchGame() {
    document.getElementById('game-modal-title').textContent = '☕ Cocoa Catch Express';
    document.getElementById('game-modal-body').innerHTML = `
      <div class="mg-hud">
        <span>Score: <strong id="c-score">0</strong></span>
        <span>Wave: <strong id="c-wave">1/3</strong></span>
        <span>Time: <strong id="c-time">50</strong>s</span>
        <span id="c-streak">Combo: <strong>0🔥</strong></span>
      </div>
      <canvas id="catch-canvas" class="game-canvas" style="cursor:ew-resize;"></canvas>
      <p class="mg-tip">Slide the Nordic cocoa mug (mouse, touch, or ←/→) to catch Marshmallows (+10), Whipped Cream (+15) &amp; Golden Stars (+25 + 2× Fever)! Dodge Coal (-15)!</p>
    `;

    const canvas = document.getElementById('catch-canvas'), ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.clientWidth || 720, H = canvas.height = 380;
    let score = 0, timeLeft = 50, streak = 0, feverUntil = 0, shake = 0;
    let mugX = W / 2, targetX = W / 2, tilt = 0;
    let running = true, tick = 0, raf = null;
    const items = [], popups = [], keys = { l: false, r: false };

    function spawn() {
      const mult = timeLeft > 34 ? 1.0 : timeLeft > 17 ? 1.25 : 1.5;
      const r = Math.random();
      let it;
      if (r > 0.90) it = { k: 'star', pts: 25, good: true, sp: 4.1 * mult };
      else if (r > 0.62) it = { k: 'cream', pts: 15, good: true, sp: 3.5 * mult };
      else if (r > 0.28) it = { k: 'mallo', pts: 10, good: true, sp: 2.9 * mult };
      else it = { k: 'coal', pts: -15, good: false, sp: 3.8 * mult };
      items.push({ ...it, x: 42 + Math.random() * (W - 84), y: -26, rot: (Math.random() - 0.5) * 0.4 });
    }

    const onKD = e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = true; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = true; };
    const onKU = e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = false; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    function setTarget(cx) {
      const r = canvas.getBoundingClientRect();
      targetX = Math.max(48, Math.min(W - 48, ((cx - r.left) / r.width) * W));
    }
    canvas.addEventListener('mousemove', e => setTarget(e.clientX));
    canvas.addEventListener('touchmove', e => { e.preventDefault(); setTarget(e.touches[0].clientX); }, { passive: false });

    const iv = setInterval(() => {
      if (!running) return;
      timeLeft--;
      const tEl = document.getElementById('c-time');
      const wEl = document.getElementById('c-wave');
      if (tEl) tEl.textContent = timeLeft;
      if (wEl) wEl.textContent = timeLeft > 34 ? '1/3' : timeLeft > 17 ? '2/3' : '3/3 Rush!';
      if (timeLeft <= 0) {
        running = false; clearInterval(iv); cancelAnimationFrame(raf);
        showSummary('catch', 'cocoa', 'Cocoa Catch Complete', Math.min(185, score), 'catch');
      }
    }, 1000);

    function loop() {
      if (!running) return;
      const isFever = Date.now() < feverUntil;
      ctx.save();
      if (shake > 0.4) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.85; }

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, isFever ? '#422212' : '#131D36');
      bg.addColorStop(0.8, isFever ? '#5B3117' : '#243454');
      bg.addColorStop(1, '#3D2214');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Wooden counter strip at bottom
      ctx.fillStyle = '#4A2B18'; ctx.fillRect(0, H - 24, W, 24);
      ctx.fillStyle = '#C8923B'; ctx.fillRect(0, H - 24, W, 3);

      if (keys.l) targetX = Math.max(48, targetX - 8.2);
      if (keys.r) targetX = Math.min(W - 48, targetX + 8.2);
      const prev = mugX;
      mugX += (targetX - mugX) * 0.28;
      tilt = tilt * 0.8 + Math.max(-0.22, Math.min(0.22, (mugX - prev) * 0.02)) * 0.2;

      if (++tick > (timeLeft > 34 ? 26 : timeLeft > 17 ? 20 : 15)) { spawn(); tick = 0; }

      // Draw Painted Nordic Cocoa Mug
      const mugY = H - 56;
      ctx.save();
      ctx.translate(mugX, mugY);
      ctx.rotate(tilt);
      if (isFever) { ctx.shadowColor = '#F5C76B'; ctx.shadowBlur = 22; }
      drawSpriteCentered(ctx, 'cocoa', 0, 0, 82, 86, '☕');
      ctx.restore();

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.sp;
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        if (it.k === 'coal') {
          drawSpriteCentered(ctx, 'coal', 0, 0, 44, 44, '🪨');
        } else if (it.k === 'mallo') {
          // Painted fluffy marshmallow cylinder
          ctx.fillStyle = '#FFFDF7'; ctx.strokeStyle = '#C9B79C'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(-14, -12, 28, 24, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F2E7D5'; ctx.beginPath(); ctx.ellipse(0, -10, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
        } else if (it.k === 'cream') {
          // Swirled whipped cream dollop with cinnamon dusting
          ctx.fillStyle = '#FFFDF7'; ctx.strokeStyle = '#D1BE9E'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-18, 10); ctx.quadraticCurveTo(0, -24, 18, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#B92B27'; ctx.beginPath(); ctx.arc(0, -10, 4.5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.shadowColor = '#F5C76B'; ctx.shadowBlur = 16;
          ctx.fillStyle = '#FFF4B8'; ctx.font = '32px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('✦', 0, 0);
        }
        ctx.restore();

        if (Math.abs(it.x - mugX) < 46 && Math.abs(it.y - (mugY - 12)) < 32) {
          if (it.good) {
            streak++;
            const delta = Math.round(it.pts * (isFever ? 2 : 1));
            score = Math.min(185, score + delta);
            if (it.k === 'star') { feverUntil = Date.now() + 5000; Sound.sparkle(); }
            else Sound.pop();
            popups.push({ x: it.x, y: mugY - 38, text: `+${delta}`, col: '#F5C76B', life: 28 });
          } else {
            streak = 0;
            score = Math.max(0, score + it.pts);
            shake = 10; Sound.wrong();
            popups.push({ x: it.x, y: mugY - 38, text: `${it.pts}`, col: '#FF7575', life: 32 });
          }
          const sEl = document.getElementById('c-score');
          const stEl = document.getElementById('c-streak');
          if (sEl) sEl.textContent = score;
          if (stEl) stEl.innerHTML = isFever ? '<strong style="color:#FFE894;">✨ 2× FEVER!</strong>' : `Combo: <strong>${streak}🔥</strong>`;
          items.splice(i, 1);
        } else if (it.y > H + 30) {
          items.splice(i, 1);
        }
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i]; p.y -= 1.4; p.life--;
        ctx.font = '800 18px "DM Sans", sans-serif'; ctx.fillStyle = p.col; ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        if (p.life <= 0) popups.splice(i, 1);
      }

      ctx.restore();
      raf = requestAnimationFrame(loop);
    }

    activeCleanup = () => {
      running = false; clearInterval(iv); cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      delete window._slDrop;
    };
    raf = requestAnimationFrame(loop);
  }

  /* =========================================================================
     GAME 6 (INSIDE): WORKSHOP WIRE-UP (4 Circuit Rounds, Max 185)
     ========================================================================= */
  function startTreeGame() {
    document.getElementById('game-modal-title').textContent = '💡 Workshop Wire-Up';
    let round = 1, totalScore = 0, moves = 0, timeLeft = 28, timerIv = null;
    const PORTS = { I: [1, 0, 1, 0], L: [1, 1, 0, 0], T: [1, 1, 0, 1], X: [1, 1, 1, 1] };
    const CONFIGS = [
      { rows: 3, cols: 3, startC: 1, endC: 1, par: 8,  sec: 28, base: 36 },
      { rows: 4, cols: 4, startC: 1, endC: 2, par: 14, sec: 36, base: 42 },
      { rows: 4, cols: 4, startC: 0, endC: 3, par: 16, sec: 36, base: 46 },
      { rows: 5, cols: 5, startC: 2, endC: 2, par: 22, sec: 48, base: 52 }
    ];
    let grid = [], cfg = CONFIGS[0];

    function getPorts(type, rot) {
      const b = PORTS[type], r = ((rot % 4) + 4) % 4;
      return [b[(4 - r) % 4], b[(5 - r) % 4], b[(6 - r) % 4], b[(7 - r) % 4]];
    }

    function generateRound() {
      clearInterval(timerIv);
      cfg = CONFIGS[round - 1]; moves = 0; timeLeft = cfg.sec;
      const { rows, cols, startC, endC } = cfg;
      const need = Array.from({ length: rows * cols }, () => [0, 0, 0, 0]);
      let r = rows - 1, c = startC;
      need[r * cols + c][2] = 1;
      while (r > 0) {
        if (c !== endC && Math.random() < 0.5) {
          const dc = c < endC ? 1 : -1;
          need[r * cols + c][dc === 1 ? 1 : 3] = 1;
          c += dc;
          need[r * cols + c][dc === 1 ? 3 : 1] = 1;
        } else {
          need[r * cols + c][0] = 1;
          r--;
          need[r * cols + c][2] = 1;
        }
      }
      while (c !== endC) {
        const dc = c < endC ? 1 : -1;
        need[r * cols + c][dc === 1 ? 1 : 3] = 1;
        c += dc;
        need[r * cols + c][dc === 1 ? 3 : 1] = 1;
      }
      need[endC][0] = 1;

      grid = need.map(n => {
        const sum = n[0] + n[1] + n[2] + n[3];
        let type = 'L';
        if (sum === 0) type = ['I', 'L', 'T'][Math.floor(Math.random() * 3)];
        else if (sum === 2 && ((n[0] && n[2]) || (n[1] && n[3]))) type = 'I';
        else if (sum === 2) type = 'L';
        else if (sum === 3) type = 'T';
        else type = 'X';
        return { type, rot: Math.floor(Math.random() * 4) };
      });
      if (computeLit().starLit) {
        grid[(rows - 1) * cols + startC].rot = (grid[(rows - 1) * cols + startC].rot + 1) % 4;
      }

      timerIv = setInterval(() => {
        timeLeft--;
        const el = document.getElementById('tw-time');
        if (el) el.textContent = timeLeft;
        if (timeLeft <= 0) {
          clearInterval(timerIv); Sound.wrong();
          if (round < 4) { round++; generateRound(); }
          else showSummary('tree', 'roof-elf', 'Workshop Wired', Math.min(185, totalScore), 'tree');
        }
      }, 1000);
      renderTree();
    }

    function computeLit() {
      const { rows, cols, startC, endC } = cfg;
      const lit = new Array(rows * cols).fill(false), q = [], startIdx = (rows - 1) * cols + startC;
      if (getPorts(grid[startIdx].type, grid[startIdx].rot)[2]) { lit[startIdx] = true; q.push(startIdx); }
      const dirs = [
        { dr: -1, dc: 0, p: 0, opp: 2 },
        { dr: 0, dc: 1, p: 1, opp: 3 },
        { dr: 1, dc: 0, p: 2, opp: 0 },
        { dr: 0, dc: -1, p: 3, opp: 1 }
      ];
      while (q.length) {
        const idx = q.shift(), r = Math.floor(idx / cols), c = idx % cols, p = getPorts(grid[idx].type, grid[idx].rot);
        dirs.forEach(d => {
          if (!p[d.p]) return;
          const nr = r + d.dr, nc = c + d.dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
          const nIdx = nr * cols + nc;
          if (!lit[nIdx] && getPorts(grid[nIdx].type, grid[nIdx].rot)[d.opp]) {
            lit[nIdx] = true; q.push(nIdx);
          }
        });
      }
      return { lit, starLit: lit[endC] && !!getPorts(grid[endC].type, grid[endC].rot)[0] };
    }

    function tileSVG(type, isLit) {
      const w = isLit ? '#F5C76B' : '#0F261D', b = isLit ? '#FFF8CE' : '#4C7262';
      let d = '';
      if (type === 'I') d = `<line x1="40" y1="0" x2="40" y2="80" stroke="${w}" stroke-width="10" stroke-linecap="round"/>`;
      if (type === 'L') d = `<path d="M40 0 L40 40 L80 40" fill="none" stroke="${w}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (type === 'T') d = `<path d="M0 40 L80 40 M40 0 L40 40" fill="none" stroke="${w}" stroke-width="10" stroke-linecap="round"/>`;
      if (type === 'X') d = `<path d="M0 40 L80 40 M40 0 L40 80" fill="none" stroke="${w}" stroke-width="10" stroke-linecap="round"/>`;
      return `<svg viewBox="0 0 80 80" width="100%" height="100%">${d}<circle cx="40" cy="40" r="8.5" fill="${b}" stroke="#1E120B" stroke-width="2"/></svg>`;
    }

    function renderTree() {
      const { lit, starLit } = computeLit(), sm = cfg.cols === 5 ? 'sm' : '';
      document.getElementById('game-modal-body').innerHTML = `
        <div class="mg-hud">
          <span>Round: <strong>${round}/4</strong> (${cfg.rows}×${cfg.cols})</span>
          <span>Moves: <strong>${moves}</strong> (Par ${cfg.par})</span>
          <span>Time: <strong id="tw-time">${timeLeft}</strong>s</span>
          <span>Score: <strong>${totalScore}</strong></span>
        </div>
        <div class="tree-frame-box">
          <div style="font-size:2.1rem; transition:transform 0.25s; ${starLit ? 'transform:scale(1.32); filter:drop-shadow(0 0 18px #F5C76B);' : 'opacity:0.45;'}">⭐</div>
          <div class="pipe-grid" style="grid-template-columns: repeat(${cfg.cols}, auto);">
            ${grid.map((t, i) => `
              <div class="pipe-tile ${sm} ${lit[i] ? 'lit' : ''}" onclick="window._rotTile(${i})">
                <div style="width:100%;height:100%;transform:rotate(${t.rot * 90}deg);transition:transform 0.16s ease;">${tileSVG(t.type, lit[i])}</div>
              </div>
            `).join('')}
          </div>
          <div style="font-size:0.86rem; color:var(--gold-soft); font-weight:700;">🔌 Power Plug Col ${cfg.startC + 1} → Golden Star Col ${cfg.endC + 1}</div>
        </div>
        <p class="mg-tip">Click tiles to rotate fairy-light wires and illuminate the Golden Tree Star!</p>
      `;
      if (starLit) {
        clearInterval(timerIv);
        const eff = moves <= cfg.par ? 5 : 0;
        totalScore = Math.min(185, totalScore + cfg.base + eff);
        Sound.sparkle();
        setTimeout(() => {
          if (round < 4) { round++; generateRound(); }
          else showSummary('tree', 'roof-elf', 'Workshop Wired', totalScore, 'tree');
        }, 460);
      }
    }

    window._rotTile = i => { Sound.rotate(); moves++; grid[i].rot = (grid[i].rot + 1) % 4; renderTree(); };
    activeCleanup = () => { clearInterval(timerIv); delete window._rotTile; };
    generateRound();
  }

  /* =========================================================================
     GAME 7 (INSIDE): SANTA'S WRAPPING LINE (24 Conveyor Items, Max 175)
     ========================================================================= */
  function startSortGame() {
    document.getElementById('game-modal-title').textContent = "🎁 Santa's Wrapping Line";
    const POOL = [
      { name: 'Wooden Steam Train', sprite: 'train',       wrap: true },
      { name: 'Antique Snow Globe', sprite: 'snowglobe',   wrap: true },
      { name: 'Nordic Cocoa Set',   sprite: 'cocoa',       wrap: true },
      { name: 'Holiday Present',    sprite: 'gift',        wrap: true },
      { name: 'Plush Rudolph',      sprite: 'rudolph',     wrap: true },
      { name: 'Storybook Owl',      sprite: 'owl',         wrap: true },
      { name: 'Grumpy Coal',        sprite: 'coal',        wrap: false },
      { name: 'Cheeky Crow',        sprite: 'crow',        wrap: false }
    ];
    const ITEMS = Array.from({ length: 24 }, () => {
      // ~62% wrap, ~38% toss so it stays snappy and engaging
      const good = Math.random() < 0.62;
      const subset = POOL.filter(p => p.wrap === good);
      return subset[Math.floor(Math.random() * subset.length)];
    });
    let idx = 0, score = 0, streak = 0, locked = false, itemTimer = null;

    const onKey = e => {
      if (e.key === 'ArrowLeft') window._sortItem(true);
      if (e.key === 'ArrowRight') window._sortItem(false);
    };
    window.addEventListener('keydown', onKey);
    activeCleanup = () => { clearInterval(itemTimer); window.removeEventListener('keydown', onKey); delete window._sortItem; };

    function render() {
      clearInterval(itemTimer);
      if (idx >= ITEMS.length) {
        showSummary('sort', 'gift', 'Wrapping Line Complete', Math.min(175, score), 'sort');
        return;
      }
      const it = ITEMS[idx];
      const shift = idx < 8 ? 1 : idx < 16 ? 2 : 3;
      const limitMs = shift === 1 ? 3500 : shift === 2 ? 2650 : 2050;

      document.getElementById('game-modal-body').innerHTML = `
        <div class="mg-hud">
          <span>Shift: <strong>${shift}/3</strong> (${idx + 1}/24)</span>
          <span>Score: <strong>${score}</strong></span>
          <span>Streak: <strong>${streak}🔥</strong></span>
        </div>
        <div class="belt-stage">
          <div class="belt-timer-bar"><div class="belt-timer-fill" id="belt-t-fill"></div></div>
          <div class="belt-track"></div>
          <div class="belt-card" id="belt-card">
            <img src="./assets/${it.sprite}.png" alt="${it.name}" class="belt-sprite" />
            <div style="font-weight:800; font-size:0.96rem; color:var(--ink);">${it.name}</div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <button type="button" class="btn-primary" style="padding:13px;" onclick="window._sortItem(true)">🎀 WRAP GIFT! (←)</button>
          <button type="button" class="btn-primary btn-crimson" style="padding:13px;" onclick="window._sortItem(false)">❄️ TOSS IT! (→)</button>
        </div>
        <p class="mg-tip">Wrap nice toys &amp; gifts! Toss grumpy lumps of coal &amp; mischievous crows before the conveyor moves on!</p>
      `;

      const start = Date.now();
      itemTimer = setInterval(() => {
        const pct = Math.max(0, 100 - ((Date.now() - start) / limitMs) * 100);
        const bar = document.getElementById('belt-t-fill');
        if (bar) bar.style.width = `${pct}%`;
        if (pct <= 0) {
          clearInterval(itemTimer);
          if (it.wrap) { score = Math.max(0, score - 8); streak = 0; Sound.wrong(); }
          idx++;
          render();
        }
      }, 45);
    }

    window._sortItem = wantWrap => {
      if (locked || idx >= ITEMS.length) return;
      locked = true; clearInterval(itemTimer);
      const it = ITEMS[idx], ok = it.wrap === wantWrap, card = document.getElementById('belt-card');
      if (card) {
        card.style.transform = wantWrap ? 'translateX(-170px) rotate(-14deg)' : 'translateX(170px) rotate(14deg)';
        card.style.opacity = '0';
      }
      if (ok) { streak++; score = Math.min(175, score + 6 + Math.min(streak, 3)); Sound.pop(); }
      else { streak = 0; score = Math.max(0, score - 10); Sound.wrong(); }
      setTimeout(() => { idx++; locked = false; render(); }, 185);
    };

    render();
  }

  /* =========================================================================
     GAME 8 (INSIDE): TOY SHELF MATCH (2 Heirloom Boards: 4x3 & 4x4, Max 175)
     ========================================================================= */
  function startMatchGame() {
    document.getElementById('game-modal-title').textContent = '🧸 Toy Shelf Match';
    const SPRITES = ['train', 'gift', 'snowglobe', 'cocoa', 'owl', 'rudolph', 'gingerbread', 'sleigh'];
    let round = 1, score = 0, streak = 0, movesLeft = 16, cards = [], flipped = [], lock = false;

    function setupRound() {
      const pairs = round === 1 ? 6 : 8;
      movesLeft = round === 1 ? 16 : 22;
      const deck = [...SPRITES.slice(0, pairs), ...SPRITES.slice(0, pairs)].sort(() => Math.random() - 0.5);
      cards = deck.map((sprite, i) => ({ id: i, sprite, flipped: false, matched: false }));
      flipped = []; lock = false;
      render();
    }

    function render() {
      document.getElementById('game-modal-body').innerHTML = `
        <div class="mg-hud">
          <span>Board: <strong>${round}/2</strong> (${round === 1 ? '4×3' : '4×4'})</span>
          <span>Moves Left: <strong>${movesLeft}</strong></span>
          <span>Score: <strong>${score}</strong></span>
          <span>Streak: <strong>${streak}🔥</strong></span>
        </div>
        <div class="match-grid" style="grid-template-columns: repeat(4, 1fr);">
          ${cards.map(c => `
            <button type="button" class="match-card ${c.flipped ? 'flipped' : ''} ${c.matched ? 'matched' : ''}" onclick="window._flipCard(${c.id})">
              ${c.flipped || c.matched ? `<img src="./assets/${c.sprite}.png" alt="" />` : '<span class="match-card-back">✦</span>'}
            </button>
          `).join('')}
        </div>
        <p class="mg-tip">Match pairs of heirloom North Pole toys! Remaining moves grant bonus points!</p>
      `;
    }

    window._flipCard = id => {
      if (lock) return;
      const c = cards[id];
      if (c.flipped || c.matched) return;
      Sound.pop();
      c.flipped = true; flipped.push(c); render();

      if (flipped.length === 2) {
        lock = true; movesLeft--;
        const [a, b] = flipped;
        if (a.sprite === b.sprite) {
          a.matched = b.matched = true; streak++;
          score = Math.min(175, score + 10 + Math.min(streak * 2, 6));
          Sound.chime();
          flipped = []; lock = false; render();
          if (cards.every(x => x.matched)) {
            score = Math.min(175, score + movesLeft * 2);
            setTimeout(() => {
              if (round === 1) {
                window.CottageWorld.showToast('🧸 Board 1 Cleared! Onward to the 4×4 Heirloom Shelf!');
                round = 2; setupRound();
              } else {
                showSummary('match', 'train', 'Toy Shelf Matched', score, 'match');
              }
            }, 460);
          }
        } else {
          streak = 0; Sound.wrong();
          setTimeout(() => {
            a.flipped = b.flipped = false; flipped = []; lock = false;
            if (movesLeft <= 0) showSummary('match', 'train', 'Out of Moves', score, 'match');
            else render();
          }, 580);
        }
      }
    };

    activeCleanup = () => { delete window._flipCard; };
    setupRound();
  }

  window.CottageGames = { open, close };
})();
