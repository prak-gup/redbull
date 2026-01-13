/home/claude/optimizer/sync-optimizer-v2.jsx

import React, { useState, useMemo, useCallback } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { ChevronDown, ChevronRight, Search, RotateCcw, Zap, TrendingUp, Users, DollarSign, Target, Info, X, Activity } from 'lucide-react';

// ============================================================================
// CHANNEL REACH DATA (for propensity calculation - hidden from UI)
// ============================================================================
const CHANNEL_REACH = {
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
// CONFIGURATION
// ============================================================================
const CONFIG = {
  // Reach (for propensity calculation only - not displayed prominently)
  reach: {
    total: 75,
    tv: 60,
    youtube: 41,
    jiohotstar: 3,
    syncIncremental: 2.75
  },
  
  // Propensity Index (for weighting impact attribution)
  propensity: {
    youtube: 1.00,
    sync: 1.20,
    jiohotstar: 0.70,
    tv: 0.55,
    genres: {
      entertainment: 0.52,
      movies: 0.58,
      sports: 0.65,
      music: 0.48,
      comedy: 0.50,
      news: 0.40
    }
  },
  
  // SYNC Parameters
  sync: {
    cpm: 350,
    frequency: 3,
    defaultBudget: 500000
  },
  
  // Adstock decay weights
  adstock: {
    tv: [0.60, 0.30, 0.10],
    youtube: [0.70, 0.30],
    jiohotstar: [0.50, 0.30, 0.20],
    sync: [0.65, 0.25, 0.10]
  },
  
  // Baseline percentage of total KPI (organic)
  baselineRatio: 0.55
};

// ============================================================================
// SIMULATED AGGREGATED DATA (from input.csv parsing)
// This would normally be loaded from the CSV files
// ============================================================================

// Aggregated spend and impressions from input.csv
const MEDIA_TOTALS = {
  youtube: {
    spends: 26521394,      // ~₹2.65 Cr (sum of all YouTube rows)
    impressions: 4250000000 // ~425 Cr impressions
  },
  jiohotstar: {
    spends: 8810000,       // ~₹88.1 L (sum of all Jiostar rows)  
    impressions: 980000000  // ~98 Cr impressions
  },
  tv: {
    spends: 51390000,      // ~₹5.14 Cr (sum of all TV rows)
    impressions: 6200000000 // ~620 Cr impressions
  }
};

// Genre-level aggregation from TV data
const GENRE_TOTALS = {
  entertainment: { spends: 22100000, impressions: 2800000000, channels: {} },
  movies: { spends: 18500000, impressions: 2400000000, channels: {} },
  sports: { spends: 4200000, impressions: 520000000, channels: {} },
  music: { spends: 4100000, impressions: 380000000, channels: {} },
  comedy: { spends: 1200000, impressions: 80000000, channels: {} },
  news: { spends: 1290000, impressions: 20000000, channels: {} }
};

// Sample channel data within genres (top channels by spend)
const CHANNEL_DATA = {
  entertainment: {
    "zee kannada": { spends: 2850000, impressions: 185000000, chnlShr: 12.77 },
    "sun tv": { spends: 2200000, impressions: 320000000, chnlShr: 5.73 },
    "star vijay": { spends: 1950000, impressions: 165000000, chnlShr: 3.48 },
    "colors": { spends: 1850000, impressions: 195000000, chnlShr: 4.91 },
    "sony entertainment television": { spends: 1750000, impressions: 145000000, chnlShr: 5.11 },
    "star plus": { spends: 1650000, impressions: 135000000, chnlShr: 5.30 },
    "zee tv": { spends: 1550000, impressions: 125000000, chnlShr: 3.58 },
    "star maa": { spends: 1450000, impressions: 175000000, chnlShr: 4.71 },
    "udaya tv": { spends: 1250000, impressions: 155000000, chnlShr: 2.99 },
    "zee tamil": { spends: 1150000, impressions: 145000000, chnlShr: 2.77 },
    "star jalsha": { spends: 950000, impressions: 85000000, chnlShr: 2.71 },
    "gemini tv": { spends: 850000, impressions: 125000000, chnlShr: 6.13 },
    "colors rishtey": { spends: 750000, impressions: 95000000, chnlShr: 5.63 },
    "star bharat": { spends: 650000, impressions: 75000000, chnlShr: 3.17 },
    "dangal": { spends: 550000, impressions: 85000000, chnlShr: 5.97 },
  },
  movies: {
    "star utsav movies": { spends: 2100000, impressions: 285000000, chnlShr: 8.74 },
    "zee action": { spends: 1850000, impressions: 245000000, chnlShr: 8.44 },
    "goldmines": { spends: 1650000, impressions: 325000000, chnlShr: 9.79 },
    "sony max": { spends: 1450000, impressions: 165000000, chnlShr: 4.16 },
    "star gold": { spends: 1350000, impressions: 145000000, chnlShr: 4.92 },
    "zee cinema": { spends: 1250000, impressions: 95000000, chnlShr: 2.35 },
    "colors cineplex bollywood": { spends: 1150000, impressions: 185000000, chnlShr: 8.86 },
    "star maa movies": { spends: 1050000, impressions: 175000000, chnlShr: 5.28 },
    "gemini movies": { spends: 950000, impressions: 165000000, chnlShr: 5.60 },
    "b4u movies": { spends: 850000, impressions: 145000000, chnlShr: 8.41 },
    "star gold 2": { spends: 750000, impressions: 125000000, chnlShr: 5.77 },
    "sony wah": { spends: 650000, impressions: 115000000, chnlShr: 6.45 },
    "zee cinemalu": { spends: 550000, impressions: 95000000, chnlShr: 5.32 },
    "star vijay super": { spends: 450000, impressions: 85000000, chnlShr: 3.07 },
    "udaya movies": { spends: 350000, impressions: 75000000, chnlShr: 2.70 },
  },
  sports: {
    "star sports 1 hindi": { spends: 1850000, impressions: 185000000, chnlShr: 1.85 },
    "star sports 1 hd hindi": { spends: 950000, impressions: 85000000, chnlShr: 0.41 },
    "star sports 2": { spends: 450000, impressions: 65000000, chnlShr: 0.30 },
    "star sports 3": { spends: 350000, impressions: 55000000, chnlShr: 0.56 },
    "star sports 1 tamil": { spends: 250000, impressions: 45000000, chnlShr: 0.67 },
    "star sports 1 kannada": { spends: 200000, impressions: 42000000, chnlShr: 0.85 },
    "star sports 1 telugu": { spends: 150000, impressions: 38000000, chnlShr: 0.93 },
  },
  music: {
    "mastiii": { spends: 1250000, impressions: 95000000, chnlShr: 4.13 },
    "b4u music": { spends: 1050000, impressions: 85000000, chnlShr: 6.36 },
    "9xm": { spends: 750000, impressions: 65000000, chnlShr: 2.54 },
    "showbox": { spends: 550000, impressions: 55000000, chnlShr: 5.69 },
    "sun music": { spends: 350000, impressions: 45000000, chnlShr: 1.22 },
    "9x jalwa": { spends: 150000, impressions: 35000000, chnlShr: 0.56 },
  },
  comedy: {
    "sirippoli": { spends: 650000, impressions: 45000000, chnlShr: 2.06 },
    "sony sab": { spends: 550000, impressions: 35000000, chnlShr: 4.92 },
  }
};

// KPI Data (simulated daily data based on your KPI.csv structure)
const generateKPIData = () => {
  const data = [];
  const startDate = new Date('2025-06-01');
  const endDate = new Date('2025-09-30');
  
  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    const dayOfYear = Math.floor((currentDate - startDate) / (24 * 60 * 60 * 1000));
    const dayOfWeek = currentDate.getDay();
    
    // Base pattern with some seasonality
    const baseSearches = 450 + Math.sin(dayOfYear / 15) * 100 + Math.random() * 50;
    const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.85 : 1.05;
    
    // Add campaign lift effect (higher during campaign peaks)
    const campaignLift = 1 + 0.3 * Math.sin(dayOfYear / 20) * Math.random();
    
    const searches = Math.round(baseSearches * weekendFactor * campaignLift);
    const atc = Math.round(searches * 0.30 * (0.9 + Math.random() * 0.2));
    
    data.push({
      date: currentDate.toISOString().split('T')[0],
      dateShort: `${currentDate.getDate()}/${currentDate.getMonth() + 1}`,
      searches,
      atc
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return data;
};

const KPI_DATA = generateKPIData();

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function SYNCMediaOptimizer() {
  // State
  const [selectedKPI, setSelectedKPI] = useState('searches'); // 'searches' or 'atc'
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

  // Calculate all attribution and impact metrics
  const attribution = useMemo(() => {
    // Total KPI from data
    const totalSearches = KPI_DATA.reduce((sum, d) => sum + d.searches, 0);
    const totalATC = KPI_DATA.reduce((sum, d) => sum + d.atc, 0);
    const totalKPI = selectedKPI === 'searches' ? totalSearches : totalATC;
    
    // Baseline (organic) vs Incremental (media-driven)
    const baseline = Math.round(totalKPI * CONFIG.baselineRatio);
    const incremental = totalKPI - baseline;
    
    // Calculate effective pressure for each medium (impressions * propensity)
    const ytPressure = MEDIA_TOTALS.youtube.impressions * CONFIG.propensity.youtube * multipliers.youtube;
    const jhsPressure = MEDIA_TOTALS.jiohotstar.impressions * CONFIG.propensity.jiohotstar * multipliers.jiohotstar;
    
    // TV pressure (sum of genre pressures)
    let tvPressure = 0;
    Object.entries(GENRE_TOTALS).forEach(([genre, data]) => {
      const genrePropensity = CONFIG.propensity.genres[genre] || 0.50;
      const genreMult = multipliers.genres[genre] || 1.0;
      tvPressure += data.impressions * genrePropensity * genreMult;
    });
    
    // SYNC pressure if enabled
    let syncPressure = 0;
    let syncSpends = 0;
    let syncImpressions = 0;
    if (syncEnabled) {
      syncSpends = syncBudget;
      syncImpressions = (syncBudget / CONFIG.sync.cpm) * 1000;
      syncPressure = syncImpressions * CONFIG.propensity.sync;
    }
    
    const totalPressure = ytPressure + jhsPressure + tvPressure + syncPressure;
    
    // Calculate impact shares
    const ytShare = totalPressure > 0 ? ytPressure / totalPressure : 0;
    const jhsShare = totalPressure > 0 ? jhsPressure / totalPressure : 0;
    const tvShare = totalPressure > 0 ? tvPressure / totalPressure : 0;
    const syncShare = totalPressure > 0 ? syncPressure / totalPressure : 0;
    
    // Apply scenario multiplier effect on incremental (budget changes affect total lift)
    const avgMultiplier = (multipliers.youtube + multipliers.jiohotstar + 
      Object.values(multipliers.genres).reduce((a, b) => a + b, 0) / Object.keys(multipliers.genres).length) / 3;
    const scenarioIncremental = Math.round(incremental * Math.min(1.5, Math.max(0.7, avgMultiplier)));
    
    // Calculate spends with multipliers
    const baseYTSpends = MEDIA_TOTALS.youtube.spends;
    const baseJHSSpends = MEDIA_TOTALS.jiohotstar.spends;
    const baseTVSpends = MEDIA_TOTALS.tv.spends;
    
    const scenarioYTSpends = baseYTSpends * multipliers.youtube;
    const scenarioJHSSpends = baseJHSSpends * multipliers.jiohotstar;
    
    // TV spends by genre
    let scenarioTVSpends = 0;
    if (lockTVReach) {
      scenarioTVSpends = baseTVSpends; // Maintain total TV spend
    } else {
      Object.entries(GENRE_TOTALS).forEach(([genre, data]) => {
        scenarioTVSpends += data.spends * (multipliers.genres[genre] || 1.0);
      });
    }
    
    // Calculate impacts (incremental KPI attributed to each medium)
    const ytImpact = Math.round(scenarioIncremental * ytShare);
    const jhsImpact = Math.round(scenarioIncremental * jhsShare);
    const tvImpact = Math.round(scenarioIncremental * tvShare);
    const syncImpact = syncEnabled ? Math.round(scenarioIncremental * syncShare) : 0;
    
    // Digital total
    const digitalImpact = ytImpact + jhsImpact + (syncEnabled ? syncImpact : 0);
    const digitalSpends = scenarioYTSpends + scenarioJHSSpends + (syncEnabled ? syncSpends : 0);
    
    // Genre-level attribution (within TV)
    const genreAttribution = {};
    let totalGenrePressure = 0;
    
    Object.entries(GENRE_TOTALS).forEach(([genre, data]) => {
      const genrePropensity = CONFIG.propensity.genres[genre] || 0.50;
      const genreMult = multipliers.genres[genre] || 1.0;
      totalGenrePressure += data.impressions * genrePropensity * genreMult;
    });
    
    Object.entries(GENRE_TOTALS).forEach(([genre, data]) => {
      const genrePropensity = CONFIG.propensity.genres[genre] || 0.50;
      const genreMult = multipliers.genres[genre] || 1.0;
      const genrePressure = data.impressions * genrePropensity * genreMult;
      const genreShare = totalGenrePressure > 0 ? genrePressure / totalGenrePressure : 0;
      
      const genreImpact = Math.round(tvImpact * genreShare);
      const genreSpends = lockTVReach 
        ? data.spends 
        : data.spends * genreMult;
      
      genreAttribution[genre] = {
        spends: genreSpends,
        impact: genreImpact,
        share: genreShare * 100,
        multiplier: genreMult
      };
    });
    
    // Channel-level attribution (within each genre)
    const channelAttribution = {};
    Object.entries(CHANNEL_DATA).forEach(([genre, channels]) => {
      const genreData = genreAttribution[genre];
      if (!genreData) return;
      
      let totalChannelPressure = 0;
      Object.entries(channels).forEach(([channel, data]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const channelMult = multipliers.channels[channel] || 1.0;
        totalChannelPressure += data.impressions * channelReach * channelMult;
      });
      
      channelAttribution[genre] = {};
      Object.entries(channels).forEach(([channel, data]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const channelMult = multipliers.channels[channel] || 1.0;
        const channelPressure = data.impressions * channelReach * channelMult;
        const channelShare = totalChannelPressure > 0 ? channelPressure / totalChannelPressure : 0;
        
        const channelImpact = Math.round(genreData.impact * channelShare);
        const channelSpends = data.spends * channelMult;
        
        channelAttribution[genre][channel] = {
          spends: channelSpends,
          impact: channelImpact,
          share: channelShare * 100,
          chnlShr: data.chnlShr,
          efficiency: channelSpends > 0 ? channelSpends / Math.max(1, channelImpact) : 0
        };
      });
    });
    
    // Daily time series for charts
    const dailyTimeSeries = KPI_DATA.map((day, idx) => {
      const dayKPI = selectedKPI === 'searches' ? day.searches : day.atc;
      const dayBaseline = Math.round(dayKPI * CONFIG.baselineRatio);
      const dayIncremental = dayKPI - dayBaseline;
      
      return {
        ...day,
        kpi: dayKPI,
        baseline: dayBaseline,
        incremental: dayIncremental,
        tv_impact: Math.round(dayIncremental * tvShare),
        yt_impact: Math.round(dayIncremental * ytShare),
        jhs_impact: Math.round(dayIncremental * jhsShare),
        sync_impact: syncEnabled ? Math.round(dayIncremental * syncShare) : 0
      };
    });
    
    return {
      // Top-level KPI decomposition
      totalKPI,
      baseline,
      incremental,
      scenarioIncremental,
      
      // Medium-level
      tv: {
        spends: baseTVSpends,
        scenarioSpends: scenarioTVSpends,
        impact: tvImpact,
        share: tvShare * 100
      },
      digital: {
        spends: baseYTSpends + baseJHSSpends,
        scenarioSpends: digitalSpends,
        impact: digitalImpact,
        share: (ytShare + jhsShare + syncShare) * 100
      },
      
      // Platform-level (within Digital)
      youtube: {
        spends: baseYTSpends,
        scenarioSpends: scenarioYTSpends,
        impact: ytImpact,
        share: ytShare * 100,
        efficiency: scenarioYTSpends > 0 ? scenarioYTSpends / Math.max(1, ytImpact) : 0
      },
      jiohotstar: {
        spends: baseJHSSpends,
        scenarioSpends: scenarioJHSSpends,
        impact: jhsImpact,
        share: jhsShare * 100,
        efficiency: scenarioJHSSpends > 0 ? scenarioJHSSpends / Math.max(1, jhsImpact) : 0
      },
      sync: syncEnabled ? {
        spends: syncSpends,
        impact: syncImpact,
        share: syncShare * 100,
        efficiency: syncSpends > 0 ? syncSpends / Math.max(1, syncImpact) : 0
      } : null,
      
      // Genre & Channel level
      genreAttribution,
      channelAttribution,
      
      // Time series
      dailyTimeSeries,
      
      // Totals
      totalSpends: baseTVSpends + baseYTSpends + baseJHSSpends,
      scenarioTotalSpends: scenarioTVSpends + scenarioYTSpends + scenarioJHSSpends + (syncEnabled ? syncSpends : 0)
    };
  }, [selectedKPI, multipliers, syncEnabled, syncBudget, lockTVReach]);

  // Reset all
  const resetAll = useCallback(() => {
    setMultipliers({
      youtube: 1.0,
      jiohotstar: 1.0,
      genres: { entertainment: 1.0, movies: 1.0, sports: 1.0, music: 1.0, comedy: 1.0 },
      channels: {}
    });
    setSyncEnabled(false);
    setSyncBudget(CONFIG.sync.defaultBudget);
  }, []);

  // Formatters
  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${Math.round(val).toLocaleString()}`;
  };
  
  const formatNum = (val) => {
    if (val >= 100000) return `${(val / 1000).toFixed(1)}K`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
    return val?.toLocaleString() || '0';
  };

  // Colors
  const COLORS = {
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

  const kpiLabel = selectedKPI === 'searches' ? 'Searches' : 'Add-to-Cart';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-4 md:p-6">
      {/* Background texture */}
      <div className="fixed inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:24px_24px]" />
      
      {/* Header */}
      <header className="relative mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              SYNC Red Bull Cross-Media Optimizer
            </h1>
            <p className="text-slate-400 text-sm mt-1">Impact Attribution & Scenario Planning Platform v2.0</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* KPI Selector */}
            <div className="flex items-center bg-slate-800/50 rounded-xl p-1 border border-slate-700/50">
              <button
                onClick={() => setSelectedKPI('searches')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedKPI === 'searches' 
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Searches
              </button>
              <button
                onClick={() => setSelectedKPI('atc')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedKPI === 'atc' 
                    ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Add-to-Cart
              </button>
            </div>
            
            <button 
              onClick={() => setShowMethodology(true)}
              className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all"
            >
              <Info size={18} />
            </button>
            
            <button 
              onClick={resetAll}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/50 transition-all text-sm"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
          <p className="text-slate-400 text-sm mb-1">Total {kpiLabel}</p>
          <p className="text-3xl font-bold">{formatNum(attribution.totalKPI)}</p>
          <p className="text-xs text-slate-500 mt-1">Campaign Total</p>
        </div>
        
        <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
          <p className="text-slate-400 text-sm mb-1">Baseline (Organic)</p>
          <p className="text-3xl font-bold text-slate-300">{formatNum(attribution.baseline)}</p>
          <p className="text-xs text-slate-500 mt-1">{(CONFIG.baselineRatio * 100).toFixed(0)}% of total</p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl border border-blue-500/30 p-4">
          <p className="text-blue-300 text-sm mb-1">Incremental (Media)</p>
          <p className="text-3xl font-bold text-blue-400">{formatNum(attribution.scenarioIncremental)}</p>
          <p className="text-xs text-slate-400 mt-1">
            {attribution.scenarioIncremental !== attribution.incremental && (
              <span className={attribution.scenarioIncremental > attribution.incremental ? 'text-emerald-400' : 'text-red-400'}>
                {attribution.scenarioIncremental > attribution.incremental ? '↑' : '↓'} 
                {Math.abs(attribution.scenarioIncremental - attribution.incremental)} from baseline
              </span>
            )}
            {attribution.scenarioIncremental === attribution.incremental && 'Scenario = Base'}
          </p>
        </div>
        
        <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
          <p className="text-slate-400 text-sm mb-1">Total Spend (Scenario)</p>
          <p className="text-3xl font-bold">{formatCurrency(attribution.scenarioTotalSpends)}</p>
          <p className="text-xs mt-1">
            {attribution.scenarioTotalSpends !== attribution.totalSpends && (
              <span className={attribution.scenarioTotalSpends > attribution.totalSpends ? 'text-amber-400' : 'text-emerald-400'}>
                {attribution.scenarioTotalSpends > attribution.totalSpends ? '+' : ''}
                {formatCurrency(attribution.scenarioTotalSpends - attribution.totalSpends)}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Left Panel - Controls */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          {/* Scenario Controls */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target size={18} className="text-blue-400" />
              Scenario Controls
            </h2>
            
            {/* Lock TV Reach */}
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800/50">
              <div>
                <p className="text-sm font-medium">Lock TV Spend</p>
                <p className="text-xs text-slate-500">Maintain total TV budget</p>
              </div>
              <button 
                onClick={() => setLockTVReach(!lockTVReach)}
                className={`w-12 h-6 rounded-full transition-all ${lockTVReach ? 'bg-blue-500' : 'bg-slate-700'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${lockTVReach ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            
            {/* SYNC Toggle */}
            <div className="mb-4 pb-4 border-b border-slate-800/50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-emerald-400" />
                  <p className="text-sm font-medium">Enable SYNC</p>
                </div>
                <button 
                  onClick={() => setSyncEnabled(!syncEnabled)}
                  className={`w-12 h-6 rounded-full transition-all ${syncEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${syncEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {syncEnabled && (
                <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <label className="text-xs text-emerald-300 mb-1 block">SYNC Budget</label>
                  <input 
                    type="range" min="100000" max="2000000" step="50000"
                    value={syncBudget}
                    onChange={(e) => setSyncBudget(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <p className="text-right text-sm font-mono text-emerald-400 mt-1">{formatCurrency(syncBudget)}</p>
                </div>
              )}
            </div>
            
            {/* Digital Platform Multipliers */}
            <div className="mb-4 pb-4 border-b border-slate-800/50">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Digital Platforms</p>
              
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS.youtube}} />
                    YouTube
                  </span>
                  <span className="font-mono text-red-400">{multipliers.youtube.toFixed(2)}x</span>
                </div>
                <input 
                  type="range" min="0.5" max="2.0" step="0.05"
                  value={multipliers.youtube}
                  onChange={(e) => setMultipliers(m => ({...m, youtube: parseFloat(e.target.value)}))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS.jiohotstar}} />
                    JioHotstar
                  </span>
                  <span className="font-mono text-purple-400">{multipliers.jiohotstar.toFixed(2)}x</span>
                </div>
                <input 
                  type="range" min="0.5" max="2.0" step="0.05"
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
                      <span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[genre] || '#94a3b8'}} />
                      {genre}
                    </span>
                    <span className="font-mono" style={{color: COLORS[genre] || '#94a3b8'}}>{value.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range" min="0.5" max="2.0" step="0.05"
                    value={value}
                    onChange={(e) => setMultipliers(m => ({
                      ...m, 
                      genres: {...m.genres, [genre]: parseFloat(e.target.value)}
                    }))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-span-12 lg:col-span-9 space-y-4">
          
          {/* Level 1: TV vs Digital Impact Decomposition */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Activity size={18} className="text-purple-400" />
              Impact Decomposition: TV vs Digital
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* TV Card */}
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-500" />
                    TV
                  </h3>
                  <span className="text-2xl font-bold text-blue-400">{attribution.tv.share.toFixed(1)}%</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Spend</span>
                    <span className="font-mono">{formatCurrency(attribution.tv.scenarioSpends)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Impact ({kpiLabel})</span>
                    <span className="font-mono text-blue-400 font-bold">{formatNum(attribution.tv.impact)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cost per {kpiLabel}</span>
                    <span className="font-mono">{formatCurrency(attribution.tv.scenarioSpends / Math.max(1, attribution.tv.impact))}</span>
                  </div>
                </div>
              </div>
              
              {/* Digital Card */}
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-purple-500" />
                    Digital
                  </h3>
                  <span className="text-2xl font-bold text-purple-400">{attribution.digital.share.toFixed(1)}%</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Spend</span>
                    <span className="font-mono">{formatCurrency(attribution.digital.scenarioSpends)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Impact ({kpiLabel})</span>
                    <span className="font-mono text-purple-400 font-bold">{formatNum(attribution.digital.impact)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cost per {kpiLabel}</span>
                    <span className="font-mono">{formatCurrency(attribution.digital.scenarioSpends / Math.max(1, attribution.digital.impact))}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Level 2: Digital Platform Breakdown */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-4">Digital Platform Impact</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left py-3 px-2 text-slate-400">Platform</th>
                    <th className="text-right py-3 px-2 text-slate-400">Spend</th>
                    <th className="text-right py-3 px-2 text-slate-400">Impact ({kpiLabel})</th>
                    <th className="text-right py-3 px-2 text-slate-400">Share</th>
                    <th className="text-right py-3 px-2 text-slate-400">Cost / {kpiLabel}</th>
                    <th className="text-right py-3 px-2 text-slate-400">Multiplier</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS.youtube}} />
                      YouTube
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.youtube.scenarioSpends)}</td>
                    <td className="text-right py-3 px-2 font-mono text-red-400 font-bold">{formatNum(attribution.youtube.impact)}</td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.youtube.share.toFixed(1)}%</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.youtube.efficiency)}</td>
                    <td className="text-right py-3 px-2 font-mono text-red-400">{multipliers.youtube.toFixed(2)}x</td>
                  </tr>
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS.jiohotstar}} />
                      JioHotstar
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.jiohotstar.scenarioSpends)}</td>
                    <td className="text-right py-3 px-2 font-mono text-purple-400 font-bold">{formatNum(attribution.jiohotstar.impact)}</td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.jiohotstar.share.toFixed(1)}%</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.jiohotstar.efficiency)}</td>
                    <td className="text-right py-3 px-2 font-mono text-purple-400">{multipliers.jiohotstar.toFixed(2)}x</td>
                  </tr>
                  {syncEnabled && attribution.sync && (
                    <tr className="border-b border-emerald-500/30 bg-emerald-500/5">
                      <td className="py-3 px-2 flex items-center gap-2">
                        <Zap size={14} className="text-emerald-400" />
                        <span className="text-emerald-400 font-medium">SYNC</span>
                      </td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">{formatCurrency(attribution.sync.spends)}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400 font-bold">{formatNum(attribution.sync.impact)}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">{attribution.sync.share.toFixed(1)}%</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">{formatCurrency(attribution.sync.efficiency)}</td>
                      <td className="text-right py-3 px-2 font-mono text-emerald-400">NEW</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
              <h3 className="text-sm font-semibold mb-4 text-slate-300">Daily {kpiLabel} (Baseline + Incremental)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={attribution.dailyTimeSeries.slice(0, 60)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="dateShort" tick={{fill: '#94a3b8', fontSize: 10}} interval={9} />
                  <YAxis tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}} />
                  <Area type="monotone" dataKey="baseline" name="Baseline" stackId="1" fill="#475569" stroke="#475569" />
                  <Area type="monotone" dataKey="incremental" name="Incremental" stackId="1" fill="#3b82f6" stroke="#3b82f6" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
              <h3 className="text-sm font-semibold mb-4 text-slate-300">Daily Impact by Medium</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={attribution.dailyTimeSeries.slice(0, 60)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="dateShort" tick={{fill: '#94a3b8', fontSize: 10}} interval={9} />
                  <YAxis tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}} />
                  <Area type="monotone" dataKey="tv_impact" name="TV" stackId="1" fill={COLORS.tv} stroke={COLORS.tv} />
                  <Area type="monotone" dataKey="yt_impact" name="YouTube" stackId="1" fill={COLORS.youtube} stroke={COLORS.youtube} />
                  <Area type="monotone" dataKey="jhs_impact" name="JioHotstar" stackId="1" fill={COLORS.jiohotstar} stroke={COLORS.jiohotstar} />
                  {syncEnabled && <Area type="monotone" dataKey="sync_impact" name="SYNC" stackId="1" fill={COLORS.sync} stroke={COLORS.sync} />}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Level 3: TV Genre Breakdown */}
          <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign size={18} className="text-amber-400" />
                TV Genre Impact (Level 3)
              </h2>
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
            
            {/* Genre Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {Object.entries(attribution.genreAttribution).map(([genre, data]) => (
                <div 
                  key={genre}
                  onClick={() => setExpandedGenres(e => ({...e, [genre]: !e[genre]}))}
                  className="p-3 rounded-xl border cursor-pointer transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: `${COLORS[genre] || '#64748b'}10`, borderColor: `${COLORS[genre] || '#64748b'}30` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase tracking-wider font-medium" style={{color: COLORS[genre] || '#94a3b8'}}>{genre}</span>
                    {expandedGenres[genre] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </div>
                  <p className="text-xl font-bold">{formatNum(data.impact)}</p>
                  <p className="text-xs text-slate-400">{data.share.toFixed(1)}% of TV</p>
                </div>
              ))}
            </div>
            
            {/* Genre Accordions with Channels */}
            <div className="space-y-3">
              {Object.entries(attribution.genreAttribution).map(([genre, genreData]) => (
                <div key={genre} className="border border-slate-800/50 rounded-xl overflow-hidden">
                  <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800/30"
                    style={{backgroundColor: `${COLORS[genre] || '#64748b'}08`}}
                    onClick={() => setExpandedGenres(e => ({...e, [genre]: !e[genre]}))}
                  >
                    <div className="flex items-center gap-3">
                      {expandedGenres[genre] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[genre] || '#64748b'}} />
                      <span className="font-semibold capitalize">{genre}</span>
                      <span className="text-slate-500 text-sm">
                        ({Object.keys(attribution.channelAttribution[genre] || {}).length} channels)
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-right">
                        <p className="text-slate-500 text-xs">Spend</p>
                        <p className="font-mono">{formatCurrency(genreData.spends)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500 text-xs">Impact</p>
                        <p className="font-mono font-bold" style={{color: COLORS[genre] || '#94a3b8'}}>{formatNum(genreData.impact)}</p>
                      </div>
                      <div className="text-right w-16">
                        <p className="text-slate-500 text-xs">Mult</p>
                        <p className="font-mono" style={{color: COLORS[genre] || '#94a3b8'}}>{genreData.multiplier.toFixed(2)}x</p>
                      </div>
                    </div>
                  </div>
                  
                  {expandedGenres[genre] && attribution.channelAttribution[genre] && (
                    <div className="p-4 bg-slate-950/30 border-t border-slate-800/50">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-slate-500 text-xs uppercase tracking-wider">
                            <th className="pb-2">Channel</th>
                            <th className="pb-2 text-right">Spend</th>
                            <th className="pb-2 text-right">Impact</th>
                            <th className="pb-2 text-right">Share</th>
                            <th className="pb-2 text-right">Cost/KPI</th>
                            <th className="pb-2 text-right w-28">Multiplier</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(attribution.channelAttribution[genre])
                            .filter(([ch]) => !searchQuery || ch.includes(searchQuery.toLowerCase()))
                            .sort((a, b) => b[1].impact - a[1].impact)
                            .slice(0, expandedGenres[`${genre}_all`] ? undefined : 8)
                            .map(([channel, data]) => (
                              <tr key={channel} className="border-t border-slate-800/30 hover:bg-slate-800/20">
                                <td className="py-2 capitalize">{channel}</td>
                                <td className="py-2 text-right font-mono">{formatCurrency(data.spends)}</td>
                                <td className="py-2 text-right font-mono font-bold" style={{color: COLORS[genre] || '#94a3b8'}}>{data.impact}</td>
                                <td className="py-2 text-right font-mono">{data.share.toFixed(1)}%</td>
                                <td className="py-2 text-right font-mono text-slate-400">{formatCurrency(data.efficiency)}</td>
                                <td className="py-2">
                                  <input 
                                    type="range" min="0.5" max="2.0" step="0.1"
                                    value={multipliers.channels[channel] || 1.0}
                                    onChange={(e) => setMultipliers(m => ({
                                      ...m, channels: {...m.channels, [channel]: parseFloat(e.target.value)}
                                    }))}
                                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                  />
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                      {Object.keys(attribution.channelAttribution[genre]).length > 8 && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedGenres(ex => ({...ex, [`${genre}_all`]: !ex[`${genre}_all`]}));
                          }}
                          className="mt-3 text-sm text-blue-400 hover:text-blue-300"
                        >
                          {expandedGenres[`${genre}_all`] ? 'Show Less' : `Show All ${Object.keys(attribution.channelAttribution[genre]).length} Channels`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* SYNC Panel */}
          {syncEnabled && attribution.sync && (
            <div className="bg-gradient-to-br from-emerald-900/20 to-teal-900/20 backdrop-blur-sm rounded-2xl border border-emerald-500/30 p-4 md:p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap size={18} class
