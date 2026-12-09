import { loadFromStorage, saveToStorage } from './storage';

const DAILY_CACHE_PREFIX = 'spized_daily_athlete_feed_v2_';

export const ATHLETE_DAILY_POOL = [
  {
    id: 'trend-dhoni-07',
    wikiTitle: 'MS_Dhoni',
    tag: 'CRICKET • CAPTAIN COOL EDITION',
    playerTitle: 'MS Dhoni',
    subtitle: 'Legendary Finisher • #07',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/MS_Dhoni.jpg',
    playerName: 'DHONI',
    jerseyNumber: '07',
    teamName: 'INDIA XI',
    sportId: 'cricket',
    sportName: 'Cricket',
    apparelType: 'Match Jersey',
    genderFit: 'Men',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#0F2942',
    accentColor: '#F59E0B',
    textColor: '#FFFFFF',
    collarStyle: 'Mandarin Collar',
    pattern: 'V-Chevron',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-virat-18',
    wikiTitle: 'Virat_Kohli',
    tag: 'CRICKET • CHASE PRO EDITION',
    playerTitle: 'Virat Kohli',
    subtitle: 'Modern Master • #18',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Virat_Kohli_Batting.jpg',
    playerName: 'KOHLI',
    jerseyNumber: '18',
    teamName: 'BENGALURU',
    sportId: 'cricket',
    sportName: 'Cricket',
    apparelType: 'Full Jersey Kit',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#111111',
    accentColor: '#DC2626',
    textColor: '#FFFFFF',
    collarStyle: 'Crew Neck',
    pattern: 'Diagonal Sash',
    flagBadge: 'Back Neck',
  },
  {
    id: 'trend-chhetri-11',
    wikiTitle: 'Sunil_Chhetri',
    tag: 'FOOTBALL • BLUE TIGERS',
    playerTitle: 'Sunil Chhetri',
    subtitle: 'Indian Football Legend • #11',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Sunil_Chhetri.jpg',
    playerName: 'CHHETRI',
    jerseyNumber: '11',
    teamName: 'BLUE TIGERS',
    sportId: 'football',
    sportName: 'Football',
    apparelType: 'Full Jersey Kit',
    fabricGrade: '160 GSM Standard Dry-Fit',
    primaryColor: '#1D4ED8',
    accentColor: '#FFFFFF',
    textColor: '#FFFFFF',
    collarStyle: 'V-Neck',
    pattern: 'Vertical Stripes',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-neeraj-01',
    wikiTitle: 'Neeraj_Chopra',
    tag: 'ATHLETICS • GOLD TRACK',
    playerTitle: 'Neeraj Chopra',
    subtitle: 'Olympic Javelin Champion • #01',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Neeraj_Chopra_Of_India_cropped.jpg',
    playerName: 'CHOPRA',
    jerseyNumber: '01',
    teamName: 'INDIA TRACK',
    sportId: 'athletics-running',
    sportName: 'Athletics & Running',
    apparelType: 'Sleeveless Singlet',
    fabricGrade: '160 GSM Standard Dry-Fit',
    primaryColor: '#0F2942',
    accentColor: '#FFFFFF',
    textColor: '#F59E0B',
    collarStyle: 'Crew Neck',
    pattern: 'Horizontal Hoops',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-sindhu-02',
    wikiTitle: 'P._V._Sindhu',
    tag: 'BADMINTON • COURT PRO',
    playerTitle: 'P. V. Sindhu',
    subtitle: 'Two-Time Olympic Medalist',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/P_V_SINDHU_with_Olympics_silver.jpg',
    playerName: 'SINDHU',
    jerseyNumber: '02',
    teamName: 'HYDERABAD',
    sportId: 'badminton',
    sportName: 'Badminton',
    apparelType: 'Match Jersey',
    genderFit: 'Women',
    fabricGrade: '160 GSM Standard Dry-Fit',
    primaryColor: '#111111',
    accentColor: '#EF4444',
    textColor: '#FFFFFF',
    collarStyle: 'Polo Collar',
    pattern: 'Side Mesh Panels',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-smriti-18',
    wikiTitle: 'Smriti_Mandhana',
    tag: 'CRICKET • OPENER EDITION',
    playerTitle: 'Smriti Mandhana',
    subtitle: 'India Vice-Captain • #18',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Smriti_Mandhana_in_2025.jpg',
    playerName: 'SMRITI',
    jerseyNumber: '18',
    teamName: 'INDIA WOMEN',
    sportId: 'cricket',
    sportName: 'Cricket',
    apparelType: 'Match Jersey',
    genderFit: 'Women',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#1E3A8A',
    accentColor: '#F59E0B',
    textColor: '#FFFFFF',
    collarStyle: 'V-Neck',
    pattern: 'V-Chevron',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-sreejesh-16',
    wikiTitle: 'P._R._Sreejesh',
    tag: 'FIELD HOCKEY • THE WALL',
    playerTitle: 'PR Sreejesh',
    subtitle: 'Olympic Bronze Hero • #16',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f7/P._R._Sreejesh_in_August_2024_with_his_Paris_Olympics_bronze_medal.jpg',
    playerName: 'SREEJESH',
    jerseyNumber: '16',
    teamName: 'HOCKEY INDIA',
    sportId: 'field-hockey',
    sportName: 'Field Hockey',
    apparelType: 'Match Jersey',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#1E3A8A',
    accentColor: '#38BDF8',
    textColor: '#FFFFFF',
    collarStyle: 'Mandarin Collar',
    pattern: 'Contrast Sleeves',
    flagBadge: 'Back Neck',
  },
  {
    id: 'trend-marykom-05',
    wikiTitle: 'Mary_Kom',
    tag: 'BOXING • RING LEGEND',
    playerTitle: 'Mary Kom',
    subtitle: '6x World Boxing Champion',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Padma_Vibhushan_Mary_Kom.jpg',
    playerName: 'MARY KOM',
    jerseyNumber: '05',
    teamName: 'MANIPUR BOX',
    sportId: 'boxing',
    sportName: 'Boxing',
    apparelType: 'Sleeveless Singlet',
    genderFit: 'Women',
    fabricGrade: '160 GSM Standard Dry-Fit',
    primaryColor: '#991B1B',
    accentColor: '#FFFFFF',
    textColor: '#FFFFFF',
    collarStyle: 'Crew Neck',
    pattern: 'Side Mesh Panels',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-hardik-33',
    wikiTitle: 'Hardik_Pandya',
    tag: 'CRICKET • ALL-ROUNDER',
    playerTitle: 'Hardik Pandya',
    subtitle: 'Power Hitter • #33',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Hardik_Pandya_in_PMO_New_Delhi.jpg',
    playerName: 'PANDYA',
    jerseyNumber: '33',
    teamName: 'MUMBAI XI',
    sportId: 'cricket',
    sportName: 'Cricket',
    apparelType: 'Match Jersey',
    genderFit: 'Men',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#0F2942',
    accentColor: '#38BDF8',
    textColor: '#FFFFFF',
    collarStyle: 'Crew Neck',
    pattern: 'Gradient Fade',
    flagBadge: 'Back Neck',
  },
  {
    id: 'trend-manpreet-07',
    wikiTitle: 'Manpreet_Singh_(field_hockey)',
    tag: 'FIELD HOCKEY • MIDFIELD',
    playerTitle: 'Manpreet Singh',
    subtitle: 'India Midfield General • #07',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/76/Manpreet_Singh.jpg',
    playerName: 'MANPREET',
    jerseyNumber: '07',
    teamName: 'PUNJAB HOCKEY',
    sportId: 'field-hockey',
    sportName: 'Field Hockey',
    apparelType: 'Full Jersey Kit',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#0F2942',
    accentColor: '#F59E0B',
    textColor: '#FFFFFF',
    collarStyle: 'Polo Collar',
    pattern: 'Diagonal Sash',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-bajrang-65',
    wikiTitle: 'Bajrang_Punia',
    tag: 'WRESTLING • MAT PRO',
    playerTitle: 'Bajrang Punia',
    subtitle: 'Olympic Wrestling Medalist',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Bajrang_Punia_receiving_Arjuna_Award-2015_%28cropped%29.jpg',
    playerName: 'BAJRANG',
    jerseyNumber: '65',
    teamName: 'AKHADA IND',
    sportId: 'wrestling-kushti',
    sportName: 'Wrestling (Kushti)',
    apparelType: 'Sleeveless Singlet',
    fabricGrade: '220 GSM Heavy Match Lycra',
    primaryColor: '#0F172A',
    accentColor: '#DC2626',
    textColor: '#FFFFFF',
    collarStyle: 'Crew Neck',
    pattern: 'Vertical Stripes',
    flagBadge: 'Back Neck',
  },
  {
    id: 'trend-jadeja-08',
    wikiTitle: 'Ravindra_Jadeja',
    tag: 'CRICKET • ROCKSTAR #08',
    playerTitle: 'Ravindra Jadeja',
    subtitle: 'Premier All-Rounder • #08',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Ravindra_Jadeja_in_2018.jpg',
    playerName: 'JADEJA',
    jerseyNumber: '08',
    teamName: 'SAURASHTRA',
    sportId: 'cricket',
    sportName: 'Cricket',
    apparelType: 'Full Jersey Kit',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#111111',
    accentColor: '#F59E0B',
    textColor: '#F59E0B',
    collarStyle: 'Mandarin Collar',
    pattern: 'Horizontal Hoops',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-saina-10',
    wikiTitle: 'Saina_Nehwal',
    tag: 'BADMINTON • TRAILBLAZER',
    playerTitle: 'Saina Nehwal',
    subtitle: 'Olympic Medalist • #10',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Saina_Nehwal_in_2011.jpg',
    playerName: 'SAINA',
    jerseyNumber: '10',
    teamName: 'COURT IND',
    sportId: 'badminton',
    sportName: 'Badminton',
    apparelType: 'Match Jersey',
    genderFit: 'Women',
    fabricGrade: '160 GSM Standard Dry-Fit',
    primaryColor: '#FFFFFF',
    accentColor: '#1D4ED8',
    textColor: '#111111',
    collarStyle: 'Polo Collar',
    pattern: 'Side Mesh Panels',
    flagBadge: 'Chest',
  },
  {
    id: 'trend-mirabai-49',
    wikiTitle: 'Mirabai_Chanu',
    tag: 'FITNESS • STRENGTH PRO',
    playerTitle: 'Mirabai Chanu',
    subtitle: 'Olympic Silver Weightlifter',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Saikhom_Mirabai_Chanu.jpg',
    playerName: 'MIRABAI',
    jerseyNumber: '49',
    teamName: 'INDIA POWER',
    sportId: 'gym-crossfit',
    sportName: 'Gym & CrossFit',
    apparelType: 'Sleeveless Singlet',
    genderFit: 'Women',
    fabricGrade: '220 GSM Heavy Match Lycra',
    primaryColor: '#18181B',
    accentColor: '#F59E0B',
    textColor: '#FFFFFF',
    collarStyle: 'Crew Neck',
    pattern: 'V-Chevron',
    flagBadge: 'Back Neck',
  },
  {
    id: 'trend-anand-64',
    wikiTitle: 'Viswanathan_Anand',
    tag: 'CHESS • GRANDMASTER',
    playerTitle: 'Viswanathan Anand',
    subtitle: '5x World Chess Champion',
    photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/VishyAnand09.jpg',
    playerName: 'ANAND',
    jerseyNumber: '64',
    teamName: 'MADRAS CHESS',
    sportId: 'chess',
    sportName: 'Chess',
    apparelType: 'Polo Match Shirt',
    fabricGrade: '180 GSM Pro Aero-Mesh',
    primaryColor: '#111111',
    accentColor: '#D1D5DB',
    textColor: '#FFFFFF',
    collarStyle: 'Polo Collar',
    pattern: 'Solid Pro',
    flagBadge: 'Chest',
  },
];

