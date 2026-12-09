import {
  APPAREL_TYPES,
  COLLAR_STYLES,
  FABRIC_GRADES,
  SPORTS_CATALOG,
} from '../data/sportsCatalog';

const COLOR_KEYWORDS = [
  { words: ['navy blue', 'dark blue', 'india blue', 'midnight blue', 'navy'], hex: '#0F2942' },
  { words: ['royal blue', 'cobalt blue', 'blue'], hex: '#1D4ED8' },
  { words: ['sky blue', 'light blue', 'ice blue', 'cyan', 'aqua', 'glacier', 'ice', 'sky'], hex: '#0284C7' },
  { words: ['saffron', 'orange', 'flame', 'fire', 'sunset', 'bhagwa'], hex: '#EA580C' },
  { words: ['gold', 'golden', 'amber', 'yellow', 'mustard', 'royal', 'king', 'trophy'], hex: '#F59E0B' },
  { words: ['crimson', 'scarlet', 'red', 'dragon', 'blood'], hex: '#DC2626' },
  { words: ['maroon', 'wine', 'burgundy', 'dark red'], hex: '#7F1D1D' },
  { words: ['forest green', 'dark green', 'emerald', 'jungle', 'forest', 'nature', 'green'], hex: '#14532D' },
  { words: ['neon green', 'lime', 'mint', 'toxic'], hex: '#16A34A' },
  { words: ['jet black', 'charcoal', 'black', 'dark', 'shadow', 'night', 'stealth', 'carbon'], hex: '#111111' },
  { words: ['stark white', 'ivory', 'snow', 'white'], hex: '#FFFFFF' },
  { words: ['royal purple', 'purple', 'violet', 'indigo', 'galaxy', 'space', 'cosmos'], hex: '#581C87' },
  { words: ['magenta', 'pink', 'rose', 'neon pink'], hex: '#DB2777' },
  { words: ['slate', 'silver', 'grey', 'gray', 'titanium', 'metal'], hex: '#4B5563' },
  { words: ['turquoise', 'teal', 'ocean', 'sea'], hex: '#0F766E' },
];

