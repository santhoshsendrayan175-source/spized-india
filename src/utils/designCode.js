import {
  APPAREL_TYPES,
  COLLAR_STYLES,
  FABRIC_GRADES,
  FLAG_BADGE_POSITIONS,
  GENDER_FITS,
  PATTERNS,
  PRO_COLOR_SWATCHES,
  SLEEVE_STYLES,
  SPORTS_CATALOG,
  TYPOGRAPHY_STYLES,
} from '../data/sportsCatalog';
import { DEFAULT_LAYOUT } from './garment3dBuilder';

const CODE_PREFIX = 'SPZ-';
const LOGO_PLACEMENTS = ['Left Chest', 'Center Chest', 'Right Sleeve', 'Custom'];
const FLAG_PACK_OPTIONS = [...FLAG_BADGE_POSITIONS, 'Custom'];

function encodeUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeUtf8Base64(b64) {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '==='.slice((norm.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function encodeColorToken(hex, allowAuto = false) {
  if (allowAuto && (!hex || hex === 'auto')) return 'z';
  const norm = String(hex || '').trim().toUpperCase();
  const idx = PRO_COLOR_SWATCHES.findIndex((s) => s.hex.toUpperCase() === norm);
  if (idx >= 0) return idx.toString(36);
  const raw = norm.replace(/^#/, '');
  return /^[0-9A-F]{6}$/.test(raw) ? `x${raw.toLowerCase()}` : '0';
}

function readColorToken(str, pos, allowAuto = false) {
  const ch = str[pos];
  if (!ch) return { value: allowAuto ? 'auto' : '#0F2942', nextPos: pos };
  if (allowAuto && ch === 'z') return { value: 'auto', nextPos: pos + 1 };
  if (ch === 'x') {
    const hex = str.slice(pos + 1, pos + 7);
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      return { value: `#${hex.toUpperCase()}`, nextPos: pos + 7 };
    }
  }
  const idx = parseInt(ch, 36);
  const swatch = PRO_COLOR_SWATCHES[idx];
  return {
    value: swatch ? swatch.hex : allowAuto ? 'auto' : '#0F2942',
    nextPos: pos + 1,
  };
}

function packLayoutDelta(layout) {
  if (!layout) return '';
  const diffs = [];
  Object.keys(DEFAULT_LAYOUT).forEach((k) => {
    const cur = layout[k];
    const def = DEFAULT_LAYOUT[k];
    if (!cur || !def) return;
    if (
      cur.side !== def.side ||
      cur.xOffset !== def.xOffset ||
      cur.y !== def.y ||
      cur.size !== def.size ||
      (cur.visible !== false) !== (def.visible !== false)
    ) {
      diffs.push(
        `${k}:${cur.side === 'back' ? 'b' : 'f'},${cur.xOffset},${cur.y},${cur.size},${cur.visible === false ? 0 : 1}`
      );
    }
  });
  return diffs.join(';');
}

function unpackLayoutDelta(str) {
  if (!str) return null;
  const next = JSON.parse(JSON.stringify(DEFAULT_LAYOUT));
  str.split(';').forEach((entry) => {
    const [key, vals] = entry.split(':');
    if (!key || !vals || !next[key]) return;
    const [sideCode, xo, y, size, vis] = vals.split(',');
    next[key] = {
      ...next[key],
      side: sideCode === 'b' ? 'back' : 'front',
      xOffset: Number(xo) || 0,
      y: Number(y) || next[key].y,
      size: Number(size) || next[key].size,
      visible: vis !== '0',
    };
  });
  return next;
}

/**
 * Generates an ultra-compact shareable design code (e.g. SPZ-000000202003z.Qk...)
 * up to 90% shorter than verbose JSON payloads.
 */
export function encodeDesignCode(config) {
  const sIdx = Math.max(0, SPORTS_CATALOG.findIndex((s) => s.id === config.sportId));
  const aIdx = Math.max(0, APPAREL_TYPES.findIndex((a) => a.id === config.apparelType));
  const gIdx = Math.max(0, GENDER_FITS.findIndex((g) => g.id === (config.genderFit || 'Men')));
  const slIdx = Math.max(0, SLEEVE_STYLES.findIndex((sl) => sl.id === config.sleeveStyle));
  const fIdx = Math.max(0, FABRIC_GRADES.findIndex((f) => f.id === config.fabricGrade));
  const cIdx = Math.max(0, COLLAR_STYLES.indexOf(config.collarStyle || 'Crew Neck'));
  const ptIdx = Math.max(0, PATTERNS.indexOf(config.pattern || 'V-Chevron'));
  const fsIdx = Math.max(0, TYPOGRAPHY_STYLES.findIndex((t) => t.id === (config.fontStyle || 'Varsity Block')));
  const flags = (config.textOutline ? 1 : 0) + (config.sleeveTrim !== false ? 2 : 0);
  const fbIdx = Math.max(0, FLAG_PACK_OPTIONS.indexOf(config.flagBadge || 'None'));
  const lpIdx = Math.max(0, LOGO_PLACEMENTS.indexOf(config.logoPlacement || 'Left Chest'));
  const badgePack = fbIdx * 4 + lpIdx;

  const header =
    sIdx.toString(36) +
    aIdx.toString(36) +
    gIdx.toString(36) +
    slIdx.toString(36) +
    fIdx.toString(36) +
    cIdx.toString(36) +
    ptIdx.toString(36) +
    fsIdx.toString(36) +
    flags.toString(36) +
    badgePack.toString(36) +
    encodeColorToken(config.primaryColor, false) +
    encodeColorToken(config.accentColor, false) +
    encodeColorToken(config.textColor, true);

  const layoutDelta = packLayoutDelta(config.layout);
  const tailFields = [
    config.teamName || '',
    config.playerName || '',
    config.jerseyNumber || '',
    config.sponsorSubText || '',
    layoutDelta,
  ];
  while (tailFields.length > 0 && !tailFields[tailFields.length - 1]) {
    tailFields.pop();
  }

  if (tailFields.length === 0) {
    return CODE_PREFIX + header;
  }
  return `${CODE_PREFIX}${header}.${encodeUtf8Base64(tailFields.join('\t'))}`;
}

/**
 * Decodes both compact SPZ- codes and legacy JSON SPZ- codes back into CustomStudio presets.
 */
export function decodeDesignCode(rawCode) {
  try {
    const clean = String(rawCode || '').trim();
    if (!clean.startsWith(CODE_PREFIX)) return null;
    const body = clean.slice(CODE_PREFIX.length);

    // Compact V2 format: header + optional .base64(tail)
    const [headPart, tailPart] = body.split('.');
    if (headPart && headPart.length >= 13 && /^[0-9a-zA-Z]+$/.test(headPart)) {
      const sport = SPORTS_CATALOG[parseInt(headPart[0], 36)];
      const apparel = APPAREL_TYPES[parseInt(headPart[1], 36)];
      const gender = GENDER_FITS[parseInt(headPart[2], 36)];
      const sleeve = SLEEVE_STYLES[parseInt(headPart[3], 36)];
      const fabric = FABRIC_GRADES[parseInt(headPart[4], 36)];
      const collar = COLLAR_STYLES[parseInt(headPart[5], 36)];
      const pattern = PATTERNS[parseInt(headPart[6], 36)];
      const font = TYPOGRAPHY_STYLES[parseInt(headPart[7], 36)];
      const flags = parseInt(headPart[8], 36) || 0;
      const badgePack = parseInt(headPart[9], 36) || 0;

      if (!sport || !apparel) return null;

      let pos = 10;
      const pri = readColorToken(headPart, pos, false);
      pos = pri.nextPos;
      const acc = readColorToken(headPart, pos, false);
      pos = acc.nextPos;
      const txt = readColorToken(headPart, pos, true);

      let tn = '';
      let pn = '';
      let jn = '';
      let sp = '';
      let layout = null;
      if (tailPart) {
        const parts = decodeUtf8Base64(tailPart).split('\t');
        tn = parts[0] || '';
        pn = parts[1] || '';
        jn = parts[2] || '';
        sp = parts[3] || '';
        layout = unpackLayoutDelta(parts[4] || '');
      }

      return {
        sportId: sport.id,
        apparelType: apparel.id,
        genderFit: gender?.id || 'Men',
        sleeveStyle: sleeve?.id || apparel.defaultSleeve,
        fabricGrade: fabric?.id || FABRIC_GRADES[0].id,
        primaryColor: pri.value,
        accentColor: acc.value,
        textColor: txt.value,
        collarStyle: collar || 'Crew Neck',
        pattern: pattern || 'V-Chevron',
        fontStyle: font?.id || 'Varsity Block',
        textOutline: Boolean(flags & 1),
        sleeveTrim: Boolean(flags & 2),
        flagBadge: FLAG_PACK_OPTIONS[Math.floor(badgePack / 4)] || 'None',
        logoPlacement: LOGO_PLACEMENTS[badgePack % 4] || 'Left Chest',
        teamName: tn,
        playerName: pn,
        jerseyNumber: jn,
        sponsorSubText: sp,
        logoDataUrl: '',
        logoFileName: '',
        layout,
      };
    }

    // Legacy Base64 JSON compatibility
    const json = decodeUtf8Base64(body);
    const d = JSON.parse(json);
    if (!d || typeof d !== 'object' || !d.s) return null;
    return {
      sportId: d.s,
      apparelType: d.a,
      genderFit: d.g || 'Men',
      sleeveStyle: d.sl,
      fabricGrade: d.f,
      primaryColor: d.p,
      accentColor: d.ac,
      textColor: d.tc || 'auto',
      collarStyle: d.c || 'Crew Neck',
      pattern: d.pt || 'V-Chevron',
      fontStyle: d.fs || 'Varsity Block',
      textOutline: Boolean(d.to),
      sleeveTrim: d.st !== 0,
      flagBadge: d.fb || 'None',
      teamName: d.tn || '',
      playerName: d.pn || '',
      jerseyNumber: d.jn || '',
      sponsorSubText: d.sp || '',
      logoPlacement: d.lp || 'Left Chest',
      logoDataUrl: '',
      logoFileName: '',
      layout: d.l || null,
    };
  } catch {
    return null;
  }
}

/**
 * Recommends Indian athletic size from height (cm) and weight (kg).
 */
export function recommendIndianSize({ heightCm, weightKg, genderFit = 'Men', fitPref = 'Regular' }) {
  const h = Math.max(100, Math.min(220, Number(heightCm) || 170));
  const w = Math.max(18, Math.min(140, Number(weightKg) || 68));

  const fitShift = fitPref === 'Slim' ? -1 : fitPref === 'Relaxed' ? 1 : 0;

  if (genderFit === 'Kids') {
    const sizes = ['26 (4-6Y)', '28 (6-8Y)', '30 (8-10Y)', '32 (10-12Y)', '34 (12-14Y)'];
    let idx = 2;
    if (h < 118 && w < 23) idx = 0;
    else if (h < 130 && w < 29) idx = 1;
    else if (h < 142 && w < 36) idx = 2;
    else if (h < 154 && w < 44) idx = 3;
    else idx = 4;
    const finalIdx = Math.max(0, Math.min(sizes.length - 1, idx + fitShift));
    return { size: sizes[finalIdx], chestNote: 'Youth Indian Fit' };
  }

  if (genderFit === 'Women') {
    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const score = (w - 45) / 8 + (h - 154) / 14;
    const baseIdx = Math.round(score);
    const finalIdx = Math.max(0, Math.min(sizes.length - 1, baseIdx + fitShift));
    const chests = ['32–33"', '34–35"', '36–37"', '38–39"', '40–41"', '42–44"'];
    return { size: sizes[finalIdx], chestNote: `${chests[finalIdx]} Bust/Chest` };
  }

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  const score = (w - 54) / 9.5 + (h - 165) / 16;
  const baseIdx = Math.round(score) + 1;
  const finalIdx = Math.max(0, Math.min(sizes.length - 1, baseIdx + fitShift));
  const chests = ['34–36"', '36–38"', '38–40"', '40–42"', '42–44"', '44–46"', '46–48"'];
  return { size: sizes[finalIdx], chestNote: `${chests[finalIdx]} Chest` };
}
