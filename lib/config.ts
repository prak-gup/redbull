/**
 * Configuration constants for the media optimizer
 */

export const CONFIG = {
  // Propensity Index (for weighting impact attribution)
  // Different propensities for Search vs Add-to-Cart
  propensity: {
    searches: {
      // Target: 41% TV, 59% Digital
      // Within Digital: Cost per search ratio - JioHotstar = 1.34x YouTube
      // Formula: TV Share = TV Pressure / (TV Pressure + Digital Pressure) = 0.41
      // This means: TV Pressure / Digital Pressure = 0.41 / 0.59 = 0.695
      // Cost ratio: cost_jhs = cost_yt * 1.34
      // This requires: (spend_jhs / impact_jhs) = (spend_yt / impact_yt) * 1.34
      // impact_jhs / impact_yt = (spend_jhs / spend_yt) / 1.34 ≈ 0.5
      // Accounting for impressions difference (~10x more YouTube impressions):
      // Required propensity ratio: 0.5 * 10 = 5.0
      youtube: 0.5,
      sync: 2.03,  // Adjusted to achieve cost_sync = cost_yt * 1.23 for searches
      // Target: cost_sync = cost_yt * 1.23 = ₹2.5K * 1.23 = ₹3.075K
      // Higher propensity = more impact = lower cost per search
      jiohotstar: 2.5,  // Adjusted to achieve cost_jhs = cost_yt * 1.34 (ratio = 2.5/0.5 = 5.0)
      tv: 0.55,  // Base TV propensity (actual TV uses genre propensities)
      genres: {
        // Reduce TV genre propensities to achieve 41% TV share
        entertainment: 0.45,  // Reduced from 0.52
        movies: 0.50,  // Reduced from 0.58
        sports: 0.55,  // Reduced from 0.65
        music: 0.40,  // Reduced from 0.48
        comedy: 0.42,  // Reduced from 0.50
        news: 0.32  // Reduced from 0.40
      }
    },
    atc: {
      // Target: 45% TV, 55% Digital
      // Cost per Add-to-Cart ratio: JioHotstar = 1.26x YouTube
      // Formula: TV Share = TV Pressure / (TV Pressure + Digital Pressure) = 0.45
      // This means: TV Pressure / Digital Pressure = 0.45 / 0.55 = 0.818
      // Cost ratio: cost_jhs = cost_yt * 1.26
      // This requires: (spend_jhs / impact_jhs) = (spend_yt / impact_yt) * 1.26
      // impact_jhs / impact_yt = (spend_jhs / spend_yt) / 1.26 ≈ 0.533
      // Accounting for impressions difference (~10x more YouTube impressions):
      // Required propensity ratio: 0.533 * 10 = 5.33
      youtube: 1.25,
      sync: 5.5,  // Adjusted to achieve cost_sync between YouTube and JioHotstar, closer to YouTube
      // Target: cost_sync should be around ₹9-10K (YouTube: ₹8.7K, JioHotstar: ₹11.1K)
      // Higher propensity = more impact = lower cost per add-to-cart
      jiohotstar: 6.6,  // Adjusted to achieve cost_jhs = cost_yt * 1.26 (ratio = 6.6/1.25 = 5.28, impact ratio = 0.533)
      tv: 0.50,  // Base TV propensity (actual TV uses genre propensities)
      genres: {
        // Slightly reduce TV genre propensities to achieve 45% TV share
        entertainment: 0.46,  // Slightly reduced
        movies: 0.52,  // Slightly reduced
        sports: 0.57,  // Slightly reduced
        music: 0.43,  // Slightly reduced
        comedy: 0.45,  // Slightly reduced
        news: 0.36  // Slightly reduced
      }
    }
  },
  
  // SYNC Parameters
  sync: {
    cpm: 350,
    frequency: 3,
    defaultBudget: 2000000  // 20 lakhs default budget
  },
  
  // Adstock decay weights
  adstock: {
    tv: [0.60, 0.30, 0.10],
    youtube: [0.70, 0.30],
    jiohotstar: [0.50, 0.30, 0.20],
    sync: [0.65, 0.25, 0.10]
  },
  
  // Baseline percentage of total KPI (organic)
  // KPI-specific: different baseline ratios for searches vs add-to-cart
  baselineRatio: {
    searches: 0.57,  // 57% baseline = 43% incremental (media)
    atc: 0.56       // 56% baseline = 44% incremental (media)
  },
  
  // Saturation curve exponents for diminishing returns
  // Formula: effectiveMultiplier = multiplier^exponent
  // Lower exponent = faster saturation (more diminishing returns)
  // Higher exponent = slower saturation (closer to linear)
  saturation: {
    youtube: 0.65,      // YouTube saturates moderately (2x spend → ~1.57x impact)
    jiohotstar: 0.65,   // JioHotstar similar to YouTube
    sync: 0.70,         // SYNC slightly less saturation (better efficiency at scale)
    tv: {
      entertainment: 0.65,  // Entertainment: moderate saturation
      movies: 0.68,        // Movies: slightly better at scale
      sports: 0.70,        // Sports: best at scale (better reach efficiency)
      music: 0.62,         // Music: faster saturation
      comedy: 0.63,        // Comedy: faster saturation
      news: 0.60           // News: fastest saturation (limited audience)
    }
  }
};

