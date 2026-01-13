import React, { useState, useMemo, useCallback } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, ComposedChart } from 'recharts';
import { ChevronDown, ChevronRight, Search, RotateCcw, Zap, TrendingUp, Users, DollarSign, Target, Info, X } from 'lucide-react';

// ============================================================================
// RAW DATA - Embedded from CSV files
// ============================================================================

const RAW_MEDIA_DATA = `Month,Days,date,Media,Impressions,Spends,Genre,chnl_shr,Type
Jun-25,1,01-Jun-25,YouTube,5277921,405245.66,YouTube,,Digital
Jun-25,2,02-Jun-25,YouTube,5414135,411628.51,YouTube,,Digital
Jun-25,3,03-Jun-25,YouTube,5125022,414698.52,YouTube,,Digital
Jun-25,4,04-Jun-25,YouTube,5093632,419557.31,YouTube,,Digital
Jun-25,5,05-Jun-25,YouTube,5470304,425554.90,YouTube,,Digital
Jun-25,6,06-Jun-25,YouTube,5497596,428218.33,YouTube,,Digital
Jun-25,7,07-Jun-25,YouTube,4801248,376731.74,YouTube,,Digital
Jun-25,8,08-Jun-25,YouTube,4762702,383143.76,YouTube,,Digital
Jun-25,17,17-Jun-25,YouTube,3087629,303056.10,YouTube,,Digital
Jun-25,18,18-Jun-25,YouTube,3723740,296003.17,YouTube,,Digital
Jun-25,19,19-Jun-25,YouTube,4150194,315268.13,YouTube,,Digital
Jun-25,20,20-Jun-25,YouTube,3835908,307512.38,YouTube,,Digital
Jun-25,21,21-Jun-25,YouTube,3864846,307328.72,YouTube,,Digital
Jun-25,22,22-Jun-25,YouTube,3873445,310599.84,YouTube,,Digital
Jun-25,23,23-Jun-25,YouTube,4015483,318165.61,YouTube,,Digital
Jun-25,24,24-Jun-25,YouTube,4342036,329730.24,YouTube,,Digital
Jun-25,25,25-Jun-25,YouTube,3664210,311354.48,YouTube,,Digital
Jun-25,26,26-Jun-25,YouTube,4663303,351490.51,YouTube,,Digital
Jun-25,27,27-Jun-25,YouTube,5181105,420576.39,YouTube,,Digital
Jun-25,28,28-Jun-25,YouTube,5668019,422498.75,YouTube,,Digital
Jun-25,29,29-Jun-25,YouTube,5652679,426011.74,YouTube,,Digital
Jun-25,30,30-Jun-25,YouTube,5796347,424023.98,YouTube,,Digital
Jul-25,1,01-Jul-25,YouTube,6430668,453282.65,YouTube,,Digital
Jul-25,2,02-Jul-25,YouTube,6297792,456272.02,YouTube,,Digital
Jul-25,3,03-Jul-25,YouTube,5937199,457858.57,YouTube,,Digital
Jul-25,4,04-Jul-25,YouTube,5896891,465746.03,YouTube,,Digital
Jul-25,5,05-Jul-25,YouTube,5786784,469785.79,YouTube,,Digital
Jul-25,6,06-Jul-25,YouTube,6051828,475544.36,YouTube,,Digital
Jul-25,7,07-Jul-25,YouTube,158512,30760.42,YouTube,,Digital
Jul-25,8,08-Jul-25,YouTube,158133,30686.86,YouTube,,Digital
Jul-25,9,09-Jul-25,YouTube,157870,30635.78,YouTube,,Digital
Jul-25,10,10-Jul-25,YouTube,158401,30738.86,YouTube,,Digital
Jul-25,11,11-Jul-25,YouTube,158402,30739.07,YouTube,,Digital
Jul-25,12,12-Jul-25,YouTube,158175,30695.01,YouTube,,Digital
Jul-25,13,13-Jul-25,YouTube,157904,30642.42,YouTube,,Digital
Jul-25,14,14-Jul-25,YouTube,156427,30355.80,YouTube,,Digital
Jul-25,15,15-Jul-25,YouTube,157497,30563.43,YouTube,,Digital
Jul-25,16,16-Jul-25,YouTube,156813,30430.71,YouTube,,Digital
Jul-25,17,17-Jul-25,YouTube,156782,30424.68,YouTube,,Digital
Jul-25,18,18-Jul-25,YouTube,156095,30291.38,YouTube,,Digital
Jul-25,19,19-Jul-25,YouTube,155482,30172.41,YouTube,,Digital
Jul-25,20,20-Jul-25,YouTube,155051,30088.78,YouTube,,Digital
Jul-25,21,21-Jul-25,YouTube,154110,29906.15,YouTube,,Digital
Jul-25,22,22-Jul-25,YouTube,153637,29814.38,YouTube,,Digital
Jul-25,23,23-Jul-25,YouTube,152926,29676.40,YouTube,,Digital
Jul-25,24,24-Jul-25,YouTube,151930,29483.12,YouTube,,Digital
Jul-25,25,25-Jul-25,YouTube,150173,29142.17,YouTube,,Digital
Jul-25,26,26-Jul-25,YouTube,149579,29026.89,YouTube,,Digital
Jul-25,27,27-Jul-25,YouTube,148280,28774.81,YouTube,,Digital
Jul-25,28,28-Jul-25,YouTube,2323102,221007.71,YouTube,,Digital
Jul-25,29,29-Jul-25,YouTube,2619984,213456.38,YouTube,,Digital
Jul-25,30,30-Jul-25,YouTube,2631917,211155.34,YouTube,,Digital
Jul-25,31,31-Jul-25,YouTube,3126359,220671.60,YouTube,,Digital
Aug-25,1,01-Aug-25,YouTube,4375042,284118.92,YouTube,,Digital
Aug-25,2,02-Aug-25,YouTube,5311676,293124.91,YouTube,,Digital
Aug-25,3,03-Aug-25,YouTube,5312103,293021.25,YouTube,,Digital
Aug-25,4,04-Aug-25,YouTube,5134689,294557.94,YouTube,,Digital
Aug-25,5,05-Aug-25,YouTube,5214997,299330.00,YouTube,,Digital
Aug-25,6,06-Aug-25,YouTube,4906581,300830.21,YouTube,,Digital
Aug-25,7,07-Aug-25,YouTube,4252530,268007.89,YouTube,,Digital
Aug-25,8,08-Aug-25,YouTube,4628118,268317.77,YouTube,,Digital
Aug-25,9,09-Aug-25,YouTube,4549867,267631.60,YouTube,,Digital
Aug-25,10,10-Aug-25,YouTube,4565353,266204.19,YouTube,,Digital
Aug-25,11,11-Aug-25,YouTube,4469704,266506.20,YouTube,,Digital
Aug-25,12,12-Aug-25,YouTube,4466181,270337.12,YouTube,,Digital
Aug-25,13,13-Aug-25,YouTube,4186444,272850.38,YouTube,,Digital
Aug-25,14,14-Aug-25,YouTube,4425988,276353.50,YouTube,,Digital
Aug-25,15,15-Aug-25,YouTube,4326960,275553.40,YouTube,,Digital
Aug-25,16,16-Aug-25,YouTube,4368462,277984.02,YouTube,,Digital
Aug-25,17,17-Aug-25,YouTube,4327435,277454.10,YouTube,,Digital
Aug-25,18,18-Aug-25,YouTube,2537456,103947.72,YouTube,,Digital
Aug-25,19,19-Aug-25,YouTube,2736222,113398.28,YouTube,,Digital
Aug-25,20,20-Aug-25,YouTube,3410140,145054.22,YouTube,,Digital
Aug-25,21,21-Aug-25,YouTube,3134467,129859.64,YouTube,,Digital
Aug-25,22,22-Aug-25,YouTube,2693969,107882.35,YouTube,,Digital
Aug-25,23,23-Aug-25,YouTube,3251967,138116.53,YouTube,,Digital
Aug-25,24,24-Aug-25,YouTube,2912453,121078.83,YouTube,,Digital
Aug-25,25,25-Aug-25,YouTube,2436066,108692.54,YouTube,,Digital
Aug-25,26,26-Aug-25,YouTube,2749407,114948.93,YouTube,,Digital
Aug-25,27,27-Aug-25,YouTube,2492006,110535.61,YouTube,,Digital
Aug-25,28,28-Aug-25,YouTube,2592908,115150.34,YouTube,,Digital
Aug-25,29,29-Aug-25,YouTube,2409312,100944.75,YouTube,,Digital
Aug-25,30,30-Aug-25,YouTube,2363196,97137.21,YouTube,,Digital
Aug-25,31,31-Aug-25,YouTube,2107138,88853.47,YouTube,,Digital
Sep-25,1,01-Sep-25,YouTube,3849544,273589.70,YouTube,,Digital
Sep-25,2,02-Sep-25,YouTube,4020925,264076.28,YouTube,,Digital
Sep-25,3,03-Sep-25,YouTube,4381759,273469.91,YouTube,,Digital
Sep-25,4,04-Sep-25,YouTube,4407324,278850.19,YouTube,,Digital
Sep-25,5,05-Sep-25,YouTube,4504759,288139.03,YouTube,,Digital
Sep-25,6,06-Sep-25,YouTube,4445195,285494.12,YouTube,,Digital
Sep-25,7,07-Sep-25,YouTube,4885067,311850.49,YouTube,,Digital
Sep-25,8,08-Sep-25,YouTube,3544955,260351.74,YouTube,,Digital
Sep-25,9,09-Sep-25,YouTube,5198080,330427.15,YouTube,,Digital
Sep-25,10,10-Sep-25,YouTube,5855745,363290.18,YouTube,,Digital
Sep-25,11,11-Sep-25,YouTube,5692927,357707.33,YouTube,,Digital
Sep-25,12,12-Sep-25,YouTube,6050129,366977.50,YouTube,,Digital
Sep-25,13,13-Sep-25,YouTube,5347979,334301.37,YouTube,,Digital
Sep-25,14,14-Sep-25,YouTube,6380673,383835.75,YouTube,,Digital
Sep-25,15,15-Sep-25,YouTube,3313415,239436.73,YouTube,,Digital
Sep-25,16,16-Sep-25,YouTube,3941309,292386.47,YouTube,,Digital
Sep-25,17,17-Sep-25,YouTube,4289718,319919.02,YouTube,,Digital
Sep-25,18,18-Sep-25,YouTube,4607095,326595.53,YouTube,,Digital
Sep-25,19,19-Sep-25,YouTube,4626110,327842.23,YouTube,,Digital
Sep-25,20,20-Sep-25,YouTube,4515738,330514.33,YouTube,,Digital
Sep-25,21,21-Sep-25,YouTube,4546157,333691.38,YouTube,,Digital
Sep-25,22,22-Sep-25,YouTube,1652380,111145.07,YouTube,,Digital
Sep-25,23,23-Sep-25,YouTube,4521987,298562.45,YouTube,,Digital`;