const AI_THEME_PROFILES = [
  {
    id: 'cyber-circuit',
    label: 'Cyber Circuit AI',
    words: ['cyber', 'cyberpunk', 'tech', 'circuit', 'robot', 'esports', 'gaming', 'neon', 'ai', 'futuristic', 'digital', 'matrix'],
    pattern: 'Side Mesh Panels',
    defaultPrimary: '#09090B',
    defaultAccent: '#38BDF8',
    fontStyle: 'Pro Italic Speed',
    textOutline: true,
    fabricGrade: '180 GSM Pro Aero-Mesh',
    collar: 'Mandarin Collar',
  },
  {
    id: 'galaxy-nebula',
    label: 'Cosmic Nebula AI',
    words: ['galaxy', 'space', 'cosmic', 'star', 'stars', 'universe', 'night', 'moon', 'aurora', 'planet'],
    pattern: 'Gradient Fade',
    defaultPrimary: '#1E1B4B',
    defaultAccent: '#38BDF8',
    fontStyle: 'Clean Modern Sans',
    textOutline: true,
    fabricGrade: '180 GSM Pro Aero-Mesh',
    collar: 'Crew Neck',
  },
  {
    id: 'urban-camo',
    label: 'Tactical Camo AI',
    words: ['camo', 'army', 'military', 'tactical', 'soldier', 'commando', 'warrior', 'jungle', 'stealth'],
    pattern: 'Solid Pro',
    defaultPrimary: '#1F2937',
    defaultAccent: '#16A34A',
    fontStyle: 'Varsity Block',
    textOutline: true,
    fabricGrade: '220 GSM Heavy Match Lycra',
    collar: 'Crew Neck',
  },
  {
    id: 'royal-mandala',
    label: 'Heritage Mandala AI',
    words: ['mandala', 'heritage', 'temple', 'royal', 'king', 'peacock', 'lotus', 'indian', 'traditional', 'chola', 'rajput', 'cultural'],
    pattern: 'V-Chevron',
    defaultPrimary: '#7F1D1D',
    defaultAccent: '#F59E0B',
    fontStyle: 'Varsity Block',
    textOutline: true,
    fabricGrade: '180 GSM Pro Aero-Mesh',
    collar: 'Mandarin Collar',
  },
  {
    id: 'carbon-weave',
    label: 'Carbon Armor AI',
    words: ['carbon', 'armor', 'armour', 'matte', 'heavy', 'strength', 'power', 'beast', 'metal', 'titanium'],
    pattern: 'Contrast Sleeves',
    defaultPrimary: '#18181B',
    defaultAccent: '#EA580C',
    fontStyle: 'Varsity Block',
    textOutline: false,
    fabricGrade: '220 GSM Heavy Match Lycra',
    collar: 'Mandarin Collar',
  },
  {
    id: 'racing-checker',
    label: 'Speed Checker AI',
    words: ['racing', 'speed', 'turbo', 'checker', 'checkered', 'formula', 'f1', 'fast', 'aero', 'sprint'],
    pattern: 'Diagonal Sash',
    defaultPrimary: '#B91C1C',
    defaultAccent: '#FFFFFF',
    fontStyle: 'Pro Italic Speed',
    textOutline: true,
    fabricGrade: '160 GSM Standard Dry-Fit',
    collar: 'V-Neck',
  },
  {
    id: 'prism-shatter',
    label: 'Prism Shatter AI',
    words: ['prism', 'geo', 'geometric', 'crystal', 'diamond', 'ice', 'glacier', 'shatter', 'sharp', 'modern'],
    pattern: 'AI Geo Shatter',
    defaultPrimary: '#0F2942',
    defaultAccent: '#38BDF8',
    fontStyle: 'Clean Modern Sans',
    textOutline: false,
    fabricGrade: '160 GSM Standard Dry-Fit',
    collar: 'V-Neck',
  },
  {
    id: 'energy-bolts',
    label: 'Storm Energy AI',
    words: ['lightning', 'thunder', 'storm', 'bolt', 'electric', 'dragon', 'tiger', 'phoenix', 'flame', 'fire', 'aggressive'],
    pattern: 'AI Lightning',
    defaultPrimary: '#0F2942',
    defaultAccent: '#F59E0B',
    fontStyle: 'Pro Italic Speed',
    textOutline: true,
    fabricGrade: '180 GSM Pro Aero-Mesh',
    collar: 'Crew Neck',
  },
];

const PATTERN_KEYWORDS = [
  { words: ['lightning', 'thunder', 'bolt', 'electric', 'flash'], pattern: 'AI Lightning' },
  { words: ['geo', 'geometric', 'shatter', 'triangle', 'poly'], pattern: 'AI Geo Shatter' },
  { words: ['tiger', 'claw', 'scratch', 'beast', 'slash'], pattern: 'AI Tiger Claw' },
  { words: ['flame', 'wave', 'fire', 'gradient', 'fade', 'ombre'], pattern: 'AI Flame Wave' },
  { words: ['stripe', 'stripes', 'vertical'], pattern: 'Vertical Stripes' },
  { words: ['chevron', 'v-chevron'], pattern: 'V-Chevron' },
  { words: ['hoop', 'hoops', 'horizontal', 'band'], pattern: 'Horizontal Hoops' },
  { words: ['sash', 'diagonal'], pattern: 'Diagonal Sash' },
  { words: ['contrast sleeve', 'raglan'], pattern: 'Contrast Sleeves' },
  { words: ['mesh', 'side panel'], pattern: 'Side Mesh Panels' },
  { words: ['solid', 'plain', 'minimal'], pattern: 'Solid Pro' },
];

