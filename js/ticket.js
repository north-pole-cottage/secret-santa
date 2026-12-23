/* =========================================================================
   SANTA'S NORTH POLE COTTAGE — HEIRLOOM GOLDEN PRIZE CARD DESIGNER & EXPORTER
   3 Distinct Collectible Card Editions:
     1. Small Prize  — Cozy Elf Parchment Edition (< 900 pts)
     2. Medium Prize — North Pole VIP Champagne-Gold & Midnight Edition (900–1,349 pts)
     3. Large Prize  — Santa's Favorite Royal Crimson & 24K Gold-Foil Edition (1,350+ pts)
   Renders a crisp 1600x920 PNG for live preview + universal 1-click download.
   ========================================================================= */
(function () {
  let latestDataUrl = '';
  let latestFilename = 'Santas_Golden_Card.png';
  let previewOverrideTier = null; // null = use player's earned tier

  function getSerialCode(score, sec) {
    const num = String(((score * 73 + sec * 17 + 2026) % 8999) + 1000);
    return `NP-2026-${num}`;
  }

  function tryOpen() {
    const W = window.CottageWorld;
    const playedCount = Object.values(W.state.played).filter(Boolean).length;
    if (playedCount < 4) {
      Sound.wrong();
      W.showToast(`🔒 Play at least 4 Mini-Games to unlock your Golden Gift Card! (${playedCount}/4 played)`);
      return;
    }
    previewOverrideTier = null;
    Sound.tierUp();
    W.spawnConfetti(72);
    const input = document.getElementById('player-name-input');
    if (W.state.playerName && !input.value) input.value = W.state.playerName;
    renderPreview();
    W.openModal('ticket-modal');
  }

  /* =========================================================================
     ORNATE FILIGREE & DECORATIVE VECTOR HELPERS FOR 1600x920 CANVAS
     ========================================================================= */
  function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill) {
    ctx.save();
    ctx.beginPath();
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function drawCornerFiligree(ctx, x, y, sx, sy, color, ornate = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = ornate ? 4 : 3;
    ctx.lineCap = 'round';

    // Outer architectural L bracket with scrolled curls
    ctx.beginPath();
    ctx.moveTo(0, 66);
    ctx.lineTo(0, 12);
    ctx.quadraticCurveTo(0, 0, 12, 0);
    ctx.lineTo(66, 0);
    ctx.stroke();

    // Inner baroque scroll curve
    ctx.lineWidth = ornate ? 3 : 2.2;
    ctx.beginPath();
    ctx.moveTo(14, 50);
    ctx.bezierCurveTo(14, 18, 18, 14, 50, 14);
    ctx.stroke();

    if (ornate) {
      ctx.beginPath();
      ctx.arc(26, 26, 7, 0, Math.PI * 2);
      ctx.stroke();
      drawStar(ctx, 26, 26, 4, 6, 2.5, color);
      // Leaf flourish tips
      ctx.beginPath(); ctx.arc(68, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 68, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(18, 18, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCrown(ctx, cx, cy, scale, goldGrad) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = '#6E4511';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-42, 18);
    ctx.lineTo(-48, -14);
    ctx.lineTo(-22, 2);
    ctx.lineTo(0, -24);
    ctx.lineTo(22, 2);
    ctx.lineTo(48, -14);
    ctx.lineTo(42, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Base band & jewel tips
    ctx.fillRect(-42, 18, 84, 10);
    ctx.strokeRect(-42, 18, 84, 10);
    [[-48, -17], [0, -28], [48, -17]].forEach(([jx, jy]) => {
      ctx.beginPath(); ctx.arc(jx, jy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF7D4'; ctx.fill(); ctx.stroke();
    });
    // Center ruby jewel
    ctx.beginPath(); ctx.arc(0, 6, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#D9352E'; ctx.fill();
    ctx.restore();
  }

  function drawLaurelSide(ctx, cx, cy, flip, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flip, 1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 58);
    ctx.bezierCurveTo(-52, 34, -56, -24, -14, -58);
    ctx.stroke();
    const pts = [
      [-14, 46, -0.5], [-30, 32, -0.7], [-40, 14, -0.9],
      [-43, -6, -1.1], [-37, -26, -1.3], [-24, -44, -1.5]
    ];
    pts.forEach(([lx, ly, ang]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.beginPath(); ctx.ellipse(-7, 0, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, 3, 9, 3.8, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawWaxSeal(ctx, sx, sy, style) {
    ctx.save();
    // Silk dangling ribbons for Medium & Large
    if (style === 'medium' || style === 'large') {
      ctx.fillStyle = style === 'large' ? '#B92B27' : '#1E4D3B';
      ctx.strokeStyle = '#F5C76B';
      ctx.lineWidth = 2;
      // Left ribbon tail
      ctx.beginPath();
      ctx.moveTo(sx - 28, sy + 42);
      ctx.lineTo(sx - 56, sy + 124);
      ctx.lineTo(sx - 30, sy + 108);
      ctx.lineTo(sx - 12, sy + 128);
      ctx.lineTo(sx + 2, sy + 46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Right ribbon tail
      ctx.beginPath();
      ctx.moveTo(sx + 28, sy + 42);
      ctx.lineTo(sx + 56, sy + 124);
      ctx.lineTo(sx + 30, sy + 108);
      ctx.lineTo(sx + 12, sy + 128);
      ctx.lineTo(sx - 2, sy + 46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Scalloped organic wax edge
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const sealGrad = ctx.createRadialGradient(sx - 18, sy - 18, 8, sx, sy, 74);
    if (style === 'large') {
      sealGrad.addColorStop(0, '#E34B42');
      sealGrad.addColorStop(0.55, '#9E1B18');
      sealGrad.addColorStop(1, '#5E0C0B');
    } else if (style === 'medium') {
      sealGrad.addColorStop(0, '#FCE39D');
      sealGrad.addColorStop(0.55, '#C88D32');
      sealGrad.addColorStop(1, '#7D5112');
    } else {
      sealGrad.addColorStop(0, '#368565');
      sealGrad.addColorStop(0.6, '#1E4D3B');
      sealGrad.addColorStop(1, '#102C21');
    }
    ctx.fillStyle = sealGrad;
    ctx.beginPath();
    const lobes = 18;
    for (let i = 0; i <= lobes * 4; i++) {
      const a = (i / (lobes * 4)) * Math.PI * 2;
      const r = 68 + Math.sin(a * lobes) * 3.8;
      const px = sx + Math.cos(a) * r;
      const py = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Inner embossed gold rim
    ctx.strokeStyle = style === 'medium' ? '#FFF6D4' : '#F5C76B';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(sx, sy, 54, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = style === 'medium' ? '#24160E' : '#FFF7E0';
    ctx.font = '800 16px Georgia, serif';
    ctx.fillText(style === 'large' ? 'ROYAL' : style === 'medium' ? 'VIP' : 'NORTH', sx, sy - 11);
    ctx.font = '800 13px Georgia, serif';
    ctx.fillText(style === 'large' ? 'EDITION' : style === 'medium' ? 'NORTH POLE' : 'POLE', sx, sy + 8);
    ctx.fillStyle = style === 'medium' ? '#5A350A' : '#F5C76B';
    ctx.font = '800 11.5px "DM Sans", sans-serif';
    ctx.fillText('★ OFFICIAL ★', sx, sy + 27);
  }

  function traceTicketPath(ctx, tx, ty, tw, th, notchR) {
    ctx.beginPath();
    ctx.moveTo(tx + 34, ty);
    ctx.lineTo(tx + tw - 34, ty);
    ctx.quadraticCurveTo(tx + tw, ty, tx + tw, ty + 34);
    ctx.lineTo(tx + tw, ty + th / 2 - notchR);
    ctx.arc(tx + tw, ty + th / 2, notchR, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(tx + tw, ty + th - 34);
    ctx.quadraticCurveTo(tx + tw, ty + th, tx + tw - 34, ty + th);
    ctx.lineTo(tx + 34, ty + th);
    ctx.quadraticCurveTo(tx, ty + th, tx, ty + th - 34);
    ctx.lineTo(tx, ty + th / 2 + notchR);
    ctx.arc(tx, ty + th / 2, notchR, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(tx, ty + 34);
    ctx.quadraticCurveTo(tx, ty, tx + 34, ty);
    ctx.closePath();
  }

  /* =========================================================================
     MASTER 1600x920 COLLECTIBLE GOLDEN CARD CANVAS RENDERER
     ========================================================================= */
  function buildCardCanvas(tierId) {
    const W = window.CottageWorld;
    const total = W.getTotalScore();
    const tier = tierId === 'large'
      ? W.getTierInfo(1400)
      : tierId === 'medium'
        ? W.getTierInfo(950)
        : tierId === 'small'
          ? W.getTierInfo(300)
          : W.getTierInfo(total);

    const playedCount = Object.values(W.state.played).filter(Boolean).length;
    const secretsCount = Object.keys(W.state.secrets).length;
    const rawName = (document.getElementById('player-name-input')?.value || '').trim();
    const name = rawName || W.state.playerName || 'Secret Santa VIP';
    const serial = getSerialCode(total, W.state.elapsedSec);

    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 920;
    const ctx = c.getContext('2d');

    const isLarge = tier.id === 'large';
    const isMed = tier.id === 'medium';

    // 1. OUTER LUXURY MATTE BACKDROP
    const outerBg = ctx.createLinearGradient(0, 0, 1600, 920);
    if (isLarge) {
      outerBg.addColorStop(0, '#24070A');
      outerBg.addColorStop(0.5, '#4A0F14');
      outerBg.addColorStop(1, '#1A0507');
    } else if (isMed) {
      outerBg.addColorStop(0, '#091224');
      outerBg.addColorStop(0.5, '#162849');
      outerBg.addColorStop(1, '#0B162C');
    } else {
      outerBg.addColorStop(0, '#0E241C');
      outerBg.addColorStop(1, '#183C2F');
    }
    ctx.fillStyle = outerBg;
    ctx.fillRect(0, 0, 1600, 920);

    // Subtle twinkling stars on outer mat
    for (let i = 0; i < 34; i++) {
      const sx = ((i * 197) % 1540) + 30;
      const sy = ((i * 131) % 860) + 30;
      drawStar(ctx, sx, sy, 4, 4 + (i % 3) * 2, 1.5, 'rgba(245, 199, 107, 0.45)');
    }

    // 2. SCALLOPED COLLECTIBLE TICKET CARD SILHOUETTE
    const tx = 64, ty = 56, tw = 1472, th = 808, notchR = 38;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 16;
    traceTicketPath(ctx, tx, ty, tw, th, notchR);

    // Rich Tier-Specific Card Face Gradient
    const cardGrad = ctx.createRadialGradient(800, 360, 40, 800, 460, 880);
    if (isLarge) {
      cardGrad.addColorStop(0, '#FFFDF5');
      cardGrad.addColorStop(0.45, '#FBEEC8');
      cardGrad.addColorStop(0.82, '#EED08B');
      cardGrad.addColorStop(1, '#D4A54B');
    } else if (isMed) {
      cardGrad.addColorStop(0, '#FFFDF8');
      cardGrad.addColorStop(0.58, '#F9EED4');
      cardGrad.addColorStop(1, '#E8D1A1');
    } else {
      cardGrad.addColorStop(0, '#FFFDF8');
      cardGrad.addColorStop(0.7, '#F7ECDA');
      cardGrad.addColorStop(1, '#E9D7B7');
    }
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.restore();

    // Clip all interior rays, bands, and borders cleanly inside the scalloped ticket shape
    ctx.save();
    traceTicketPath(ctx, tx, ty, tw, th, notchR);
    ctx.clip();

    if (isLarge) {
      ctx.save();
      ctx.translate(800, 385);
      for (let i = 0; i < 28; i++) {
        ctx.rotate((Math.PI * 2) / 28);
        ctx.fillStyle = 'rgba(255, 250, 224, 0.24)';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-16, -640); ctx.lineTo(16, -640);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      const sheen = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
      sheen.addColorStop(0.0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.35, 'rgba(255,252,235,0.28)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.78, 'rgba(255,245,205,0.22)');
      sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(tx, ty, tw, th);
    } else if (isMed) {
      ctx.fillStyle = '#13223F';
      ctx.fillRect(tx + 20, ty + 20, tw - 40, 58);
      ctx.fillRect(tx + 20, ty + th - 78, tw - 40, 58);
    }

    // 3. METALLIC GOLD FOIL FRAMES (inset cleanly past the scalloped cutouts)
    const goldFoil = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
    goldFoil.addColorStop(0, '#A86E1B');
    goldFoil.addColorStop(0.25, '#FCE29B');
    goldFoil.addColorStop(0.5, '#C88D32');
    goldFoil.addColorStop(0.75, '#FFF0BE');
    goldFoil.addColorStop(1, '#8C5912');

    // Outer scalloped gold border hugging ticket edge
    ctx.strokeStyle = goldFoil;
    ctx.lineWidth = isLarge ? 18 : isMed ? 14 : 12;
    traceTicketPath(ctx, tx, ty, tw, th, notchR);
    ctx.stroke();

    // Inner inset decorative frame (cleanly below/above Medium navy bands)
    ctx.strokeStyle = isLarge ? '#8C181B' : isMed ? '#C88D32' : 'rgba(30, 77, 59, 0.55)';
    ctx.lineWidth = isLarge ? 4 : 2.8;
    if (!isLarge) ctx.setLineDash([14, 10]);
    const innerTop = isMed ? ty + 88 : ty + 48;
    const innerH = isMed ? th - 176 : th - 96;
    ctx.strokeRect(tx + 52, innerTop, tw - 104, innerH);
    ctx.setLineDash([]);

    if (isLarge) {
      ctx.strokeStyle = goldFoil;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(tx + 62, ty + 58, tw - 124, th - 116);
    }
    ctx.restore();

    // Ornate corner filigree brackets
    const fCol = isLarge ? '#8C181B' : isMed ? '#C88D32' : '#1E4D3B';
    const fTop = isMed ? ty + 102 : ty + 66;
    const fBot = isMed ? ty + th - 102 : ty + th - 66;
    drawCornerFiligree(ctx, tx + 70, fTop, 1, 1, fCol, isLarge || isMed);
    drawCornerFiligree(ctx, tx + tw - 70, fTop, -1, 1, fCol, isLarge || isMed);
    drawCornerFiligree(ctx, tx + 70, fBot, 1, -1, fCol, isLarge || isMed);
    drawCornerFiligree(ctx, tx + tw - 70, fBot, -1, -1, fCol, isLarge || isMed);

    // 4. TOP KICKER & SERIAL STAMP
    ctx.textAlign = 'center';
    if (isMed) {
      ctx.fillStyle = '#FCE39D';
      ctx.font = '800 21px "DM Sans", sans-serif';
      ctx.fillText("✦   SANTA'S NORTH POLE COTTAGE  •  NORTH POLE VIP GOLDEN CARD   ✦", 800, ty + 59);
    } else if (isLarge) {
      ctx.fillStyle = '#7E1619';
      ctx.font = '800 22px "DM Sans", sans-serif';
      ctx.fillText("✦   SANTA'S NORTH POLE COTTAGE  •  GRAND ROYAL GOLDEN GIFT CARD   ✦", 800, 146);
    } else {
      ctx.fillStyle = '#1E4D3B';
      ctx.font = '800 22px "DM Sans", sans-serif';
      ctx.fillText("✦   SANTA'S NORTH POLE COTTAGE  •  OFFICIAL SECRET SANTA TICKET   ✦", 800, 146);
    }

    // Serial Number top right inside frame
    ctx.textAlign = 'right';
    ctx.fillStyle = isLarge ? 'rgba(110, 48, 22, 0.72)' : isMed ? 'rgba(92, 70, 56, 0.72)' : 'rgba(92, 70, 56, 0.65)';
    ctx.font = '700 17px monospace';
    ctx.fillText(`CERT. ${serial}`, tx + tw - 78, isMed ? 248 : 184);

    // 5. RECIPIENT NAME
    ctx.textAlign = 'center';
    ctx.fillStyle = isLarge ? '#8C1518' : isMed ? '#13223F' : '#B92B27';
    ctx.font = isLarge ? '900 72px Georgia, serif' : '800 66px Georgia, serif';
    ctx.fillText(`For: ${name}`, 800, isLarge ? 232 : 226);

    // 6. PAINTED GIFT CENTERPIECE + CROWN / LAURELS
    const giftY = isLarge ? 378 : 368;
    const auraR = isLarge ? 150 : isMed ? 128 : 108;
    const aura = ctx.createRadialGradient(800, giftY, 16, 800, giftY, auraR);
    aura.addColorStop(0, isLarge ? 'rgba(255, 248, 200, 0.92)' : 'rgba(245, 199, 107, 0.62)');
    aura.addColorStop(1, 'rgba(245, 199, 107, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(800, giftY, auraR, 0, Math.PI * 2); ctx.fill();

    if (isLarge) {
      drawCrown(ctx, 800, 272, 0.85, goldFoil);
      drawLaurelSide(ctx, 695, giftY + 8, 1, '#A66C19');
      drawLaurelSide(ctx, 905, giftY + 8, -1, '#A66C19');
      drawStar(ctx, 625, giftY - 36, 4, 15, 5, '#D49334');
      drawStar(ctx, 975, giftY - 36, 4, 15, 5, '#D49334');
    } else if (isMed) {
      drawLaurelSide(ctx, 705, giftY + 6, 1, '#C88D32');
      drawLaurelSide(ctx, 895, giftY + 6, -1, '#C88D32');
      drawStar(ctx, 650, giftY - 26, 4, 11, 4, '#C88D32');
      drawStar(ctx, 950, giftY - 26, 4, 11, 4, '#C88D32');
    }

    const giftImg = window.SpriteCache && window.SpriteCache.gift;
    const gSize = isLarge ? 182 : isMed ? 156 : 132;
    if (giftImg && giftImg.complete && giftImg.naturalWidth > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(36, 22, 14, 0.36)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      ctx.drawImage(giftImg, 800 - gSize / 2, giftY - gSize / 2, gSize, gSize);
      ctx.restore();
    }

    // 7. EMBOSSED TIER RIBBON BANNER (auto-sized with generous royal margins)
    const bannerFont = isLarge ? '900 32px Georgia, serif' : '800 33px Georgia, serif';
    const bannerText = isLarge
      ? "★  LARGE PRIZE  •  SANTA'S FAVORITE ROYAL EDITION  ★"
      : isMed
        ? '✦  MEDIUM PRIZE  •  NORTH POLE VIP EDITION  ✦'
        : 'SMALL PRIZE  •  COZY ELF EDITION';
    ctx.font = bannerFont;
    const measuredW = ctx.measureText(bannerText).width;
    const banY = 492, banW = Math.min(1260, Math.max(820, measuredW + 116)), banH = 80;
    ctx.save();
    ctx.shadowColor = 'rgba(24, 12, 6, 0.34)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const banGrad = ctx.createLinearGradient(800 - banW / 2, banY, 800 + banW / 2, banY + banH);
    if (isLarge) {
      banGrad.addColorStop(0, '#781215');
      banGrad.addColorStop(0.5, '#B92422');
      banGrad.addColorStop(1, '#781215');
    } else if (isMed) {
      banGrad.addColorStop(0, '#10203D');
      banGrad.addColorStop(0.5, '#203B6B');
      banGrad.addColorStop(1, '#10203D');
    } else {
      banGrad.addColorStop(0, '#153A2C');
      banGrad.addColorStop(0.5, '#25614A');
      banGrad.addColorStop(1, '#153A2C');
    }
    ctx.fillStyle = banGrad;
    ctx.beginPath();
    ctx.roundRect(800 - banW / 2, banY, banW, banH, 40);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = goldFoil;
    ctx.lineWidth = isLarge ? 5 : 3.5;
    ctx.beginPath();
    ctx.roundRect(800 - banW / 2, banY, banW, banH, 40);
    ctx.stroke();

    ctx.fillStyle = isLarge ? '#FFF4C7' : isMed ? '#FCE39D' : '#FAF3E3';
    ctx.font = bannerFont;
    ctx.fillText(bannerText, 800, banY + 51);

    // 8. STATS RIBBON & MASTER BADGES (Cleanly spaced from Wax Seal)
    ctx.fillStyle = '#24160E';
    ctx.font = '800 26px monospace';
    ctx.fillText(
      `🏆 ${total} PTS   |   🎮 ${playedCount}/8 GAMES   |   ✦ ${secretsCount}/12 SECRETS   |   ⏱ ${W.formatTime(W.state.elapsedSec)}`,
      755,
      634
    );

    ctx.fillStyle = '#5C4638';
    ctx.font = '700 20px "DM Sans", sans-serif';
    let subLine = `Mini-Games Best: ${W.getGamesTotal()} pts   •   Cottage Secrets & Wishes: ${W.getSecretsTotal()} pts`;
    if (playedCount === 8 && secretsCount === 12) subLine += '   •   ★ 100% MASTER';
    else if (secretsCount === 12) subLine += '   •   ✦ 12/12 SECRETS';
    else if (playedCount === 8) subLine += '   •   🎮 8/8 GAMES';
    ctx.fillText(subLine, 755, 678);

    // 9. FOOTER CLAIM MESSAGE & OFFICIAL EMBOSSED WAX SEAL
    if (isMed) {
      ctx.fillStyle = '#FCE39D';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText('Present this official North Pole VIP Golden Card to your Secret Santa to claim your Medium Gift!', 730, ty + th - 43);
    } else {
      ctx.fillStyle = isLarge ? '#7E1619' : '#1E4D3B';
      ctx.font = 'italic 24px Georgia, serif';
      ctx.fillText(
        isLarge
          ? 'Present this Royal 24K Gold-Foil Card to your Secret Santa to claim your Grand Large Gift!'
          : 'Send this official North Pole Ticket to your Secret Santa to claim your cozy Christmas gift!',
        710,
        758
      );
    }

    drawWaxSeal(ctx, 1368, 704, tier.id);

    return { canvas: c, tier, name };
  }

  function renderPreview() {
    const W = window.CottageWorld;
    const rawName = (document.getElementById('player-name-input')?.value || '').trim();
    if (rawName) { W.state.playerName = rawName; W.saveState(); }

    const earnedTier = W.getTierInfo(W.getTotalScore()).id;
    const activeTier = previewOverrideTier || earnedTier;
    const { canvas, tier } = buildCardCanvas(activeTier);

    latestDataUrl = canvas.toDataURL('image/png');
    latestFilename = `Santas_Golden_Card_${tier.id.toUpperCase()}.png`;

    const imgEl = document.getElementById('ticket-rendered-img');
    if (imgEl) imgEl.src = latestDataUrl;

    const frame = document.getElementById('ticket-preview-frame');
    if (frame) {
      frame.className = `ticket-card-showcase tier-card-${tier.id}`;
    }

    // Update tier preview switcher pills
    ['small', 'medium', 'large'].forEach(t => {
      const btn = document.getElementById(`card-tab-${t}`);
      if (btn) btn.classList.toggle('active', activeTier === t);
    });

    // Show notice if previewing a higher tier not yet unlocked
    const noteEl = document.getElementById('card-preview-status');
    const dlBtn = document.getElementById('btn-download-card');
    const rank = { small: 0, medium: 1, large: 2 };
    if (rank[activeTier] > rank[earnedTier]) {
      const needed = activeTier === 'large' ? 1350 - W.getTotalScore() : 900 - W.getTotalScore();
      if (noteEl) {
        noteEl.textContent = `✨ Previewing ${tier.label} design — earn ${needed} more pts to unlock & download this edition!`;
        noteEl.style.display = 'block';
      }
      if (dlBtn) {
        dlBtn.textContent = `⬇️ Download My Earned ${W.getTierInfo(W.getTotalScore()).label} Card (PNG)`;
      }
    } else {
      if (noteEl) noteEl.style.display = 'none';
      if (dlBtn) dlBtn.textContent = `⬇️ Download ${tier.label} Golden Card (PNG)`;
    }
  }

  function previewTier(tierId) {
    Sound.pop();
    previewOverrideTier = tierId;
    renderPreview();
  }

  function downloadPNG() {
    const W = window.CottageWorld;
    Sound.tierUp();
    W.spawnConfetti(55);

    // Always export the player's genuinely earned tier (or lower if they picked it)
    const earnedTier = W.getTierInfo(W.getTotalScore()).id;
    const rank = { small: 0, medium: 1, large: 2 };
    const exportTier = (previewOverrideTier && rank[previewOverrideTier] <= rank[earnedTier])
      ? previewOverrideTier
      : earnedTier;

    const { canvas, tier } = buildCardCanvas(exportTier);
    const filename = `Santas_North_Pole_${tier.id.toUpperCase()}_Golden_Card.png`;

    try {
      canvas.toBlob(blob => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        } else {
          const a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = filename;
          a.click();
        }
        W.showToast(`🎟️ ${tier.label} Golden Card (1600×920 PNG) downloaded!`);
      }, 'image/png');
    } catch (e) {
      W.showToast('📸 Right-click or long-press your Golden Card image above to save it!');
    }
  }

  function copyClaimSummary() {
    const W = window.CottageWorld;
    const total = W.getTotalScore();
    const tier = W.getTierInfo(total);
    const played = Object.values(W.state.played).filter(Boolean).length;
    const secrets = Object.keys(W.state.secrets).length;
    const name = (document.getElementById('player-name-input')?.value || '').trim() || W.state.playerName || 'Secret Santa VIP';
    const text = `🎄 Santa's North Pole Cottage — Secret Santa Claim 🎄\nFor: ${name}\nUnlocked: ${tier.label} (${tier.title})\nScore: ${total} pts • ${played}/8 Games • ${secrets}/12 Secrets • Time: ${W.formatTime(W.state.elapsedSec)}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        Sound.chime();
        W.showToast('📋 Claim summary copied! Paste it to your Secret Santa along with your PNG card.');
      }).catch(() => W.showToast('📸 Save your Golden Card PNG above to share!'));
    }
  }

  window.CottageTicket = { tryOpen, renderPreview, previewTier, downloadPNG, copyClaimSummary, buildCardCanvas };
})();