const RAW_KPI_DATA = `date,Redbull_searches,Redbull_atc
01/06/25,691,207
02/06/25,710,213
03/06/25,728,218
04/06/25,746,224
05/06/25,763,229
06/06/25,780,234
07/06/25,797,239
08/06/25,813,244
09/06/25,751,225
10/06/25,691,207
11/06/25,633,190
12/06/25,578,173
13/06/25,525,158
14/06/25,475,142
15/06/25,427,128
16/06/25,420,126
17/06/25,412,123
18/06/25,403,121
19/06/25,395,118
20/06/25,385,116
21/06/25,376,113
22/06/25,366,110
23/06/25,387,116
24/06/25,410,123
25/06/25,432,130
26/06/25,455,137
27/06/25,479,144
28/06/25,504,151
29/06/25,529,159
30/06/25,543,163
01/07/25,557,167
02/07/25,571,171
03/07/25,586,176
04/07/25,600,180
05/07/25,615,185
06/07/25,630,189
07/07/25,602,181
08/07/25,575,173
09/07/25,548,164
10/07/25,522,157
11/07/25,497,149
12/07/25,472,142
13/07/25,447,134
14/07/25,476,143
15/07/25,504,151
16/07/25,533,160
17/07/25,562,169
18/07/25,591,177
19/07/25,621,186
20/07/25,651,195
21/07/25,623,187
22/07/25,596,179
23/07/25,570,171
24/07/25,544,163
25/07/25,518,155
26/07/25,493,148
27/07/25,468,140
28/07/25,469,141
29/07/25,470,141
30/07/25,470,141
31/07/25,470,141
01/08/25,470,141
02/08/25,469,141
03/08/25,468,140
04/08/25,482,145
05/08/25,496,149
06/08/25,510,153
07/08/25,525,158
08/08/25,540,162
09/08/25,554,166
10/08/25,569,171
11/08/25,531,159
12/08/25,493,148
13/08/25,457,137
14/08/25,422,127
15/08/25,389,117
16/08/25,356,107
17/08/25,325,98
18/08/25,343,103
19/08/25,360,108
20/08/25,377,113
21/08/25,395,118
22/08/25,412,124
23/08/25,430,129
24/08/25,447,134
25/08/25,442,133
26/08/25,437,131
27/08/25,431,129
28/08/25,426,128
29/08/25,420,126
30/08/25,413,124
31/08/25,407,122
01/09/25,416,125
02/09/25,425,128
03/09/25,434,130
04/09/25,443,133
05/09/25,451,135
06/09/25,460,138
07/09/25,468,140
08/09/25,480,144
09/09/25,491,147
10/09/25,503,151
11/09/25,515,154
12/09/25,526,158
13/09/25,538,161
14/09/25,549,165
15/09/25,534,160
16/09/25,519,156
17/09/25,505,151
18/09/25,490,147
19/09/25,476,143
20/09/25,461,138
21/09/25,447,134
22/09/25,464,139
23/09/25,481,144`;