const APPAREL_KEYWORDS = [
  { words: ['tracksuit', 'track suit', 'warm up set'], id: 'Tracksuit' },
  { words: ['zipper hoodie', 'zip hoodie'], id: 'Zipper Hoodie' },
  { words: ['hoodie', 'hooded'], id: 'Training Hoodie' },
  { words: ['quarter zip', 'quarter-zip', 'half zip'], id: 'Quarter-Zip Top' },
  { words: ['track jacket', 'warmup jacket', 'jacket'], id: 'Track Jacket' },
  { words: ['sweatshirt', 'crewneck'], id: 'Crewneck Sweatshirt' },
  { words: ['polo', 'collared', 'golf'], id: 'Polo Match Shirt' },
  { words: ['singlet', 'sleeveless', 'vest', 'tank'], id: 'Sleeveless Singlet' },
  { words: ['rashguard', 'compression', 'tight fit'], id: 'Compression Rashguard' },
  { words: ['bib', 'pinnie', 'practice vest'], id: 'Training Bib' },
  { words: ['track pant', 'jogger', 'lower', 'pant'], id: 'Track Pants' },
  { words: ['skort', 'skirt'], id: 'Sports Skort' },
  { words: ['short', 'shorts', 'nikkar'], id: 'Match Shorts' },
  { words: ['full kit', 'kit', 'set'], id: 'Full Jersey Kit' },
  { words: ['jersey', 'tshirt', 't-shirt', 'shirt'], id: 'Match Jersey' },
];

const CITY_THEMES = [
  { words: ['chennai', 'csk', 'madras'], team: 'CHENNAI XI', primary: '#F59E0B', accent: '#0F2942' },
  { words: ['mumbai', 'mi', 'bombay'], team: 'MUMBAI FC', primary: '#1D4ED8', accent: '#F59E0B' },
  { words: ['bengaluru', 'bangalore', 'rcb'], team: 'BENGALURU', primary: '#991B1B', accent: '#111111' },
  { words: ['kolkata', 'bengal', 'kkr'], team: 'BENGAL XI', primary: '#3B0764', accent: '#FBBF24' },
  { words: ['hyderabad', 'deccan', 'srh'], team: 'HYDERABAD', primary: '#EA580C', accent: '#111111' },
  { words: ['delhi', 'capitals'], team: 'DELHI CLUB', primary: '#0F2942', accent: '#DC2626' },
  { words: ['punjab', 'chandigarh'], team: 'PUNJAB XI', primary: '#DC2626', accent: '#FFFFFF' },
  { words: ['salem', 'coimbatore', 'madurai', 'trichy', 'tiruppur', 'tamil'], team: 'TAMIL CLUB', primary: '#0F2942', accent: '#EA580C' },
  { words: ['india', 'bharat', 'national'], team: 'TEAM INDIA', primary: '#0F2942', accent: '#EA580C' },
];

const STOP_WORDS = new Set([
  'the', 'and', 'with', 'for', 'make', 'create', 'design', 'need', 'want', 'give', 'color', 'colour',
  'jersey', 'shirt', 'tshirt', 'kit', 'wear', 'top', 'pant', 'pants', 'shorts', 'short', 'skort',
  'hoodie', 'jacket', 'tracksuit', 'polo', 'singlet', 'rashguard', 'sweatshirt', 'sleeve', 'sleeves',
  'half', 'full', 'sleeveless', 'collar', 'mandarin', 'crew', 'round', 'neck', 'men', 'mens',
  'women', 'womens', 'female', 'male', 'kids', 'boys', 'girls', 'style', 'look', 'like', 'pro',
  'pattern', 'name', 'number', 'team', 'club', 'please', 'pls', 'heavy', 'light', 'breathable',
]);

