import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  Plus,
  Minus,
  Check,
  ShoppingBag,
  Info,
  X,
  RotateCcw,
  Bookmark,
  Users,
  User,
  Shuffle,
  Crosshair,
  ArrowLeftRight,
  Ruler,
  Share2,
  Copy,
  UserCheck,
  Box,
} from 'lucide-react';
import { DEFAULT_LAYOUT } from '../utils/garment3dBuilder';
import {
  APPAREL_CATEGORIES,
  APPAREL_TYPES,
  AVATAR_SKIN_TONES,
  BULK_DISCOUNT_MIN_QTY,
  COLLAR_STYLES,
  FABRIC_GRADES,
  FLAG_BADGE_POSITIONS,
  GENDER_FITS,
  INDIAN_SIZE_CHARTS_BY_FIT,
  PATTERNS,
  PRO_COLOR_SWATCHES,
  PRO_KIT_PALETTES,
  SIZES_BY_FIT,
  SLEEVE_STYLES,
  SPORTS_CATALOG,
  TYPOGRAPHY_STYLES,
} from '../data/sportsCatalog';
import { decodeDesignCode, encodeDesignCode, recommendIndianSize } from '../utils/designCode';
import {
  STORAGE_KEYS,
  calculateItemPricing,
  formatINR,
  loadFromStorage,
  saveToStorage,
} from '../utils/storage';
import { Wear3DViewer } from './Wear3DViewer';
import { Wear3DThumbnail } from './Wear3DThumbnail';

const SAMPLE_SQUAD = [
  { id: 'sq-1', playerName: 'DHONI', jerseyNumber: '07', size: 'L', quantity: 1 },
  { id: 'sq-2', playerName: 'VIRAT', jerseyNumber: '18', size: 'M', quantity: 1 },
  { id: 'sq-3', playerName: 'GILL', jerseyNumber: '77', size: 'L', quantity: 1 },
  { id: 'sq-4', playerName: 'SURYA', jerseyNumber: '63', size: 'M', quantity: 1 },
  { id: 'sq-5', playerName: 'PANDYA', jerseyNumber: '33', size: 'L', quantity: 1 },
  { id: 'sq-6', playerName: 'JADEJA', jerseyNumber: '08', size: 'L', quantity: 1 },
  { id: 'sq-7', playerName: 'SAMSON', jerseyNumber: '09', size: 'L', quantity: 1 },
  { id: 'sq-8', playerName: 'AXAR', jerseyNumber: '20', size: 'M', quantity: 1 },
  { id: 'sq-9', playerName: 'KULDEEP', jerseyNumber: '23', size: 'M', quantity: 1 },
  { id: 'sq-10', playerName: 'BUMRAH', jerseyNumber: '93', size: 'XL', quantity: 1 },
  { id: 'sq-11', playerName: 'ARSHDEEP', jerseyNumber: '02', size: 'XL', quantity: 1 },
];

function defaultSleeveForApparel(type) {
  const match = APPAREL_TYPES.find((a) => a.id === type);
  if (match?.defaultSleeve) return match.defaultSleeve;
  if (
    type === 'Sleeveless Singlet' ||
    type === 'Training Bib' ||
    type === 'Sleeveless Hoodie' ||
    type === 'Coach Wind Vest'
  ) {
    return 'Sleeveless';
  }
  if (
    type === 'Training Hoodie' ||
    type === 'Zipper Hoodie' ||
    type === 'Tracksuit' ||
    type === 'Track Jacket' ||
    type === 'Quarter-Zip Top' ||
    type === 'Crewneck Sweatshirt' ||
    type === 'Compression Rashguard' ||
    type === 'Goalkeeper Padded Jersey'
  ) {
    return 'Full Sleeve';
  }
  return 'Half Sleeve';
}