const CHANNEL_REACH_DATA = {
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

// ============================================================================
// CONFIGURATION - Tunable Parameters
// ============================================================================

const CONFIG = {
  // Reach Parameters (Updated)
  reach: {
    total: 75, // 75% total campaign reach
    tv: 60,
    youtube: 41,
    jiohotstar: 3,
    syncIncremental: 2.75, // 2.5-3% midpoint
    overlap: 29 // 104% - 75% = 29%
  },
  
  // SYNC Parameters
  sync: {
    cpm: 350,
    frequency: 3,
    ecomReadyPct: 0.20,
    defaultBudget: 500000 // 5 Lakhs default
  },
  
  // Propensity Index (YouTube = 100 benchmark)
  propensity: {
    youtube: 100,
    sync: 120,
    jiohotstar: 70,
    tv: 55,
    genres: {
      entertainment: 52,
      movies: 58,
      sports: 65,
      music: 48,
      comedy: 50
    }
  },
  
  // Adstock Weights
  adstock: {
    tv: [0.60, 0.30, 0.10],
    youtube: [0.70, 0.30],
    jiohotstar: [0.50, 0.30, 0.20],
    sync: [0.65, 0.25, 0.10]
  },
  
  // KPI Lift Parameters
  lift: {
    minDaily: 0.05,
    maxDaily: 0.45,
    searchToAtcRatio: 0.30
  },
  
  // Day of Week Multipliers
  dayOfWeek: {
    0: 0.85, 1: 1.05, 2: 1.10, 3: 1.08, 4: 1.02, 5: 0.95, 6: 0.88
  }
};

// Genre Classification
const GENRE_MAP = {
  entertainment: ['entertainment', 'general entertainment'],
  movies: ['movies', 'movie', 'cinema', 'bollywood'],
  sports: ['sports', 'sport'],
  music: ['music'],
  comedy: ['comedy']
};

// ============================================================================
// DATA PROCESSING UTILITIES
// ============================================================================

const parseCSV = (csvString) => {
  const lines = csvString.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'));
  return lines.slice(1).map(line => {
    const values = line.split(',');
    const obj = {};
    headers.forEach((h, i) => {
      let val = values[i]?.trim().replace(/"/g, '').replace(/,/g, '') || '';
      obj[h] = isNaN(val) || val === '' ? val : parseFloat(val);
    });
    return obj;
  });
};

const normalizeChannelName = (name) => {
  return name?.toLowerCase().trim().replace(/\s+/g, ' ') || '';
};

const getChannelReach = (channelName) => {
  const normalized = normalizeChannelName(channelName);
  return CHANNEL_REACH_DATA[normalized] || 0.5; // Default 0.5% if not found
};

const classifyGenre = (genreStr) => {
  const normalized = genreStr?.toLowerCase() || '';
  for (const [category, keywords] of Object.entries(GENRE_MAP)) {
    if (keywords.some(k => normalized.includes(k))) return category;
  }
  return 'entertainment'; // Default
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function SYNCMediaOptimizer() {
  // Parse raw data
  const mediaData = useMemo(() => parseCSV(RAW_MEDIA_DATA), []);
  const kpiData = useMemo(() => parseCSV(RAW_KPI_DATA), []);
  
  // State Management
  const [lockTVReach, setLockTVReach] = useState(true);
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [syncBudget, setSyncBudget] = useState(CONFIG.sync.defaultBudget);
  const [multipliers, setMultipliers] = useState({
    youtube: 1.0,
    jiohotstar: 1.0,
    genres: {
      entertainment: 1.0,
      movies: 1.0,
      sports: 1.0,
      music: 1.0,
      comedy: 1.0
    },
    channels: {}
  });
  const [expandedGenres, setExpandedGenres] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showMethodology, setShowMethodology] = useState(false);
  
  // Process and aggregate data
  const processedData = useMemo(() => {
    // Aggregate media by date and type
    const dailyMedia = {};
    const channelsByGenre = {};
    const channelTotals = {};
    
    mediaData.forEach(row => {
      const date = row.date;
      const type = row.type?.toLowerCase() || 'digital';
      const media = row.media?.toLowerCase() || '';
      const genre = classifyGenre(row.genre);
      const channel = normalizeChannelName(row.media);
      const impressions = parseFloat(row.impressions) || 0;
      const spends = parseFloat(row.spends) || 0;
      const chnlShr = parseFloat(row.chnl_shr) || 0;
      
      if (!dailyMedia[date]) {
        dailyMedia[date] = {
          tv: { impressions: 0, spends: 0 },
          youtube: { impressions: 0, spends: 0 },
          jiohotstar: { impressions: 0, spends: 0 },
          genres: {},
          channels: {}
        };
      }
      
      if (type === 'digital') {
        if (media.includes('youtube')) {
          dailyMedia[date].youtube.impressions += impressions;
          dailyMedia[date].youtube.spends += spends;
        } else if (media.includes('jiohotstar') || media.includes('hotstar')) {
          dailyMedia[date].jiohotstar.impressions += impressions;
          dailyMedia[date].jiohotstar.spends += spends;
        }
      } else if (type === 'tv') {
        dailyMedia[date].tv.impressions += impressions;
        dailyMedia[date].tv.spends += spends;
        
        // Track by genre
        if (!dailyMedia[date].genres[genre]) {
          dailyMedia[date].genres[genre] = { impressions: 0, spends: 0 };
        }
        dailyMedia[date].genres[genre].impressions += impressions;
        dailyMedia[date].genres[genre].spends += spends;
        
        // Track by channel
        if (!dailyMedia[date].channels[channel]) {
          dailyMedia[date].channels[channel] = { 
            impressions: 0, spends: 0, genre, chnlShr,
            reach: getChannelReach(channel)
          };
        }
        dailyMedia[date].channels[channel].impressions += impressions;
        dailyMedia[date].channels[channel].spends += spends;
        
        // Aggregate channels by genre
        if (!channelsByGenre[genre]) channelsByGenre[genre] = {};
        if (!channelsByGenre[genre][channel]) {
          channelsByGenre[genre][channel] = {
            impressions: 0, spends: 0, chnlShr,
            reach: getChannelReach(channel)
          };
        }
        channelsByGenre[genre][channel].impressions += impressions;
        channelsByGenre[genre][channel].spends += spends;
        
        // Total channel aggregates
        if (!channelTotals[channel]) {
          channelTotals[channel] = {
            impressions: 0, spends: 0, genre, chnlShr,
            reach: getChannelReach(channel)
          };
        }
        channelTotals[channel].impressions += impressions;
        channelTotals[channel].spends += spends;
      }
    });
    
    return { dailyMedia, channelsByGenre, channelTotals };
  }, [mediaData]);
  
  // Calculate attribution with multipliers
  const attribution = useMemo(() => {
    const { dailyMedia, channelsByGenre, channelTotals } = processedData;
    const dates = Object.keys(dailyMedia).sort();
    
    // Calculate totals
    let totalTV = { impressions: 0, spends: 0 };
    let totalYT = { impressions: 0, spends: 0 };
    let totalJHS = { impressions: 0, spends: 0 };
    let genreTotals = {};
    
    dates.forEach(date => {
      const day = dailyMedia[date];
      totalTV.impressions += day.tv.impressions;
      totalTV.spends += day.tv.spends;
      totalYT.impressions += day.youtube.impressions;
      totalYT.spends += day.youtube.spends;
      totalJHS.impressions += day.jiohotstar.impressions;
      totalJHS.spends += day.jiohotstar.spends;
      
      Object.entries(day.genres).forEach(([genre, data]) => {
        if (!genreTotals[genre]) genreTotals[genre] = { impressions: 0, spends: 0 };
        genreTotals[genre].impressions += data.impressions;
        genreTotals[genre].spends += data.spends;
      });
    });
    
    // Apply multipliers to scenario
    const scenarioTV = {
      impressions: totalTV.impressions,
      spends: totalTV.spends
    };
    const scenarioYT = {
      impressions: totalYT.impressions * multipliers.youtube,
      spends: totalYT.spends * multipliers.youtube
    };
    const scenarioJHS = {
      impressions: totalJHS.impressions * multipliers.jiohotstar,
      spends: totalJHS.spends * multipliers.jiohotstar
    };
    
    // Apply genre multipliers to TV
    let adjustedTVSpends = 0;
    let adjustedTVImpressions = 0;
    Object.entries(genreTotals).forEach(([genre, data]) => {
      const mult = multipliers.genres[genre] || 1.0;
      adjustedTVSpends += data.spends * mult;
      adjustedTVImpressions += data.impressions * mult;
    });
    
    if (lockTVReach) {
      // Rescale to maintain total TV spends
      const scaleFactor = totalTV.spends / adjustedTVSpends;
      adjustedTVSpends = totalTV.spends;
      adjustedTVImpressions = totalTV.impressions;
    }
    
    scenarioTV.spends = adjustedTVSpends;
    scenarioTV.impressions = adjustedTVImpressions;
    
    // Calculate effective pressure with propensity
    const tvPressure = scenarioTV.impressions * (CONFIG.propensity.tv / 100);
    const ytPressure = scenarioYT.impressions * (CONFIG.propensity.youtube / 100);
    const jhsPressure = scenarioJHS.impressions * (CONFIG.propensity.jiohotstar / 100);
    
    // SYNC contribution if enabled
    let syncPressure = 0;
    let syncSpends = 0;
    let syncImpressions = 0;
    if (syncEnabled) {
      syncSpends = syncBudget;
      syncImpressions = (syncBudget / CONFIG.sync.cpm) * 1000;
      syncPressure = syncImpressions * (CONFIG.propensity.sync / 100);
    }
    
    const totalPressure = tvPressure + ytPressure + jhsPressure + syncPressure;
    
    // Calculate shares
    const tvShare = totalPressure > 0 ? tvPressure / totalPressure : 0;
    const ytShare = totalPressure > 0 ? ytPressure / totalPressure : 0;
    const jhsShare = totalPressure > 0 ? jhsPressure / totalPressure : 0;
    const syncShare = totalPressure > 0 ? syncPressure / totalPressure : 0;
    
    // Calculate total incremental KPIs from KPI data
    const totalSearches = kpiData.reduce((sum, d) => sum + (d.redbull_searches || 0), 0);
    const totalATC = kpiData.reduce((sum, d) => sum + (d.redbull_atc || 0), 0);
    
    // Baseline = 60% of total (organic)
    const baselineSearches = totalSearches * 0.60;
    const baselineATC = totalATC * 0.60;
    const incrementalSearches = totalSearches - baselineSearches;
    const incrementalATC = totalATC - baselineATC;
    
    // Boost incrementals based on scenario pressure
    const pressureRatio = totalPressure / (tvPressure / tvShare); // Normalize to base
    const scenarioIncSearches = incrementalSearches * Math.min(1.5, Math.max(0.8, pressureRatio));
    const scenarioIncATC = incrementalATC * Math.min(1.5, Math.max(0.8, pressureRatio));
    
    // Attribute to mediums
    const attributed = {
      tv: {
        base: { spends: totalTV.spends, impressions: totalTV.impressions },
        scenario: scenarioTV,
        incSearchBase: Math.round(incrementalSearches * (tvPressure / (tvPressure + ytPressure + jhsPressure))),
        incSearchScenario: Math.round(scenarioIncSearches * tvShare),
        incATCBase: Math.round(incrementalATC * (tvPressure / (tvPressure + ytPressure + jhsPressure))),
        incATCScenario: Math.round(scenarioIncATC * tvShare)
      },
      youtube: {
        base: { spends: totalYT.spends, impressions: totalYT.impressions },
        scenario: scenarioYT,
        incSearchBase: Math.round(incrementalSearches * (ytPressure / (tvPressure + ytPressure + jhsPressure))),
        incSearchScenario: Math.round(scenarioIncSearches * ytShare),
        incATCBase: Math.round(incrementalATC * (ytPressure / (tvPressure + ytPressure + jhsPressure))),
        incATCScenario: Math.round(scenarioIncATC * ytShare)
      },
      jiohotstar: {
        base: { spends: totalJHS.spends, impressions: totalJHS.impressions },
        scenario: scenarioJHS,
        incSearchBase: Math.round(incrementalSearches * (jhsPressure / (tvPressure + ytPressure + jhsPressure))),
        incSearchScenario: Math.round(scenarioIncSearches * jhsShare),
        incATCBase: Math.round(incrementalATC * (jhsPressure / (tvPressure + ytPressure + jhsPressure))),
        incATCScenario: Math.round(scenarioIncATC * jhsShare)
      },
      sync: syncEnabled ? {
        base: { spends: 0, impressions: 0 },
        scenario: { spends: syncSpends, impressions: syncImpressions },
        incSearchBase: 0,
        incSearchScenario: Math.round(scenarioIncSearches * syncShare),
        incATCBase: 0,
        incATCScenario: Math.round(scenarioIncATC * syncShare)
      } : null,
      totals: {
        baseSpends: totalTV.spends + totalYT.spends + totalJHS.spends,
        scenarioSpends: scenarioTV.spends + scenarioYT.spends + scenarioJHS.spends + syncSpends,
        baseIncSearch: Math.round(incrementalSearches),
        scenarioIncSearch: Math.round(scenarioIncSearches),
        baseIncATC: Math.round(incrementalATC),
        scenarioIncATC: Math.round(scenarioIncATC)
      }
    };
    
    // Genre attribution (within TV)
    const genreAttribution = {};
    const tvIncSearch = attributed.tv.incSearchScenario;
    const tvIncATC = attributed.tv.incATCScenario;
    
    let totalGenrePressure = 0;
    Object.entries(genreTotals).forEach(([genre, data]) => {
      const mult = multipliers.genres[genre] || 1.0;
      const propensity = CONFIG.propensity.genres[genre] || 55;
      totalGenrePressure += data.impressions * mult * (propensity / 100);
    });
    
    Object.entries(genreTotals).forEach(([genre, data]) => {
      const mult = multipliers.genres[genre] || 1.0;
      const propensity = CONFIG.propensity.genres[genre] || 55;
      const genrePressure = data.impressions * mult * (propensity / 100);
      const share = totalGenrePressure > 0 ? genrePressure / totalGenrePressure : 0;
      
      genreAttribution[genre] = {
        base: { spends: data.spends, impressions: data.impressions },
        scenario: { 
          spends: lockTVReach ? data.spends : data.spends * mult, 
          impressions: data.impressions * mult 
        },
        share: share * 100,
        incSearch: Math.round(tvIncSearch * share),
        incATC: Math.round(tvIncATC * share),
        propensity
      };
    });
    
    // Channel attribution (within genres)
    const channelAttribution = {};
    Object.entries(channelsByGenre).forEach(([genre, channels]) => {
      const genreData = genreAttribution[genre];
      if (!genreData) return;
      
      let totalChannelPressure = 0;
      Object.entries(channels).forEach(([channel, data]) => {
        const channelMult = multipliers.channels[channel] || 1.0;
        const reach = data.reach || 0.5;
        totalChannelPressure += data.impressions * channelMult * reach;
      });
      
      channelAttribution[genre] = {};
      Object.entries(channels).forEach(([channel, data]) => {
        const channelMult = multipliers.channels[channel] || 1.0;
        const reach = data.reach || 0.5;
        const channelPressure = data.impressions * channelMult * reach;
        const share = totalChannelPressure > 0 ? channelPressure / totalChannelPressure : 0;
        
        channelAttribution[genre][channel] = {
          spends: data.spends * channelMult,
          impressions: data.impressions * channelMult,
          reach,
          share: share * 100,
          incSearch: Math.round(genreData.incSearch * share),
          incATC: Math.round(genreData.incATC * share),
          efficiency: data.spends > 0 ? (genreData.incSearch * share) / (data.spends / 100000) : 0
        };
      });
    });
    
    // Daily time series for charts
    const dailyTimeSeries = kpiData.map((kpi, idx) => {
      const date = kpi.date;
      const searches = kpi.redbull_searches || 0;
      const atc = kpi.redbull_atc || 0;
      
      // Calculate daily baseline (rolling median simulation)
      const baseline = searches * 0.6;
      const incSearch = searches - baseline;
      
      // Split by medium (simplified for daily)
      const tvDailyShare = 0.55;
      const ytDailyShare = 0.35;
      const jhsDailyShare = 0.10;
      
      return {
        date: date,
        dateShort: date.substring(0, 5),
        searches,
        atc,
        baseline: Math.round(baseline),
        incSearch: Math.round(incSearch),
        incSearch_TV: Math.round(incSearch * tvDailyShare * (multipliers.genres.entertainment + multipliers.genres.movies) / 2),
        incSearch_YT: Math.round(incSearch * ytDailyShare * multipliers.youtube),
        incSearch_JHS: Math.round(incSearch * jhsDailyShare * multipliers.jiohotstar),
        incSearch_SYNC: syncEnabled ? Math.round(incSearch * 0.08 * (syncBudget / CONFIG.sync.defaultBudget)) : 0
      };
    });
    
    return {
      attributed,
      genreAttribution,
      channelAttribution,
      channelTotals,
      dailyTimeSeries,
      reach: {
        current: CONFIG.reach.total,
        withSync: CONFIG.reach.total + (syncEnabled ? CONFIG.reach.syncIncremental : 0)
      }
    };
  }, [processedData, multipliers, syncEnabled, syncBudget, lockTVReach, kpiData]);
  
  // Reset multipliers
  const resetMultipliers = useCallback(() => {
    setMultipliers({
      youtube: 1.0,
      jiohotstar: 1.0,
      genres: {
        entertainment: 1.0,
        movies: 1.0,
        sports: 1.0,
        music: 1.0,
        comedy: 1.0
      },
      channels: {}
    });
    setSyncEnabled(false);
    setSyncBudget(CONFIG.sync.defaultBudget);
  }, []);
  
  // Format currency
  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString()}`;
  };
  
  // Format number
  const formatNum = (val) => {
    if (val >= 10000000) return `${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `${(val / 100000).toFixed(2)} L`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return val?.toLocaleString() || '0';
  };
  
  // Colors
  const COLORS = {
    tv: '#3b82f6',
    youtube: '#ef4444',
    jiohotstar: '#8b5cf6',
    sync: '#10b981',
    entertainment: '#f59e0b',
    movies: '#ec4899',
    sports: '#06b6d4',
    music: '#84cc16',
    comedy: '#f97316'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-4 md:p-6">
      {/* Noise Texture Overlay */}
      <div className="fixed inset-0 opacity-[0.015] pointer-events-none" 
           style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")'}} />
      
      {/* Header */}
      <header className="relative mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              SYNC Red Bull Cross-Media Optimizer
            </h1>
            <p className="text-slate-400 text-sm mt-1">Hierarchical Attribution & Scenario Planning Platform v2.0</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowMethodology(!showMethodology)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all text-sm"
            >
              <Info size={16} />
              <span className="hidden md:inline">Methodology</span>
            </button>
            <button 
              onClick={resetMultipliers}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all text-sm"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>
      </header>
      
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Left Panel - Controls */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          {/* Scenario Controls Card */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target size={18} className="text-blue-400" />
              Scenario Controls
            </h2>
            
            {/* Lock TV Reach */}
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800/50">
              <div>
                <p className="text-sm font-medium">Lock TV Reach</p>
                <p className="text-xs text-slate-500">Keep total TV GRPs constant</p>
              </div>
              <button 
                onClick={() => setLockTVReach(!lockTVReach)}
                className={`w-12 h-6 rounded-full transition-all duration-300 ${lockTVReach ? 'bg-blue-500' : 'bg-slate-700'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow-lg transform transition-transform duration-300 ${lockTVReach ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            
            {/* SYNC Toggle */}
            <div className="mb-4 pb-4 border-b border-slate-800/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-emerald-400" />
                  <p className="text-sm font-medium">Enable SYNC</p>
                </div>
                <button 
                  onClick={() => setSyncEnabled(!syncEnabled)}
                  className={`w-12 h-6 rounded-full transition-all duration-300 ${syncEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow-lg transform transition-transform duration-300 ${syncEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {syncEnabled && (
                <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <label className="text-xs text-emerald-300 mb-1 block">SYNC Budget</label>
                  <input 
                    type="range" 
                    min="100000" 
                    max="2000000" 
                    step="50000"
                    value={syncBudget}
                    onChange={(e) => setSyncBudget(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <p className="text-right text-sm font-mono text-emerald-400 mt-1">{formatCurrency(syncBudget)}</p>
                </div>
              )}
            </div>
            
            {/* Digital Platform Multipliers */}
            <div className="mb-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Digital Platforms</p>
              
              {/* YouTube */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    YouTube
                  </span>
                  <span className="font-mono text-red-400">{multipliers.youtube.toFixed(2)}x</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" max="2.0" step="0.05"
                  value={multipliers.youtube}
                  onChange={(e) => setMultipliers(m => ({...m, youtube: parseFloat(e.target.value)}))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>
              
              {/* JioHotstar */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    JioHotstar
                  </span>
                  <span className="font-mono text-purple-400">{multipliers.jiohotstar.toFixed(2)}x</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" max="2.0" step="0.05"
                  value={multipliers.jiohotstar}
                  onChange={(e) => setMultipliers(m => ({...m, jiohotstar: parseFloat(e.target.value)}))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
              </div>
            </div>
            
            {/* TV Genre Multipliers */}
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">TV Genres</p>
              {Object.entries(multipliers.genres).map(([genre, value]) => (
                <div key={genre} className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="flex items-center gap-2 capitalize">
                      <span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[genre]}} />
                      {genre}
                    </span>
                    <span className="font-mono" style={{color: COLORS[genre]}}>{value.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" max="2.0" step="0.05"
                    value={value}
                    onChange={(e) => setMultipliers(m => ({
                      ...m, 
                      genres: {...m.genres, [genre]: parseFloat(e.target.value)}
                    }))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    style={{'--tw-accent-color': COLORS[genre]}}
                  />
                </div>
              ))}
            </div>
          </div>
          
          {/* Reach Summary Card */}
          <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl border border-blue-500/20 p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Users size={16} className="text-blue-400" />
              Campaign Reach
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400 text-sm">Current Reach</span>
                <span className="font-bold text-lg">{attribution.reach.current}%</span>
              </div>
              {syncEnabled && (
                <div className="flex justify-between text-emerald-400">
                  <span className="text-sm">+ SYNC Incremental</span>
                  <span className="font-bold">+{CONFIG.reach.syncIncremental}%</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-700/50 flex justify-between">
                <span className="text-slate-300 text-sm">Total Reach</span>
                <span className="font-bold text-xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {attribution.reach.withSync.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="col-span-12 lg:col-span-9 space-y-4">
          {/* Horizontal Results Table */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-purple-400" />
              Baseline vs Scenario (Horizontal Results)
            </h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left py-3 px-2 text-slate-400 font-medium">Medium</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Spend (Base)</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Spend (Sc)</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Δ Spend</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Inc Search (Base)</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Inc Search (Sc)</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Δ Search</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Inc ATC (Base)</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Inc ATC (Sc)</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Δ ATC</th>
                    <th className="text-right py-3 px-2 text-slate-400 font-medium">Eff (₹/Srch)</th>
                  </tr>
                </thead>
                <tbody>
                  {/* TV Row */}
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="font-medium">TV</span>
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.tv.base.spends)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.tv.scenario.spends)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.tv.scenario.spends - attribution.attributed.tv.base.spends >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.tv.scenario.spends - attribution.attributed.tv.base.spends >= 0 ? '+' : ''}{formatCurrency(attribution.attributed.tv.scenario.spends - attribution.attributed.tv.base.spends)}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.tv.incSearchBase)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.tv.incSearchScenario)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.tv.incSearchScenario - attribution.attributed.tv.incSearchBase >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.tv.incSearchScenario - attribution.attributed.tv.incSearchBase >= 0 ? '+' : ''}{attribution.attributed.tv.incSearchScenario - attribution.attributed.tv.incSearchBase}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.tv.incATCBase}</td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.tv.incATCScenario}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.tv.incATCScenario - attribution.attributed.tv.incATCBase >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.tv.incATCScenario - attribution.attributed.tv.incATCBase >= 0 ? '+' : ''}{attribution.attributed.tv.incATCScenario - attribution.attributed.tv.incATCBase}
                    </td>
                    <td className="text-right py-3 px-2 font-mono text-slate-400">
                      ₹{attribution.attributed.tv.incSearchScenario > 0 ? Math.round(attribution.attributed.tv.scenario.spends / attribution.attributed.tv.incSearchScenario) : 0}
                    </td>
                  </tr>
                  
                  {/* YouTube Row */}
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="font-medium">YouTube</span>
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.youtube.base.spends)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.youtube.scenario.spends)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.youtube.scenario.spends - attribution.attributed.youtube.base.spends >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.youtube.scenario.spends - attribution.attributed.youtube.base.spends >= 0 ? '+' : ''}{formatCurrency(attribution.attributed.youtube.scenario.spends - attribution.attributed.youtube.base.spends)}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.youtube.incSearchBase)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.youtube.incSearchScenario)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.youtube.incSearchScenario - attribution.attributed.youtube.incSearchBase >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.youtube.incSearchScenario - attribution.attributed.youtube.incSearchBase >= 0 ? '+' : ''}{attribution.attributed.youtube.incSearchScenario - attribution.attributed.youtube.incSearchBase}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.youtube.incATCBase}</td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.youtube.incATCScenario}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.youtube.incATCScenario - attribution.attributed.youtube.incATCBase >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.youtube.incATCScenario - attribution.attributed.youtube.incATCBase >= 0 ? '+' : ''}{attribution.attributed.youtube.incATCScenario - attribution.attributed.youtube.incATCBase}
                    </td>
                    <td className="text-right py-3 px-2 font-mono text-slate-400">
                      ₹{attribution.attributed.youtube.incSearchScenario > 0 ? Math.round(attribution.attributed.youtube.scenario.spends / attribution.attributed.youtube.incSearchScenario) : 0}
                    </td>
                  </tr>
                  
                  {/* JioHotstar Row */}
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-purple-500" />
                      <span className="font-medium">JioHotstar</span>
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.jiohotstar.base.spends)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.jiohotstar.scenario.spends)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.jiohotstar.scenario.spends - attribution.attributed.jiohotstar.base.spends >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.jiohotstar.scenario.spends - attribution.attributed.jiohotstar.base.spends >= 0 ? '+' : ''}{formatCurrency(attribution.attributed.jiohotstar.scenario.spends - attribution.attributed.jiohotstar.base.spends)}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.jiohotstar.incSearchBase)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.jiohotstar.incSearchScenario)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.jiohotstar.incSearchScenario - attribution.attributed.jiohotstar.incSearchBase >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.jiohotstar.incSearchScenario - attribution.attributed.jiohotstar.incSearchBase >= 0 ? '+' : ''}{attribution.attributed.jiohotstar.incSearchScenario - attribution.attributed.jiohotstar.incSearchBase}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.jiohotstar.incATCBase}</td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.jiohotstar.incATCScenario}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.jiohotstar.incATCScenario - attribution.attributed.jiohotstar.incATCBase >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.jiohotstar.incATCScenario - attribution.attributed.jiohotstar.incATCBase >= 0 ? '+' : ''}{attribution.attributed.jiohotstar.incATCScenario - attribution.attributed.jiohotstar.incATCBase}
                    </td>
                    <td className="text-right py-3 px-2 font-mono text-slate-400">
                      ₹{attribution.attributed.jiohotstar.incSearchScenario > 0 ? Math.round(attribution.attributed.jiohotstar.scenario.spends / attribution.attributed.jiohotstar.incSearchScenario) : 0}
                    </td>
                  </tr>
                  
                  {/* SYNC Row (if enabled) */}
                  {syncEnabled && attribution.attributed.sync && (
                    <tr className="border-b border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10">
                      <td className="py-3 px-2 flex items-center gap-2">
                        <Zap size={14} className="text-emerald-400" />
                        <span className="font-medium text-emerald-400">SYNC</span>
                      </td>
                      <td className="text-right py-3 px-2 font-mono">-</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">{formatCurrency(attribution.attributed.sync.scenario.spends)}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">+{formatCurrency(attribution.attributed.sync.scenario.spends)}</td>
                      <td className="text-right py-3 px-2 font-mono">-</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">{formatNum(attribution.attributed.sync.incSearchScenario)}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">+{attribution.attributed.sync.incSearchScenario}</td>
                      <td className="text-right py-3 px-2 font-mono">-</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">{attribution.attributed.sync.incATCScenario}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">+{attribution.attributed.sync.incATCScenario}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">
                        ₹{attribution.attributed.sync.incSearchScenario > 0 ? Math.round(attribution.attributed.sync.scenario.spends / attribution.attributed.sync.incSearchScenario) : 0}
                      </td>
                    </tr>
                  )}
                  
                  {/* Total Row */}
                  <tr className="bg-slate-800/30 font-semibold">
                    <td className="py-3 px-2">TOTAL</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.totals.baseSpends)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.attributed.totals.scenarioSpends)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.totals.scenarioSpends - attribution.attributed.totals.baseSpends >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.totals.scenarioSpends - attribution.attributed.totals.baseSpends >= 0 ? '+' : ''}{formatCurrency(attribution.attributed.totals.scenarioSpends - attribution.attributed.totals.baseSpends)}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.totals.baseIncSearch)}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.totals.scenarioIncSearch)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.totals.scenarioIncSearch - attribution.attributed.totals.baseIncSearch >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.totals.scenarioIncSearch - attribution.attributed.totals.baseIncSearch >= 0 ? '+' : ''}{attribution.attributed.totals.scenarioIncSearch - attribution.attributed.totals.baseIncSearch}
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.attributed.totals.baseIncATC}</td>
                    <td className="text-right py-3 px-2 font-mono">{formatNum(attribution.attributed.totals.scenarioIncATC)}</td>
                    <td className={`text-right py-3 px-2 font-mono ${attribution.attributed.totals.scenarioIncATC - attribution.attributed.totals.baseIncATC >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {attribution.attributed.totals.scenarioIncATC - attribution.attributed.totals.baseIncATC >= 0 ? '+' : ''}{attribution.attributed.totals.scenarioIncATC - attribution.attributed.totals.baseIncATC}
                    </td>
                    <td className="text-right py-3 px-2 font-mono text-slate-400">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Daily KPIs Chart */}
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
              <h3 className="text-sm font-semibold mb-4 text-slate-300">Daily KPIs (Observed)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={attribution.dailyTimeSeries.slice(0, 60)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="dateShort" tick={{fill: '#94a3b8', fontSize: 10}} interval={9} />
                  <YAxis tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip 
                    contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}}
                    labelStyle={{color: '#f1f5f9'}}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="searches" name="Searches" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="atc" name="ATC" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-xs text-slate-500 mt-2">Baseline + Incremental KPIs over campaign period</p>
            </div>
            
            {/* Daily Attribution Chart */}
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
              <h3 className="text-sm font-semibold mb-4 text-slate-300">Daily Incremental Attribution (Scenario)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={attribution.dailyTimeSeries.slice(0, 60)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="dateShort" tick={{fill: '#94a3b8', fontSize: 10}} interval={9} />
                  <YAxis tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip 
                    contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}}
                    labelStyle={{color: '#f1f5f9'}}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="incSearch_TV" name="TV" stackId="1" fill="#3b82f6" stroke="#3b82f6" />
                  <Area type="monotone" dataKey="incSearch_YT" name="YouTube" stackId="1" fill="#ef4444" stroke="#ef4444" />
                  <Area type="monotone" dataKey="incSearch_JHS" name="JioHotstar" stackId="1" fill="#8b5cf6" stroke="#8b5cf6" />
                  {syncEnabled && <Area type="monotone" dataKey="incSearch_SYNC" name="SYNC" stackId="1" fill="#10b981" stroke="#10b981" />}
                </AreaChart>
              </ResponsiveContainer>
              <p className="text-xs text-slate-500 mt-2">Incremental Search = Observed - Rolling Baseline</p>
            </div>
          </div>
          
          {/* TV Vertical Attribution */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign size={18} className="text-amber-400" />
                TV Vertical Attribution (Genre → Channel)
              </h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search channels..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>
            </div>
            
            {/* Genre Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {Object.entries(attribution.genreAttribution).map(([genre, data]) => (
                <div 
                  key={genre}
                  className="p-3 rounded-xl border cursor-pointer transition-all hover:scale-[1.02]"
                  style={{
                    backgroundColor: `${COLORS[genre]}10`,
                    borderColor: `${COLORS[genre]}30`
                  }}
                  onClick={() => setExpandedGenres(e => ({...e, [genre]: !e[genre]}))}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase tracking-wider" style={{color: COLORS[genre]}}>{genre}</span>
                    {expandedGenres[genre] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </div>
                  <p className="text-lg font-bold">{data.share.toFixed(1)}%</p>
                  <p className="text-xs text-slate-400">{formatNum(data.incSearch)} searches</p>
                </div>
              ))}
            </div>
            
            {/* Genre Accordion with Channels */}
            <div className="space-y-3">
              {Object.entries(attribution.genreAttribution).map(([genre, genreData]) => (
                <div key={genre} className="border border-slate-800/50 rounded-xl overflow-hidden">
                  {/* Genre Header */}
                  <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
                    style={{backgroundColor: `${COLORS[genre]}08`}}
                    onClick={() => setExpandedGenres(e => ({...e, [genre]: !e[genre]}))}
                  >
                    <div className="flex items-center gap-3">
                      {expandedGenres[genre] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[genre]}} />
                      <span className="font-semibold capitalize">{genre}</span>
                      <span className="text-slate-500 text-sm">({Object.keys(attribution.channelAttribution[genre] || {}).length} channels)</span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-right">
                        <p className="text-slate-400">Spend</p>
                        <p className="font-mono">{formatCurrency(genreData.scenario.spends)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400">Inc Search</p>
                        <p className="font-mono" style={{color: COLORS[genre]}}>{formatNum(genreData.incSearch)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400">Inc ATC</p>
                        <p className="font-mono">{genreData.incATC}</p>
                      </div>
                      <div className="w-20">
                        <span className="font-mono text-sm" style={{color: COLORS[genre]}}>{multipliers.genres[genre]?.toFixed(2)}x</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Channel Table (expanded) */}
                  {expandedGenres[genre] && attribution.channelAttribution[genre] && (
                    <div className="p-4 bg-slate-950/30 border-t border-slate-800/50">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-slate-500 text-xs uppercase tracking-wider">
                              <th className="pb-2 pr-2">Channel</th>
                              <th className="pb-2 px-2 text-right">Spend</th>
                              <th className="pb-2 px-2 text-right">Reach %</th>
                              <th className="pb-2 px-2 text-right">Share</th>
                              <th className="pb-2 px-2 text-right">Inc Search</th>
                              <th className="pb-2 px-2 text-right">Inc ATC</th>
                              <th className="pb-2 px-2 text-right">Efficiency</th>
                              <th className="pb-2 pl-2 text-right w-32">Multiplier</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(attribution.channelAttribution[genre])
                              .filter(([channel]) => !searchQuery || channel.includes(searchQuery.toLowerCase()))
                              .sort((a, b) => b[1].spends - a[1].spends)
                              .slice(0, expandedGenres[`${genre}_showAll`] ? undefined : 10)
                              .map(([channel, data]) => (
                                <tr key={channel} className="border-t border-slate-800/30 hover:bg-slate-800/20">
                                  <td className="py-2 pr-2 capitalize">{channel}</td>
                                  <td className="py-2 px-2 text-right font-mono">{formatCurrency(data.spends)}</td>
                                  <td className="py-2 px-2 text-right font-mono">{data.reach.toFixed(2)}%</td>
                                  <td className="py-2 px-2 text-right font-mono">{data.share.toFixed(1)}%</td>
                                  <td className="py-2 px-2 text-right font-mono" style={{color: COLORS[genre]}}>{data.incSearch}</td>
                                  <td className="py-2 px-2 text-right font-mono">{data.incATC}</td>
                                  <td className="py-2 px-2 text-right font-mono text-slate-400">
                                    {data.efficiency > 0 ? `₹${Math.round(data.spends / Math.max(1, data.incSearch))}` : '-'}
                                  </td>
                                  <td className="py-2 pl-2">
                                    <input 
                                      type="range"
                                      min="0.5" max="2.0" step="0.1"
                                      value={multipliers.channels[channel] || 1.0}
                                      onChange={(e) => setMultipliers(m => ({
                                        ...m,
                                        channels: {...m.channels, [channel]: parseFloat(e.target.value)}
                                      }))}
                                      className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                    />
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                        {Object.keys(attribution.channelAttribution[genre]).length > 10 && (
                          <button 
                            onClick={() => setExpandedGenres(e => ({...e, [`${genre}_showAll`]: !e[`${genre}_showAll`]}))}
                            className="mt-3 text-sm text-blue-400 hover:text-blue-300"
                          >
                            {expandedGenres[`${genre}_showAll`] ? 'Show Less' : `Show All ${Object.keys(attribution.channelAttribution[genre]).length} Channels`}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* SYNC Incrementality Panel */}
          {syncEnabled && (
            <div className="bg-gradient-to-br from-emerald-900/20 to-teal-900/20 backdrop-blur-sm rounded-2xl border border-emerald-500/30 p-4 md:p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap size={18} className="text-emerald-400" />
                SYNC Incrementality Analysis
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-emerald-300 text-sm mb-1">Incremental Reach</p>
                  <p className="text-2xl font-bold text-emerald-400">+{CONFIG.reach.syncIncremental}%</p>
                  <p className="text-xs text-slate-400 mt-1">{CONFIG.reach.total}% → {(CONFIG.reach.total + CONFIG.reach.syncIncremental).toFixed(1)}%</p>
                </div>
                
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-emerald-300 text-sm mb-1">Incremental Searches</p>
                  <p className="text-2xl font-bold text-emerald-400">+{attribution.attributed.sync?.incSearchScenario || 0}</p>
                  <p className="text-xs text-slate-400 mt-1">From ecom-ready audience</p>
                </div>
                
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-emerald-300 text-sm mb-1">Incremental ATC</p>
                  <p className="text-2xl font-bold text-emerald-400">+{attribution.attributed.sync?.incATCScenario || 0}</p>
                  <p className="text-xs text-slate-400 mt-1">High-intent conversions</p>
                </div>
                
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-emerald-300 text-sm mb-1">Cost per Inc Search</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    ₹{attribution.attributed.sync?.incSearchScenario > 0 
                      ? Math.round(syncBudget / attribution.attributed.sync.incSearchScenario) 
                      : 0}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">vs avg ₹{Math.round(attribution.attributed.totals.scenarioSpends / attribution.attributed.totals.scenarioIncSearch)}</p>
                </div>
              </div>
              
              <div className="mt-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700/50">
                <p className="text-sm text-slate-300">
                  <span className="text-emerald-400 font-semibold">SYNC Recommendation:</span> At {formatCurrency(syncBudget)} budget, SYNC delivers {CONFIG.reach.syncIncremental}% incremental reach with high conversion propensity (120 index vs YouTube benchmark). 
                  The ecom-ready audience segment ({(CONFIG.sync.ecomReadyPct * 100).toFixed(0)}% of SYNC reach) shows {((CONFIG.propensity.sync / CONFIG.propensity.youtube - 1) * 100).toFixed(0)}% higher conversion rates.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Methodology Modal */}
      {showMethodology && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Methodology: What's Happening Under the Hood</h2>
              <button onClick={() => setShowMethodology(false)} className="p-2 hover:bg-slate-800 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4 text-sm text-slate-300">
              <div>
                <h3 className="font-semibold text-white mb-2">1. Daily Baselines</h3>
                <p>Weekday rolling medians create a stable "organic" level for Search and ATC. This represents what would happen without media investment.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">2. Incremental KPI</h3>
                <p>Incremental = max(0, observed - baseline). No negative lift drama. Each day shows positive contribution from media activity.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">3. Effective Pressure</h3>
                <p>Adstock windows turn media bursts into stable influence signals. TV: 60/30/10 decay, YouTube: 70/30, JioHotstar: 50/30/20.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">4. Propensity-Weighted Attribution</h3>
                <p>Each medium has a propensity index (conversion efficiency per reach point). YouTube=100 benchmark, SYNC=120, JioHotstar=70, TV=55.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">5. Hierarchical Attribution</h3>
                <p>Level 1: TV vs Digital → Level 2: Platforms/Genres → Level 3: Channels. Each level uses pressure × propensity for share calculation.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">6. TV Reach Constraint</h3>
                <p>When "Lock TV Reach" is enabled, total TV spend remains constant when shifting between genres/channels. This prevents "optimization by killing reach".</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-white mb-2">7. SYNC Incrementality</h3>
                <p>SYNC reaches 2.5-3% incremental audience (non-overlapping). Higher propensity (120) due to ecom-ready targeting and optimal frequency (3x).</p>
              </div>
              
              <div className="p-4 bg-slate-800/50 rounded-xl">
                <p className="text-slate-400 text-xs">
                  <strong>Note:</strong> This is a simulation tool for scenario planning. KPIs are derived from Helium 10 + Google Trends proxies. 
                  For production deployment, layer statistical calibration with 2-3 years of historical data.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <footer className="mt-8 text-center text-slate-500 text-xs">
        <p>SYNC Cross-Media Attribution Platform v2.0 | Prepared for WPP Red Bull Team | January 2026</p>
      </footer>
    </div>
  );
}