function getContrastAccent(primaryHex) {
  if (primaryHex === '#FFFFFF' || primaryHex === '#F59E0B') return '#0F2942';
  if (primaryHex === '#111111' || primaryHex === '#0F2942') return '#F59E0B';
  return '#FFFFFF';
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hashPrompt(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Interprets the user's prompt holistically — extracting theme artwork, fabric GSM,
 * font styling, colors, collar, sport, gender fit & names tailored to the request.
 */
export function parseAiKitPrompt(rawPrompt, currentState = {}) {
  const text = String(rawPrompt || '').trim();
  const lower = text.toLowerCase();
  const seed = hashPrompt(lower || 'spized');

  // 1. Sport detection
  let matchedSport = SPORTS_CATALOG.find(
    (s) =>
      new RegExp(`\\b${escapeRegex(s.name.toLowerCase())}\\b`).test(lower) ||
      new RegExp(`\\b${escapeRegex(s.id.replace('-', ' '))}\\b`).test(lower)
  );
  if (!matchedSport) {
    if (/\b(run|running|sprint|marathon)\b/.test(lower)) {
      matchedSport = SPORTS_CATALOG.find((s) => s.id === 'athletics-running');
    } else if (/\bhockey\b/.test(lower)) {
      matchedSport = SPORTS_CATALOG.find((s) => s.id === 'field-hockey');
    } else if (/\b(gym|workout|crossfit)\b/.test(lower)) {
      matchedSport = SPORTS_CATALOG.find((s) => s.id === 'gym-crossfit');
    } else if (/\b(wrestl|kushti)\b/.test(lower)) {
      matchedSport = SPORTS_CATALOG.find((s) => s.id === 'wrestling-kushti');
    } else if (/\b(soccer|futsal)\b/.test(lower)) {
      matchedSport = SPORTS_CATALOG.find((s) => s.id === 'football');
    } else if (currentState.sportId) {
      matchedSport = SPORTS_CATALOG.find((s) => s.id === currentState.sportId);
    }
  }
  if (!matchedSport) matchedSport = SPORTS_CATALOG[0];

  // 2. Theme / Artwork Profile Detection (selects tailored AI art overlay + typography + fabric)
  let themeProfile = AI_THEME_PROFILES.find((prof) =>
    prof.words.some((w) => new RegExp(`\\b${escapeRegex(w)}\\b`).test(lower))
  );
  if (!themeProfile) {
    themeProfile = AI_THEME_PROFILES[seed % AI_THEME_PROFILES.length];
  }

  // 3. Gender Fit detection
  let genderFit = currentState.genderFit || 'Men';
  if (/\b(women|womens|woman|female|ladies|girl|girls|skort)\b/.test(lower)) {
    genderFit = 'Women';
  } else if (/\b(kids|kid|boy|boys|junior|youth|child|school)\b/.test(lower)) {
    genderFit = 'Kids';
  } else if (/\b(men|mens|man|male|gents)\b/.test(lower)) {
    genderFit = 'Men';
  }

  // 4. Apparel Cut detection
  let apparelType = currentState.apparelType || matchedSport.defaultApparel || 'Match Jersey';
  for (const entry of APPAREL_KEYWORDS) {
    if (entry.words.some((w) => new RegExp(`\\b${escapeRegex(w)}\\b`).test(lower))) {
      apparelType = entry.id;
      break;
    }
  }
  const apparelMeta = APPAREL_TYPES.find((a) => a.id === apparelType) || APPAREL_TYPES[0];

  // 5. Sleeve & Collar tailored to prompt + theme
  let sleeveStyle = currentState.sleeveStyle || apparelMeta.defaultSleeve || 'Half Sleeve';
  if (lower.includes('sleeveless') || lower.includes('without sleeve')) {
    sleeveStyle = 'Sleeveless';
  } else if (lower.includes('full sleeve') || lower.includes('long sleeve')) {
    sleeveStyle = 'Full Sleeve';
  } else if (lower.includes('3/4') || lower.includes('three quarter')) {
    sleeveStyle = 'Three-Quarter';
  } else if (lower.includes('half sleeve') || lower.includes('short sleeve')) {
    sleeveStyle = 'Half Sleeve';
  }

  let collarStyle = themeProfile.collar || apparelMeta.defaultCollar || 'Crew Neck';
  if (/\b(mandarin|stand collar|chinese)\b/.test(lower)) {
    collarStyle = 'Mandarin Collar';
  } else if (/\bpolo\b/.test(lower)) {
    collarStyle = 'Polo Collar';
  } else if (/\b(v-neck|v neck)\b/.test(lower)) {
    collarStyle = 'V-Neck';
  } else if (/\b(crew|round neck)\b/.test(lower)) {
    collarStyle = 'Crew Neck';
  }

  // 6. Tailored Fabric GSM grade
  let fabricGrade = themeProfile.fabricGrade || FABRIC_GRADES[0].id;
  if (/\b(light|lightweight|summer|breathable|airy|160)\b/.test(lower)) {
    fabricGrade = FABRIC_GRADES[0].id;
  } else if (/\b(heavy|tough|stretch|lycra|contact|rugby|kabaddi|220)\b/.test(lower)) {
    fabricGrade = FABRIC_GRADES[2].id;
  } else if (/\b(aero|mesh|pro|tournament|180)\b/.test(lower)) {
    fabricGrade = FABRIC_GRADES[1].id;
  }

  // 7. Colors extraction + theme palette harmony
  const foundColors = [];
  for (const c of COLOR_KEYWORDS) {
    for (const w of c.words) {
      const m = new RegExp(`\\b${escapeRegex(w)}\\b`).exec(lower);
      if (m && !foundColors.some((fc) => fc.hex === c.hex)) {
        foundColors.push({ idx: m.index, hex: c.hex });
        break;
      }
    }
  }
  foundColors.sort((a, b) => a.idx - b.idx);

  const cityMatch = CITY_THEMES.find((ct) =>
    ct.words.some((w) => new RegExp(`\\b${escapeRegex(w)}\\b`).test(lower))
  );

  const primaryColor = foundColors[0]?.hex || cityMatch?.primary || themeProfile.defaultPrimary;
  const accentColor =
    foundColors[1]?.hex ||
    (foundColors[0]?.hex ? getContrastAccent(foundColors[0].hex) : cityMatch?.accent || themeProfile.defaultAccent);

  // 8. Pattern selection
  let pattern = themeProfile.pattern || 'V-Chevron';
  for (const p of PATTERN_KEYWORDS) {
    if (p.words.some((w) => new RegExp(`\\b${escapeRegex(w)}\\b`).test(lower))) {
      pattern = p.pattern;
      break;
    }
  }

  // 9. Typography Style tailored to mood
  let fontStyle = themeProfile.fontStyle || 'Varsity Block';
  let textOutline = Boolean(themeProfile.textOutline);
  if (/\b(minimal|clean|modern|simple)\b/.test(lower)) {
    fontStyle = 'Clean Modern Sans';
    textOutline = false;
  } else if (/\b(italic|speed|fast|turbo|aero)\b/.test(lower)) {
    fontStyle = 'Pro Italic Speed';
  }

  // 10. Number & Lowercase-safe Name / Team extraction
  const numMatch = text.match(/(?:#|\bnumber\s+|\bno\.?\s+)?\b(\d{1,2})\b/i);
  const jerseyNumber = numMatch ? numMatch[1].padStart(2, '0') : currentState.jerseyNumber || '07';

  const explicitNameMatch = text.match(/\b(?:name|player)\s+([a-zA-Z]{2,14})/i);
  const explicitTeamMatch = text.match(/\b(?:team|club)\s+([a-zA-Z]{2,14}(?:\s+[a-zA-Z]{2,8})?)/i);

  const themeWordsFlat = new Set(AI_THEME_PROFILES.flatMap((t) => t.words));
  const colorWordsFlat = new Set(COLOR_KEYWORDS.flatMap((c) => c.words.flatMap((w) => w.split(' '))));
  const patternWordsFlat = new Set(PATTERN_KEYWORDS.flatMap((p) => p.words.flatMap((w) => w.split(' '))));
  const sportWordsFlat = new Set(
    SPORTS_CATALOG.flatMap((s) => s.name.toLowerCase().split(/[^a-z]+/))
  );

  const customWords = text
    .split(/[^a-zA-Z]+/)
    .filter((w) => {
      const lw = w.toLowerCase();
      return (
        lw.length >= 3 &&
        !STOP_WORDS.has(lw) &&
        !themeWordsFlat.has(lw) &&
        !colorWordsFlat.has(lw) &&
        !patternWordsFlat.has(lw) &&
        !sportWordsFlat.has(lw)
      );
    });

  const playerName = explicitNameMatch
    ? explicitNameMatch[1].toUpperCase()
    : customWords.length > 0 && numMatch
    ? customWords[customWords.length - 1].toUpperCase()
    : currentState.playerName || 'SHARMA';

  const teamName = explicitTeamMatch
    ? explicitTeamMatch[1].toUpperCase()
    : cityMatch?.team ||
      (customWords.length >= 2 ? customWords[0].toUpperCase() : currentState.teamName || 'BHARAT CLUB');

  const flagBadge = /\b(india|tricolor|flag)\b/.test(lower)
    ? 'Chest'
    : currentState.flagBadge || 'Back Neck';

  return {
    sportId: matchedSport.id,
    sportName: matchedSport.name,
    genderFit,
    apparelType,
    sleeveStyle,
    fabricGrade,
    collarStyle: COLLAR_STYLES.includes(collarStyle) ? collarStyle : 'Crew Neck',
    primaryColor,
    accentColor,
    textColor: 'auto',
    pattern,
    aiArtStyle: themeProfile.id,
    aiArtLabel: themeProfile.label,
    fontStyle,
    textOutline,
    teamName: teamName.slice(0, 18),
    playerName: playerName.slice(0, 14),
    jerseyNumber,
    flagBadge,
    conceptTitle: themeProfile.label,
    aiSummary: `${themeProfile.label} artwork • ${fabricGrade.split(' ')[0]} GSM • ${fontStyle} typography`,
  };
}

/**
 * Generates 3 tailored 3D concepts from user's prompt, pairing primary custom AI artwork
 * with an inverted edition and a clean pro match alternate.
 */
export function generateAiVariations(rawPrompt, currentState = {}) {
  const base = parseAiKitPrompt(rawPrompt, currentState);
  const altArts = ['cyber-circuit', 'prism-shatter', 'energy-bolts', 'royal-mandala', 'galaxy-nebula'];
  const secondArt =
    altArts.find((a) => a !== base.aiArtStyle) || 'prism-shatter';

  return [
    {
      ...base,
      id: 'ai-var-1',
      conceptTitle: `1. ${base.aiArtLabel}`,
      logoDataUrl: currentState.logoDataUrl || '',
      logoFileName: currentState.logoFileName || '',
    },
    {
      ...base,
      id: 'ai-var-2',
      conceptTitle: '2. Inverted Contrast Pro',
      primaryColor: base.accentColor,
      accentColor: base.primaryColor,
      aiArtStyle: secondArt,
      pattern: 'V-Chevron',
      logoDataUrl: currentState.logoDataUrl || '',
      logoFileName: currentState.logoFileName || '',
    },
    {
      ...base,
      id: 'ai-var-3',
      conceptTitle: '3. Stealth Minimal Edition',
      primaryColor: '#111111',
      accentColor: base.primaryColor === '#111111' ? base.accentColor : base.primaryColor,
      aiArtStyle: 'carbon-weave',
      pattern: 'Side Mesh Panels',
      textOutline: true,
      logoDataUrl: currentState.logoDataUrl || '',
      logoFileName: currentState.logoFileName || '',
    },
  ];
}