export function CustomStudio({
  selectedSportId,
  onChangeSportId,
  initialPreset = null,
  onClearInitialPreset,
  ownerRates,
  onAddToCart,
  onOpenCart,
}) {
  const activeSport = useMemo(
    () => SPORTS_CATALOG.find((s) => s.id === selectedSportId) || SPORTS_CATALOG[0],
    [selectedSportId]
  );

  const [apparelType, setApparelType] = useState(activeSport.defaultApparel || 'Match Jersey');
  const [genderFit, setGenderFit] = useState('Men');
  const [apparelCatFilter, setApparelCatFilter] = useState('All Wear');
  const [sleeveStyle, setSleeveStyle] = useState(() =>
    defaultSleeveForApparel(activeSport.defaultApparel || 'Match Jersey')
  );
  const isBottomOnly = ['Match Shorts', 'Track Pants', 'Sports Skort', 'Athletic Socks'].includes(
    apparelType
  );
  const [fabricGrade, setFabricGrade] = useState(FABRIC_GRADES[0].id);
  const [primaryColor, setPrimaryColor] = useState(activeSport.primaryColor || '#0F2942');
  const [accentColor, setAccentColor] = useState(activeSport.accentColor || '#E11D48');
  const [textColor, setTextColor] = useState('auto');
  const [collarStyle, setCollarStyle] = useState('Crew Neck');
  const [pattern, setPattern] = useState('V-Chevron');
  const [sleeveTrim, setSleeveTrim] = useState(true);
  const [fontStyle, setFontStyle] = useState(TYPOGRAPHY_STYLES[0].id);
  const [textOutline, setTextOutline] = useState(false);
  const [flagBadge, setFlagBadge] = useState('Back Neck');

  const [teamName, setTeamName] = useState('BHARAT CLUB');
  const [playerName, setPlayerName] = useState('SHARMA');
  const [jerseyNumber, setJerseyNumber] = useState('18');
  const [sponsorSubText, setSponsorSubText] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [logoPlacement, setLogoPlacement] = useState('Left Chest');

  const [orderMode, setOrderMode] = useState('single'); // 'single' | 'squad'
  const [size, setSize] = useState('L');
  const [quantity, setQuantity] = useState(1);
  const [squadRoster, setSquadRoster] = useState([
    { id: 'p-1', playerName: 'KARTHIK', jerseyNumber: '07', size: 'L', quantity: 1 },
    { id: 'p-2', playerName: 'ARJUN', jerseyNumber: '18', size: 'M', quantity: 1 },
    { id: 'p-3', playerName: 'VIKRAM', jerseyNumber: '10', size: 'XL', quantity: 1 },
  ]);
  const [activeSquadRowId, setActiveSquadRowId] = useState('p-1');

  const [previewView, setPreviewView] = useState('angle');
  const [layout, setLayout] = useState(() => ({ ...DEFAULT_LAYOUT }));
  const [activePlaceTarget, setActivePlaceTarget] = useState(null);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [sizeChartTab, setSizeChartTab] = useState('Men');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [savedDesigns, setSavedDesigns] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SAVED_DESIGNS, [])
  );
  const [designSaveName, setDesignSaveName] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const [copiedCode, setCopiedCode] = useState('');
  const [importCodeInput, setImportCodeInput] = useState('');
  const [importCodeError, setImportCodeError] = useState('');
  const [showSizeFinder, setShowSizeFinder] = useState(false);
  const [finderHeightCm, setFinderHeightCm] = useState(172);
  const [finderWeightKg, setFinderWeightKg] = useState(68);
  const [finderFitPref, setFinderFitPref] = useState('Regular');
  const [tryOnMode, setTryOnMode] = useState('garment'); // 'garment' | 'avatar'
  const [avatarSkinTone, setAvatarSkinTone] = useState(AVATAR_SKIN_TONES[0].hex);
  const [pinMobile3D, setPinMobile3D] = useState(true);
  const [editorTab, setEditorTab] = useState('all'); // 'all' | 'cut' | 'color' | 'print' | 'size'

  const fileInputRef = useRef(null);
  const prevSportIdRef = useRef(activeSport.id);
  const pendingLocalPresetRef = useRef(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SAVED_DESIGNS, savedDesigns);
  }, [savedDesigns]);

  const applyPresetFields = (preset) => {
    const nextApparel = preset.apparelType || activeSport.defaultApparel || 'Match Jersey';
    const nextFit = preset.genderFit || 'Men';
    setApparelType(nextApparel);
    setGenderFit(nextFit);
    setSizeChartTab(nextFit);
    const validSizes = SIZES_BY_FIT[nextFit] || SIZES_BY_FIT.Men;
    setSize(preset.size && validSizes.includes(preset.size) ? preset.size : validSizes[2] || validSizes[0]);
    setSleeveStyle(preset.sleeveStyle || defaultSleeveForApparel(nextApparel));
    setFabricGrade(preset.fabricGrade || FABRIC_GRADES[0].id);
    setPrimaryColor(preset.primaryColor || activeSport.primaryColor);
    setAccentColor(preset.accentColor || activeSport.accentColor);
    setTextColor(preset.textColor || 'auto');
    setCollarStyle(preset.collarStyle || 'Crew Neck');
    setPattern(preset.pattern || 'V-Chevron');
    setSleeveTrim(preset.sleeveTrim !== false);
    setFontStyle(preset.fontStyle || TYPOGRAPHY_STYLES[0].id);
    setTextOutline(Boolean(preset.textOutline));
    setFlagBadge(preset.flagBadge || 'None');
    setTeamName(preset.teamName || '');
    setPlayerName(preset.playerName || '');
    setJerseyNumber(preset.jerseyNumber || '');
    setSponsorSubText(preset.sponsorSubText || '');
    setLogoDataUrl(preset.logoDataUrl || '');
    setLogoFileName(preset.logoFileName || '');
    setLogoPlacement(preset.logoPlacement || 'Left Chest');
    setLayout(preset.layout ? { ...DEFAULT_LAYOUT, ...preset.layout } : { ...DEFAULT_LAYOUT });
  };

  useEffect(() => {
    const localPreset = pendingLocalPresetRef.current;
    if (localPreset && localPreset.sportId === activeSport.id) {
      pendingLocalPresetRef.current = null;
      prevSportIdRef.current = activeSport.id;
      applyPresetFields(localPreset);
      return;
    }

    if (initialPreset && initialPreset.sportId === activeSport.id) {
      applyPresetFields({
        ...initialPreset,
        teamName: initialPreset.teamName ?? 'BHARAT CLUB',
        playerName: initialPreset.playerName ?? 'SHARMA',
        jerseyNumber: initialPreset.jerseyNumber ?? '18',
        flagBadge: initialPreset.flagBadge ?? 'Back Neck',
      });
      prevSportIdRef.current = activeSport.id;
      if (onClearInitialPreset) onClearInitialPreset();
      return;
    }

    if (prevSportIdRef.current !== activeSport.id) {
      prevSportIdRef.current = activeSport.id;
      const nextApparel = activeSport.defaultApparel || 'Match Jersey';
      setApparelType(nextApparel);
      setSleeveStyle(defaultSleeveForApparel(nextApparel));
      setPrimaryColor(activeSport.primaryColor || '#0F2942');
      setAccentColor(activeSport.accentColor || '#E11D48');
    }
  }, [activeSport, initialPreset, onClearInitialPreset]);

  const sportRate = ownerRates[activeSport.id] || {
    basePrice: activeSport.basePrice,
    printingCharge: activeSport.printingCharge,
    bulkDiscount: activeSport.bulkDiscount,
  };

  // In squad mode, preview whichever player row is selected
  const activeSquadRow = useMemo(
    () => squadRoster.find((r) => r.id === activeSquadRowId) || squadRoster[0],
    [squadRoster, activeSquadRowId]
  );

  const previewPlayerName =
    orderMode === 'squad' && activeSquadRow ? activeSquadRow.playerName : playerName;
  const previewJerseyNumber =
    orderMode === 'squad' && activeSquadRow ? activeSquadRow.jerseyNumber : jerseyNumber;
  const previewGenderFit =
    orderMode === 'squad' && activeSquadRow ? activeSquadRow.genderFit || genderFit : genderFit;

  const totalSquadQty = useMemo(
    () => squadRoster.reduce((sum, r) => sum + Math.max(1, Number(r.quantity) || 1), 0),
    [squadRoster]
  );

  const effectiveQty = orderMode === 'squad' ? totalSquadQty : quantity;

  const hasCustomization = Boolean(
    teamName.trim() ||
      previewPlayerName.trim() ||
      previewJerseyNumber.trim() ||
      sponsorSubText.trim() ||
      logoDataUrl ||
      flagBadge !== 'None'
  );

  const pricing = useMemo(
    () =>
      calculateItemPricing({
        sportRate,
        apparelType,
        fabricGrade,
        genderFit: previewGenderFit,
        quantity: effectiveQty,
        hasCustomization,
      }),
    [sportRate, apparelType, fabricGrade, previewGenderFit, effectiveQty, hasCustomization]
  );

  const handleSelectGenderFit = (nextFit) => {
    setGenderFit(nextFit);
    setSizeChartTab(nextFit);
    const allowed = SIZES_BY_FIT[nextFit] || SIZES_BY_FIT.Men;
    if (!allowed.includes(size)) {
      setSize(nextFit === 'Kids' ? allowed[2] : 'M');
    }
    setSquadRoster((prev) =>
      prev.map((row) =>
        row.genderFit
          ? row
          : {
              ...row,
              size: allowed.includes(row.size) ? row.size : nextFit === 'Kids' ? allowed[2] : 'M',
            }
      )
    );
  };

  const handleSelectApparelType = (nextType) => {
    setApparelType(nextType);
    const meta = APPAREL_TYPES.find((a) => a.id === nextType);
    setSleeveStyle(meta?.defaultSleeve || defaultSleeveForApparel(nextType));
    if (nextType === 'Polo Match Shirt') {
      setCollarStyle('Polo Collar');
    } else if (
      nextType === 'Track Jacket' ||
      nextType === 'Tracksuit' ||
      nextType === 'Quarter-Zip Top' ||
      nextType === 'Coach Wind Vest'
    ) {
      setCollarStyle('Mandarin Collar');
    }
    if (['Match Shorts', 'Track Pants', 'Compression Tights', 'Sports Skort', 'Athletic Socks'].includes(nextType)) {
      setActivePlaceTarget(null);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoDataUrl(reader.result);
        setLogoFileName(file.name);
        setPreviewView('front');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoDataUrl('');
    setLogoFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleApplyPalette = (pal) => {
    setPrimaryColor(pal.primary);
    setAccentColor(pal.accent);
    setTextColor(pal.text);
    setPattern(pal.pattern);
  };

  const handleFlipHomeAway = () => {
    const prevPri = primaryColor;
    const prevAcc = accentColor;
    setPrimaryColor(prevAcc);
    setAccentColor(prevPri);
    if (textColor && textColor !== 'auto') {
      if (textColor.toUpperCase() === prevAcc.toUpperCase()) {
        setTextColor(prevPri);
      } else if (textColor.toUpperCase() === prevPri.toUpperCase()) {
        setTextColor(prevAcc);
      }
    }
  };

  const liveShareCode = useMemo(
    () =>
      encodeDesignCode({
        sportId: activeSport.id,
        apparelType,
        genderFit,
        sleeveStyle,
        fabricGrade,
        primaryColor,
        accentColor,
        textColor,
        collarStyle,
        pattern,
        fontStyle,
        textOutline,
        sleeveTrim,
        flagBadge,
        teamName,
        playerName: previewPlayerName,
        jerseyNumber: previewJerseyNumber,
        sponsorSubText,
        logoDataUrl,
        logoPlacement,
        layout,
      }),
    [
      activeSport.id,
      apparelType,
      genderFit,
      sleeveStyle,
      fabricGrade,
      primaryColor,
      accentColor,
      textColor,
      collarStyle,
      pattern,
      fontStyle,
      textOutline,
      sleeveTrim,
      flagBadge,
      teamName,
      previewPlayerName,
      previewJerseyNumber,
      sponsorSubText,
      logoDataUrl,
      logoPlacement,
      layout,
    ]
  );

  const handleCopyShareCode = () => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(liveShareCode).catch(() => {});
    }
    setCopiedCode(liveShareCode);
    setTimeout(() => setCopiedCode(''), 4000);
  };

  const handleClearPrintText = () => {
    setTeamName('');
    setPlayerName('');
    setJerseyNumber('');
    setSponsorSubText('');
    setFlagBadge('None');
  };

  const handleLoadShareCode = (e) => {
    e.preventDefault();
    setImportCodeError('');
    const decoded = decodeDesignCode(importCodeInput);
    if (!decoded) {
      setImportCodeError('Invalid code. Paste a valid SPZ-... design code.');
      return;
    }
    const sportExists = SPORTS_CATALOG.some((s) => s.id === decoded.sportId);
    if (!sportExists) {
      setImportCodeError('Unsupported sport inside design code.');
      return;
    }
    handleLoadPreset(decoded);
    setImportCodeInput('');
    setSaveNotice('Loaded kit from Share Code!');
    setTimeout(() => setSaveNotice(''), 2500);
  };

  const recommendedFitResult = useMemo(
    () =>
      recommendIndianSize({
        heightCm: finderHeightCm,
        weightKg: finderWeightKg,
        genderFit,
        fitPref: finderFitPref,
      }),
    [finderHeightCm, finderWeightKg, genderFit, finderFitPref]
  );

  const heightFeetInches = useMemo(() => {
    const totalIn = Math.round(Number(finderHeightCm) / 2.54);
    const ft = Math.floor(totalIn / 12);
    const inc = totalIn % 12;
    return `${ft}'${inc}"`;
  }, [finderHeightCm]);

  const handleRandomize = () => {
    const pal = PRO_KIT_PALETTES[Math.floor(Math.random() * PRO_KIT_PALETTES.length)];
    const pat = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const col =
      apparelType === 'Polo Match Shirt'
        ? 'Polo Collar'
        : apparelType === 'Track Jacket' || apparelType === 'Tracksuit' || apparelType === 'Quarter-Zip Top'
        ? 'Mandarin Collar'
        : COLLAR_STYLES[Math.floor(Math.random() * COLLAR_STYLES.length)];
    setPrimaryColor(pal.primary);
    setAccentColor(pal.accent);
    setTextColor(pal.text);
    setPattern(pat);
    setCollarStyle(col);
  };

  const handleResetDesign = () => {
    const defApparel = activeSport.defaultApparel || 'Match Jersey';
    const defMeta = APPAREL_TYPES.find((a) => a.id === defApparel);
    setApparelType(defApparel);
    setGenderFit('Men');
    setSizeChartTab('Men');
    setSleeveStyle(defMeta?.defaultSleeve || defaultSleeveForApparel(defApparel));
    setFabricGrade(FABRIC_GRADES[0].id);
    setPrimaryColor(activeSport.primaryColor);
    setAccentColor(activeSport.accentColor);
    setTextColor('auto');
    setCollarStyle(defMeta?.defaultCollar || 'Crew Neck');
    setPattern('V-Chevron');
    setSleeveTrim(true);
    setFontStyle(TYPOGRAPHY_STYLES[0].id);
    setTextOutline(false);
    setFlagBadge('Back Neck');
    setTeamName('BHARAT CLUB');
    setPlayerName('SHARMA');
    setJerseyNumber('18');
    setSponsorSubText('');
    setSize('L');
    setQuantity(1);
    setLayout({ ...DEFAULT_LAYOUT });
    setActivePlaceTarget(null);
    handleRemoveLogo();
  };

  const handleUpdateLayoutField = (key, field, value) => {
    setLayout((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleCanvasPlace = (targetKey, coords) => {
    setLayout((prev) => ({
      ...prev,
      [targetKey]: {
        ...prev[targetKey],
        side: coords.side,
        xOffset: coords.xOffset,
        y: coords.y,
      },
    }));
    if (targetKey === 'logoPos') {
      setLogoPlacement('Custom');
    }
    if (targetKey === 'flagPos' && (flagBadge === 'None' || flagBadge === 'Right Sleeve')) {
      setFlagBadge('Custom');
    }
  };

  const handleSavePreset = () => {
    const label =
      designSaveName.trim() || `${activeSport.name} ${pattern} (${savedDesigns.length + 1})`;
    const preset = {
      id: `des-${Date.now()}`,
      label,
      sportId: activeSport.id,
      sportName: activeSport.name,
      apparelType,
      sleeveStyle,
      genderFit,
      fabricGrade,
      primaryColor,
      accentColor,
      textColor,
      collarStyle,
      pattern,
      sleeveTrim,
      fontStyle,
      textOutline,
      flagBadge,
      teamName,
      playerName,
      jerseyNumber,
      sponsorSubText,
      logoDataUrl,
      logoPlacement,
      layout,
    };
    setSavedDesigns((prev) => [preset, ...prev].slice(0, 8));
    setDesignSaveName('');
    setSaveNotice(`Saved "${label}"`);
    setTimeout(() => setSaveNotice(''), 2400);
  };

  const handleLoadPreset = (preset) => {
    if (preset.sportId === activeSport.id) {
      applyPresetFields(preset);
      return;
    }
    pendingLocalPresetRef.current = preset;
    onChangeSportId(preset.sportId);
  };

  const handleAddSquadRow = () => {
    const nextNum = String(squadRoster.length + 1).padStart(2, '0');
    const newId = `p-${Date.now()}`;
    setSquadRoster((prev) => [
      ...prev,
      {
        id: newId,
        genderFit,
        playerName: `PLAYER ${nextNum}`,
        jerseyNumber: nextNum,
        size: SIZES_BY_FIT[genderFit]?.[2] || 'L',
        quantity: 1,
      },
    ]);
    setActiveSquadRowId(newId);
    setPreviewView('back');
  };

  const handleUpdateSquadRow = (id, field, val) => {
    setSquadRoster((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: val } : row))
    );
  };

  const handleRemoveSquadRow = (id) => {
    if (squadRoster.length <= 1) return;
    setSquadRoster((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAdd = () => {
    const basePayload = {
      sportId: activeSport.id,
      sportName: activeSport.name,
      fabricSpec: `${fabricGrade} (${activeSport.fabricSpec})`,
      fabricGrade,
      apparelType,
      sleeveStyle,
      genderFit,
      primaryColor,
      accentColor,
      textColor,
      collarStyle,
      pattern,
      sleeveTrim,
      fontStyle,
      textOutline,
      flagBadge,
      teamName: teamName.trim(),
      sponsorSubText: sponsorSubText.trim(),
      logoDataUrl,
      logoPlacement,
      layout,
      hasCustomLogo: Boolean(logoDataUrl),
      hasCustomization,
    };

    if (orderMode === 'squad') {
      const squadTotal = totalSquadQty;
      squadRoster.forEach((row) => {
        onAddToCart({
          ...basePayload,
          id: `${activeSport.id}-${Date.now()}-${row.id}`,
          genderFit: row.genderFit || genderFit,
          playerName: row.playerName.trim(),
          jerseyNumber: row.jerseyNumber.trim(),
          size: row.size,
          quantity: Math.max(1, Number(row.quantity) || 1),
          bulkQtyOverride: squadTotal,
        });
      });
    } else {
      onAddToCart({
        ...basePayload,
        id: `${activeSport.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        genderFit,
        playerName: playerName.trim(),
        jerseyNumber: jerseyNumber.trim(),
        size,
        quantity,
      });
    }

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2800);
  };

  const scrollToStudioStep = (stepId) => {
    const el = document.getElementById(stepId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const stepScrollOffsetClass = pinMobile3D
    ? 'scroll-mt-[335px] min-[390px]:scroll-mt-[365px] sm:scroll-mt-[410px] lg:scroll-mt-24 xl:scroll-mt-28'
    : 'scroll-mt-[112px] lg:scroll-mt-24 xl:scroll-mt-28';

  return (
    <div>
      {/* Cohesive India Navy Studio Header Band */}
      <div className="bg-[#0F2942] text-white border-b-4 border-[#EA580C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-[0.16em]">
              Real-Time 360° 3D Sublimation Configurator
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
              spized 3D Custom Studio — {activeSport.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/25 bg-white/10 hover:bg-white hover:text-[#0F2942] text-xs font-semibold uppercase tracking-wider text-white transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Randomize Pro Kit</span>
            </button>
            <button
              type="button"
              onClick={handleResetDesign}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/25 bg-white/10 hover:bg-white hover:text-[#0F2942] text-xs font-semibold uppercase tracking-wider text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSizeChartTab(genderFit);
                setShowSizeChart(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-[#0F2942] hover:bg-[#F59E0B] hover:text-[#111111] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Indian Size Chart</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-24 lg:py-8">

      {/* Saved 3D Designs Shelf */}
      {savedDesigns.length > 0 && (
        <div className="mt-5 p-3.5 bg-[#F5F5F7] border border-[#E5E7EB]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
              Saved 3D Kit Presets ({savedDesigns.length})
            </span>
            <span className="text-[11px] text-[#6B7280]">Click any 3D preset to reload</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {savedDesigns.map((des) => (
              <div
                key={des.id}
                className="shrink-0 w-44 bg-white border border-[#E5E7EB] hover:border-[#111111] p-2 flex items-center gap-2.5 group"
              >
                <button
                  type="button"
                  onClick={() => handleLoadPreset(des)}
                  className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                >
                  <Wear3DThumbnail
                    apparelType={des.apparelType}
                    sleeveStyle={des.sleeveStyle}
                    genderFit={des.genderFit || 'Men'}
                    primaryColor={des.primaryColor}
                    accentColor={des.accentColor}
                    textColor={des.textColor}
                    collarStyle={des.collarStyle}
                    pattern={des.pattern}
                    fontStyle={des.fontStyle}
                    textOutline={des.textOutline}
                    sleeveTrim={des.sleeveTrim}
                    flagBadge={des.flagBadge}
                    teamName={des.teamName}
                    jerseyNumber={des.jerseyNumber}
                    sportName={des.sportName}
                    className="w-11 h-11 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111111] truncate">{des.label}</p>
                    <p className="text-[10px] text-[#6B7280] truncate">{des.sportName}</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSavedDesigns((p) => p.filter((x) => x.id !== des.id))}
                  className="p-1 text-[#9CA3AF] hover:text-red-700"
                  aria-label="Delete saved preset"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="block lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start pt-4 lg:pt-7">
        {/* Left: Live 3D Viewport (Pinnable top on mobile/tablet, sticky column on desktop) */}
        <div
          className={`lg:col-span-5 mb-5 lg:mb-0 space-y-3 ${
            pinMobile3D ? 'sticky top-[96px] z-20 lg:top-24 xl:top-28' : 'lg:sticky lg:top-24 xl:top-28'
          }`}
        >
          <div>
            {/* Virtual Try-On Mode Switcher */}
            <div className="p-2 sm:p-2.5 bg-white border border-[#E5E7EB] space-y-1.5 sm:space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F2942]">
                  View Mode
                </span>
                <div className="flex items-center gap-2">
                  {tryOnMode === 'avatar' && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-[#6B7280] font-semibold">Tone:</span>
                      {AVATAR_SKIN_TONES.map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => setAvatarSkinTone(tone.hex)}
                          title={tone.label}
                          className={`w-4 h-4 rounded-full border ${
                            avatarSkinTone === tone.hex
                              ? 'ring-2 ring-[#0F2942] ring-offset-1 border-[#111111]'
                              : 'border-black/20'
                          }`}
                          style={{ backgroundColor: tone.hex }}
                          aria-label={`Skin tone ${tone.label}`}
                        />
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setPinMobile3D((p) => !p)}
                    className={`lg:hidden px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                      pinMobile3D
                        ? 'bg-[#0F2942] text-white border-[#0F2942]'
                        : 'bg-[#F8FAFC] text-[#0F2942] border-[#CBD5E1]'
                    }`}
                  >
                    {pinMobile3D ? 'Pinned Top • Unpin' : 'Pin 3D Top'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'garment', label: '3D Garment', icon: Box },
                  { id: 'avatar', label: '3D Athlete Model', icon: UserCheck },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = tryOnMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTryOnMode(m.id)}
                      className={`min-h-[36px] inline-flex items-center justify-center gap-1 px-2 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                        active
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-[#F8FAFC] text-[#0F2942] border-[#E5E7EB] hover:border-[#0F2942]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-t-0 lg:border-t lg:mt-3 border-[#E5E7EB] bg-[#F5F5F7] shadow-sm lg:shadow-none">
              <div className="hidden lg:flex px-3 sm:px-4 py-3 bg-white border-b border-[#E5E7EB] flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    {GENDER_FITS.find((g) => g.id === previewGenderFit)?.label || "Men's Cut"} • {apparelType}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">{fabricGrade}</p>
                </div>

                <div className="inline-flex border border-[#E5E7EB] bg-[#F5F5F7]">
                  {[
                    { id: 'front', label: 'Front 3D' },
                    { id: 'angle', label: '3/4 3D' },
                    { id: 'back', label: 'Back 3D' },
                  ].map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setPreviewView(cam.id)}
                      className={`px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                        previewView === cam.id
                          ? 'bg-[#111111] text-white'
                          : 'text-[#4B5563] hover:text-[#111111]'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>
              </div>

              <Wear3DViewer
                apparelType={apparelType}
                sleeveStyle={sleeveStyle}
                genderFit={previewGenderFit}
                tryOnMode={tryOnMode}
                skinTone={avatarSkinTone}
                primaryColor={primaryColor}
                accentColor={accentColor}
                textColor={textColor}
                collarStyle={collarStyle}
                pattern={pattern}
                fontStyle={fontStyle}
                textOutline={textOutline}
                sleeveTrim={sleeveTrim}
                flagBadge={flagBadge}
                teamName={teamName}
                playerName={previewPlayerName}
                jerseyNumber={previewJerseyNumber}
                sponsorSubText={sponsorSubText}
                logoDataUrl={logoDataUrl}
                logoPlacement={logoPlacement}
                layout={layout}
                sportName={activeSport.name}
                cameraView={previewView}
                onChangeCameraView={setPreviewView}
                activePlaceTarget={activePlaceTarget}
                onCanvasPlace={handleCanvasPlace}
                heightClass={
                  pinMobile3D
                    ? 'h-[180px] min-[390px]:h-[210px] sm:h-[250px] lg:h-[430px] xl:h-[490px]'
                    : 'h-[300px] sm:h-[380px] lg:h-[430px] xl:h-[490px]'
                }
              />

              {/* Mobile / Tablet Quick Step Jump & Tab Switcher Strip */}
              <div className="lg:hidden grid grid-cols-4 divide-x divide-[#E5E7EB] border-t border-[#E5E7EB] bg-white">
                {[
                  { id: 'studio-step-1', tab: 'cut', label: '1. Cut' },
                  { id: 'studio-step-2', tab: 'color', label: '2. Color' },
                  { id: 'studio-step-3', tab: 'print', label: '3. Print' },
                  { id: 'studio-step-4', tab: 'size', label: '4. Size' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      if (editorTab !== 'all') setEditorTab(st.tab);
                      setTimeout(() => scrollToStudioStep(st.id), 30);
                    }}
                    className={`min-h-[38px] py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider touch-manipulation transition-colors ${
                      editorTab === st.tab
                        ? 'bg-[#0F2942] text-white'
                        : 'text-[#0F2942] hover:bg-[#FFF7ED] hover:text-[#EA580C]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="hidden lg:flex px-4 py-3 bg-white border-t border-[#E5E7EB] flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                <span>Sublimation Print — No Peeling</span>
                <span>
                  <strong className="text-[#111111]">{pattern}</strong> |{' '}
                  <strong className="text-[#111111]">{collarStyle}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Save & Share Controls (Desktop Sticky Sidebar) */}
          <div className="hidden lg:block space-y-3">
            <div className="p-3.5 border border-[#E5E7EB] bg-white flex items-center gap-2">
              <input
                type="text"
                value={designSaveName}
                onChange={(e) => setDesignSaveName(e.target.value)}
                placeholder="Name this kit (e.g. Home Match Kit)..."
                className="flex-1 px-3 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-xs"
              />
              <button
                type="button"
                onClick={handleSavePreset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F5F5F7] hover:bg-[#111111] text-[#111111] hover:text-white border border-[#111111] text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save 3D</span>
              </button>
            </div>
            {saveNotice && (
              <p className="text-xs font-semibold text-[#14532D] px-1">{saveNotice}</p>
            )}

            <div className="p-3.5 border border-[#E5E7EB] bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F2942] flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-[#EA580C]" />
                  <span>Quick Kit Code</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0F2942] hover:bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
              <p className="font-mono text-[11px] bg-[#F8FAFC] border border-[#E5E7EB] px-2 py-1.5 truncate text-[#0F2942] select-all" title={liveShareCode}>
                {liveShareCode}
              </p>
              <form onSubmit={handleLoadShareCode} className="flex gap-1.5">
                <input
                  type="text"
                  value={importCodeInput}
                  onChange={(e) => {
                    setImportCodeInput(e.target.value);
                    if (importCodeError) setImportCodeError('');
                  }}
                  placeholder="Paste teammate SPZ-... code"
                  className="flex-1 px-2.5 py-1.5 border border-[#E5E7EB] focus:border-[#0F2942] focus:outline-none text-[11px] font-mono"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 border border-[#0F2942] text-[#0F2942] hover:bg-[#0F2942] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  Load
                </button>
              </form>
              {importCodeError && (
                <p className="text-[11px] font-medium text-red-700">{importCodeError}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Quick-Tabbed Easy Customization Studio */}
        <div className="lg:col-span-7 space-y-5 lg:space-y-6">
          <div className="p-2 bg-white border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F2942] px-1">
              Quick Edit Section
            </span>
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'all', label: 'All Steps' },
                { id: 'cut', label: '1. Wear & Cut' },
                { id: 'color', label: '2. Colors' },
                { id: 'print', label: '3. Text & Logo' },
                { id: 'size', label: '4. Size & Cart' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border touch-manipulation transition-colors ${
                    editorTab === t.id
                      ? 'bg-[#0F2942] text-white border-[#0F2942]'
                      : 'bg-[#F8FAFC] text-[#334155] border-[#E5E7EB] hover:border-[#0F2942]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. Sport, Apparel Cut & Fabric GSM Grade */}
          {(editorTab === 'all' || editorTab === 'cut') && (
          <div
            id="studio-step-1"
            className={`${stepScrollOffsetClass} p-3.5 sm:p-5 border border-[#E5E7EB] bg-white space-y-4`}
          >
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
              1. Sport, Garment Cut &amp; Fabric GSM Grade
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                  Gender &amp; Body Cut
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {GENDER_FITS.map((fit) => {
                    const active = genderFit === fit.id;
                    return (
                      <button
                        key={fit.id}
                        type="button"
                        onClick={() => handleSelectGenderFit(fit.id)}
                        className={`p-2.5 border text-left transition-colors ${
                          active
                            ? 'bg-[#0F2942] text-white border-[#0F2942]'
                            : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#0F2942]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold">{fit.label}</span>
                          {fit.priceOffset < 0 && (
                            <span
                              className={`text-[10px] font-bold ${
                                active ? 'text-[#F59E0B]' : 'text-[#047857]'
                              }`}
                            >
                              -{formatINR(Math.abs(fit.priceOffset))}
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-[10px] mt-0.5 truncate ${
                            active ? 'text-white/75' : 'text-[#6B7280]'
                          }`}
                        >
                          {fit.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Sport Discipline (30 Sports)
                </label>
                <select
                  value={activeSport.id}
                  onChange={(e) => onChangeSportId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm font-medium bg-white"
                >
                  {SPORTS_CATALOG.map((sport) => (
                    <option key={sport.id} value={sport.id}>
                      {sport.name} ({sport.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                    Apparel Type ({APPAREL_TYPES.length} Custom Garments)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {APPAREL_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setApparelCatFilter(cat)}
                        className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                          apparelCatFilter === cat
                            ? 'bg-[#0F2942] text-white border-[#0F2942]'
                            : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#0F2942]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2">
                  {(apparelCatFilter === 'All Wear'
                    ? APPAREL_TYPES
                    : APPAREL_TYPES.filter((t) => t.category === apparelCatFilter)
                  ).map((type) => {
                    const isSelected = apparelType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleSelectApparelType(type.id)}
                        className={`p-2.5 border text-left transition-colors ${
                          isSelected
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#0F2942]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold leading-tight">{type.label}</span>
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              isSelected ? 'text-[#F59E0B]' : 'text-[#6B7280]'
                            }`}
                          >
                            {type.priceOffset > 0
                              ? `+${formatINR(type.priceOffset)}`
                              : type.priceOffset < 0
                              ? `-${formatINR(Math.abs(type.priceOffset))}`
                              : 'Base'}
                          </span>
                        </div>
                        <p
                          className={`text-[10px] mt-0.5 truncate ${
                            isSelected ? 'text-white/75' : 'text-[#6B7280]'
                          }`}
                        >
                          {type.category}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {!isBottomOnly && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                  Sleeve Cut / Length
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SLEEVE_STYLES.map((sl) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setSleeveStyle(sl.id)}
                      className={`px-3 py-2 text-xs font-semibold border text-center transition-colors ${
                        sleeveStyle === sl.id
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                      }`}
                    >
                      {sl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                Fabric Weight &amp; Weave Grade
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FABRIC_GRADES.map((fg) => (
                  <button
                    key={fg.id}
                    type="button"
                    onClick={() => setFabricGrade(fg.id)}
                    className={`p-3 border text-left transition-colors ${
                      fabricGrade === fg.id
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#111111]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold">{fg.label.split(' ')[0]} GSM</span>
                      <span
                        className={`text-[10px] font-semibold ${
                          fabricGrade === fg.id ? 'text-white/80' : 'text-[#6B7280]'
                        }`}
                      >
                        {fg.priceOffset === 0 ? 'Included' : `+${formatINR(fg.priceOffset)}`}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 ${
                        fabricGrade === fg.id ? 'text-white/80' : 'text-[#6B7280]'
                      }`}
                    >
                      {fg.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
          )}

          {/* 2. 3-Color System, Collar, Trim & 12 Patterns */}
          {(editorTab === 'all' || editorTab === 'color') && (
          <div
            id="studio-step-2"
            className={`${stepScrollOffsetClass} p-3.5 sm:p-5 border border-[#E5E7EB] bg-white space-y-5`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
                2. Colors, Trim, Collar &amp; 12 Pro Patterns
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleFlipHomeAway}
                  title="Swap Primary & Accent colors for Away Kit"
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#0F2942] bg-[#0F2942] hover:bg-[#EA580C] hover:border-[#EA580C] text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Home ↔ Away</span>
                </button>
                {PRO_KIT_PALETTES.slice(0, 4).map((pal) => (
                  <button
                    key={pal.name}
                    type="button"
                    onClick={() => handleApplyPalette(pal)}
                    title={pal.name}
                    className="inline-flex items-center gap-1 px-2 py-1 border border-[#E5E7EB] hover:border-[#111111] bg-[#F5F5F7] text-[10px] font-semibold text-[#111111]"
                  >
                    <span
                      className="w-2.5 h-2.5 border border-black/20"
                      style={{ backgroundColor: pal.primary }}
                    />
                    <span
                      className="w-2.5 h-2.5 border border-black/20"
                      style={{ backgroundColor: pal.accent }}
                    />
                    <span className="hidden sm:inline">{pal.name.split('&')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Primary Color */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                    Primary
                  </label>
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-6 h-6 border border-[#E5E7EB] cursor-pointer p-0"
                    aria-label="Custom Primary Color"
                  />
                </div>
                <div className="grid grid-cols-6 gap-1.5 sm:gap-1">
                  {PRO_COLOR_SWATCHES.map((sw) => (
                    <button
                      key={`pri-${sw.hex}`}
                      type="button"
                      onClick={() => setPrimaryColor(sw.hex)}
                      title={sw.name}
                      className={`h-9 sm:h-7 border ${
                        primaryColor.toUpperCase() === sw.hex.toUpperCase()
                          ? 'border-[#111111] ring-2 ring-[#111111] ring-offset-1'
                          : 'border-[#E5E7EB]'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                      aria-label={`Primary ${sw.name}`}
                    />
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                    Accent / Pattern
                  </label>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-6 h-6 border border-[#E5E7EB] cursor-pointer p-0"
                    aria-label="Custom Accent Color"
                  />
                </div>
                <div className="grid grid-cols-6 gap-1.5 sm:gap-1">
                  {PRO_COLOR_SWATCHES.map((sw) => (
                    <button
                      key={`acc-${sw.hex}`}
                      type="button"
                      onClick={() => setAccentColor(sw.hex)}
                      title={sw.name}
                      className={`h-9 sm:h-7 border ${
                        accentColor.toUpperCase() === sw.hex.toUpperCase()
                          ? 'border-[#111111] ring-2 ring-[#111111] ring-offset-1'
                          : 'border-[#E5E7EB]'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                      aria-label={`Accent ${sw.name}`}
                    />
                  ))}
                </div>
              </div>

              {/* Typography Color */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                    Text &amp; Number
                  </label>
                  <button
                    type="button"
                    onClick={() => setTextColor('auto')}
                    className={`px-1.5 py-0.5 text-[10px] font-semibold border ${
                      textColor === 'auto'
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                    }`}
                  >
                    Auto
                  </button>
                </div>
                <div className="grid grid-cols-6 gap-1.5 sm:gap-1">
                  {PRO_COLOR_SWATCHES.map((sw) => (
                    <button
                      key={`txt-${sw.hex}`}
                      type="button"
                      onClick={() => setTextColor(sw.hex)}
                      title={sw.name}
                      className={`h-9 sm:h-7 border ${
                        textColor.toUpperCase() === sw.hex.toUpperCase()
                          ? 'border-[#111111] ring-2 ring-[#111111] ring-offset-1'
                          : 'border-[#E5E7EB]'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                      aria-label={`Text ${sw.name}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 12 Pro Sublimation Patterns */}
            <div className="pt-3 border-t border-[#E5E7EB]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                Sublimation Pattern (12 Pro Layouts)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PATTERNS.map((pat) => (
                  <button
                    key={pat}
                    type="button"
                    onClick={() => setPattern(pat)}
                    className={`px-3 py-2 text-xs font-medium border text-left transition-colors ${
                      pattern === pat
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                    }`}
                  >
                    {pat}
                  </button>
                ))}
              </div>
            </div>

            {/* Collar & Cuff Trim */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E5E7EB]">
              {!isBottomOnly && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                    Collar Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {COLLAR_STYLES.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setCollarStyle(style)}
                        className={`px-2.5 py-2 text-xs font-medium border text-left transition-colors ${
                          collarStyle === style
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={isBottomOnly ? 'sm:col-span-3' : ''}>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                  {isBottomOnly ? 'Waist & Hem Trim' : 'Cuff & Hem Trim'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSleeveTrim(true)}
                    className={`px-2.5 py-2 text-xs font-medium border ${
                      sleeveTrim
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    Contrast
                  </button>
                  <button
                    type="button"
                    onClick={() => setSleeveTrim(false)}
                    className={`px-2.5 py-2 text-xs font-medium border ${
                      !sleeveTrim
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    Clean
                  </button>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* 3. Typography, Crest, Sponsor & India Flag Badge */}
          {(editorTab === 'all' || editorTab === 'print') && (
          <div
            id="studio-step-3"
            className={`${stepScrollOffsetClass} p-3.5 sm:p-5 border border-[#E5E7EB] bg-white space-y-4`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
                3. Typography, Crest &amp; India Tricolor Badge
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearPrintText}
                  className="px-2.5 py-1 border border-[#E5E7EB] hover:border-[#111111] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#374151]"
                >
                  Clear All Text
                </button>
                <span className="text-[11px] font-medium text-[#6B7280]">
                  Print Charge: {formatINR(sportRate.printingCharge)}/unit
                </span>
              </div>
            </div>

            {/* Font & Text Stroke */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Athletic Font Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TYPOGRAPHY_STYLES.map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => setFontStyle(tf.id)}
                      className={`px-2.5 py-2 text-xs font-medium border ${
                        fontStyle === tf.id
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Number Outline
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTextOutline(false)}
                    className={`px-2.5 py-2 text-xs font-medium border ${
                      !textOutline
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    Flat
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextOutline(true)}
                    className={`px-2.5 py-2 text-xs font-medium border ${
                      textOutline
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#374151] border-[#E5E7EB]'
                    }`}
                  >
                    Bordered
                  </button>
                </div>
              </div>
            </div>

            {/* Text Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Team / Chest Name (Front)
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={teamName}
                  onFocus={() => setPreviewView('front')}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. CHENNAI XI"
                  className="w-full px-3 py-2.5 sm:py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-base sm:text-sm uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                  Back Sponsor / Club Tagline
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={sponsorSubText}
                  onFocus={() => setPreviewView('back')}
                  onChange={(e) => setSponsorSubText(e.target.value)}
                  placeholder="e.g. EST. 2026 • TIRUPPUR"
                  className="w-full px-3 py-2.5 sm:py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-base sm:text-sm uppercase"
                />
              </div>
            </div>

            {orderMode === 'single' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                    Player Name (Back)
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={playerName}
                    onFocus={() => setPreviewView('back')}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="e.g. KUMAR"
                    className="w-full px-3 py-2.5 sm:py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-base sm:text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                    Jersey Number
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={jerseyNumber}
                    onChange={(e) => setJerseyNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="e.g. 07"
                    className="w-full px-3 py-2.5 sm:py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-base sm:text-sm font-mono"
                  />
                </div>
              </div>
            )}

            {/* India Flag Badge Placement */}
            <div className="pt-3 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                  India Tricolor Flag Crest
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Sublimated Indian flag woven-look emblem on garment.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FLAG_BADGE_POSITIONS.map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => {
                      setFlagBadge(pos);
                      if (pos === 'Back Neck') {
                        handleUpdateLayoutField('flagPos', 'side', 'back');
                        handleUpdateLayoutField('flagPos', 'xOffset', 0);
                        handleUpdateLayoutField('flagPos', 'y', 168);
                        setPreviewView('back');
                      }
                      if (pos === 'Chest') {
                        handleUpdateLayoutField('flagPos', 'side', 'front');
                        handleUpdateLayoutField('flagPos', 'xOffset', 0);
                        handleUpdateLayoutField('flagPos', 'y', 192);
                        setPreviewView('front');
                      }
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium border ${
                      flagBadge === pos
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Logo Upload */}
            <div className="pt-3 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                  Custom Team / Sponsor Logo
                </label>
                <p className="text-[11px] text-[#6B7280]">
                  PNG, SVG, or JPG crest mapped live onto the 3D jersey.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="spized-logo-upload"
                />
                <label
                  htmlFor="spized-logo-upload"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111] bg-white hover:bg-[#111111] hover:text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{logoDataUrl ? 'Replace Logo' : 'Upload Logo'}</span>
                </label>

                {logoDataUrl && (
                  <>
                    <select
                      value={logoPlacement}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLogoPlacement(val);
                        if (val === 'Left Chest') {
                          setLayout((p) => ({ ...p, logoPos: { ...p.logoPos, side: 'front', xOffset: 66, y: 245 } }));
                        } else if (val === 'Center Chest') {
                          setLayout((p) => ({ ...p, logoPos: { ...p.logoPos, side: 'front', xOffset: 0, y: 265 } }));
                        }
                      }}
                      className="px-2.5 py-2 border border-[#E5E7EB] text-xs font-medium bg-white"
                      aria-label="Logo Placement"
                    >
                      <option value="Left Chest">Left Chest</option>
                      <option value="Center Chest">Center Chest</option>
                      <option value="Right Sleeve">Right Sleeve</option>
                      <option value="Custom">Free Custom Position</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="p-2 border border-[#E5E7EB] text-[#6B7280] hover:text-red-700 hover:border-red-300"
                      title={`Remove ${logoFileName}`}
                      aria-label="Remove uploaded logo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Free Placement Studio: Move & Resize Anything Anywhere */}
            <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
              {isBottomOnly ? (
                <p className="text-[11px] text-[#4B5563] bg-[#F8FAFC] border border-[#E5E7EB] px-3 py-2">
                  Bottoms mode ({apparelType}): Customize Primary, Accent, Side Stripes &amp; Waist/Hem Trim above in 360° 3D. Switch to any Jersey, Polo, Jacket or Hoodie to freely position chest text &amp; crests.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                        <Crosshair className="w-3.5 h-3.5" />
                        <span>Free Placement — Move &amp; Resize Anywhere on 3D Garment</span>
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        Select an item below, then click directly on the 3D garment OR drag X / Y / Size sliders.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLayout({ ...DEFAULT_LAYOUT });
                        setActivePlaceTarget(null);
                      }}
                      className="px-2.5 py-1 border border-[#E5E7EB] hover:border-[#111111] text-[10px] font-semibold uppercase tracking-wider text-[#111111]"
                    >
                      Reset Positions
                    </button>
                  </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setActivePlaceTarget(null)}
                  className={`px-2.5 py-1.5 text-[11px] font-semibold border ${
                    activePlaceTarget === null
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                  }`}
                >
                  Orbit Only
                </button>
                {[
                  { key: 'teamPos', label: 'Team Name' },
                  { key: 'frontNumPos', label: 'Front #' },
                  { key: 'playerPos', label: 'Player Name' },
                  { key: 'backNumPos', label: 'Back #' },
                  { key: 'sponsorPos', label: 'Tagline' },
                  { key: 'logoPos', label: 'Logo' },
                  { key: 'flagPos', label: 'India Flag' },
                ].map((el) => (
                  <button
                    key={el.key}
                    type="button"
                    onClick={() => {
                      setActivePlaceTarget(el.key);
                      const side = layout[el.key]?.side || 'front';
                      setPreviewView(side);
                    }}
                    className={`px-2.5 py-1.5 text-[11px] font-semibold border ${
                      activePlaceTarget === el.key
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#F5F5F7] text-[#111111] border-[#E5E7EB] hover:border-[#111111]'
                    }`}
                  >
                    {el.label}
                  </button>
                ))}
              </div>

              {activePlaceTarget && layout[activePlaceTarget] && (
                <div className="p-3.5 bg-[#F5F5F7] border border-[#111111] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex border border-[#E5E7EB] bg-white">
                      {['front', 'back'].map((sideOption) => (
                        <button
                          key={sideOption}
                          type="button"
                          onClick={() => {
                            handleUpdateLayoutField(activePlaceTarget, 'side', sideOption);
                            setPreviewView(sideOption);
                          }}
                          className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                            layout[activePlaceTarget].side === sideOption
                              ? 'bg-[#111111] text-white'
                              : 'text-[#4B5563]'
                          }`}
                        >
                          {sideOption} Side
                        </button>
                      ))}
                    </div>

                    {(activePlaceTarget === 'frontNumPos' || activePlaceTarget === 'backNumPos') && (
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateLayoutField(
                            activePlaceTarget,
                            'visible',
                            layout[activePlaceTarget].visible === false
                          )
                        }
                        className={`px-3 py-1 text-[11px] font-semibold uppercase border ${
                          layout[activePlaceTarget].visible !== false
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                        }`}
                      >
                        {layout[activePlaceTarget].visible !== false ? 'Number: Shown' : 'Number: Hidden'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-[#4B5563] mb-1">
                        <span>Left / Right (X)</span>
                        <span className="font-mono">{layout[activePlaceTarget].xOffset}</span>
                      </div>
                      <input
                        type="range"
                        min={-150}
                        max={150}
                        value={layout[activePlaceTarget].xOffset}
                        onChange={(e) =>
                          handleUpdateLayoutField(
                            activePlaceTarget,
                            'xOffset',
                            Number(e.target.value)
                          )
                        }
                        className="w-full accent-[#111111]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-[#4B5563] mb-1">
                        <span>Top / Bottom (Y)</span>
                        <span className="font-mono">{layout[activePlaceTarget].y}</span>
                      </div>
                      <input
                        type="range"
                        min={155}
                        max={880}
                        value={layout[activePlaceTarget].y}
                        onChange={(e) =>
                          handleUpdateLayoutField(activePlaceTarget, 'y', Number(e.target.value))
                        }
                        className="w-full accent-[#111111]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-[#4B5563] mb-1">
                        <span>Scale / Size</span>
                        <span className="font-mono">{layout[activePlaceTarget].size}</span>
                      </div>
                <input
                        type="range"
                        min={18}
                        max={activePlaceTarget === 'backNumPos' ? 280 : 150}
                        value={layout[activePlaceTarget].size}
                        onChange={(e) =>
                          handleUpdateLayoutField(
                            activePlaceTarget,
                            'size',
                            Number(e.target.value)
                          )
                        }
                        className="w-full accent-[#111111]"
                      />
                    </div>
                  </div>
                </div>
              )}
                </>
              )}
            </div>
          </div>
          )}

          {/* 4. Order Mode (Single vs Squad Roster), Sizes & Live Pricing */}
          {(editorTab === 'all' || editorTab === 'size') && (
          <div
            id="studio-step-4"
            className={`${stepScrollOffsetClass} p-3.5 sm:p-5 border border-[#111111] bg-white space-y-5`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
              <div>
                <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111111]">
                  4. Sizing &amp; Squad Order Mode
                </h2>
                <p className="text-[11px] text-[#6B7280]">
                  Order one design or build an entire multi-player squad roster with individual names &amp; numbers.
                </p>
              </div>
              <div className="inline-flex border border-[#111111]">
                <button
                  type="button"
                  onClick={() => setOrderMode('single')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider ${
                    orderMode === 'single'
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111]'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Single Kit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOrderMode('squad');
                    setPreviewView('back');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider ${
                    orderMode === 'squad'
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Team Squad ({totalSquadQty})</span>
                </button>
              </div>
            </div>

            {orderMode === 'single' ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                        Indian Fit Size ({genderFit})
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowSizeFinder((s) => !s)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] hover:bg-[#0F2942] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                      >
                        <Ruler className="w-3 h-3" />
                        <span>{showSizeFinder ? 'Hide Size Finder' : 'Smart Size Finder'}</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(SIZES_BY_FIT[genderFit] || SIZES_BY_FIT.Men).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSize(s)}
                          className={`min-w-[46px] min-h-[40px] px-3 py-2 text-xs font-bold border transition-colors ${
                            size === s
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#111111]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                      Quantity ({BULK_DISCOUNT_MIN_QTY}+ for {sportRate.bulkDiscount}% Team Off)
                    </label>
                    <div className="inline-flex items-center border border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-2.5 hover:bg-[#F5F5F7] text-[#111111]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                        className="w-16 text-center text-sm font-bold focus:outline-none py-2"
                        aria-label="Quantity"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(500, q + 1))}
                        className="p-2.5 hover:bg-[#F5F5F7] text-[#111111]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {showSizeFinder && (
                  <div className="p-4 bg-[#F8FAFC] border border-[#0F2942] space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold uppercase tracking-wider text-[#0F2942] flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>Indian Height &amp; Weight Fit Finder ({genderFit})</span>
                      </span>
                      <div className="flex gap-1">
                        {['Slim', 'Regular', 'Relaxed'].map((pref) => (
                          <button
                            key={pref}
                            type="button"
                            onClick={() => setFinderFitPref(pref)}
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                              finderFitPref === pref
                                ? 'bg-[#0F2942] text-white border-[#0F2942]'
                                : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                            }`}
                          >
                            {pref}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-[#4B5563] mb-1">
                          <span>Height</span>
                          <span className="font-mono text-[#0F2942]">
                            {finderHeightCm} cm ({heightFeetInches})
                          </span>
                        </div>
                        <input
                          type="range"
                          min={105}
                          max={205}
                          value={finderHeightCm}
                          onChange={(e) => setFinderHeightCm(Number(e.target.value))}
                          className="w-full accent-[#0F2942]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-[#4B5563] mb-1">
                          <span>Weight</span>
                          <span className="font-mono text-[#0F2942]">{finderWeightKg} kg</span>
                        </div>
                        <input
                          type="range"
                          min={18}
                          max={120}
                          value={finderWeightKg}
                          onChange={(e) => setFinderWeightKg(Number(e.target.value))}
                          className="w-full accent-[#0F2942]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                      <p className="text-xs text-[#111111]">
                        Recommended {genderFit} Size:{' '}
                        <strong className="text-[#EA580C] text-sm">
                          {recommendedFitResult.size}
                        </strong>{' '}
                        <span className="text-[#6B7280]">({recommendedFitResult.chestNote})</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setSize(recommendedFitResult.size)}
                        className="px-3 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] font-bold uppercase tracking-wider transition-colors"
                      >
                        Apply {recommendedFitResult.size}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111111]">
                    Click any row to preview that player&apos;s Name &amp; Number in 3D
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSquadRoster(SAMPLE_SQUAD);
                        setActiveSquadRowId(SAMPLE_SQUAD[0].id);
                      }}
                      className="px-2.5 py-1.5 border border-[#E5E7EB] hover:border-[#111111] bg-[#F5F5F7] text-[11px] font-semibold uppercase tracking-wider"
                    >
                      Load 11-Player Squad
                    </button>
                    <button
                      type="button"
                      onClick={handleAddSquadRow}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-wider"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Player</span>
                    </button>
                  </div>
                </div>

                <div className="border border-[#E5E7EB] divide-y divide-[#E5E7EB] max-h-80 overflow-y-auto">
                  {squadRoster.map((row) => {
                    const isPreviewed = activeSquadRow?.id === row.id;
                    const rowFit = row.genderFit || genderFit;
                    const rowSizes = SIZES_BY_FIT[rowFit] || SIZES_BY_FIT.Men;
                    return (
                      <div
                        key={row.id}
                        onClick={() => {
                          setActiveSquadRowId(row.id);
                          setPreviewView('back');
                        }}
                        className={`p-2.5 grid grid-cols-12 gap-2 sm:gap-1.5 items-center cursor-pointer ${
                          isPreviewed ? 'bg-[#F5F5F7]' : 'bg-white hover:bg-[#F5F5F7]/60'
                        }`}
                      >
                        <input
                          type="text"
                          maxLength={16}
                          value={row.playerName}
                          onChange={(e) =>
                            handleUpdateSquadRow(row.id, 'playerName', e.target.value)
                          }
                          placeholder="PLAYER NAME"
                          className="col-span-7 sm:col-span-3 px-2 py-2 sm:py-1.5 border border-[#E5E7EB] bg-white text-base sm:text-xs uppercase font-medium"
                        />
                        <input
                          type="text"
                          maxLength={3}
                          value={row.jerseyNumber}
                          onChange={(e) =>
                            handleUpdateSquadRow(
                              row.id,
                              'jerseyNumber',
                              e.target.value.replace(/[^0-9]/g, '')
                            )
                          }
                          placeholder="#"
                          className="col-span-3 sm:col-span-2 px-1.5 py-2 sm:py-1.5 border border-[#E5E7EB] bg-white text-base sm:text-xs font-mono text-center"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveSquadRow(row.id);
                          }}
                          disabled={squadRoster.length <= 1}
                          className="col-span-2 sm:col-span-1 sm:order-last p-2 sm:p-1 text-[#6B7280] hover:text-red-700 disabled:opacity-30 flex justify-center"
                          aria-label="Remove player"
                        >
                          <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                        </button>
                        <select
                          value={rowFit}
                          onChange={(e) => {
                            const nextRowFit = e.target.value;
                            const nextAllowed = SIZES_BY_FIT[nextRowFit] || SIZES_BY_FIT.Men;
                            setSquadRoster((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? {
                                      ...r,
                                      genderFit: nextRowFit,
                                      size: nextAllowed.includes(r.size)
                                        ? r.size
                                        : nextAllowed[2] || nextAllowed[0],
                                    }
                                  : r
                              )
                            );
                          }}
                          className="col-span-4 sm:col-span-2 px-1.5 py-2 sm:py-1.5 border border-[#E5E7EB] bg-white text-[11px] font-semibold"
                          aria-label="Player Fit"
                        >
                          {GENDER_FITS.map((gf) => (
                            <option key={gf.id} value={gf.id}>
                              {gf.shortLabel}
                            </option>
                          ))}
                        </select>
                        <select
                          value={rowSizes.includes(row.size) ? row.size : rowSizes[0]}
                          onChange={(e) =>
                            handleUpdateSquadRow(row.id, 'size', e.target.value)
                          }
                          className="col-span-4 sm:col-span-2 px-1.5 py-2 sm:py-1.5 border border-[#E5E7EB] bg-white text-[11px] font-semibold"
                        >
                          {rowSizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={row.quantity}
                          onChange={(e) =>
                            handleUpdateSquadRow(
                              row.id,
                              'quantity',
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="col-span-4 sm:col-span-2 px-1.5 py-2 sm:py-1.5 border border-[#E5E7EB] bg-white text-base sm:text-xs font-bold text-center"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pricing Breakdown */}
            <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] space-y-2 text-xs">
              <div className="flex justify-between text-[#4B5563]">
                <span>
                  Base Garment ({activeSport.name} — {apparelType}, {previewGenderFit})
                </span>
                <span className="font-semibold text-[#111111]">
                  {formatINR(pricing.rawBase - pricing.fabricOffset - pricing.fitOffset)}
                </span>
              </div>
              {pricing.fitOffset !== 0 && (
                <div className="flex justify-between text-[#047857] font-medium">
                  <span>Junior / Kids Cut Savings ({previewGenderFit})</span>
                  <span>-{formatINR(Math.abs(pricing.fitOffset))}</span>
                </div>
              )}
              {pricing.fabricOffset > 0 && (
                <div className="flex justify-between text-[#4B5563]">
                  <span>Fabric Upgrade ({fabricGrade})</span>
                  <span className="font-semibold text-[#111111]">
                    +{formatINR(pricing.fabricOffset)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563]">
                <span>Custom Sublimation Print (Name, Number, Flag &amp; Crest)</span>
                <span className="font-semibold text-[#111111]">
                  {hasCustomization ? `+${formatINR(pricing.printing)}` : '₹0 (Plain Kit)'}
                </span>
              </div>
              {pricing.qualifiesBulk ? (
                <div className="flex justify-between text-[#14532D] font-semibold">
                  <span>
                    Bulk Team Discount ({pricing.discountPct}% applied for {effectiveQty} units)
                  </span>
                  <span>-{formatINR(pricing.unitDiscount * effectiveQty)}</span>
                </div>
              ) : (
                <div className="flex justify-between text-[#6B7280]">
                  <span>
                    Add {BULK_DISCOUNT_MIN_QTY - effectiveQty} more for {sportRate.bulkDiscount}% bulk team discount
                  </span>
                  <span>Eligible at 10+ pcs</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#E5E7EB] flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Total ({effectiveQty} {effectiveQty === 1 ? 'unit' : 'units'})
                  </span>
                  <span className="block text-[11px] text-[#6B7280]">
                    {formatINR(pricing.unitFinal)} per piece (excl. 12% GST at checkout)
                  </span>
                </div>
                <span className="font-display text-3xl font-extrabold text-[#111111]">
                  {formatINR(pricing.lineTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#111111] hover:bg-[#27272A] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>
                      {orderMode === 'squad'
                        ? `Added ${effectiveQty} Squad Kits to Cart`
                        : 'Added to Cart'}
                    </span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {orderMode === 'squad'
                        ? `Add Full Squad (${effectiveQty} Kits) to Cart`
                        : 'Add Custom 3D Kit to Cart'}
                    </span>
                  </>
                )}
              </button>

              {addedFeedback && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="px-5 py-3.5 border border-[#111111] bg-white hover:bg-[#F5F5F7] text-[#111111] text-xs font-semibold uppercase tracking-wider"
                >
                  Open Cart &amp; UPI Checkout
                </button>
              )}
            </div>
          </div>
          )}

          {/* Mobile & Tablet Save / Share Team Code Card */}
          <div className="lg:hidden space-y-3">
            <div className="p-3.5 border border-[#E5E7EB] bg-white flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2">
              <input
                type="text"
                value={designSaveName}
                onChange={(e) => setDesignSaveName(e.target.value)}
                placeholder="Name this kit (e.g. Home Match Kit)..."
                className="flex-1 min-w-0 px-3 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-base sm:text-xs"
              />
              <button
                type="button"
                onClick={handleSavePreset}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#F5F5F7] hover:bg-[#111111] text-[#111111] hover:text-white border border-[#111111] text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save 3D</span>
              </button>
            </div>
            {saveNotice && (
              <p className="text-xs font-semibold text-[#14532D] px-1">{saveNotice}</p>
            )}

            <div className="p-3.5 border border-[#E5E7EB] bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F2942] flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-[#EA580C]" />
                  <span>Quick Kit Code</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0F2942] hover:bg-[#EA580C] text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
              <p className="font-mono text-[11px] bg-[#F8FAFC] border border-[#E5E7EB] px-2 py-1.5 truncate text-[#0F2942] select-all" title={liveShareCode}>
                {liveShareCode}
              </p>
              <form onSubmit={handleLoadShareCode} className="flex gap-1.5">
                <input
                  type="text"
                  value={importCodeInput}
                  onChange={(e) => {
                    setImportCodeInput(e.target.value);
                    if (importCodeError) setImportCodeError('');
                  }}
                  placeholder="Paste teammate SPZ-... code"
                  className="flex-1 min-w-0 px-2.5 py-2 border border-[#E5E7EB] focus:border-[#0F2942] focus:outline-none text-base sm:text-[11px] font-mono"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 border border-[#0F2942] text-[#0F2942] hover:bg-[#0F2942] hover:text-white text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
                >
                  Load
                </button>
              </form>
              {importCodeError && (
                <p className="text-[11px] font-medium text-red-700">{importCodeError}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Sticky Bottom Summary & Add-to-Cart Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-[#0F2942] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-3 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => scrollToStudioStep('studio-step-4')}
            className="text-left min-w-0"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] truncate">
              {orderMode === 'squad' ? `Squad (${effectiveQty} pcs)` : `${size} • ${effectiveQty} pc`} • {previewGenderFit}
            </p>
            <p className="font-display text-lg font-extrabold text-[#111111] leading-none mt-0.5">
              {formatINR(pricing.lineTotal)}
            </p>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {addedFeedback ? (
              <button
                type="button"
                onClick={onOpenCart}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white text-xs font-bold uppercase tracking-wider"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Open Cart</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F2942] active:bg-[#EA580C] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>
                  {orderMode === 'squad' ? `Add Squad (${effectiveQty})` : 'Add to Cart'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Indian Size Chart Modal */}
      {showSizeChart && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Indian Athletic Size Chart"
        >
          <div className="w-full max-w-xl bg-white border border-[#111111] max-h-[90vh] flex flex-col">
            <div className="px-4 sm:px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
              <h3 className="font-display text-xl font-bold uppercase text-[#111111]">
                Indian Athletic Size Chart
              </h3>
              <button
                type="button"
                onClick={() => setShowSizeChart(false)}
                className="p-1.5 text-[#6B7280] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto overflow-x-auto">
              <div className="flex flex-wrap gap-2">
                {GENDER_FITS.map((gf) => (
                  <button
                    key={gf.id}
                    type="button"
                    onClick={() => setSizeChartTab(gf.id)}
                    className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border ${
                      sizeChartTab === gf.id
                        ? 'bg-[#0F2942] text-white border-[#0F2942]'
                        : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#0F2942]'
                    }`}
                  >
                    {gf.label}
                  </button>
                ))}
              </div>
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#111111] text-[11px] uppercase tracking-wider text-[#6B7280]">
                    <th className="py-2 pr-4">Size</th>
                    <th className="py-2 pr-4">{sizeChartTab === 'Women' ? 'Bust / Chest (In)' : 'Chest (In)'}</th>
                    <th className="py-2 pr-4">Cm</th>
                    <th className="py-2 pr-4">Length</th>
                    <th className="py-2">Fit Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {(INDIAN_SIZE_CHARTS_BY_FIT[sizeChartTab] || INDIAN_SIZE_CHARTS_BY_FIT.Men).map((row) => (
                    <tr key={row.size} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 pr-4 font-bold text-[#111111]">{row.size}</td>
                      <td className="py-2.5 pr-4">{row.chestIn}</td>
                      <td className="py-2.5 pr-4">{row.chestCm}</td>
                      <td className="py-2.5 pr-4">{row.lengthIn}</td>
                      <td className="py-2.5 text-[#6B7280]">{row.fit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-[#6B7280] mt-4">
                Measured garment-flat across chest 1 inch below armhole. For loose tournament fit over guards, select one size up.
              </p>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