export function getDateKeyWithOffset(dayOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Picks 5 distinct trending athletes for a given calendar day so every day
 * automatically rotates fresh athletes & photos.
 */
export function getDailyTrendingPool(dayOffset = 0) {
  const dateKey = getDateKeyWithOffset(dayOffset);
  const cached = loadFromStorage(`${DAILY_CACHE_PREFIX}${dateKey}`, null);
  if (Array.isArray(cached) && cached.length === 5) {
    return cached;
  }

  const now = new Date();
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
  const daySeed = Math.floor(localMidnight.getTime() / 86400000);
  const total = ATHLETE_DAILY_POOL.length;
  const startIdx = ((daySeed * 3) % total + total) % total;

  const picked = [];
  for (let i = 0; i < 5; i++) {
    picked.push(ATHLETE_DAILY_POOL[(startIdx + i * 2) % total]);
  }
  return picked;
}

/**
 * Fetches fresh high-res athlete portrait URLs from Wikipedia's public REST API
 * once per calendar day and caches them in localStorage.
 */
export async function syncDailyPhotosFromWiki(dayOffset = 0) {
  const dateKey = getDateKeyWithOffset(dayOffset);
  const cacheKey = `${DAILY_CACHE_PREFIX}${dateKey}`;
  const existing = loadFromStorage(cacheKey, null);
  if (Array.isArray(existing) && existing.length === 5) {
    return existing;
  }

  const baseRoster = getDailyTrendingPool(dayOffset);
  const enriched = await Promise.all(
    baseRoster.map(async (athlete) => {
      if (!athlete.wikiTitle) return athlete;
      try {
        const res = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(athlete.wikiTitle)}`
        );
        if (!res.ok) return athlete;
        const data = await res.json();
        const freshUrl = data?.originalimage?.source || data?.thumbnail?.source;
        if (freshUrl && typeof freshUrl === 'string') {
          return { ...athlete, photoUrl: freshUrl };
        }
      } catch {
        // Offline or network blocked: keep verified Wikimedia default
      }
      return athlete;
    })
  );

  saveToStorage(cacheKey, enriched);
  return enriched;
}