// Channel reach data (for propensity calculation)
export const CHANNEL_REACH: Record<string, number> = {
  "&pictures": 1.6, "&flix": 0.01, "9x jalwa": 0.56, "9xm": 2.54, "all time movies": 3.08,
  "asianet": 1.38, "asianet hd": 0.01, "asianet movies": 1.32, "sirikannada all time": 1.2,
  "star suvarna": 2.09, "star suvarna plus": 2.19, "b4u movies": 8.41, "b4u music": 6.36,
  "b4u kadak": 7.22, "big magic": 0.83, "colors cineplex superhits": 8.02, "colors": 4.91,
  "colors kannada cinema": 2.79, "colors cineplex bollywood": 8.86, "dangal": 5.97,
  "dangal 2": 0.82, "dd sports": 0.1, "colors kannada": 2.14, "flowers tv": 1.07,
  "gemini movies": 5.6, "gemini tv": 6.13, "goldmines": 9.79, "goldmines bollywood": 8.51,
  "goldmines movies": 6.73, "rengoni": 0.21, "ishara tv": 0.38, "jaya tv": 2.43,
  "murasu tv": 1.49, "kalaignar tv": 1.93, "manoranjan tv": 5.53, "manoranjan grand": 4.39,
  "mastiii": 4.13, "jonack": 0.06, "star maa gold": 1.07, "star maa movies": 5.28,
  "star maa": 4.71, "star gold 2": 5.77, "mtv": 0.1, "nazara": 1.75, "colors tamil": 2.72,
  "ptc news": 0.07, "ptc punjabi": 0.03, "ptc punjabi gold": 0.06, "ptc music": 0.03,
  "rang": 0.2, "colors rishtey": 5.63, "colors cineplex": 5.43, "zee sarthak": 0.97,
  "sirippoli": 2.06, "star sports khel": 0.31, "spondon": 0.04,
  "sony entertainment television": 5.11, "sony max 2": 2.28, "sony max": 4.16,
  "sony pal": 7.82, "sony sab": 4.92, "sony wah": 6.45, "star bharat": 3.17,
  "star gold": 4.92, "star jalsha": 2.71, "star plus": 5.3, "star pravah": 2.18,
  "star sports 2 kannada": 0.13, "star sports 1 tamil": 0.67, "star sports 1 kannada": 0.85,
  "star sports 1 telugu": 0.93, "star sports 2": 0.3, "star sports 1 hindi": 1.85,
  "star sports 2 hd": 0.18, "star sports 1 hd hindi": 0.41, "star sports 3": 0.56,
  "star utsav": 7.19, "star utsav movies": 8.74, "star vijay": 3.52, "star vijay super": 3.07,
  "star gold romance": 5.53, "star sports 1 tamil hd": 0.05, "star sports 1 telugu hd": 0.08,
  "star gold thrills": 3.98, "sun music": 1.22, "sun tv": 4.44, "surya tv": 0.91,
  "showbox": 5.69, "star kiran": 0.13, "star sports 2 hindi": 0.01, "shemaroo umang": 3.25,
  "star sports 2 telugu": 0.08, "star sports 2 tamil": 0.08, "sun neo": 3.24,
  "sun neo hd": 0.05, "star sports 2 telugu hd": 0.01, "star sports 2 tamil hd": 0,
  "udaya movies": 2.7, "udaya tv": 2.99, "zee action": 8.44, "anmol tv": 1.64,
  "zee bangla": 1.45, "zee bollywood": 2.36, "zee café": 0, "zee cinema": 2.35,
  "zee cinemalu": 5.32, "zee classic": 3.62, "zee kannada": 3.19, "zee keralam": 0.6,
  "zee marathi": 1.11, "anmol cinema": 8.9, "zee punjabi": 0.11, "zee tamil": 2.77,
  "zee tv": 3.58, "zee thirai": 1.2, "zee zest": 0, "zee zest hd": 0, "zing": 1.07,
  "zoom": 2.66, "anmol cinema 2": 5.15, "&tv": 1, "mtv hd": 0
};

export const COLORS = {
  tv: '#3b82f6',
  digital: '#8b5cf6',
  youtube: '#ef4444',
  jiohotstar: '#a855f7',
  sync: '#10b981',
  entertainment: '#f59e0b',
  movies: '#ec4899',
  sports: '#06b6d4',
  music: '#84cc16',
  comedy: '#f97316',
  news: '#6366f1'
};
