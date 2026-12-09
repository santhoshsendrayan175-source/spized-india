import * as THREE from 'three';

function getLuminance(hex) {
  const clean = (hex || '#111111').replace('#', '');
  if (clean.length !== 6) return 0.2;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getReadableTextColor(bgHex, preferredAccent) {
  const bgLum = getLuminance(bgHex);
  const accLum = getLuminance(preferredAccent);
  if (Math.abs(bgLum - accLum) > 0.34) {
    return preferredAccent;
  }
  return bgLum > 0.55 ? '#111111' : '#FFFFFF';
}

let cachedNormalTexture = null;
/**
 * Procedural 512x512 tangent-space fabric normal map combining fine athletic interlock knit
 * grain with organic diagonal cloth tension ripples so studio light wraps like real fabric.
 */
function getFabricNormalTexture() {
  if (cachedNormalTexture) return cachedNormalTexture;
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const d = imgData.data;

  const heightAt = (x, y) => {
    const u = (x / size) * Math.PI * 2;
    const v = (y / size) * Math.PI * 2;
    const knit =
      Math.sin((x / size) * Math.PI * 128) * Math.sin((y / size) * Math.PI * 128) * 0.24;
    const microTwill = Math.sin((x + y) * 0.85) * 0.08;
    const softFold =
      Math.sin(u * 2 + Math.sin(v) * 1.4) * 0.36 +
      Math.cos(v * 3 - u * 1.2) * 0.28 +
      Math.sin(u * 4 + v * 2) * 0.14;
    return knit + microTwill + softFold;
  };

  const strength = 2.4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = heightAt((x - 1 + size) % size, y);
      const hR = heightAt((x + 1) % size, y);
      const hU = heightAt(x, (y - 1 + size) % size);
      const hD = heightAt(x, (y + 1) % size);

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      d[idx] = Math.round(((dx * invLen) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  cachedNormalTexture = tex;
  return tex;
}

function drawIndianFlagBadge(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(x, y, w, h / 3);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y + h / 3, w, h / 3);
  ctx.fillStyle = '#138808';
  ctx.fillRect(x, y + (2 * h) / 3, w, h / 3);
  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, h / 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(17,17,17,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export const DEFAULT_LAYOUT = {
  teamPos: { side: 'front', xOffset: 0, y: 365, size: 40 },
  frontNumPos: { side: 'front', xOffset: 0, y: 520, size: 96, visible: true },
  playerPos: { side: 'back', xOffset: 0, y: 270, size: 46 },
  backNumPos: { side: 'back', xOffset: 0, y: 515, size: 205, visible: true },
  sponsorPos: { side: 'back', xOffset: 0, y: 780, size: 26 },
  logoPos: { side: 'front', xOffset: 66, y: 245, size: 62 },
  flagPos: { side: 'back', xOffset: 0, y: 168, size: 42 },
};

function resolveCanvasPoint(pos, fallback) {
  const p = pos || fallback;
  const center = p.side === 'back' ? 768 : 256;
  return {
    x: center + (Number(p.xOffset) || 0),
    y: Number(p.y) || fallback.y,
    size: Number(p.size) || fallback.size,
  };
}

/**
 * High-res (1024x1024) UV-mapped CanvasTexture with free placement support
 * across Front (0..512) and Back (512..1024).
 */
export function createGarmentTexture(config, onLogoLoaded) {
  const {
    primaryColor = '#0F2942',
    accentColor = '#E11D48',
    textColor = 'auto',
    pattern = 'Solid Pro',
    fontStyle = 'Varsity Block',
    textOutline = false,
    teamName = '',
    playerName = '',
    jerseyNumber = '',
    sponsorSubText = '',
    flagBadge = 'None',
    sleeveTrim = true,
    sportName = 'Cricket',
    apparelType = 'Match Jersey',
    logoDataUrl = '',
    logoPlacement = 'Left Chest',
    layout = DEFAULT_LAYOUT,
  } = config;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const textFill =
    textColor && textColor !== 'auto'
      ? textColor
      : getReadableTextColor(primaryColor, accentColor);
  const strokeFill = getLuminance(textFill) > 0.5 ? '#111111' : '#FFFFFF';
  const bgLum = getLuminance(primaryColor);
  const subtleLine = bgLum > 0.68 ? 'rgba(17,17,17,0.04)' : 'rgba(255,255,255,0.045)';
  const isHoodie =
    apparelType === 'Training Hoodie' ||
    apparelType === 'Zipper Hoodie' ||
    apparelType === 'Sleeveless Hoodie';
  const isVest = apparelType === 'Coach Wind Vest';
  const isCompression = apparelType === 'Compression Rashguard';
  const isQuarterZip = apparelType === 'Quarter-Zip Top';
  const isTrainingBib = apparelType === 'Training Bib';
  const isCrewneck = apparelType === 'Crewneck Sweatshirt';
  const isFleece =
    isHoodie ||
    isVest ||
    isCrewneck ||
    isQuarterZip;
  const hasFullZip =
    apparelType === 'Tracksuit' ||
    apparelType === 'Track Jacket' ||
    apparelType === 'Zipper Hoodie' ||
    isVest;
  const isSingletTex =
    config.sleeveStyle === 'Sleeveless' ||
    (!config.sleeveStyle &&
      (apparelType === 'Sleeveless Singlet' || isTrainingBib || apparelType === 'Sleeveless Hoodie' || isVest));

  const fontSpec =
    fontStyle === 'Pro Italic Speed'
      ? { prefix: 'italic 800', family: '"Barlow Condensed", "Oswald", sans-serif' }
      : fontStyle === 'Clean Modern Sans'
      ? { prefix: '800', family: '"Inter", sans-serif' }
      : { prefix: '800', family: '"Barlow Condensed", "Oswald", sans-serif' };

  const drawText = (str, x, y, sizePx, useOutline = textOutline) => {
    ctx.save();
    ctx.font = `${fontSpec.prefix} ${sizePx}px ${fontSpec.family}`;
    ctx.shadowColor = 'rgba(0,0,0,0.18)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    if (useOutline) {
      ctx.lineWidth = Math.max(3, Math.round(sizePx * 0.08));
      ctx.strokeStyle = strokeFill;
      ctx.lineJoin = 'round';
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = textFill;
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  const drawAll = (loadedLogoImg = null) => {
    if (pattern === 'Gradient Fade') {
      const grad = ctx.createLinearGradient(0, 120, 0, 1024);
      grad.addColorStop(0, primaryColor);
      grad.addColorStop(0.55, primaryColor);
      grad.addColorStop(1, accentColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 1024);
    } else {
      ctx.fillStyle = primaryColor;
      ctx.fillRect(0, 0, 1024, 1024);
    }

    // Subtle Dry-Fit micro-knit texture & natural side-seam depth shading
    ctx.fillStyle = subtleLine;
    for (let y = 0; y < 1024; y += 8) {
      for (let x = (y % 16 === 0 ? 0 : 4); x < 1024; x += 8) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
    [0, 512, 1024].forEach((seamX) => {
      const seamGrad = ctx.createLinearGradient(seamX - 42, 0, seamX + 42, 0);
      seamGrad.addColorStop(0, 'transparent');
      seamGrad.addColorStop(0.5, 'rgba(0,0,0,0.06)');
      seamGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = seamGrad;
      ctx.fillRect(seamX - 42, 0, 84, 1024);
    });

    // 8 Sublimation Patterns
    if (pattern === 'Vertical Stripes') {
      ctx.fillStyle = accentColor;
      const stripeW = 18;
      [168, 214, 280, 326].forEach((sx) => ctx.fillRect(sx, 0, stripeW, 1024));
      [680, 726, 792, 838].forEach((sx) => ctx.fillRect(sx, 0, stripeW, 1024));
    } else if (pattern === 'V-Chevron') {
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(46, 320);
      ctx.lineTo(256, 445);
      ctx.lineTo(466, 320);
      ctx.lineTo(466, 378);
      ctx.lineTo(256, 503);
      ctx.lineTo(46, 378);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(46, 405);
      ctx.lineTo(256, 530);
      ctx.lineTo(466, 405);
      ctx.lineTo(466, 432);
      ctx.lineTo(256, 557);
      ctx.lineTo(46, 432);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.moveTo(558, 320);
      ctx.lineTo(768, 408);
      ctx.lineTo(978, 320);
      ctx.lineTo(978, 354);
      ctx.lineTo(768, 442);
      ctx.lineTo(558, 354);
      ctx.closePath();
      ctx.fill();
    } else if (pattern === 'Contrast Sleeves') {
      ctx.fillStyle = accentColor;
      ctx.fillRect(24, 120, 40, 880);
      ctx.fillRect(448, 120, 40, 880);
      ctx.fillRect(536, 120, 40, 880);
      ctx.fillRect(960, 120, 40, 880);
    } else if (pattern === 'Diagonal Sash') {
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(75, 140);
      ctx.lineTo(155, 140);
      ctx.lineTo(445, 900);
      ctx.lineTo(365, 900);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(587, 900);
      ctx.lineTo(667, 900);
      ctx.lineTo(957, 140);
      ctx.lineTo(877, 140);
      ctx.closePath();
      ctx.fill();
    } else if (pattern === 'Horizontal Hoops') {
      ctx.fillStyle = accentColor;
      [295, 455, 615].forEach((hy) => ctx.fillRect(0, hy, 1024, 46));
    } else if (pattern === 'Side Mesh Panels') {
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 140, 62, 860);
      ctx.fillRect(450, 140, 124, 860);
      ctx.fillRect(962, 140, 62, 860);
    } else if (pattern === 'Lightning Bolt' || pattern === 'AI Lightning') {
      ctx.fillStyle = accentColor;
      const drawBolt = (startX, startY, dir = 1) => {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + dir * 72, startY + 135);
        ctx.lineTo(startX + dir * 24, startY + 150);
        ctx.lineTo(startX + dir * 94, startY + 295);
        ctx.lineTo(startX + dir * 32, startY + 205);
        ctx.lineTo(startX - dir * 18, startY + 195);
        ctx.closePath();
        ctx.fill();
      };
      ctx.globalAlpha = 0.85;
      drawBolt(115, 190, 1);
      drawBolt(395, 220, -1);
      drawBolt(640, 210, 1);
      drawBolt(895, 200, -1);
      ctx.globalAlpha = 0.4;
      drawBolt(210, 560, 1);
      drawBolt(760, 570, -1);
      ctx.globalAlpha = 1;
    } else if (pattern === 'Geo Shatter' || pattern === 'AI Geo Shatter') {
      ctx.fillStyle = accentColor;
      const shards = [
        [[40, 220], [180, 175], [145, 340]],
        [[330, 195], [468, 250], [360, 390]],
        [[185, 620], [320, 595], [250, 815]],
        [[80, 740], [195, 890], [65, 920]],
        [[555, 225], [690, 190], [635, 365]],
        [[840, 200], [980, 245], [885, 385]],
        [[690, 630], [840, 600], [770, 840]],
      ];
      shards.forEach((tri, idx) => {
        ctx.globalAlpha = idx % 2 === 0 ? 0.8 : 0.42;
        ctx.beginPath();
        ctx.moveTo(tri[0][0], tri[0][1]);
        ctx.lineTo(tri[1][0], tri[1][1]);
        ctx.lineTo(tri[2][0], tri[2][1]);
        ctx.closePath();
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    } else if (pattern === 'Tiger Claw' || pattern === 'AI Tiger Claw') {
      ctx.fillStyle = accentColor;
      const drawClaw = (cx, cy, w, len, tilt) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.moveTo(0, -len / 2);
        ctx.quadraticCurveTo(w, 0, 0, len / 2);
        ctx.quadraticCurveTo(-w * 0.45, 0, 0, -len / 2);
        ctx.fill();
        ctx.restore();
      };
      ctx.globalAlpha = 0.88;
      [0, 1, 2].forEach((i) => {
        drawClaw(145 + i * 38, 410 + i * 34, 24, 340, -0.58);
        drawClaw(830 - i * 38, 420 + i * 34, 24, 340, 0.58);
      });
      ctx.globalAlpha = 1;
    } else if (pattern === 'Flame Wave' || pattern === 'AI Flame Wave') {
      const waveGrad = ctx.createLinearGradient(0, 380, 0, 1024);
      waveGrad.addColorStop(0, primaryColor);
      waveGrad.addColorStop(0.55, accentColor);
      waveGrad.addColorStop(1, primaryColor);
      ctx.fillStyle = waveGrad;
      ctx.beginPath();
      ctx.moveTo(0, 560);
      ctx.bezierCurveTo(180, 440, 340, 690, 512, 540);
      ctx.bezierCurveTo(680, 410, 840, 680, 1024, 545);
      ctx.lineTo(1024, 1024);
      ctx.lineTo(0, 1024);
      ctx.closePath();
      ctx.fill();
    }

    // Clean singlet / training bib curved armhole trim painted flush into texture
    if (isSingletTex && sleeveTrim) {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = isTrainingBib ? 26 : 18;
      ctx.lineCap = 'round';
      [
        [8, 65, 36, 200, 12, 340],
        [504, 65, 476, 200, 500, 340],
        [520, 65, 548, 200, 524, 340],
        [1016, 65, 988, 200, 1012, 340],
      ].forEach(([x0, y0, cx, cy, x1, y1]) => {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
      });
    }

    if (isTrainingBib) {
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(0, 520, 34, 340);
      ctx.fillRect(478, 520, 68, 340);
      ctx.fillRect(990, 520, 34, 340);
      ctx.globalAlpha = 1;
    }

    // Ergonomic flatlock compression curves on Compression Rashguard
    if (isCompression) {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 6;
      ctx.globalAlpha = 0.88;
      [
        [95, 130, 145, 520, 118, 970],
        [417, 130, 367, 520, 394, 970],
        [607, 130, 657, 520, 630, 970],
        [929, 130, 879, 520, 906, 970],
      ].forEach(([x0, y0, cx, cy, x1, y1]) => {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }

    // Subtle cut-and-sew raglan shoulder topstitch on athletic jerseys & crewnecks
    if (!isSingletTex && !isCompression) {
      ctx.strokeStyle = 'rgba(0,0,0,0.075)';
      ctx.lineWidth = 2.2;
      [
        [188, 38, 12, 340],
        [324, 38, 500, 340],
        [700, 38, 524, 340],
        [836, 38, 1012, 340],
      ].forEach(([x0, y0, x1, y1]) => {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      });
    }

    // Classic Crewneck Sweatshirt V-insert collar stitch
    if (isCrewneck) {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.moveTo(226, 74);
      ctx.lineTo(256, 128);
      ctx.lineTo(286, 74);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Clean crisp bottom hem band & subtle topstitch detail
    if (sleeveTrim && !isFleece && !hasFullZip) {
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 1004, 1024, 20);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, 1004, 1024, 2);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.13)';
      ctx.fillRect(0, isFleece ? 976 : 1004, 1024, 2);
    }

    // Crisp side-panel seam accents + baked soft studio garment AO & double-needle stitching
    const sideAoL = ctx.createLinearGradient(0, 0, 100, 0);
    sideAoL.addColorStop(0, 'rgba(0,0,0,0.16)');
    sideAoL.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sideAoL;
    ctx.fillRect(0, 180, 100, 844);

    const sideAoMid = ctx.createLinearGradient(412, 0, 612, 0);
    sideAoMid.addColorStop(0, 'rgba(0,0,0,0)');
    sideAoMid.addColorStop(0.5, 'rgba(0,0,0,0.18)');
    sideAoMid.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sideAoMid;
    ctx.fillRect(412, 180, 200, 844);

    const sideAoR = ctx.createLinearGradient(924, 0, 1024, 0);
    sideAoR.addColorStop(0, 'rgba(0,0,0,0)');
    sideAoR.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = sideAoR;
    ctx.fillRect(924, 180, 100, 844);

    const collarAo = ctx.createLinearGradient(0, 20, 0, 145);
    collarAo.addColorStop(0, 'rgba(0,0,0,0.14)');
    collarAo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = collarAo;
    ctx.fillRect(0, 20, 1024, 125);

    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(0, isFleece ? 966 : 996);
    ctx.lineTo(1024, isFleece ? 966 : 996);
    ctx.stroke();
    ctx.setLineDash([]);

    // Crisp raglan shoulder/armhole flatlock stitch arcs & natural fabric drape shading
    if (!isSingletTex && !isHoodie && !isCrewneck) {
      ctx.strokeStyle = bgLum > 0.68 ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(155, 118);
      ctx.quadraticCurveTo(96, 215, 58, 322);
      ctx.moveTo(357, 118);
      ctx.quadraticCurveTo(416, 215, 454, 322);
      ctx.moveTo(667, 118);
      ctx.quadraticCurveTo(608, 215, 570, 322);
      ctx.moveTo(869, 118);
      ctx.quadraticCurveTo(928, 215, 966, 322);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (isVest) {
      [250, 405, 560, 715, 860].forEach((qy) => {
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
        ctx.fillRect(0, qy, 1024, 4);
      });
    }

    if (hasFullZip || isQuarterZip) {
      const zipBottomY = isQuarterZip ? 330 : 984;
      ctx.fillStyle = 'rgba(15,23,42,0.22)';
      ctx.fillRect(253, 38, 6, zipBottomY - 38);
      ctx.strokeStyle = 'rgba(0,0,0,0.24)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(248, 42);
      ctx.lineTo(248, zipBottomY);
      ctx.moveTo(264, 42);
      ctx.lineTo(264, zipBottomY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // India Flag Badge (anywhere on torso via flagPos unless Right Sleeve)
    if (flagBadge !== 'None' && flagBadge !== 'Right Sleeve') {
      const fp = resolveCanvasPoint(layout?.flagPos, DEFAULT_LAYOUT.flagPos);
      const w = fp.size || 42;
      const h = Math.round(w * 0.65);
      drawIndianFlagBadge(ctx, fp.x - w / 2, fp.y - h / 2, w, h);
    }

    // Custom Logo Crest (anywhere on torso via logoPos unless Right Sleeve)
    if (loadedLogoImg && logoPlacement !== 'Right Sleeve') {
      const lp = resolveCanvasPoint(layout?.logoPos, DEFAULT_LAYOUT.logoPos);
      ctx.drawImage(loadedLogoImg, lp.x - lp.size / 2, lp.y - lp.size / 2, lp.size, lp.size);
    }

    // Team Name (free placement)
    if (teamName?.trim()) {
      const tp = resolveCanvasPoint(layout?.teamPos, DEFAULT_LAYOUT.teamPos);
      const cleanTeam = teamName.trim().toUpperCase().slice(0, 20);
      const adjSize = cleanTeam.length > 13 ? Math.round(tp.size * 0.8) : tp.size;
      drawText(cleanTeam, tp.x, tp.y, adjSize);
    }

    // Front Jersey Number (free placement + toggle)
    const fnpCfg = layout?.frontNumPos || DEFAULT_LAYOUT.frontNumPos;
    if (jerseyNumber?.trim() && fnpCfg.visible !== false) {
      const fnp = resolveCanvasPoint(fnpCfg, DEFAULT_LAYOUT.frontNumPos);
      drawText(jerseyNumber.trim().slice(0, 3), fnp.x, fnp.y, fnp.size);
    }

    // Back Player Name (free placement)
    if (playerName?.trim()) {
      const pp = resolveCanvasPoint(layout?.playerPos, DEFAULT_LAYOUT.playerPos);
      const cleanPlayer = playerName.trim().toUpperCase().slice(0, 16);
      const adjSize = cleanPlayer.length > 11 ? Math.round(pp.size * 0.82) : pp.size;
      drawText(cleanPlayer, pp.x, pp.y, adjSize);
    }

    // Back Jersey Number (free placement + toggle)
    const bnpCfg = layout?.backNumPos || DEFAULT_LAYOUT.backNumPos;
    if (jerseyNumber?.trim() && bnpCfg.visible !== false) {
      const bnp = resolveCanvasPoint(bnpCfg, DEFAULT_LAYOUT.backNumPos);
      drawText(jerseyNumber.trim().slice(0, 3), bnp.x, bnp.y, bnp.size);
    }

    // Back Sponsor Tagline (free placement)
    if (sponsorSubText?.trim()) {
      const sp = resolveCanvasPoint(layout?.sponsorPos, DEFAULT_LAYOUT.sponsorPos);
      ctx.globalAlpha = 0.92;
      drawText(sponsorSubText.trim().toUpperCase().slice(0, 24), sp.x, sp.y, sp.size, false);
      ctx.globalAlpha = 1;
    }
  };

  drawAll(null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  if (logoDataUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawAll(img);
      texture.needsUpdate = true;
      if (onLogoLoaded) onLogoLoaded();
    };
    img.src = logoDataUrl;
  }

  return texture;
}

/**
 * Pattern-matched sleeve CanvasTexture so hoops, stripes, fades & racing piping flow onto sleeves.
 */
function createSleeveTexture(config) {
  const {
    apparelType = 'Match Jersey',
    primaryColor = '#0F2942',
    accentColor = '#E11D48',
    pattern = 'Solid Pro',
    sleeveTrim = true,
  } = config;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const isContrast = pattern === 'Contrast Sleeves';
  const baseHex = isContrast ? accentColor : primaryColor;
  const stripeHex = isContrast ? primaryColor : accentColor;
  const isTrackOutline =
    apparelType === 'Track Jacket' || apparelType === 'Tracksuit' || apparelType === 'Zipper Hoodie';

  if (pattern === 'Gradient Fade') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, primaryColor);
    grad.addColorStop(0.45, primaryColor);
    grad.addColorStop(1, accentColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
  }

  // Fine sleeve mesh weave
  const lum = getLuminance(baseHex);
  ctx.fillStyle = lum > 0.68 ? 'rgba(17,17,17,0.035)' : 'rgba(255,255,255,0.04)';
  for (let y = 0; y < 256; y += 6) {
    for (let x = (y % 12 === 0 ? 0 : 3); x < 256; x += 6) {
      ctx.fillRect(x, y, 1, 1);
    }
  }

  if (isTrackOutline && sleeveTrim) {
    // Classic twin athletic outer-sleeve stripes running from shoulder seam to cuff
    ctx.fillStyle = stripeHex;
    ctx.fillRect(54, 0, 7, 256);
    ctx.fillRect(67, 0, 7, 256);
    ctx.fillRect(182, 0, 7, 256);
    ctx.fillRect(195, 0, 7, 256);
  } else if (pattern === 'Horizontal Hoops') {
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 125, 256, 28);
    ctx.fillRect(0, 178, 256, 22);
  } else if (
    pattern === 'Vertical Stripes' ||
    pattern === 'Side Mesh Panels' ||
    pattern === 'Diagonal Sash'
  ) {
    // Symmetric outer arm accent stripe aligning with +X (u=0.25) and -X (u=0.75)
    ctx.fillStyle = stripeHex;
    ctx.fillRect(54, 0, 20, 256);
    ctx.fillRect(182, 0, 20, 256);
  } else if (
    pattern === 'V-Chevron' ||
    pattern === 'Lightning Bolt' ||
    pattern === 'AI Lightning' ||
    pattern === 'Geo Shatter' ||
    pattern === 'AI Geo Shatter' ||
    pattern === 'Tiger Claw' ||
    pattern === 'AI Tiger Claw' ||
    pattern === 'Flame Wave' ||
    pattern === 'AI Flame Wave'
  ) {
    ctx.fillStyle = stripeHex;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 185, 256, 16);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  // Armpit seam AO fade + double-needle cuff hem coverstitch on sleeve texture
  const armAo = ctx.createLinearGradient(0, 0, 0, 58);
  armAo.addColorStop(0, 'rgba(0,0,0,0.18)');
  armAo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = armAo;
  ctx.fillRect(0, 0, 256, 58);

  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(0, 236);
  ctx.lineTo(256, 236);
  ctx.stroke();
  ctx.setLineDash([]);

  tex.needsUpdate = true;
  return tex;
}

/**
 * Printed cool-grey interior polyester collar liner with woven size/care label (matches real Spized jerseys).
 */
function createNeckLiningTexture(innerHex = '#1e293b') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Subtle shade gradient: crisp silver-grey at visible back collar fading seamlessly into inner garment liner
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#eef2f6');
  grad.addColorStop(0.45, '#cbd5e1');
  grad.addColorStop(0.82, innerHex);
  grad.addColorStop(1, innerHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Fine polyester micro-weave texture on back inside collar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
  for (let y = 0; y < 140; y += 5) {
    for (let x = (y % 10 === 0 ? 0 : 2); x < 512; x += 5) {
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Crisp stitched seam dotted line along upper collar join
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(512, 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center back interior care & size print (at 1 - u = 0.25 -> x = 128)
  const cx = 128;
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText('L', cx, 48);
  ctx.font = '700 9px system-ui, sans-serif';
  ctx.fillText('100% POLYESTER', cx, 64);

  // Clean wash-care symbols row
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.3;
  // Wash tub
  ctx.strokeRect(cx - 28, 72, 12, 8);
  // Triangle (no bleach)
  ctx.beginPath();
  ctx.moveTo(cx - 8, 80);
  ctx.lineTo(cx - 2, 71);
  ctx.lineTo(cx + 4, 80);
  ctx.closePath();
  ctx.stroke();
  // Tumble dry square
  ctx.strokeRect(cx + 9, 72, 9, 8);
  // Iron / Made in India
  ctx.font = '600 8px system-ui, sans-serif';
  ctx.fillText('MADE IN INDIA', cx, 93);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 3-channel elasticated waistband geometry with natural gathered vertical pleats (matches Spized shorts).
 */
function createElasticWaistbandGeometry(topR = 0.376, botR = 0.39, height = 0.116) {
  const radSegs = 64;
  const hSegs = 16;
  const positions = [];
  const indices = [];

  for (let iy = 0; iy <= hSegs; iy++) {
    const t = iy / hSegs; // 0 = top rim, 1 = bottom join
    const y = height / 2 - t * height;
    const baseR = topR + (botR - topR) * t;
    // 3 puffed elastic stitch channels
    const channelPuff = 0.0046 * Math.abs(Math.sin(t * Math.PI * 3));

    for (let ix = 0; ix <= radSegs; ix++) {
      const theta = (ix / radSegs) * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const frontSmooth = 1 - 0.52 * Math.max(0, cosT);
      const gatherPleat = 0.0052 * Math.sin(theta * 24) * frontSmooth * (1 - 0.3 * Math.abs(t - 0.5));
      const r = baseR + channelPuff + gatherPleat;
      positions.push(r * sinT, y, r * 0.54 * cosT);
    }
  }

  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Hollow interior waistband wall for shorts/skort/pants so waistband shows real fabric inside instead of black cap.
 */
function createShortsWaistInnerWallGeometry(topR = 0.372, botR = 0.382, height = 0.14) {
  const radSegs = 56;
  const hSegs = 8;
  const positions = [];
  const indices = [];

  for (let iy = 0; iy <= hSegs; iy++) {
    const t = iy / hSegs;
    const y = height / 2 - t * height;
    const r = topR + (botR - topR) * t - 0.003;
    const channelGroove = 0.0025 * Math.abs(Math.sin(t * Math.PI * 3));
    for (let ix = 0; ix <= radSegs; ix++) {
      const theta = (ix / radSegs) * Math.PI * 2;
      positions.push((r - channelGroove) * Math.sin(theta), y, (r - channelGroove) * 0.54 * Math.cos(theta));
    }
  }

  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Soft A-line wrap court skirt geometry for realistic Sports Skort cut.
 */
function createPleatedSkirtGeometry(topR = 0.378, botR = 0.515, height = 0.48) {
  const g = new THREE.CylinderGeometry(topR, botR, height, 64, 10, true);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const t = (height / 2 - y) / height; // 0 = top waist, 1 = bottom hem
      const theta = Math.atan2(z, x);
      const wrapCrease = 0.007 * Math.sin(theta * 8) * Math.pow(t, 0.8);
      const subtleWave = 0.004 * Math.cos(theta * 14) * Math.pow(t, 1.1);
      const scale = (r + wrapCrease + subtleWave) / r;
      pos.setXYZ(i, x * scale, y, z * scale);
    }
  }
  g.computeVertexNormals();
  return g;
}

function getTorsoBaseY(vNorm) {
  if (vNorm <= 0.82) {
    return -0.74 + vNorm * 1.44;
  }
  const t = (vNorm - 0.82) / 0.18;
  return 0.4408 + 0.19 * Math.sin(t * Math.PI * 0.5);
}

function getTorsoNeckScoop(vNorm, cosT, isVNeck, scoopScale = 1) {
  if (vNorm <= 0.84 || cosT <= 0) return 0;
  const t = Math.min(1, (vNorm - 0.84) / 0.16);
  const depth = (isVNeck ? 0.148 : 0.098) * scoopScale;
  return -depth * Math.pow(t, 1.1) * Math.pow(cosT, isVNeck ? 2.1 : 1.38);
}

function computeTorsoRing(vNorm, isSinglet, torsoFit, genderFit, isRelaxedBib = false) {
  const isWomen = genderFit === 'Women';
  const fitScaleX =
    (torsoFit === 'compression' ? 0.91 : torsoFit === 'fleece' ? 1.04 : 1.0) *
    (isWomen ? 0.94 : 1.0);
  const fitScaleZ =
    (torsoFit === 'compression' ? 0.89 : torsoFit === 'fleece' ? 1.06 : 1.0) *
    (isWomen ? 0.95 : 1.0);

  let rx = 0.375;
  let rz = 0.19;

  if (vNorm < 0.3) {
    // Bottom hem subtly tapered into athletic waist (relaxed boxy cut for Training Bib)
    const t = vNorm / 0.3;
    const smooth = t * t * (3 - 2 * t);
    rx = (0.374 - smooth * (isRelaxedBib ? 0.008 : 0.024)) * fitScaleX;
    rz = (0.188 - smooth * (isRelaxedBib ? 0.002 : 0.008)) * fitScaleZ;
    if (vNorm < 0.04) {
      const tuck = 1 - vNorm / 0.04;
      rx -= 0.005 * tuck;
      rz -= 0.004 * tuck;
    }
  } else if (vNorm < 0.62) {
    // Waist up to full athletic chest
    const t = (vNorm - 0.3) / 0.32;
    const smooth = t * t * (3 - 2 * t);
    rx = ((isRelaxedBib ? 0.366 : 0.35) + smooth * (isSinglet ? 0.024 : 0.038)) * fitScaleX;
    rz = (0.18 + smooth * 0.028) * fitScaleZ;
  } else if (vNorm < 0.82) {
    // Chest up to true broad shoulder line (real jersey square-athletic hang)
    const t = (vNorm - 0.62) / 0.2;
    const smooth = t * t * (3 - 2 * t);
    rx = ((isSinglet ? 0.378 : 0.388) + smooth * (isSinglet ? -0.014 : 0.016)) * fitScaleX;
    rz = (0.208 - smooth * 0.01) * fitScaleZ;
  } else {
    // Smooth athletic shoulder slope into wide open collar rim (no neck cone/stick)
    const t = (vNorm - 0.82) / 0.18;
    const smooth = Math.pow(t, 0.86);
    const shoulderRx = (isSinglet ? 0.364 : 0.404) * fitScaleX;
    const neckRx = 0.194 * fitScaleX;
    const neckRz = 0.146 * fitScaleZ;
    rx = shoulderRx - smooth * (shoulderRx - neckRx);
    rz = 0.198 * fitScaleZ - smooth * (0.198 * fitScaleZ - neckRz);
  }

  if (isWomen) {
    if (vNorm > 0.12 && vNorm < 0.6) {
      const waistPinch = Math.sin(((vNorm - 0.12) / 0.48) * Math.PI);
      rx -= 0.042 * waistPinch;
    } else if (vNorm <= 0.12) {
      rx += 0.016 * (1 - vNorm / 0.12);
    }
  }

  return { rx, rz };
}

/**
 * Sleek, smoothly contoured athletic torso geometry with natural shoulder slope & subtle drape.
 */
function createTailoredTorsoGeometry(
  isSinglet = false,
  isVNeck = false,
  torsoFit = 'standard',
  genderFit = 'Men',
  isRelaxedBib = false,
  { isCropTop = false, isQuiltedVest = false } = {}
) {
  const radialSegments = 64;
  const heightSegments = 40;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSegments; iy++) {
    const rawV = iy / heightSegments;
    const vNorm = isCropTop ? 0.28 + rawV * 0.72 : rawV;
    const y = getTorsoBaseY(vNorm);
    const { rx, rz } = computeTorsoRing(vNorm, isSinglet, torsoFit, genderFit, isRelaxedBib);
    const quiltPuff =
      isQuiltedVest && vNorm > 0.06 && vNorm < 0.84
        ? 0.0085 * Math.abs(Math.sin(vNorm * Math.PI * 6.5))
        : 0;

    for (let ix = 0; ix <= radialSegments; ix++) {
      const u = ix / radialSegments;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const armholeCarve =
        isSinglet && vNorm > 0.64
          ? 0.032 * Math.sin(((vNorm - 0.64) / 0.36) * Math.PI) * Math.pow(Math.abs(sinT), 2)
          : 0;

      const chestContour =
        cosT > 0 && vNorm > 0.44 && vNorm < 0.86
          ? (0.022 + 0.008 * Math.pow(Math.abs(sinT), 0.7)) *
              Math.sin(((vNorm - 0.44) / 0.42) * Math.PI) *
              cosT -
            0.007 *
              Math.exp(-theta * theta * 14) *
              Math.sin(((vNorm - 0.5) / 0.34) * Math.PI) *
              cosT
          : 0;

      const backBladeContour =
        cosT < 0 && vNorm > 0.5 && vNorm < 0.88
          ? (-0.012 + 0.007 * Math.exp(-(Math.abs(cosT) - 1) * (Math.abs(cosT) - 1) * 18)) *
            Math.sin(((vNorm - 0.5) / 0.38) * Math.PI) *
            Math.abs(cosT)
          : 0;

      const spinePostureZ = 0.012 * Math.sin(vNorm * Math.PI * 1.15);

      const clothDrape =
        vNorm < 0.56
          ? (0.0042 * Math.sin(theta * 5 + 0.4) + 0.0028 * Math.sin(vNorm * 30 + cosT * 1.8)) *
            (1 - vNorm / 0.56)
          : 0;
      const underarmDrape =
        !isSinglet && vNorm > 0.24 && vNorm < 0.72 && Math.abs(sinT) > 0.52
          ? -0.0042 * Math.sin((vNorm - 0.24) * 26 + sinT * 2.0) * Math.abs(sinT)
          : 0;

      const hemRoll = vNorm < 0.025 ? -0.006 * (1 - vNorm / 0.025) : 0;
      const neckScoop = getTorsoNeckScoop(vNorm, cosT, isVNeck);

      const x = (rx + quiltPuff - armholeCarve + clothDrape + underarmDrape + hemRoll) * sinT;
      const z =
        (rz + quiltPuff * 0.85 + clothDrape * 0.45 + hemRoll * 0.5) * cosT +
        chestContour +
        backBladeContour +
        spinePostureZ;

      positions.push(x, y + neckScoop, z);
      uvs.push(u, rawV);
    }
  }

  for (let iy = 0; iy < heightSegments; iy++) {
    for (let ix = 0; ix < radialSegments; ix++) {
      const a = iy * (radialSegments + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radialSegments + 1) + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Interior neck wall liner following exact crew/V-neck contour so zero black cap pokes through.
 */
function createNeckInteriorWallGeometry(
  isSinglet = false,
  isVNeck = false,
  torsoFit = 'standard',
  genderFit = 'Men'
) {
  const radialSegments = 56;
  const heightSegments = 16;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSegments; iy++) {
    const t = iy / heightSegments;
    const vNorm = 0.68 + t * 0.32;
    const y = getTorsoBaseY(vNorm);
    const { rx, rz } = computeTorsoRing(vNorm, isSinglet, torsoFit, genderFit);

    for (let ix = 0; ix <= radialSegments; ix++) {
      const u = ix / radialSegments;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const neckScoop = getTorsoNeckScoop(vNorm, cosT, isVNeck);

      positions.push(rx * 0.96 * sinT, y + neckScoop - 0.003, rz * 0.96 * cosT);
      uvs.push(1 - u, t);
    }
  }

  for (let iy = 0; iy < heightSegments; iy++) {
    for (let ix = 0; ix < radialSegments; ix++) {
      const a = iy * (radialSegments + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radialSegments + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function getSleeveCenterAtT(t, side, torsoFit, genderFit, sleeveLen, elbowBendZ) {
  const isWomen = genderFit === 'Women';
  const fitScaleX =
    (torsoFit === 'compression' ? 0.91 : torsoFit === 'fleece' ? 1.04 : 1.0) *
    (isWomen ? 0.94 : 1.0);
  let centerX;
  if (sleeveLen < 0.6) {
    const endOut = sleeveLen < 0.36 ? 0.506 : 0.532;
    centerX = side * (0.418 + (endOut - 0.418) * t) * fitScaleX;
  } else {
    const elbowSwell = 0.012 * Math.sin(t * Math.PI);
    centerX = side * (0.418 + elbowSwell + 0.168 * t) * fitScaleX;
  }
  const centerY = 0.328 - t * sleeveLen;
  const bendT = t > 0.38 ? Math.pow((t - 0.38) / 0.62, 1.35) : 0;
  const centerZ = elbowBendZ * bendT;
  return { centerX, centerY, centerZ };
}

/**
 * Direct-space anatomical garment sleeve flowing smoothly from the curved torso armhole saddle
 * outward in a clean pro ghost-mannequin A-frame with natural cloth drape & tilted rolled cuff.
 */
function createAnatomicalSleeveGeometry(
  side,
  torsoFit,
  genderFit,
  topR,
  botR,
  sleeveLen,
  elbowBendZ = 0,
  isFleece = false,
  radiusScale = 1,
  includeCuffRoll = true
) {
  const radSegs = 32;
  const lenSegs = 26;
  const isWomen = genderFit === 'Women';
  const fitScaleX =
    (torsoFit === 'compression' ? 0.91 : torsoFit === 'fleece' ? 1.04 : 1.0) *
    (isWomen ? 0.94 : 1.0);
  const fitScaleZ =
    (torsoFit === 'compression' ? 0.89 : torsoFit === 'fleece' ? 1.06 : 1.0) *
    (isWomen ? 0.95 : 1.0);
  const endReach = sleeveLen < 0.6 ? (sleeveLen < 0.36 ? 0.506 : 0.532) : 0.586;
  const axisTilt = Math.atan2((endReach - 0.418) * fitScaleX, sleeveLen) * 0.9;

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= lenSegs; iy++) {
    const t = iy / lenSegs;
    const uBlend = Math.sin(Math.min(1, t / 0.34) * Math.PI * 0.5);
    const w0 = 1 - uBlend;
    const w1 = uBlend;
    const { centerX, centerY, centerZ } = getSleeveCenterAtT(
      t,
      side,
      torsoFit,
      genderFit,
      sleeveLen,
      elbowBendZ
    );

    const baseR = (topR + (botR - topR) * Math.pow(t, 0.82)) * radiusScale;
    const elbowFold =
      sleeveLen > 0.45 && t > 0.32 && t < 0.88
        ? (isFleece ? 0.0028 : 0.0018) * Math.sin((t - 0.32) * 28)
        : 0;
    const tilt = axisTilt * uBlend;

    for (let ix = 0; ix <= radSegs; ix++) {
      const u = ix / radSegs;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const outSign = side * sinT;
      const underarmRipple = t > 0.14 && t < 0.52 && outSign < 0 ? 0.0024 * Math.sin(t * 36) : 0;
      const r = baseR + elbowFold + underarmRipple;

      const x0 = side * (0.308 + 0.017 * outSign + 0.07 * outSign * outSign) * fitScaleX;
      const y0 = 0.326 + 0.106 * outSign;
      const z0 = 0.112 * fitScaleZ * radiusScale * cosT;

      const x1 = centerX + r * Math.cos(tilt) * sinT;
      const y1 = centerY + r * Math.sin(tilt) * sinT * side;
      const z1 = centerZ + r * 0.86 * cosT;

      positions.push(w0 * x0 + w1 * x1, w0 * y0 + w1 * y1, w0 * z0 + w1 * z1);
      uvs.push(u, 1 - t);
    }
  }

  let extraRings = 0;
  if (includeCuffRoll) {
    extraRings = 2;
    const endPos = getSleeveCenterAtT(1, side, torsoFit, genderFit, sleeveLen, elbowBendZ);
    const rollSpecs = [
      { along: -0.002, r: botR * 0.94 },
      { along: 0.022, r: botR * 0.87 },
    ];
    rollSpecs.forEach((cr) => {
      for (let ix = 0; ix <= radSegs; ix++) {
        const u = ix / radSegs;
        const theta = u * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        positions.push(
          endPos.centerX + cr.r * Math.cos(axisTilt) * sinT - side * Math.sin(axisTilt) * cr.along,
          endPos.centerY + cr.r * Math.sin(axisTilt) * sinT * side + Math.cos(axisTilt) * cr.along,
          endPos.centerZ + cr.r * 0.86 * cosT
        );
        uvs.push(u, 0.02);
      }
    });
  }

  const totalRings = lenSegs + extraRings;
  for (let iy = 0; iy < totalRings; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Slim anatomical palm matching real human wrist-to-knuckle ratio (0.75 head height hand).
 */
function createSculptedPalmGeometry(slFactor = 1, side = 1) {
  const radSegs = 24;
  const lenSegs = 12;
  const positions = [];
  const indices = [];

  for (let iy = 0; iy <= lenSegs; iy++) {
    const t = iy / lenSegs;
    const y = 0.01 * slFactor - t * 0.054 * slFactor;
    let rx;
    let rz;
    if (t < 0.25) {
      const k = t / 0.25;
      rx = (0.026 - k * 0.005) * slFactor;
      rz = (0.032 + k * 0.004) * slFactor;
    } else if (t < 0.82) {
      const k = (t - 0.25) / 0.57;
      rx = (0.021 - k * 0.004) * slFactor;
      rz = (0.036 - k * 0.003) * slFactor;
    } else {
      const k = (t - 0.82) / 0.18;
      const dome = Math.cos(k * Math.PI * 0.5);
      rx = Math.max(0.001, 0.017 * dome * slFactor);
      rz = Math.max(0.001, 0.033 * dome * slFactor);
    }

    const thenarBulge = t > 0.15 && t < 0.65 ? Math.sin(((t - 0.15) / 0.5) * Math.PI) : 0;
    const xCenter = -side * 0.002 * t * slFactor;

    for (let ix = 0; ix <= radSegs; ix++) {
      const theta = (ix / radSegs) * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const innerFlatten = sinT * side < 0 ? 0.88 : 1.04;
      const thumbPad = cosT > 0.2 && sinT * side < 0 ? 0.004 * thenarBulge * slFactor * cosT : 0;
      positions.push(xCenter + (rx * innerFlatten + thumbPad) * sinT, y, rz * cosT);
    }
  }

  for (let iy = 0; iy < lenSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Natural contoured curved finger/thumb geometry with smooth knuckle & rounded fingertip.
 */
function createCurvedFingerGeometry(rBase, rTip, totalLen, curlAmt, side = 1) {
  const radSegs = 14;
  const lenSegs = 12;
  const positions = [];
  const indices = [];

  for (let iy = 0; iy <= lenSegs; iy++) {
    const t = iy / lenSegs;
    const y = -totalLen * t;
    const cx = -side * curlAmt * Math.pow(t, 1.65);

    let r;
    if (t < 0.82) {
      const k = t / 0.82;
      const jointBump = 0.0014 * Math.sin(k * Math.PI * 2);
      r = rBase + (rTip - rBase) * k + Math.max(0, jointBump);
    } else {
      const k = (t - 0.82) / 0.18;
      r = Math.max(0.0006, rTip * Math.cos(k * Math.PI * 0.5));
    }

    for (let ix = 0; ix <= radSegs; ix++) {
      const theta = (ix / radSegs) * Math.PI * 2;
      positions.push(cx + r * Math.sin(theta), y, r * 0.94 * Math.cos(theta));
    }
  }

  for (let iy = 0; iy < lenSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Sleek flat-ribbed contoured collar band hugging the exact neckline opening cleanly
 * (no round sausage/wire tube or tall stiff cylinder).
 */
function createTailoredCollarBandGeometry(
  isSinglet = false,
  isVNeck = false,
  torsoFit = 'standard',
  genderFit = 'Men',
  { isMandarin = false, collarRise = 0.008, closedFrontZip = false } = {}
) {
  const radSegs = 64;
  // Base ring ir=0 & inner ir=4 hug exact torso neckline (scoopScale=1.0) so ZERO throat/chin gap ever shows
  const rings = [
    { v: 0.96, dr: 0.002, dy: -0.003, sScale: 1.0 },
    { v: 0.996, dr: 0.004, dy: isMandarin ? collarRise * 0.45 : collarRise * 0.45, sScale: isMandarin ? (closedFrontZip ? 0.72 : 0.84) : 1.0 },
    { v: 1.0, dr: 0.004, dy: collarRise, sScale: isMandarin ? (closedFrontZip ? 0.55 : 0.7) : 1.0 },
    { v: 1.0, dr: -0.003, dy: collarRise, sScale: isMandarin ? (closedFrontZip ? 0.55 : 0.7) : 1.0 },
    { v: 0.974, dr: -0.005, dy: -0.004, sScale: 1.0 },
  ];
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let ir = 0; ir < rings.length; ir++) {
    const ring = rings[ir];
    const { rx, rz } = computeTorsoRing(ring.v, isSinglet, torsoFit, genderFit);
    const baseY = getTorsoBaseY(ring.v);

    for (let ix = 0; ix <= radSegs; ix++) {
      const u = ix / radSegs;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const scoop = getTorsoNeckScoop(ring.v, cosT, isVNeck, ring.sScale);
      const frontNotch =
        isMandarin && !closedFrontZip && ir >= 1 && ir <= 3 && cosT > 0.84
          ? -0.015 * Math.pow((cosT - 0.84) / 0.16, 1.8)
          : 0;

      positions.push(
        (rx + ring.dr) * sinT,
        baseY + scoop + ring.dy + frontNotch,
        (rz + ring.dr) * cosT
      );
      uvs.push(u, ir / (rings.length - 1));
    }
  }

  for (let ir = 0; ir < rings.length - 1; ir++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = ir * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (ir + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function getTorsoFrontPoint(
  vNorm,
  isSinglet,
  isVNeck,
  torsoFit,
  genderFit,
  scoopScale = 1
) {
  const y = getTorsoBaseY(vNorm);
  const { rz } = computeTorsoRing(vNorm, isSinglet, torsoFit, genderFit);
  const chestContour =
    vNorm > 0.45 && vNorm < 0.85 ? 0.022 * Math.sin(((vNorm - 0.45) / 0.4) * Math.PI) : 0;
  const neckScoop = getTorsoNeckScoop(vNorm, 1, isVNeck, scoopScale);
  return new THREE.Vector3(0, y + neckScoop, rz + chestContour);
}

/**
 * Flush matte coil-zipper ribbon geometry hugging front chest & collar cleanly (zero stick/wire tubes).
 */
function createFrontContourZipGeometry(
  isQuarterZip,
  isSinglet,
  isVNeck,
  torsoFit,
  genderFit,
  collarRise = 0
) {
  const vStart = isQuarterZip ? 0.68 : 0.025;
  const vEnd = 0.996;
  const steps = 28;
  const halfW = 0.0074;
  const pts = [];

  for (let i = 0; i <= steps; i++) {
    const vNorm = vStart + (vEnd - vStart) * (i / steps);
    const pt = getTorsoFrontPoint(vNorm, isSinglet, isVNeck, torsoFit, genderFit, 1.0);
    pt.z += 0.0022;
    pts.push(pt);
  }
  if (collarRise > 0.004) {
    const midCol = getTorsoFrontPoint(0.996, isSinglet, isVNeck, torsoFit, genderFit, 0.72);
    const topCol = getTorsoFrontPoint(1.0, isSinglet, isVNeck, torsoFit, genderFit, 0.55);
    pts.push(new THREE.Vector3(0, midCol.y + collarRise * 0.45, midCol.z + 0.0045));
    pts.push(new THREE.Vector3(0, topCol.y + collarRise, topCol.z + 0.0048));
  }

  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const t = i / (pts.length - 1);
    positions.push(-halfW, p.y, p.z);
    positions.push(halfW, p.y, p.z);
    uvs.push(0, t);
    uvs.push(1, t);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, d);
    indices.push(a, d, c);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  const topPoint = pts[pts.length - 1].clone();
  return { geom, topPoint };
}

function createFlatZipperTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 64, 512);
  // Crisp center zipper coil teeth + matte edge topstitch
  ctx.fillStyle = '#27272a';
  ctx.fillRect(24, 0, 16, 512);
  ctx.fillStyle = '#3f3f46';
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(25, y, 14, 3);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(8, 512);
  ctx.moveTo(56, 0);
  ctx.lineTo(56, 512);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Flat woven textile drawcords draping neatly down from throat eyelets on hoodies.
 */
function createDrapedCordGeometry(sideSign, isSinglet, isVNeck, torsoFit, genderFit) {
  const anchorPt = getTorsoFrontPoint(0.935, isSinglet, isVNeck, torsoFit, genderFit);
  const segs = 10;
  const halfW = 0.0052;
  const length = 0.145;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = sideSign * (0.036 + 0.003 * Math.sin(t * Math.PI * 0.7));
    const y = anchorPt.y - t * length;
    const z = anchorPt.z + 0.011 + 0.008 * t;
    positions.push(x - halfW, y, z);
    positions.push(x + halfW, y, z);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, d, b);
    indices.push(a, c, d);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  const tipPoint = new THREE.Vector3(sideSign * 0.036, anchorPt.y - length, anchorPt.z + 0.019);
  return { geom, tipPoint };
}

/**
 * Full upright structured 3D hoodie crown with hollow arched face opening, rolled double brim,
 * and sealed zero-gap neck collar join (matches pro ghost-mannequin configurators).
 */
function createDrapedHoodGeometry(torsoFit = 'fleece', genderFit = 'Men') {
  const radSegs = 40;
  const uSegs = 22;
  const positions = [];
  const uvs = [];
  const indices = [];
  const neckBase = computeTorsoRing(0.985, false, torsoFit, genderFit);
  const brimExtra = 2;

  for (let iu = -brimExtra; iu <= uSegs; iu++) {
    const isBrim = iu < 0;
    const uNorm = isBrim ? 0 : iu / uSegs;

    for (let is = 0; is <= radSegs; is++) {
      const sNorm = -1 + (2 * is) / radSegs; // -1 = left throat, 0 = top crown, +1 = right throat
      const absS = Math.abs(sNorm);
      const neckWeight = Math.pow(absS, 3.2);

      // Exact sealed collar ring position at neck bottom (front throat -> shoulder -> back neck)
      const thetaNeck = (sNorm >= 0 ? 1 : -1) * Math.min(1, uNorm) * Math.PI;
      const xNeck = neckBase.rx * Math.sin(thetaNeck);
      const yNeck = 0.618 + getTorsoNeckScoop(0.985, Math.cos(thetaNeck), false);
      const zNeck = neckBase.rz * Math.cos(thetaNeck);

      // Upright arched hood profile from face opening (u=0) back to center spine seam (u=1)
      const xArch = 0.186 * Math.sin(sNorm * Math.PI * 0.88);
      const yArch = 0.742 + 0.228 * Math.cos(sNorm * Math.PI * 0.93);
      const zArch = 0.088 + 0.062 * Math.pow(absS, 2.2);

      const zBack = -0.162 - 0.038 * Math.sin((1 - absS) * Math.PI * 0.85);
      const sideSwell = (sNorm === 0 ? 0 : Math.sign(sNorm)) * 0.024 * Math.sin(uNorm * Math.PI) * (1 - absS * 0.6);

      let xDome = xArch * Math.cos(uNorm * Math.PI * 0.5) + sideSwell;
      let yDome = yArch * (1 - 0.025 * Math.pow(uNorm, 1.4));
      let zDome = zArch + (zBack - zArch) * Math.sin(uNorm * Math.PI * 0.5);

      // Rolled inner hood brim edge for realistic thick 2-layer hood lip
      if (isBrim) {
        const foldDepth = iu === -1 ? 0.008 : 0.022;
        const inset = iu === -1 ? 0.955 : 0.92;
        xDome *= inset;
        yDome = 0.742 + (yDome - 0.742) * inset;
        zDome -= foldDepth * (1 - neckWeight);
      }

      const x = xDome * (1 - neckWeight) + xNeck * neckWeight;
      const y = yDome * (1 - neckWeight) + yNeck * neckWeight;
      const z = zDome * (1 - neckWeight) + zNeck * neckWeight;

      positions.push(x, y, z);
      uvs.push((sNorm + 1) * 0.5, isBrim ? 0.01 : uNorm);
    }
  }

  const totalU = uSegs + brimExtra;
  for (let iu = 0; iu < totalU; iu++) {
    for (let is = 0; is < radSegs; is++) {
      const a = iu * (radSegs + 1) + is;
      const b = a + 1;
      const c = (iu + 1) * (radSegs + 1) + is;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Contoured 3D folded spread polo collar wrapping organically around neck onto upper chest.
 */
function createPoloSpreadCollarGeometry(isSinglet = false, torsoFit = 'standard', genderFit = 'Men') {
  const radSegs = 48;
  const rings = [
    { v: 0.96, dr: 0.002, dy: -0.004 },
    { v: 0.996, dr: 0.006, dy: 0.02 },
    { v: 0.996, dr: 0.014, dy: 0.03 },
    { v: 0.945, dr: 0.018, dy: 0.012 },
    { v: 0.892, dr: 0.012, dy: -0.014 },
  ];
  const positions = [];
  const indices = [];
  const thetaMin = 0.04 * Math.PI;
  const thetaMax = 1.96 * Math.PI;

  for (let ir = 0; ir < rings.length; ir++) {
    const ring = rings[ir];
    const { rx, rz } = computeTorsoRing(ring.v, isSinglet, torsoFit, genderFit);
    const baseY = getTorsoBaseY(ring.v);

    for (let ix = 0; ix <= radSegs; ix++) {
      const tx = ix / radSegs;
      const theta = thetaMin + (thetaMax - thetaMin) * tx;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const frontPoint = ir >= 3 && cosT > 0.35 ? Math.pow((cosT - 0.35) / 0.65, 1.25) : 0;
      const pointDrop = -0.028 * frontPoint;
      const scoop = getTorsoNeckScoop(ring.v, cosT, false, 1.0);

      positions.push(
        (rx + ring.dr) * sinT,
        baseY + scoop + ring.dy + pointDrop,
        (rz + ring.dr + (ir >= 3 ? 0.006 * frontPoint : 0)) * cosT
      );
    }
  }

  for (let ir = 0; ir < rings.length - 1; ir++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = ir * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (ir + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Flush curved flatlock raglan seam piping for Compression Rashguards & athletic cuts.
 */
function createCompressionSeamGeometry(side, torsoFit, genderFit) {
  const pts = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const vNorm = 0.96 - t * 0.28;
    const theta = side * (0.24 + Math.pow(t, 0.82) * 1.18);
    const { rx, rz } = computeTorsoRing(vNorm, false, torsoFit, genderFit);
    const baseY = getTorsoBaseY(vNorm);
    const chestContour =
      Math.cos(theta) > 0 && vNorm > 0.45 && vNorm < 0.85
        ? 0.022 * Math.sin(((vNorm - 0.45) / 0.4) * Math.PI) * Math.cos(theta)
        : 0;
    const scoop = getTorsoNeckScoop(vNorm, Math.cos(theta), false);
    pts.push(
      new THREE.Vector3(
        (rx + 0.0025) * Math.sin(theta),
        baseY + scoop,
        (rz + 0.0025) * Math.cos(theta) + chestContour
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 20, 0.0032, 6, false);
}

function computeLegCurveAtT(t, topR, midR, botR, kneeBendZ = 0, inwardX = 0) {
  let r;
  if (t < 0.48) {
    const k = t / 0.48;
    r = topR + (midR - topR) * Math.sin(k * Math.PI * 0.5);
  } else {
    const k = (t - 0.48) / 0.52;
    r = midR + (botR - midR) * Math.pow(k, 0.9);
  }
  const kneeCurveZ = kneeBendZ !== 0 ? Math.sin(t * Math.PI * 0.85) * kneeBendZ : 0;
  const ankleInX = inwardX !== 0 && t > 0.35 ? Math.pow((t - 0.35) / 0.65, 1.3) * inwardX : 0;
  return { r, kneeCurveZ, ankleInX };
}

/**
 * Contoured athletic shorts/track-pant leg geometry with natural stride/knee curve & fabric drape.
 */
function createTailoredLegGeometry(
  topR,
  midR,
  botR,
  legLen,
  kneeBendZ = 0,
  inwardX = 0,
  gatherWaist = false
) {
  const radSegs = 32;
  const lenSegs = 20;
  const positions = [];
  const indices = [];

  for (let iy = 0; iy <= lenSegs; iy++) {
    const t = iy / lenSegs;
    const y = -t * legLen;
    const { r, kneeCurveZ, ankleInX } = computeLegCurveAtT(
      t,
      topR,
      midR,
      botR,
      kneeBendZ,
      inwardX
    );

    for (let ix = 0; ix <= radSegs; ix++) {
      const theta = (ix / radSegs) * Math.PI * 2;
      const drapePleat = gatherWaist
        ? 0.0048 * Math.sin(theta * 8) * (1 - t * 0.55)
        : kneeBendZ !== 0 && t > 0.32 && t < 0.72
        ? 0.0025 * Math.sin((t - 0.32) * 28)
        : 0;
      const rr = r + drapePleat;
      positions.push(
        ankleInX + rr * Math.sin(theta),
        y,
        rr * 0.84 * Math.cos(theta) + kneeCurveZ
      );
    }
  }

  for (let iy = 0; iy < lenSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createKangarooPocketTexture(primaryColor, isSplitZip = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = primaryColor;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle topstitch seam lines & pocket entrance fold shading
  const lum = getLuminance(primaryColor);
  ctx.strokeStyle = lum > 0.68 ? 'rgba(15,23,42,0.22)' : 'rgba(0,0,0,0.34)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(10, 10, 492, 236);
  ctx.setLineDash([]);

  // Slant hand-entry pocket lips on left & right sides
  if (!isSplitZip) {
    const gradL = ctx.createLinearGradient(0, 0, 42, 0);
    gradL.addColorStop(0, 'rgba(0,0,0,0.28)');
    gradL.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradL;
    ctx.fillRect(0, 0, 42, 256);
    const gradR = ctx.createLinearGradient(470, 0, 512, 0);
    gradR.addColorStop(0, 'rgba(0,0,0,0)');
    gradR.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = gradR;
    ctx.fillRect(470, 0, 42, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCurvedPocketGeometry(
  thetaStartBot,
  thetaStartTop,
  thetaEndBot,
  thetaEndTop,
  isSinglet,
  torsoFit,
  genderFit,
  liftAmt = 0.0055
) {
  const radSegs = 14;
  const hSegs = 8;
  const vBot = 0.056;
  const vTop = 0.256;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= hSegs; iy++) {
    const ty = iy / hSegs;
    const vNorm = vBot + (vTop - vBot) * ty;
    const y = -0.74 + vNorm * 1.44;
    const { rx, rz } = computeTorsoRing(vNorm, isSinglet, torsoFit, genderFit);
    const tStart = thetaStartBot + (thetaStartTop - thetaStartBot) * ty;
    const tEnd = thetaEndBot + (thetaEndTop - thetaEndBot) * ty;
    const lift = iy === 0 || iy === hSegs ? liftAmt * 0.35 : liftAmt;

    for (let ix = 0; ix <= radSegs; ix++) {
      const tx = ix / radSegs;
      const theta = tStart + (tEnd - tStart) * tx;
      const edgeDrop = ix === 0 || ix === radSegs ? liftAmt * 0.45 : lift;
      positions.push((rx + edgeDrop) * Math.sin(theta), y, (rz + edgeDrop) * Math.cos(theta));
      uvs.push(tx, 1 - ty);
    }
  }

  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createTaperedSideStripeGeometry(
  side,
  topR,
  midR,
  botR,
  legLen,
  kneeBendZ = 0,
  inwardX = 0
) {
  const lenSegs = 20;
  const arcSegs = 4;
  const positions = [];
  const uvs = [];
  const indices = [];
  const centerTheta = side > 0 ? Math.PI / 2 : -Math.PI / 2;
  const halfSpan = 0.14;

  for (let iy = 0; iy <= lenSegs; iy++) {
    const t = iy / lenSegs;
    const y = -t * legLen;
    const { r: baseR, kneeCurveZ, ankleInX } = computeLegCurveAtT(
      t,
      topR,
      midR,
      botR,
      kneeBendZ,
      inwardX
    );
    const r = baseR + 0.003;

    for (let ix = 0; ix <= arcSegs; ix++) {
      const tx = ix / arcSegs;
      const theta = centerTheta - halfSpan + tx * halfSpan * 2;
      positions.push(
        ankleInX + r * Math.sin(theta),
        y,
        r * 0.84 * Math.cos(theta) + kneeCurveZ
      );
      uvs.push(tx, 1 - t);
    }
  }

  for (let iy = 0; iy < lenSegs; iy++) {
    for (let ix = 0; ix < arcSegs; ix++) {
      const a = iy * (arcSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (arcSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Contoured 3D athletic crew sock geometry (ribbed cuff, calf taper, heel cup, instep, toe dome).
 */
function createAthleticSockGeometry(radiusScale = 1.0, includeCuffRoll = true) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.56, -0.045),
    new THREE.Vector3(0, 0.28, -0.05),
    new THREE.Vector3(0, -0.04, -0.035),
    new THREE.Vector3(0, -0.225, -0.015),
    new THREE.Vector3(0, -0.268, 0.125),
    new THREE.Vector3(0, -0.275, 0.295),
  ]);
  const lenSegs = 40;
  const radSegs = 32;
  const positions = [];
  const uvs = [];
  const indices = [];
  const sideVec = new THREE.Vector3(1, 0, 0);

  if (includeCuffRoll) {
    const topCenter = curve.getPoint(0);
    const rollRings = [
      { dy: 0.022, r: 0.088 },
      { dy: 0.002, r: 0.095 },
    ];
    rollRings.forEach((rr) => {
      for (let ix = 0; ix <= radSegs; ix++) {
        const u = ix / radSegs;
        const theta = u * Math.PI * 2;
        positions.push(
          topCenter.x + rr.r * Math.sin(theta),
          topCenter.y + rr.dy,
          topCenter.z + rr.r * 0.94 * Math.cos(theta)
        );
        uvs.push(u, 0.99);
      }
    });
  }

  for (let iy = 0; iy <= lenSegs; iy++) {
    const t = iy / lenSegs;
    const center = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    const frontVec = new THREE.Vector3().crossVectors(tan, sideVec).normalize();

    let rx = 0.098;
    let rf = 0.094;
    if (t < 0.48) {
      const k = t / 0.48;
      rx = 0.098 - k * 0.024;
      rf = 0.094 - k * 0.016;
    } else if (t < 0.88) {
      const k = (t - 0.48) / 0.4;
      rx = 0.074 + 0.004 * Math.sin(k * Math.PI);
      rf = 0.078 - k * 0.014;
    } else {
      const k = (t - 0.88) / 0.12;
      const dome = Math.cos(k * Math.PI * 0.492);
      rx = Math.max(0.008, 0.074 * dome);
      rf = Math.max(0.008, 0.064 * dome);
    }

    const cuffRib = t < 0.14 ? 0.0022 * Math.sin(t * 210) : 0;
    const heelPocket =
      t > 0.48 && t < 0.72 ? 0.036 * Math.sin(((t - 0.48) / 0.24) * Math.PI) : 0;

    for (let ix = 0; ix <= radSegs; ix++) {
      const u = ix / radSegs;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const heelShift = cosT < 0 ? heelPocket * Math.abs(cosT) : 0;
      const px = center.x + (rx + cuffRib) * radiusScale * sinT * sideVec.x;
      const py =
        center.y +
        (rx + cuffRib) * radiusScale * sinT * sideVec.y +
        ((rf + cuffRib) * radiusScale * cosT - heelShift) * frontVec.y;
      const pz =
        center.z +
        (rx + cuffRib) * radiusScale * sinT * sideVec.z +
        ((rf + cuffRib) * radiusScale * cosT - heelShift) * frontVec.z;
      positions.push(px, py, pz);
      uvs.push(u, 1 - t);
    }
  }

  const totalRings = lenSegs + (includeCuffRoll ? 2 : 0);
  for (let iy = 0; iy < totalRings; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (radSegs + 1) + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Custom sublimated athletic crew sock canvas texture (rib cuff, pattern body, contrast heel & toe cap).
 */
function createSockTexture(config) {
  const {
    primaryColor = '#1D4ED8',
    accentColor = '#0F172A',
    textColor = 'auto',
    pattern = 'Lightning Bolt',
    teamName = '',
  } = config;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = primaryColor;
  ctx.fillRect(0, 0, 512, 512);

  const lum = getLuminance(primaryColor);
  ctx.fillStyle = lum > 0.68 ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.05)';
  for (let y = 0; y < 512; y += 5) {
    for (let x = (y % 10 === 0 ? 0 : 2); x < 512; x += 5) {
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Pattern across leg shaft & forefoot
  ctx.fillStyle = accentColor;
  if (pattern === 'Horizontal Hoops') {
    [100, 145, 190].forEach((hy) => ctx.fillRect(0, hy, 512, 22));
  } else if (pattern === 'Vertical Stripes' || pattern === 'Side Mesh Panels') {
    [118, 150, 344, 376].forEach((sx) => ctx.fillRect(sx, 58, 16, 372));
  } else if (pattern === 'Gradient Fade') {
    const grad = ctx.createLinearGradient(0, 60, 0, 440);
    grad.addColorStop(0, primaryColor);
    grad.addColorStop(1, accentColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 60, 512, 380);
  } else if (pattern === 'Solid Pro') {
    ctx.fillRect(0, 56, 512, 10);
  } else {
    // Dynamic angular athletic bolt/chevron graphic down shin & instep
    const drawBolt = (cx) => {
      ctx.beginPath();
      ctx.moveTo(cx - 26, 72);
      ctx.lineTo(cx + 32, 168);
      ctx.lineTo(cx + 2, 178);
      ctx.lineTo(cx + 46, 315);
      ctx.lineTo(cx - 2, 245);
      ctx.lineTo(cx - 32, 255);
      ctx.closePath();
      ctx.fill();
    };
    ctx.globalAlpha = 0.88;
    drawBolt(64);
    drawBolt(448);
    ctx.globalAlpha = 1;
  }

  // Contrast heel pocket & cushioned dark toe cap
  const darkToeHex = lum > 0.45 ? accentColor : '#111111';
  ctx.fillStyle = darkToeHex;
  ctx.fillRect(205, 250, 102, 85); // Heel
  ctx.fillRect(0, 428, 512, 84); // Toe cap

  // Ribbed top cuff band (top y = 0..56)
  ctx.fillStyle = lum > 0.68 ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.22)';
  for (let x = 0; x < 512; x += 6) {
    ctx.fillRect(x, 0, 2, 56);
  }
  const labelFill =
    textColor && textColor !== 'auto'
      ? textColor
      : getReadableTextColor(primaryColor, accentColor);
  const cuffWord = (teamName?.trim().toUpperCase().slice(0, 12) || 'SPIZED PRO');
  ctx.fillStyle = labelFill;
  ctx.font = '800 18px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cuffWord, 256, 28);
  // Also visible front shin seam (u=0 -> x=0/512)
  ctx.fillText(cuffWord, 0, 28);
  ctx.fillText(cuffWord, 512, 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSculptedLimbGeometry(topR, midMuscleR, botR, len, backBulge = 0) {
  const g = new THREE.CylinderGeometry(1, 1, len, 24, 14);
  g.translate(0, -len / 2, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, -y / len));
    const muscleBell = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const baseR = topR + (botR - topR) * t;
    const r = baseR + (midMuscleR - baseR) * muscleBell * 0.85;
    const calfBack = backBulge > 0 && z < 0 ? -backBulge * muscleBell * Math.abs(z) : 0;
    pos.setXYZ(i, x * r, y, z * r * 0.9 + calfBack);
  }
  g.computeVertexNormals();
  return g;
}

function createSculptedHeadGeometry() {
  const g = new THREE.SphereGeometry(0.146, 30, 22);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    y *= 1.15;
    if (y < 0) {
      const tJaw = Math.min(1, Math.abs(y) / 0.168);
      x *= 1 - 0.27 * Math.pow(tJaw, 1.35);
      if (z < 0) {
        z *= 1 - 0.22 * tJaw;
      } else {
        z += 0.012 * Math.sin(tJaw * Math.PI * 0.85);
      }
    } else {
      x *= 0.93;
      z *= 1.02;
    }
    if (z > 0.06 && y > -0.05 && y < 0.05) {
      const noseW = Math.exp(-x * x * 1600) * Math.exp(-(y + 0.005) * (y + 0.005) * 700);
      z += 0.016 * noseW;
    }
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * Builds neatly proportioned 3D garment meshes with raycastable torsoMesh tag.
 */
export function buildGarment3DGroup(config, onAsyncTextureUpdate) {
  const {
    apparelType = 'Match Jersey',
    sleeveStyle = '',
    genderFit = 'Men',
    tryOnMode = 'garment',
    skinTone = '#A87152',
    primaryColor = '#0F2942',
    accentColor = '#E11D48',
    collarStyle = 'Crew Neck',
    pattern = 'Solid Pro',
    sleeveTrim = true,
    flagBadge = 'None',
    logoDataUrl = '',
    logoPlacement = 'Left Chest',
  } = config;

  const isAvatarTryOn = tryOnMode === 'avatar';

  const group = new THREE.Group();
  const disposables = [];
  const normalTex = getFabricNormalTexture();

  const isPulloverHoodie = apparelType === 'Training Hoodie';
  const isZipHoodie = apparelType === 'Zipper Hoodie';
  const isSleevelessHoodie = apparelType === 'Sleeveless Hoodie';
  const isHoodie = isPulloverHoodie || isZipHoodie || isSleevelessHoodie;
  const isVest = apparelType === 'Coach Wind Vest';
  const isGK = apparelType === 'Goalkeeper Padded Jersey';
  const isCropTop = apparelType === 'Athletic Crop Top';
  const isTrackJacket = apparelType === 'Track Jacket';
  const isQuarterZip = apparelType === 'Quarter-Zip Top';
  const isSweatshirt = apparelType === 'Crewneck Sweatshirt';
  const isTracksuit = apparelType === 'Tracksuit';
  const isPolo = apparelType === 'Polo Match Shirt';
  const isCompression = apparelType === 'Compression Rashguard';
  const isTrainingBib = apparelType === 'Training Bib';
  const isShortsOnly = apparelType === 'Match Shorts';
  const isTrackPantsOnly = apparelType === 'Track Pants';
  const isTightsOnly = apparelType === 'Compression Tights';
  const isSkortOnly = apparelType === 'Sports Skort';
  const isSocksOnly = apparelType === 'Athletic Socks';
  const isFullKit = apparelType === 'Full Jersey Kit';
  const hasFullZip = isTracksuit || isTrackJacket || isZipHoodie || isVest;
  const torsoFit =
    isCompression || isTightsOnly
      ? 'compression'
      : isHoodie || isSweatshirt || isTrackJacket || isTracksuit || isQuarterZip || isVest
      ? 'fleece'
      : 'standard';

  const resolvedSleeve =
    sleeveStyle ||
    (apparelType === 'Sleeveless Singlet' || isTrainingBib || isSleevelessHoodie || isVest
      ? 'Sleeveless'
      : isHoodie || isTracksuit || isTrackJacket || isSweatshirt || isCompression || isQuarterZip || isGK
      ? 'Full Sleeve'
      : 'Half Sleeve');

  const isSinglet = resolvedSleeve === 'Sleeveless';
  const isThreeQuarter = resolvedSleeve === 'Three-Quarter';
  const isLongSleeve = resolvedSleeve === 'Full Sleeve';
  const isVNeck =
    collarStyle === 'V-Neck' &&
    !isHoodie &&
    !isTrackJacket &&
    !isTracksuit &&
    !isQuarterZip &&
    !isPolo &&
    !isVest;
  const resolvedCollar = isPolo
    ? 'Polo Collar'
    : (isTrackJacket || isTracksuit || isQuarterZip || isVest) && collarStyle === 'Crew Neck'
    ? 'Mandarin Collar'
    : collarStyle;

  const sleeveColor = pattern === 'Contrast Sleeves' ? accentColor : primaryColor;

  const baseRough = torsoFit === 'compression' ? 0.62 : torsoFit === 'fleece' ? 0.88 : 0.78;
  const baseSheen = torsoFit === 'compression' ? 0.34 : torsoFit === 'fleece' ? 0.14 : 0.28;
  const normalStrength = torsoFit === 'fleece' ? 0.52 : torsoFit === 'compression' ? 0.28 : 0.42;

  const makeFabricMat = (hexColor, roughness = baseRough, sheen = baseSheen) => {
    const col = new THREE.Color(hexColor);
    return new THREE.MeshPhysicalMaterial({
      color: col,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(normalStrength, normalStrength),
      roughness,
      metalness: 0.015,
      sheen,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffffff).lerp(col, 0.45),
    });
  };

  const primaryMat = makeFabricMat(primaryColor);
  const accentMat = makeFabricMat(accentColor, Math.max(0.58, baseRough - 0.08), 0.32);
  const sleeveTex = createSleeveTexture(config);
  const sleeveMat = new THREE.MeshPhysicalMaterial({
    map: sleeveTex,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(normalStrength, normalStrength),
    roughness: baseRough,
    metalness: 0.015,
    sheen: baseSheen,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xffffff).lerp(new THREE.Color(sleeveColor), 0.45),
  });
  disposables.push(sleeveTex);
  const innerShadowMat = new THREE.MeshStandardMaterial({
    color: 0x141519,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.45,
    metalness: 0.18,
  });
  const skinCol = new THREE.Color(skinTone);
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinCol,
    roughness: 0.56,
    metalness: 0.01,
    sheen: 0.14,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color(0xffffff).lerp(skinCol, 0.65),
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.85,
    metalness: 0.04,
  });
  const mannequinShortMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.82,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.05,
  });
  disposables.push(
    primaryMat,
    accentMat,
    sleeveMat,
    innerShadowMat,
    darkTrimMat,
    skinMat,
    hairMat,
    mannequinShortMat,
    shoeMat
  );

  const buildTop = (offsetY = 0, scale = 1) => {
    const topGroup = new THREE.Group();
    topGroup.position.y = offsetY;
    topGroup.scale.setScalar(scale);

    // 1. Sleek Tailored Torso Mesh
    const texture = createGarmentTexture(config, onAsyncTextureUpdate);
    const torsoMat = new THREE.MeshPhysicalMaterial({
      map: texture,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(normalStrength, normalStrength),
      roughness: baseRough,
      metalness: 0.015,
      sheen: baseSheen,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffffff).lerp(new THREE.Color(primaryColor), 0.45),
      side: THREE.FrontSide,
    });
    const torsoGeom = createTailoredTorsoGeometry(
      isSinglet,
      isVNeck,
      torsoFit,
      genderFit,
      isTrainingBib,
      { isCropTop, isQuiltedVest: isVest }
    );
    const torsoMesh = new THREE.Mesh(torsoGeom, torsoMat);
    torsoMesh.name = 'spized-torso';
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    topGroup.add(torsoMesh);
    disposables.push(texture, torsoMat, torsoGeom);

    // 2. Tailored Interior Garment Lining (Seamless Inside Dress Fabric + Printed Neck Care Label)
    const innerColHex =
      torsoFit === 'fleece' || isCompression
        ? `#${new THREE.Color(primaryColor).lerp(new THREE.Color(0x0f172a), 0.58).getHexString()}`
        : '#cbd5e1';
    const innerTorsoMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(innerColHex),
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.BackSide,
    });
    const innerTorsoMesh = new THREE.Mesh(torsoGeom, innerTorsoMat);
    innerTorsoMesh.scale.set(0.992, 0.999, 0.992);
    innerTorsoMesh.receiveShadow = true;
    topGroup.add(innerTorsoMesh);

    const isZipOrHoodCollar = isHoodie || hasFullZip || isQuarterZip;
    if (!isAvatarTryOn) {
      const neckWallGeom = createNeckInteriorWallGeometry(isSinglet, isVNeck, torsoFit, genderFit);
      const neckLiningTex = !isZipOrHoodCollar ? createNeckLiningTexture(innerColHex) : null;
      const neckLiningMat = neckLiningTex
        ? new THREE.MeshStandardMaterial({
            map: neckLiningTex,
            roughness: 0.88,
            metalness: 0.0,
            side: THREE.DoubleSide,
          })
        : new THREE.MeshStandardMaterial({
            color: new THREE.Color(innerColHex),
            roughness: 0.9,
            metalness: 0.0,
            side: THREE.DoubleSide,
          });
      const neckWall = new THREE.Mesh(neckWallGeom, neckLiningMat);
      topGroup.add(neckWall);
      disposables.push(neckWallGeom, neckLiningMat);
      if (neckLiningTex) disposables.push(neckLiningTex);
    }
    disposables.push(innerTorsoMat);

    const addSculptedHand = (parent, handY, side, slFactor, handZ = 0, handX = 0) => {
      const handGroup = new THREE.Group();
      handGroup.position.set(handX, handY, handZ);
      handGroup.rotation.y = side * 0.16;
      handGroup.rotation.z = side * -0.04;

      const palmGeom = createSculptedPalmGeometry(slFactor, side);
      const palmMesh = new THREE.Mesh(palmGeom, skinMat);
      palmMesh.castShadow = true;
      handGroup.add(palmMesh);
      disposables.push(palmGeom);

      const fingerSpecs = [
        { z: 0.021, len: 0.038, rBase: 0.0072, rTip: 0.0054, y: -0.037, rx: -0.04, curl: 0.01 },
        { z: 0.007, len: 0.043, rBase: 0.0075, rTip: 0.0056, y: -0.039, rx: 0.0, curl: 0.011 },
        { z: -0.007, len: 0.04, rBase: 0.0072, rTip: 0.0054, y: -0.038, rx: 0.03, curl: 0.011 },
        { z: -0.021, len: 0.032, rBase: 0.0064, rTip: 0.0048, y: -0.035, rx: 0.06, curl: 0.009 },
      ];
      fingerSpecs.forEach((f) => {
        const fGeom = createCurvedFingerGeometry(
          f.rBase * slFactor,
          f.rTip * slFactor,
          f.len * slFactor,
          f.curl * slFactor,
          side
        );
        const fMesh = new THREE.Mesh(fGeom, skinMat);
        fMesh.position.set(side * -0.002 * slFactor, f.y * slFactor, f.z * slFactor);
        fMesh.rotation.x = f.rx;
        fMesh.castShadow = true;
        handGroup.add(fMesh);
        disposables.push(fGeom);
      });

      const thumbGeom = createCurvedFingerGeometry(
        0.0088 * slFactor,
        0.0065 * slFactor,
        0.034 * slFactor,
        0.006 * slFactor,
        side
      );
      const thumbMesh = new THREE.Mesh(thumbGeom, skinMat);
      thumbMesh.position.set(side * -0.003 * slFactor, -0.011 * slFactor, 0.027 * slFactor);
      thumbMesh.rotation.x = -0.3;
      thumbMesh.rotation.z = side * -0.05;
      thumbMesh.castShadow = true;
      handGroup.add(thumbMesh);

      parent.add(handGroup);
      disposables.push(thumbGeom);
    };

    // 3. Direct-Space Anatomical Garment Sleeves + Interior Sleeve Liner (Compact Pro Ratios)
    const isWomen = genderFit === 'Women';
    if (!isSinglet) {
      const slFactor = isWomen ? 0.9 : 1.0;
      const sleeveLen =
        (isLongSleeve
          ? 0.78
          : isThreeQuarter
          ? 0.49
          : isCompression
          ? 0.21
          : 0.25) * slFactor;
      const sleeveTopR =
        (isLongSleeve ? 0.096 : isThreeQuarter ? 0.098 : isCompression ? 0.094 : 0.1) * slFactor;
      const sleeveBotR =
        (isLongSleeve ? 0.056 : isThreeQuarter ? 0.068 : isCompression ? 0.074 : 0.076) * slFactor;
      const elbowBendZ = isLongSleeve ? 0.044 * slFactor : isThreeQuarter ? 0.018 * slFactor : 0;
      const cuffHeight = torsoFit === 'fleece' ? 0.054 : sleeveTrim ? 0.018 : 0.014;
      const fitScaleX =
        (torsoFit === 'compression' ? 0.91 : torsoFit === 'fleece' ? 1.04 : 1.0) *
        (isWomen ? 0.94 : 1.0);
      const endReach = sleeveLen < 0.6 ? (sleeveLen < 0.36 ? 0.506 : 0.532) : 0.586;
      const axisTilt = Math.atan2((endReach - 0.418) * fitScaleX, sleeveLen) * 0.9;
      const cuffGeom = new THREE.CylinderGeometry(
        sleeveBotR + 0.002,
        sleeveBotR + (torsoFit === 'fleece' ? -0.003 : 0.002),
        cuffHeight,
        32,
        1,
        true
      );
      const innerSleeveMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(innerColHex),
        roughness: 0.9,
        metalness: 0.0,
        side: THREE.BackSide,
      });
      disposables.push(cuffGeom, innerSleeveMat);

      [-1, 1].forEach((side) => {
        const sleeveGeom = createAnatomicalSleeveGeometry(
          side,
          torsoFit,
          genderFit,
          sleeveTopR,
          sleeveBotR,
          sleeveLen,
          elbowBendZ,
          torsoFit === 'fleece',
          1.0,
          true
        );
        const innerSleeveGeom = createAnatomicalSleeveGeometry(
          side,
          torsoFit,
          genderFit,
          sleeveTopR,
          sleeveBotR,
          sleeveLen,
          elbowBendZ,
          torsoFit === 'fleece',
          0.955,
          false
        );
        disposables.push(sleeveGeom, innerSleeveGeom);

        const sleeveMesh = new THREE.Mesh(sleeveGeom, sleeveMat);
        sleeveMesh.castShadow = true;
        sleeveMesh.receiveShadow = true;
        topGroup.add(sleeveMesh);

        const innerSleeveMesh = new THREE.Mesh(innerSleeveGeom, innerSleeveMat);
        innerSleeveMesh.receiveShadow = true;
        topGroup.add(innerSleeveMesh);

        const endPos = getSleeveCenterAtT(
          1,
          side,
          torsoFit,
          genderFit,
          sleeveLen,
          elbowBendZ
        );
        const isOuterwearCut =
          isHoodie || isSweatshirt || isTrackJacket || isTracksuit || isQuarterZip || isPolo;
        const cuffTilt = elbowBendZ > 0 ? -0.1 : 0;
        const cuffMat = sleeveTrim && !isOuterwearCut ? accentMat : sleeveMat;
        const cuffMesh = new THREE.Mesh(cuffGeom, cuffMat);
        cuffMesh.position.set(
          endPos.centerX - side * Math.sin(axisTilt) * (cuffHeight * 0.45),
          endPos.centerY + Math.cos(axisTilt) * (cuffHeight * 0.45),
          endPos.centerZ
        );
        cuffMesh.rotation.set(cuffTilt, 0, side * axisTilt);
        cuffMesh.scale.set(1, 1, 0.86);
        topGroup.add(cuffMesh);

        // Segmented cushioned elbow pads for Goalkeeper Padded Jersey
        if (isGK && sleeveLen > 0.44) {
          const padMat = makeFabricMat(accentColor, 0.65, 0.25);
          const padGeom = new THREE.CapsuleGeometry(0.015, 0.044, 6, 10);
          [0.44, 0.56, 0.68].forEach((ptT) => {
            const pPos = getSleeveCenterAtT(ptT, side, torsoFit, genderFit, sleeveLen, elbowBendZ);
            const pR = sleeveTopR + (sleeveBotR - sleeveTopR) * Math.pow(ptT, 0.82);
            const pad = new THREE.Mesh(padGeom, padMat);
            pad.position.set(pPos.centerX + side * (pR * 0.9), pPos.centerY, pPos.centerZ - pR * 0.25);
            pad.rotation.z = side * (axisTilt + 0.12);
            pad.rotation.x = 0.28;
            pad.scale.set(0.6, 1, 1.35);
            pad.castShadow = true;
            topGroup.add(pad);
          });
          disposables.push(padMat, padGeom);
        }

        if (side === -1 && (flagBadge === 'Right Sleeve' || (logoDataUrl && logoPlacement === 'Right Sleeve'))) {
          const midPos = getSleeveCenterAtT(
            0.46,
            side,
            torsoFit,
            genderFit,
            sleeveLen,
            elbowBendZ
          );
          const badgeMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.45,
          });
          const badgeGeom =
            flagBadge === 'Right Sleeve' && !(logoDataUrl && logoPlacement === 'Right Sleeve')
              ? new THREE.PlaneGeometry(0.088, 0.058)
              : new THREE.CircleGeometry(0.048, 20);

          if (logoDataUrl && logoPlacement === 'Right Sleeve') {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              const c = document.createElement('canvas');
              c.width = 128;
              c.height = 128;
              c.getContext('2d').drawImage(img, 0, 0, 128, 128);
              const t = new THREE.CanvasTexture(c);
              t.colorSpace = THREE.SRGBColorSpace;
              badgeMat.map = t;
              badgeMat.needsUpdate = true;
              disposables.push(t);
              if (onAsyncTextureUpdate) onAsyncTextureUpdate();
            };
            img.src = logoDataUrl;
          } else {
            const c = document.createElement('canvas');
            c.width = 120;
            c.height = 80;
            drawIndianFlagBadge(c.getContext('2d'), 2, 2, 116, 76);
            const t = new THREE.CanvasTexture(c);
            t.colorSpace = THREE.SRGBColorSpace;
            badgeMat.map = t;
            disposables.push(t);
          }

          const badge = new THREE.Mesh(badgeGeom, badgeMat);
          badge.position.set(midPos.centerX - sleeveTopR * 0.94, midPos.centerY, midPos.centerZ + 0.012);
          badge.rotation.y = -Math.PI / 2;
          topGroup.add(badge);
          disposables.push(badgeMat, badgeGeom);
        }

        // Anatomical bent-elbow bare arms & proportional sculpted hands during 3D Athlete Model Try-On
        if (isAvatarTryOn) {
          const elbowT = Math.min(0.55, 0.42 / sleeveLen);
          const elbowWorld = getSleeveCenterAtT(
            Math.max(0.48, elbowT),
            side,
            torsoFit,
            genderFit,
            Math.max(sleeveLen, 0.42),
            elbowBendZ
          );
          if (isLongSleeve) {
            const wristGeom = createSculptedLimbGeometry(
              0.042 * slFactor,
              0.04 * slFactor,
              0.036 * slFactor,
              0.048 * slFactor
            );
            const wristMesh = new THREE.Mesh(wristGeom, skinMat);
            wristMesh.position.set(endPos.centerX, endPos.centerY + 0.012, endPos.centerZ);
            wristMesh.rotation.x = -0.1;
            topGroup.add(wristMesh);
            addSculptedHand(
              topGroup,
              endPos.centerY - 0.026 * slFactor,
              side,
              slFactor,
              endPos.centerZ + 0.004,
              endPos.centerX
            );
            disposables.push(wristGeom);
          } else {
            const elbowPivot = new THREE.Group();
            const armStartPos = getSleeveCenterAtT(
              0.92,
              side,
              torsoFit,
              genderFit,
              sleeveLen,
              elbowBendZ
            );
            const elbowPos =
              sleeveLen < 0.36 * slFactor
                ? {
                    centerX: armStartPos.centerX + side * 0.028,
                    centerY: -0.05 * slFactor,
                    centerZ: 0.004,
                  }
                : armStartPos;

            elbowPivot.position.set(elbowPos.centerX, elbowPos.centerY, elbowPos.centerZ);
            elbowPivot.rotation.z = side * 0.04;
            elbowPivot.rotation.x = isThreeQuarter ? -0.1 : -0.15;

            if (sleeveLen < 0.36 * slFactor) {
              const upperSkinLen = Math.max(0.08, armStartPos.centerY - elbowPos.centerY + 0.02);
              const upperSkinGeom = createSculptedLimbGeometry(
                Math.min(sleeveBotR * 0.84, 0.072 * slFactor),
                0.075 * slFactor,
                0.056 * slFactor,
                upperSkinLen
              );
              const upperSkinMesh = new THREE.Mesh(upperSkinGeom, skinMat);
              upperSkinMesh.position.set(armStartPos.centerX, armStartPos.centerY + 0.01, armStartPos.centerZ);
              upperSkinMesh.rotation.z = Math.atan2(
                elbowPos.centerX - armStartPos.centerX,
                armStartPos.centerY - elbowPos.centerY
              );
              upperSkinMesh.castShadow = true;
              topGroup.add(upperSkinMesh);

              const elbowCapGeom = new THREE.SphereGeometry(0.054 * slFactor, 18, 14);
              const elbowCapMesh = new THREE.Mesh(elbowCapGeom, skinMat);
              elbowCapMesh.scale.set(0.96, 1, 0.9);
              elbowPivot.add(elbowCapMesh);
              disposables.push(upperSkinGeom, elbowCapGeom);
            }

            const forearmLen = Math.max(0.24, (isThreeQuarter ? 0.26 : 0.33) * slFactor);
            const foreTopR = sleeveLen < 0.36 * slFactor ? 0.054 * slFactor : Math.min(sleeveBotR * 0.78, 0.054 * slFactor);
            const forearmGeom = createSculptedLimbGeometry(
              foreTopR,
              foreTopR * 1.1,
              0.038 * slFactor,
              forearmLen
            );
            const forearmMesh = new THREE.Mesh(forearmGeom, skinMat);
            forearmMesh.position.y = 0.01;
            forearmMesh.castShadow = true;
            elbowPivot.add(forearmMesh);

            addSculptedHand(elbowPivot, -forearmLen + 0.008 * slFactor, side, slFactor);
            topGroup.add(elbowPivot);
            disposables.push(forearmGeom);
          }
        }
      });
    } else if (isAvatarTryOn) {
      // Bare shoulders, sculpted bicep, bent elbow, forearm & compact natural hands for Sleeveless Singlet / Bib
      const armAnchorX = genderFit === 'Women' ? 0.338 : 0.362;
      const slFactor = genderFit === 'Women' ? 0.9 : 1.0;
      const upperArmLen = 0.37 * slFactor;
      const forearmLen = 0.33 * slFactor;
      const upperArmGeom = createSculptedLimbGeometry(0.074 * slFactor, 0.08 * slFactor, 0.054 * slFactor, upperArmLen);
      const shoulderJointGeom = new THREE.SphereGeometry(0.08 * slFactor, 22, 16);
      const elbowCapGeom = new THREE.SphereGeometry(0.054 * slFactor, 18, 14);
      const forearmGeom = createSculptedLimbGeometry(0.054 * slFactor, 0.058 * slFactor, 0.038 * slFactor, forearmLen);
      disposables.push(upperArmGeom, shoulderJointGeom, elbowCapGeom, forearmGeom);

      [-1, 1].forEach((side) => {
        const armPivot = new THREE.Group();
        armPivot.position.set(side * armAnchorX, 0.368, 0.004);
        armPivot.rotation.z = side * 0.27;
        armPivot.rotation.x = 0.03;

        const shoulderJoint = new THREE.Mesh(shoulderJointGeom, skinMat);
        shoulderJoint.scale.set(0.96, 1.02, 0.9);
        armPivot.add(shoulderJoint);

        const upperMesh = new THREE.Mesh(upperArmGeom, skinMat);
        upperMesh.castShadow = true;
        armPivot.add(upperMesh);

        const elbowPivot = new THREE.Group();
        elbowPivot.position.set(0, -upperArmLen, 0);
        elbowPivot.rotation.z = side * -0.22;
        elbowPivot.rotation.x = -0.17;

        const elbowCap = new THREE.Mesh(elbowCapGeom, skinMat);
        elbowCap.scale.set(0.96, 1, 0.9);
        elbowPivot.add(elbowCap);

        const foreMesh = new THREE.Mesh(forearmGeom, skinMat);
        foreMesh.castShadow = true;
        elbowPivot.add(foreMesh);

        addSculptedHand(elbowPivot, -forearmLen + 0.008 * slFactor, side, slFactor);
        armPivot.add(elbowPivot);
        topGroup.add(armPivot);
      });
    }

    // Neck + sculpted jawline head, ears & cropped athletic hair in 3D Athlete Model
    if (isAvatarTryOn) {
      // Deep clavicle-to-jaw neck base (reaches down to y=0.415 so ZERO cap/gap appears below chin on V-neck/Crew/Track!)
      const neckPts = [
        new THREE.Vector2(0.195, 0.0),
        new THREE.Vector2(0.165, 0.085),
        new THREE.Vector2(0.112, 0.165),
        new THREE.Vector2(0.092, 0.245),
        new THREE.Vector2(0.088, 0.345),
      ];
      const neckSkinGeom = new THREE.LatheGeometry(neckPts, 28);
      const neckSkinMesh = new THREE.Mesh(neckSkinGeom, skinMat);
      neckSkinMesh.position.set(0, 0.415, 0.004);
      neckSkinMesh.scale.set(1.0, 1, 0.94);
      topGroup.add(neckSkinMesh);

      if (isCropTop) {
        // Sculpted bare midriff waist bridging cropped hem cleanly down to shorts/tights
        const midriffPts = [
          new THREE.Vector2(0.325, 0.0),
          new THREE.Vector2(0.305, 0.2),
          new THREE.Vector2(0.32, 0.42),
        ];
        const midriffGeom = new THREE.LatheGeometry(midriffPts, 32);
        const midriffMesh = new THREE.Mesh(midriffGeom, skinMat);
        midriffMesh.position.set(0, -0.74, 0);
        midriffMesh.scale.set(1, 1, 0.54);
        topGroup.add(midriffMesh);
        disposables.push(midriffGeom);
      }

      const headGeom = createSculptedHeadGeometry();
      const headMesh = new THREE.Mesh(headGeom, skinMat);
      headMesh.position.set(0, 0.875, 0.01);
      headMesh.castShadow = true;
      topGroup.add(headMesh);

      const earGeom = new THREE.SphereGeometry(0.022, 12, 10);
      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(earGeom, skinMat);
        ear.position.set(side * 0.128, 0.865, -0.006);
        ear.scale.set(0.45, 1.3, 0.72);
        ear.rotation.y = side * 0.25;
        topGroup.add(ear);
      });

      const hairGeom = new THREE.SphereGeometry(0.148, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const hairMesh = new THREE.Mesh(hairGeom, hairMat);
      hairMesh.position.set(0, 0.89, 0.003);
      hairMesh.rotation.x = -0.26;
      hairMesh.scale.set(0.95, 1.15, 1.03);
      topGroup.add(hairMesh);

      disposables.push(neckSkinGeom, headGeom, earGeom, hairGeom);
    }
    // Note: Sleeveless singlets (Kabaddi, Kho-Kho, Basketball, Wrestling, etc.)
    // use clean sculpted armhole curves + flush UV trim with zero protruding meshes.

    // Sleek curved raglan flatlock seam lines on Compression Rashguards
    if (isCompression) {
      [-1, 1].forEach((side) => {
        const seamGeom = createCompressionSeamGeometry(side, torsoFit, genderFit);
        const seamMesh = new THREE.Mesh(seamGeom, accentMat);
        topGroup.add(seamMesh);
        disposables.push(seamGeom);
      });
    }

    // 4. Tailored 3D Collars / Upright Structured Fleece Hood
    if (isHoodie) {
      const hoodGeom = createDrapedHoodGeometry(torsoFit, genderFit);
      const hoodOuterMat = primaryMat.clone();
      hoodOuterMat.side = THREE.FrontSide;
      const hoodInnerMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(primaryColor).multiplyScalar(0.84),
        normalMap: normalTex,
        normalScale: new THREE.Vector2(normalStrength * 0.85, normalStrength * 0.85),
        roughness: 0.92,
        metalness: 0.0,
        sheen: 0.08,
        side: THREE.BackSide,
      });
      const hoodMesh = new THREE.Mesh(hoodGeom, hoodOuterMat);
      hoodMesh.castShadow = true;
      hoodMesh.receiveShadow = true;
      topGroup.add(hoodMesh);

      const innerHoodMesh = new THREE.Mesh(hoodGeom, hoodInnerMat);
      innerHoodMesh.receiveShadow = true;
      topGroup.add(innerHoodMesh);

      const cordL = createDrapedCordGeometry(-1, isSinglet, isVNeck, torsoFit, genderFit);
      const cordR = createDrapedCordGeometry(1, isSinglet, isVNeck, torsoFit, genderFit);
      const agletGeom = new THREE.BoxGeometry(0.0115, 0.016, 0.0048);
      const grommetGeom = new THREE.TorusGeometry(0.007, 0.0022, 8, 16);
      const grommetMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        roughness: 0.3,
        metalness: 0.78,
      });
      const cordMat = sleeveTrim ? accentMat : darkTrimMat;
      topGroup.add(new THREE.Mesh(cordL.geom, cordMat));
      topGroup.add(new THREE.Mesh(cordR.geom, cordMat));
      [-1, 1].forEach((sideSign) => {
        const exitPt = getTorsoFrontPoint(0.935, isSinglet, isVNeck, torsoFit, genderFit);
        const grommet = new THREE.Mesh(grommetGeom, grommetMat);
        grommet.position.set(sideSign * 0.036, exitPt.y, exitPt.z + 0.011);
        grommet.rotation.x = -0.22;
        topGroup.add(grommet);
      });
      [cordL.tipPoint, cordR.tipPoint].forEach((tip) => {
        const aglet = new THREE.Mesh(agletGeom, darkTrimMat);
        aglet.position.copy(tip);
        topGroup.add(aglet);
      });
      disposables.push(
        hoodGeom,
        hoodOuterMat,
        hoodInnerMat,
        cordL.geom,
        cordR.geom,
        agletGeom,
        grommetGeom,
        grommetMat
      );

      const pocketTex = createKangarooPocketTexture(primaryColor, isZipHoodie);
      const pocketMat = new THREE.MeshPhysicalMaterial({
        map: pocketTex,
        normalMap: normalTex,
        normalScale: new THREE.Vector2(normalStrength, normalStrength),
        roughness: baseRough,
        metalness: 0.015,
        sheen: baseSheen,
      });
      disposables.push(pocketTex, pocketMat);
      if (isZipHoodie) {
        const pLeft = createCurvedPocketGeometry(-0.56, -0.35, -0.08, -0.08, isSinglet, torsoFit, genderFit, 0.005);
        const pRight = createCurvedPocketGeometry(0.08, 0.08, 0.56, 0.35, isSinglet, torsoFit, genderFit, 0.005);
        topGroup.add(new THREE.Mesh(pLeft, pocketMat));
        topGroup.add(new THREE.Mesh(pRight, pocketMat));
        disposables.push(pLeft, pRight);
      } else {
        const pCenter = createCurvedPocketGeometry(-0.56, -0.35, 0.56, 0.35, isSinglet, torsoFit, genderFit, 0.005);
        topGroup.add(new THREE.Mesh(pCenter, pocketMat));
        disposables.push(pCenter);
      }
    } else if (resolvedCollar === 'Mandarin Collar') {
      const standRise = isTrackJacket || isTracksuit || isQuarterZip || isVest ? 0.056 : 0.034;
      const standGeom = createTailoredCollarBandGeometry(isSinglet, false, torsoFit, genderFit, {
        isMandarin: true,
        collarRise: standRise,
        closedFrontZip: hasFullZip || isQuarterZip,
      });
      const standMat = (isTrackJacket || isTracksuit || isQuarterZip || isVest ? primaryMat : accentMat).clone();
      standMat.side = THREE.DoubleSide;
      const standMesh = new THREE.Mesh(standGeom, standMat);
      topGroup.add(standMesh);
      disposables.push(standGeom, standMat);
    } else if (resolvedCollar === 'Polo Collar') {
      const spreadGeom = createPoloSpreadCollarGeometry(isSinglet, torsoFit, genderFit);
      const spreadMat = (isPolo ? primaryMat : accentMat).clone();
      spreadMat.side = THREE.DoubleSide;
      const spreadMesh = new THREE.Mesh(spreadGeom, spreadMat);
      spreadMesh.castShadow = true;
      topGroup.add(spreadMesh);

      const placketGeom = new THREE.BoxGeometry(0.034, 0.142, 0.006);
      const placket = new THREE.Mesh(placketGeom, isPolo ? primaryMat : accentMat);
      placket.position.set(0, 0.486, 0.186);
      placket.rotation.x = -0.26;
      topGroup.add(placket);

      const btnGeom = new THREE.CylinderGeometry(0.0062, 0.0062, 0.0055, 12);
      btnGeom.rotateX(Math.PI / 2);
      [0.52, 0.47].forEach((by, idx) => {
        const btn = new THREE.Mesh(btnGeom, darkTrimMat);
        btn.position.set(0, by, 0.182 + idx * 0.013);
        btn.rotation.x = -0.26;
        topGroup.add(btn);
      });
      disposables.push(spreadGeom, spreadMat, placketGeom, btnGeom);
    } else {
      const collarGeom = createTailoredCollarBandGeometry(isSinglet, isVNeck, torsoFit, genderFit, {
        collarRise: isSweatshirt ? 0.016 : 0.01,
      });
      const collarMat = (isSweatshirt ? primaryMat : accentMat).clone();
      collarMat.side = THREE.DoubleSide;
      const collarMesh = new THREE.Mesh(collarGeom, collarMat);
      topGroup.add(collarMesh);
      disposables.push(collarGeom, collarMat);
    }

    // Track Jacket, Tracksuit & Coach Wind Vest lower side pocket welts
    if (isTrackJacket || isTracksuit || isVest) {
      const pocketWeltMat = sleeveTrim ? accentMat : darkTrimMat;
      const weltL = createCurvedPocketGeometry(-0.56, -0.39, -0.53, -0.36, isSinglet, torsoFit, genderFit, 0.006);
      const weltR = createCurvedPocketGeometry(0.53, 0.36, 0.56, 0.39, isSinglet, torsoFit, genderFit, 0.006);
      topGroup.add(new THREE.Mesh(weltL, pocketWeltMat));
      topGroup.add(new THREE.Mesh(weltR, pocketWeltMat));
      disposables.push(weltL, weltR);
    }

    // Sporty cropped hem band for Athletic Crop Top
    if (isCropTop) {
      const cropRing = computeTorsoRing(0.28, isSinglet, torsoFit, genderFit);
      const cropY = getTorsoBaseY(0.28) - 0.015;
      const cropBandGeom = new THREE.CylinderGeometry(
        cropRing.rx + 0.002,
        cropRing.rx,
        0.05,
        40,
        1,
        true
      );
      const cropBand = new THREE.Mesh(cropBandGeom, sleeveTrim ? accentMat : primaryMat);
      cropBand.position.set(0, cropY, 0);
      cropBand.scale.set(1, 1, (cropRing.rz + 0.002) / (cropRing.rx + 0.002));
      topGroup.add(cropBand);
      disposables.push(cropBandGeom);
    }

    // Ribbed hem waistband hugging exact lower torso contour (open-ended so inside dress stays clean!)
    if (isHoodie || isTrackJacket || isSweatshirt || isTracksuit || isQuarterZip || isVest) {
      const hemRing = computeTorsoRing(0.02, isSinglet, torsoFit, genderFit);
      const hemBandGeom = new THREE.CylinderGeometry(
        hemRing.rx + 0.002,
        hemRing.rx - 0.003,
        0.078,
        40,
        1,
        true
      );
      const hemBand = new THREE.Mesh(hemBandGeom, primaryMat);
      hemBand.position.set(0, -0.706, 0);
      hemBand.scale.set(1, 1, (hemRing.rz + 0.002) / (hemRing.rx + 0.002));
      topGroup.add(hemBand);

      const innerHemBand = new THREE.Mesh(hemBandGeom, innerTorsoMat);
      innerHemBand.position.set(0, -0.706, 0);
      innerHemBand.scale.set(0.992, 0.995, ((hemRing.rz + 0.002) / (hemRing.rx + 0.002)) * 0.992);
      topGroup.add(innerHemBand);
      disposables.push(hemBandGeom);
    }

    if (hasFullZip || isQuarterZip) {
      const collarZipRise =
        resolvedCollar === 'Mandarin Collar'
          ? isTrackJacket || isTracksuit || isQuarterZip || isVest
            ? 0.056
            : 0.034
          : 0.008;
      const { geom: zipGeom, topPoint } = createFrontContourZipGeometry(
        isQuarterZip,
        isSinglet,
        isVNeck,
        torsoFit,
        genderFit,
        isHoodie ? 0 : collarZipRise
      );
      const zipTex = createFlatZipperTexture();
      const zipMat = new THREE.MeshStandardMaterial({
        map: zipTex,
        roughness: 0.52,
        metalness: 0.14,
      });
      const zipMesh = new THREE.Mesh(zipGeom, zipMat);
      topGroup.add(zipMesh);

      const sliderMat = new THREE.MeshStandardMaterial({
        color: 0x3f3f46,
        roughness: 0.35,
        metalness: 0.72,
      });
      const sliderGeom = new THREE.BoxGeometry(0.011, 0.014, 0.006);
      const sliderMesh = new THREE.Mesh(sliderGeom, sliderMat);
      sliderMesh.position.set(0, topPoint.y - 0.008, topPoint.z + 0.0035);
      topGroup.add(sliderMesh);

      const pullGeom = new THREE.BoxGeometry(0.007, 0.016, 0.0024);
      const pullMesh = new THREE.Mesh(pullGeom, sliderMat);
      pullMesh.position.set(0, topPoint.y - 0.02, topPoint.z + 0.0052);
      pullMesh.rotation.x = -0.1;
      topGroup.add(pullMesh);
      disposables.push(zipGeom, zipTex, zipMat, sliderGeom, pullGeom, sliderMat);
    }

    group.add(topGroup);
  };

  const buildBottom = (offsetY = 0, mode = 'shorts', scale = 1) => {
    const isPants = mode === 'pants';
    const isTights = mode === 'tights';
    const isLongBottom = isPants || isTights;
    const isSkort = mode === 'skort';
    const botGroup = new THREE.Group();
    botGroup.position.y = offsetY;
    botGroup.scale.setScalar(scale);

    // 3-channel elasticated waistband with organic gather pleats + hollow interior lining
    const waistbandGeom = createElasticWaistbandGeometry(
      isTights ? 0.354 : 0.376,
      isTights ? 0.366 : 0.39,
      isTights ? 0.104 : 0.116
    );
    const waistMesh = new THREE.Mesh(waistbandGeom, primaryMat);
    waistMesh.position.y = 0.228;
    waistMesh.castShadow = true;
    waistMesh.receiveShadow = true;
    botGroup.add(waistMesh);

    const innerWaistWallGeom = createShortsWaistInnerWallGeometry(0.372, 0.382, 0.14);
    const waistInnerCol = new THREE.Color(primaryColor).multiplyScalar(0.76);
    const waistInnerMat = new THREE.MeshStandardMaterial({
      color: waistInnerCol,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const innerWaistWall = new THREE.Mesh(innerWaistWallGeom, waistInnerMat);
    innerWaistWall.position.y = 0.215;
    botGroup.add(innerWaistWall);

    const waistTagGeom = new THREE.PlaneGeometry(0.05, 0.022);
    const waistTagMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const waistTag = new THREE.Mesh(waistTagGeom, waistTagMat);
    waistTag.position.set(0, 0.242, -0.194);
    waistTag.rotation.x = 0.12;
    botGroup.add(waistTag);

    const waistInnerBackMat = new THREE.MeshStandardMaterial({
      color: waistInnerCol,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.BackSide,
    });

    if (isSkort) {
      // Flared wrap court skirt over fitted inner compression shorts (clean hollow underside!)
      const skirtGeom = createPleatedSkirtGeometry(0.378, 0.518, 0.48);
      const skirtMesh = new THREE.Mesh(skirtGeom, primaryMat);
      skirtMesh.position.y = -0.02;
      skirtMesh.scale.set(1, 1, 0.58);
      skirtMesh.castShadow = true;
      botGroup.add(skirtMesh);

      const innerSkirtMesh = new THREE.Mesh(skirtGeom, waistInnerBackMat);
      innerSkirtMesh.position.y = -0.02;
      innerSkirtMesh.scale.set(0.99, 0.996, 0.574);
      botGroup.add(innerSkirtMesh);

      const skirtHemGeom = createPleatedSkirtGeometry(0.514, 0.526, 0.044);
      const skirtHem = new THREE.Mesh(skirtHemGeom, sleeveTrim ? accentMat : primaryMat);
      skirtHem.position.y = -0.245;
      skirtHem.scale.set(1, 1, 0.58);
      botGroup.add(skirtHem);

      const innerLegGeom = new THREE.CylinderGeometry(0.17, 0.15, 0.24, 22, 1, true);
      [-1, 1].forEach((side) => {
        const innerLeg = new THREE.Mesh(innerLegGeom, accentMat);
        innerLeg.position.set(side * 0.165, -0.2, 0);
        innerLeg.scale.set(1, 1, 0.8);
        botGroup.add(innerLeg);

        const innerLegLining = new THREE.Mesh(innerLegGeom, waistInnerBackMat);
        innerLegLining.position.set(side * 0.165, -0.2, 0);
        innerLegLining.scale.set(0.985, 0.995, 0.788);
        botGroup.add(innerLegLining);
      });

      disposables.push(
        waistbandGeom,
        innerWaistWallGeom,
        waistInnerMat,
        waistInnerBackMat,
        waistTagGeom,
        waistTagMat,
        skirtGeom,
        skirtHemGeom,
        innerLegGeom
      );
      group.add(botGroup);
      return;
    }

    const pelvisGeom = new THREE.CylinderGeometry(
      isTights ? 0.366 : 0.39,
      isTights ? 0.372 : 0.402,
      0.23,
      36,
      1,
      true
    );
    const pelvisMesh = new THREE.Mesh(pelvisGeom, primaryMat);
    pelvisMesh.position.y = 0.095;
    pelvisMesh.scale.set(1, 1, 0.55);
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    botGroup.add(pelvisMesh);

    const innerPelvisMesh = new THREE.Mesh(pelvisGeom, waistInnerBackMat);
    innerPelvisMesh.position.y = 0.095;
    innerPelvisMesh.scale.set(0.99, 0.995, 0.544);
    botGroup.add(innerPelvisMesh);

    const legLen = isLongBottom ? 1.16 : 0.44;
    const topR = isTights ? 0.17 : 0.198;
    const midR = isTights ? 0.128 : isPants ? 0.158 : 0.204;
    const botR = isTights ? 0.068 : isPants ? 0.104 : 0.194;
    const hemGeom = new THREE.CylinderGeometry(
      botR + 0.002,
      botR + 0.002,
      isLongBottom ? 0.052 : 0.022,
      32,
      1,
      true
    );

    // Crisp off-white braided drawcords with knotted tips emerging from middle elastic channel
    const drawCordMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.72,
      metalness: 0.0,
    });
    const knotGeom = new THREE.SphereGeometry(0.0085, 10, 8);
    const tailGeom = new THREE.CapsuleGeometry(0.0044, 0.015, 4, 8);
    [-1, 1].forEach((side, idx) => {
      const drop = idx === 0 ? 0.052 : 0.068;
      const spreadX = side * 0.011;
      const endX = spreadX + (idx === 0 ? -0.004 : 0.014);
      const pts = [
        new THREE.Vector3(spreadX, 0.232, 0.205),
        new THREE.Vector3(spreadX + idx * 0.004, 0.16, 0.222),
        new THREE.Vector3(endX, drop, 0.226),
      ];
      const cordCurve = new THREE.CatmullRomCurve3(pts);
      const cordTubeGeom = new THREE.TubeGeometry(cordCurve, 14, 0.0048, 8, false);
      const cordMesh = new THREE.Mesh(cordTubeGeom, drawCordMat);
      cordMesh.castShadow = true;
      botGroup.add(cordMesh);

      const knot = new THREE.Mesh(knotGeom, drawCordMat);
      knot.position.copy(pts[2]);
      knot.scale.set(1.05, 0.9, 1.05);
      botGroup.add(knot);

      const tail = new THREE.Mesh(tailGeom, drawCordMat);
      tail.position.set(endX + idx * 0.005, drop - 0.012, 0.227);
      tail.rotation.z = idx === 0 ? 0.18 : -0.35;
      botGroup.add(tail);

      disposables.push(cordTubeGeom);
    });
    disposables.push(drawCordMat, knotGeom, tailGeom);

    [-1, 1].forEach((side) => {
      const kneeBendZ = isLongBottom ? 0.038 : 0;
      const inwardX = isLongBottom ? -side * (isTights ? 0.038 : 0.032) : 0;
      const legGeom = createTailoredLegGeometry(
        topR,
        midR,
        botR,
        legLen,
        kneeBendZ,
        inwardX,
        !isLongBottom
      );
      const legPivot = new THREE.Group();
      legPivot.position.set(side * (isTights ? 0.172 : 0.185), 0.02, 0);
      legPivot.rotation.z = side * (isLongBottom ? 0.024 : 0.075);

      const legMesh = new THREE.Mesh(legGeom, primaryMat);
      legMesh.castShadow = true;
      legPivot.add(legMesh);

      const innerLegGeom = createTailoredLegGeometry(
        topR * 0.96,
        midR * 0.96,
        botR * 0.96,
        legLen,
        kneeBendZ,
        inwardX,
        false
      );
      const innerLegMesh = new THREE.Mesh(innerLegGeom, waistInnerBackMat);
      legPivot.add(innerLegMesh);

      const stripeGeom = createTaperedSideStripeGeometry(
        side,
        topR,
        midR,
        botR,
        legLen,
        kneeBendZ,
        inwardX
      );
      const stripe = new THREE.Mesh(stripeGeom, accentMat);
      legPivot.add(stripe);

      const hem = new THREE.Mesh(hemGeom, isTights && sleeveTrim ? accentMat : primaryMat);
      hem.position.set(inwardX, -legLen + (isLongBottom ? 0.026 : 0.011), 0);
      hem.scale.set(1, 1, 0.84);
      legPivot.add(hem);

      disposables.push(legGeom, innerLegGeom, stripeGeom);
      botGroup.add(legPivot);
    });

    disposables.push(
      waistbandGeom,
      innerWaistWallGeom,
      waistInnerMat,
      waistInnerBackMat,
      waistTagGeom,
      waistTagMat,
      pelvisGeom,
      hemGeom
    );
    group.add(botGroup);
  };

  const buildAvatarLowerBody = (offsetY = -0.34, scale = 0.7, withNeutralShorts = false) => {
    const legsGroup = new THREE.Group();
    legsGroup.position.y = offsetY;
    legsGroup.scale.setScalar(scale);

    if (withNeutralShorts) {
      const pelvisG = new THREE.CylinderGeometry(0.375, 0.39, 0.24, 28);
      const pelvisM = new THREE.Mesh(pelvisG, mannequinShortMat);
      pelvisM.position.y = 0.12;
      pelvisM.scale.set(1, 1, 0.55);
      legsGroup.add(pelvisM);

      const shortLegG = new THREE.CylinderGeometry(0.185, 0.172, 0.42, 24);
      [-1, 1].forEach((side) => {
        const sLeg = new THREE.Mesh(shortLegG, mannequinShortMat);
        sLeg.position.set(side * 0.185, -0.18, 0);
        sLeg.rotation.z = side * 0.06;
        sLeg.scale.set(1, 1, 0.8);
        sLeg.castShadow = true;
        legsGroup.add(sLeg);
      });
      disposables.push(pelvisG, shortLegG);
    }

    const addSculptedShoe = (xPos, yPos) => {
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(xPos, yPos, 0);

      const upperGeom = new THREE.CapsuleGeometry(0.064, 0.142, 8, 16);
      upperGeom.rotateX(Math.PI / 2);
      const upperMesh = new THREE.Mesh(upperGeom, shoeMat);
      upperMesh.position.set(0, 0.036, 0.055);
      upperMesh.scale.set(1.04, 0.76, 1.0);
      upperMesh.castShadow = true;
      shoeGroup.add(upperMesh);

      const heelGeom = new THREE.CylinderGeometry(0.066, 0.069, 0.062, 18);
      const heelMesh = new THREE.Mesh(heelGeom, accentMat);
      heelMesh.position.set(0, 0.034, -0.022);
      heelMesh.scale.set(1.02, 1, 0.96);
      shoeGroup.add(heelMesh);

      const tongueGeom = new THREE.BoxGeometry(0.072, 0.042, 0.055);
      const tongueMesh = new THREE.Mesh(tongueGeom, shoeMat);
      tongueMesh.position.set(0, 0.068, 0.038);
      tongueMesh.rotation.x = -0.35;
      shoeGroup.add(tongueMesh);

      const soleGeom = new THREE.CapsuleGeometry(0.068, 0.15, 6, 16);
      soleGeom.rotateX(Math.PI / 2);
      const soleMesh = new THREE.Mesh(soleGeom, accentMat);
      soleMesh.position.set(0, 0.008, 0.055);
      soleMesh.scale.set(1.08, 0.32, 1.02);
      shoeGroup.add(soleMesh);

      legsGroup.add(shoeGroup);
      disposables.push(upperGeom, heelGeom, tongueGeom, soleGeom);
    };

    if (!isTracksuit && !isTrackPantsOnly && !isTightsOnly) {
      const calfLen = 0.64;
      const calfGeom = createSculptedLimbGeometry(0.128, 0.118, 0.062, calfLen, 0.024);
      const sockGeom = new THREE.CylinderGeometry(0.068, 0.06, 0.17, 22);
      const sockBandGeom = new THREE.CylinderGeometry(0.07, 0.068, 0.024, 22);
      disposables.push(calfGeom, sockGeom, sockBandGeom);

      [-1, 1].forEach((side) => {
        const calf = new THREE.Mesh(calfGeom, skinMat);
        calf.position.set(side * 0.205, -0.26, 0);
        calf.rotation.z = side * 0.015;
        calf.castShadow = true;
        legsGroup.add(calf);

        const sock = new THREE.Mesh(sockGeom, shoeMat);
        sock.position.set(side * 0.216, -0.965, 0);
        sock.castShadow = true;
        legsGroup.add(sock);

        const sockBand = new THREE.Mesh(sockBandGeom, accentMat);
        sockBand.position.set(side * 0.215, -0.895, 0);
        legsGroup.add(sockBand);

        addSculptedShoe(side * 0.218, -1.09);
      });
    } else {
      [-1, 1].forEach((side) => {
        addSculptedShoe(side * 0.215, -1.09);
      });
    }

    group.add(legsGroup);
  };

  const buildSocks = (offsetY = 0, scale = 1.18) => {
    const socksGroup = new THREE.Group();
    socksGroup.position.y = offsetY;
    socksGroup.scale.setScalar(scale);

    const sockTex = createSockTexture(config);
    const sockMat = new THREE.MeshPhysicalMaterial({
      map: sockTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.84,
      metalness: 0.01,
      sheen: 0.2,
      sheenRoughness: 0.78,
    });
    const innerSockMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.BackSide,
    });
    const outerSockGeom = createAthleticSockGeometry(1.0, true);
    const innerSockGeom = createAthleticSockGeometry(0.955, false);

    [-1, 1].forEach((side) => {
      const pairPivot = new THREE.Group();
      pairPivot.position.set(side * 0.22, 0.04, 0);
      pairPivot.rotation.y = side * 0.04;

      const sMesh = new THREE.Mesh(outerSockGeom, sockMat);
      sMesh.castShadow = true;
      sMesh.receiveShadow = true;
      pairPivot.add(sMesh);

      const sInner = new THREE.Mesh(innerSockGeom, innerSockMat);
      pairPivot.add(sInner);

      socksGroup.add(pairPivot);
    });

    disposables.push(sockTex, sockMat, innerSockMat, outerSockGeom, innerSockGeom);
    group.add(socksGroup);
  };

  if (isSocksOnly) {
    buildSocks(-0.08, 1.18);
  } else if (isAvatarTryOn) {
    if (isShortsOnly) {
      buildBottom(0.18, 'shorts', 0.92);
      buildAvatarLowerBody(0.18, 0.92, false);
    } else if (isSkortOnly) {
      buildBottom(0.16, 'skort', 0.92);
      buildAvatarLowerBody(0.16, 0.92, false);
    } else if (isTrackPantsOnly || isTightsOnly) {
      buildBottom(0.36, isTightsOnly ? 'tights' : 'pants', 0.88);
      buildAvatarLowerBody(0.36, 0.88, false);
    } else if (isFullKit) {
      buildTop(0.37, 0.68);
      buildBottom(-0.31, 'shorts', 0.68);
      buildAvatarLowerBody(-0.31, 0.68, false);
    } else if (isTracksuit) {
      buildTop(0.46, 0.65);
      buildBottom(-0.22, 'pants', 0.65);
      buildAvatarLowerBody(-0.22, 0.65, false);
    } else {
      buildTop(0.37, 0.68);
      buildAvatarLowerBody(-0.31, 0.68, true);
    }
  } else if (isShortsOnly) {
    buildBottom(0.16, 'shorts', 1.28);
  } else if (isSkortOnly) {
    buildBottom(0.14, 'skort', 1.26);
  } else if (isTrackPantsOnly || isTightsOnly) {
    buildBottom(0.42, isTightsOnly ? 'tights' : 'pants', 0.96);
  } else if (isFullKit) {
    // Sleek aligned kit: jersey hem overlaps shorts waistband cleanly
    buildTop(0.42, 0.78);
    buildBottom(-0.37, 'shorts', 0.78);
  } else if (isTracksuit) {
    // Full-length tracksuit framed neatly in viewport with seamless jacket-to-waist overlap
    buildTop(0.54, 0.72);
    buildBottom(-0.19, 'pants', 0.72);
  } else {
    buildTop(0.02, 1.0);
  }

  if (genderFit === 'Kids') {
    group.scale.setScalar(0.86);
  }

  return {
    group,
    dispose: () => {
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
    },
  };
}
