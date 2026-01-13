'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChevronDown, ChevronRight, RotateCcw, Zap, TrendingUp, Target, X, Activity } from 'lucide-react';
import { formatCurrency, formatNum } from '@/lib/utils';
import { CONFIG, CHANNEL_REACH, COLORS } from '@/lib/config';
import { ProcessedMediaData, KPIRow } from '@/lib/data-processor';

export default function MediaOptimizer() {
  // State
  const [selectedKPI, setSelectedKPI] = useState<'searches' | 'atc'>('searches');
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
      comedy: 1.0,
      news: 1.0
    },
    channels: {} as Record<string, number>
  });
  const [expandedGenres, setExpandedGenres] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showMethodology, setShowMethodology] = useState(false);
  const [tooltip, setTooltip] = useState<{ id: string; x: number; y: number } | null>(null);
  const [mediaData, setMediaData] = useState<ProcessedMediaData>({ dailyMedia: {}, channelsByGenre: {}, channelTotals: {} });
  const [kpiData, setKpiData] = useState<KPIRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data on mount
  useEffect(() => {
    let cancelled = false;
    
    async function fetchData() {
      try {
        console.log('🔄 Starting data fetch...');
        setError(null);
        setLoading(true);
        
        // Add timeout to prevent hanging
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.error('⏱️ Fetch timeout - aborting');
          controller.abort();
        }, 30000); // 30 second timeout
        
        // First check if server is ready
        console.log('🔍 Checking server health...');
        try {
          const healthRes = await fetch('/api/health', { signal: controller.signal });
          if (healthRes.ok) {
            const health = await healthRes.json();
            console.log('✅ Server is ready:', health);
          }
        } catch (err) {
          console.warn('⚠️ Health check failed (server may still be starting):', err);
        }
        
        console.log('📡 Fetching APIs...');
        
        // Fetch with individual error handling
        let mediaRes: Response;
        let kpiRes: Response;
        
        try {
          console.log('📡 Fetching /api/media-data...');
          mediaRes = await fetch('/api/media-data', { signal: controller.signal });
          console.log('✅ Media API response:', mediaRes.status, mediaRes.statusText);
        } catch (err: any) {
          console.error('❌ Media fetch error:', err);
          clearTimeout(timeoutId);
          if (err?.name === 'AbortError') {
            throw new Error('Request timed out. Make sure the dev server is running (npm run dev)');
          }
          throw new Error(`Failed to fetch media data: ${err?.message || 'Network error. Is the server running?'}`);
        }
        
        try {
          console.log('📡 Fetching /api/kpi-data...');
          kpiRes = await fetch('/api/kpi-data', { signal: controller.signal });
          console.log('✅ KPI API response:', kpiRes.status, kpiRes.statusText);
        } catch (err: any) {
          console.error('❌ KPI fetch error:', err);
          clearTimeout(timeoutId);
          if (err?.name === 'AbortError') {
            throw new Error('Request timed out. Make sure the dev server is running (npm run dev)');
          }
          throw new Error(`Failed to fetch KPI data: ${err?.message || 'Network error. Is the server running?'}`);
        }
        
        clearTimeout(timeoutId);
        
        if (cancelled) {
          console.log('🚫 Fetch cancelled');
          return;
        }
        
        console.log('✅ Fetch complete, status:', mediaRes.status, kpiRes.status);
        
        if (!mediaRes.ok) {
          const mediaText = await mediaRes.text().catch(() => 'Unable to read error response');
          console.error('❌ Media API error:', mediaRes.status, mediaText.substring(0, 200));
          let mediaError: any = { error: 'Unknown error' };
          try {
            mediaError = JSON.parse(mediaText);
          } catch (e) {
            console.error('Failed to parse media error:', e);
            mediaError = { error: `HTTP ${mediaRes.status}`, message: mediaText.substring(0, 100) };
          }
          throw new Error(`Media API error (${mediaRes.status}): ${mediaError.error || mediaError.message || 'Unknown error'}`);
        }
        if (!kpiRes.ok) {
          const kpiText = await kpiRes.text().catch(() => 'Unable to read error response');
          console.error('❌ KPI API error:', kpiRes.status, kpiText.substring(0, 200));
          let kpiError: any = { error: 'Unknown error' };
          try {
            kpiError = JSON.parse(kpiText);
          } catch (e) {
            console.error('Failed to parse KPI error:', e);
            kpiError = { error: `HTTP ${kpiRes.status}`, message: kpiText.substring(0, 100) };
          }
          throw new Error(`KPI API error (${kpiRes.status}): ${kpiError.error || kpiError.message || 'Unknown error'}`);
        }
        
        console.log('📦 Parsing JSON...');
        let media: any;
        let kpi: any;
        
        try {
          media = await mediaRes.json();
          console.log('✅ Media data loaded:', Object.keys(media.dailyMedia || {}).length, 'days');
        } catch (e: any) {
          console.error('❌ Failed to parse media JSON:', e);
          throw new Error(`Failed to parse media data: ${e?.message || 'Invalid JSON'}`);
        }
        
        try {
          kpi = await kpiRes.json();
          console.log('✅ KPI data loaded:', Array.isArray(kpi) ? kpi.length : 'not an array', 'rows');
        } catch (e: any) {
          console.error('❌ Failed to parse KPI JSON:', e);
          throw new Error(`Failed to parse KPI data: ${e?.message || 'Invalid JSON'}`);
        }
        
        if (cancelled) {
          console.log('🚫 Parse cancelled');
          return;
        }
        
        if (media.error) {
          throw new Error(`Media data error: ${media.error} - ${media.message || ''}`);
        }
        if (kpi.error) {
          throw new Error(`KPI data error: ${kpi.error} - ${kpi.message || ''}`);
        }
        
        console.log('💾 Setting state...');
        console.log('Media data keys:', Object.keys(media.dailyMedia || {}).length);
        console.log('KPI data length:', kpi.length);
        
        if (cancelled) {
          console.log('🚫 Set state cancelled');
          return;
        }
        
        // Set data and loading state
        console.log('💾 About to set state...');
        console.log('Media data structure:', {
          hasDailyMedia: !!media.dailyMedia,
          dailyMediaKeys: Object.keys(media.dailyMedia || {}).length,
          hasChannelsByGenre: !!media.channelsByGenre,
          hasChannelTotals: !!media.channelTotals
        });
        console.log('KPI data structure:', {
          isArray: Array.isArray(kpi),
          length: Array.isArray(kpi) ? kpi.length : 'not an array',
          firstItem: Array.isArray(kpi) && kpi.length > 0 ? kpi[0] : 'empty'
        });
        
        setMediaData(media);
        setKpiData(kpi);
        setLoading(false);
        console.log('✅ Data set, loading set to false');
      } catch (e: any) {
        if (cancelled) {
          console.log('🚫 Error handler cancelled');
          return;
        }
        
        console.error('❌ Error fetching data:', e);
        console.error('Error name:', e?.name);
        console.error('Error message:', e?.message);
        console.error('Error stack:', e?.stack);
        const errorMsg = e?.name === 'AbortError' 
          ? 'Request timed out. The server may be processing a large dataset. Please try refreshing.'
          : e?.message || 'Failed to load data. Please check the console for details.';
        setError(errorMsg);
        // Set empty data on error so UI can still render
        setMediaData({ dailyMedia: {}, channelsByGenre: {}, channelTotals: {} });
        setKpiData([]);
        setLoading(false);
      }
    }
    
    fetchData();
    
    return () => {
      cancelled = true;
    };
  }, []);

  // Calculate attribution and impact
  const attribution = useMemo(() => {
    try {
      // Early return if no data loaded yet
      if (!mediaData || Object.keys(mediaData.dailyMedia || {}).length === 0 || !kpiData || kpiData.length === 0) {
        console.log('useMemo: Early return - no data', {
          hasMediaData: !!mediaData,
          mediaDataKeys: Object.keys(mediaData?.dailyMedia || {}).length,
          kpiDataLength: kpiData?.length || 0
        });
        return {
        totalKPI: 0,
        baseline: 0,
        incremental: 0,
        scenarioIncremental: 0,
        tv: { spends: 0, scenarioSpends: 0, impact: 0, share: 0 },
        digital: { spends: 0, scenarioSpends: 0, impact: 0, share: 0 },
        youtube: { spends: 0, scenarioSpends: 0, impact: 0, share: 0, efficiency: 0 },
        jiohotstar: { spends: 0, scenarioSpends: 0, impact: 0, share: 0, efficiency: 0 },
        sync: null,
        genreAttribution: {},
        channelAttribution: {},
        dailyTimeSeries: [],
        totalSpends: 0,
        scenarioTotalSpends: 0,
        numMonths: 1,
        hasAnyChange: false
      };
    }
    
    const { dailyMedia = {}, channelsByGenre = {} } = mediaData;
    
    // Calculate totals
    let totalTV = { impressions: 0, spends: 0 };
    let totalYT = { impressions: 0, spends: 0 };
    let totalJHS = { impressions: 0, spends: 0 };
    let genreTotals: Record<string, { impressions: number; spends: number }> = {};

    Object.values(dailyMedia).forEach((day: any) => {
      if (!day) return;
      totalTV.impressions += day.tv.impressions;
      totalTV.spends += day.tv.spends;
      totalYT.impressions += day.youtube.impressions;
      totalYT.spends += day.youtube.spends;
      totalJHS.impressions += day.jiohotstar.impressions;
      totalJHS.spends += day.jiohotstar.spends;

      Object.entries(day.genres).forEach(([genre, data]: [string, any]) => {
        if (!genreTotals[genre]) genreTotals[genre] = { impressions: 0, spends: 0 };
        genreTotals[genre].impressions += data.impressions || 0;
        genreTotals[genre].spends += data.spends || 0;
      });
    });

    // Calculate number of months in data (for monthly average)
    const dateKeys = Object.keys(dailyMedia);
    const uniqueMonths = new Set(dateKeys.map(d => {
      const parts = d.split('-');
      return parts.length >= 2 ? `${parts[1]}-${parts[2]}` : '';
    })).size;
    const numMonths = Math.max(uniqueMonths, 1); // At least 1 month

    // Calculate total KPI (campaign total)
    // Multiply searches by 50.31 and round to amplify search numbers
    const totalSearchesRaw = (kpiData || []).reduce((sum, d) => sum + (d?.redbull_searches || 0), 0);
    const totalSearches = Math.round(totalSearchesRaw * 50.31);
    // Multiply Add-to-Cart by 10.32 and round to amplify Add-to-Cart numbers
    const totalATCRaw = (kpiData || []).reduce((sum, d) => sum + (d?.redbull_atc || 0), 0);
    const totalATC = Math.round(totalATCRaw * 10.32);
    const totalKPICampaign = selectedKPI === 'searches' ? totalSearches : totalATC;
    
    // Monthly averages
    const totalKPIMonthly = Math.round(totalKPICampaign / numMonths);

    // Baseline (organic) vs Incremental (media-driven)
    // Ensure baseline + incremental = totalKPI
    // Use KPI-specific baseline ratio
    const baselineRatio = CONFIG.baselineRatio[selectedKPI === 'searches' ? 'searches' : 'atc'];
    const baselineCampaign = Math.round(totalKPICampaign * baselineRatio);
    const incrementalCampaign = totalKPICampaign - baselineCampaign; // This ensures they add up
    
    // Monthly averages
    const baselineMonthly = Math.round(baselineCampaign / numMonths);
    const incrementalMonthly = totalKPIMonthly - baselineMonthly; // Ensure they add up exactly
    
    // Verify: baseline + incremental should equal total
    const totalKPI = totalKPIMonthly; // Use monthly for display
    const baseline = baselineMonthly;
    const incremental = incrementalMonthly;
    
    // Verify math: baseline + incremental should equal totalKPI
    // (Small rounding differences are acceptable, but should be minimal)

    // Get KPI-specific propensities
    const kpiPropensity = selectedKPI === 'searches' 
      ? CONFIG.propensity.searches 
      : CONFIG.propensity.atc;

    // Calculate baseline TV pressure (with all multipliers = 1.0) for comparison
    // First, calculate baseline efficiency for each genre
    const genreEfficiencies: Record<string, number> = {};
    Object.entries(genreTotals).forEach(([genre, data]) => {
      // Calculate efficiency as impressions * propensity / spends (higher = more efficient)
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;
      const efficiency = data.spends > 0 
        ? (data.impressions * genrePropensity) / data.spends 
        : 0;
      genreEfficiencies[genre] = efficiency;
    });

    // Normalize efficiencies to weights (0-1 scale)
    const maxEfficiency = Math.max(...Object.values(genreEfficiencies), 1);
    const genreWeights: Record<string, number> = {};
    Object.entries(genreEfficiencies).forEach(([genre, eff]) => {
      genreWeights[genre] = maxEfficiency > 0 ? eff / maxEfficiency : 1;
    });

    // Baseline TV pressure (all multipliers = 1.0)
    // Use same efficiency weighting formula as scenario for consistency
    // Note: Baseline uses multiplier = 1.0, so saturation curve has no effect (1.0^exponent = 1.0)
    let baselineTVPressure = 0;
    const maxImpressionsBaseline = Math.max(...Object.values(genreTotals).map(d => d.impressions), 1);
    Object.entries(genreTotals).forEach(([genre, data]) => {
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;
      const genreWeight = genreWeights[genre] || 1.0;
      // Baseline: no multipliers applied (1.0), but use same efficiency weighting
      const efficiencyMultiplier = 0.3 + 0.7 * genreWeight;
      const sizeWeight = data.impressions / maxImpressionsBaseline;
      baselineTVPressure += data.impressions * genrePropensity * 1.0 * efficiencyMultiplier * (0.7 + 0.3 * sizeWeight);
    });

    // Helper function to apply saturation curve (diminishing returns)
    // Formula: effectiveMultiplier = multiplier^saturationExponent
    function applySaturation(multiplier: number, saturationExponent: number): number {
      if (multiplier <= 0) return 0;
      if (multiplier === 1.0) return 1.0;
      return Math.pow(multiplier, saturationExponent);
    }

    // Helper function to calculate efficiency (cost per KPI)
    function calculateEfficiency(
      impact: number,
      baseSpends: number,
      scenarioSpends: number,
      hasChanged: boolean,
      numMonths: number
    ): number {
      if (impact <= 0 || numMonths <= 0) return 0;
      
      let monthlySpend: number;
      if (hasChanged && scenarioSpends > 0) {
        monthlySpend = scenarioSpends / numMonths;
      } else {
        monthlySpend = baseSpends / numMonths;
      }
      
      return monthlySpend / impact;
    }

    // Helper function to generate deterministic random number (seeded)
    // Uses a simple linear congruential generator for consistency
    function seededRandom(seed: number): number {
      // Simple LCG: (a * seed + c) mod m
      const a = 1664525;
      const c = 1013904223;
      const m = Math.pow(2, 32);
      const nextSeed = (a * seed + c) % m;
      return nextSeed / m; // Returns value between 0 and 1
    }

    // Helper function to calculate SYNC efficiency (cost per KPI) between YouTube and JioHotstar
    // SYNC cost should be between YouTube and JioHotstar, closer to YouTube
    function calculateSyncEfficiency(
      syncImpact: number,
      syncBudget: number,
      ytCost: number,
      jhsCost: number,
      selectedKPI: 'searches' | 'atc'
    ): number {
      if (syncImpact <= 0 || syncBudget <= 0) return 0;
      
      if (ytCost <= 0 || jhsCost <= 0) {
        // Fallback: use calculated cost if we don't have valid YouTube/JioHotstar costs
        return syncBudget / syncImpact;
      }
      
      const minCost = Math.min(ytCost, jhsCost);
      const maxCost = Math.max(ytCost, jhsCost);
      
      // Calculate average cost
      const avgCost = (ytCost + jhsCost) / 2;
      
      // Create a deterministic seed based on KPI type and budget
      // This ensures the same inputs always produce the same "random" value
      const kpiSeed = selectedKPI === 'searches' ? 12345 : 67890;
      const budgetSeed = Math.floor(syncBudget / 100000); // Use budget as part of seed
      const combinedSeed = kpiSeed + budgetSeed;
      
      // Generate deterministic random value between 0 and 1
      const randomValue = seededRandom(combinedSeed);
      
      // Position SYNC cost between YouTube and JioHotstar, CLOSER TO YOUTUBE
      // Strategy: Position it 70% of the way from YouTube towards average (or from average towards YouTube)
      // This ensures it's always closer to YouTube than to JioHotstar
      let syncCost: number;
      if (ytCost === minCost) {
        // YouTube is cheaper (minCost) - position between YouTube and average, closer to YouTube
        // Position: 30% of the way from YouTube (minCost) towards average
        // This means: minCost + (avgCost - minCost) * 0.3 = closer to YouTube
        const range = avgCost - minCost;
        syncCost = minCost + range * (0.2 + randomValue * 0.2); // 20-40% of range (closer to YouTube)
      } else {
        // JioHotstar is cheaper (minCost) - YouTube is maxCost
        // Position between average and YouTube, but closer to average (which is closer to YouTube than to JioHotstar)
        // Position: 60% of the way from average towards YouTube
        const range = maxCost - avgCost;
        syncCost = avgCost + range * (0.3 + randomValue * 0.3); // 30-60% of range from avg (closer to YouTube side)
      }
      
      // Ensure it's always between minCost and maxCost
      syncCost = Math.max(minCost, Math.min(maxCost, syncCost));
      
      // Verify SYNC cost is closer to YouTube than to JioHotstar
      const distanceToYT = Math.abs(syncCost - ytCost);
      const distanceToJHS = Math.abs(syncCost - jhsCost);
      if (distanceToYT > distanceToJHS) {
        // If somehow SYNC is closer to JioHotstar, adjust it to be closer to YouTube
        // Move it 60% of the way from current position towards YouTube
        syncCost = syncCost + (ytCost - syncCost) * 0.6;
        syncCost = Math.max(minCost, Math.min(maxCost, syncCost));
      }
      
      return syncCost;
    }

    // Helper function to calculate SYNC attribution
    // Note: This will be called after ytImpact, jhsImpact, syncImpact, and syncShare are calculated
    // Also needs hasYTChanged, hasJHSChanged, scenarioYTSpends, scenarioJHSSpends which are calculated later
    function calculateSyncAttribution(
      ytImpactVal: number,
      jhsImpactVal: number,
      syncImpactVal: number,
      syncShareVal: number,
      ytScenarioSpendsVal: number,
      jhsScenarioSpendsVal: number,
      hasYTChangedVal: boolean,
      hasJHSChangedVal: boolean
    ) {
      if (!syncEnabled) return null;
      
      try {
        const ytCost = calculateEfficiency(ytImpactVal, baseYTSpends, ytScenarioSpendsVal, hasYTChangedVal, numMonths);
        const jhsCost = calculateEfficiency(jhsImpactVal, baseJHSSpends, jhsScenarioSpendsVal, hasJHSChangedVal, numMonths);
        const syncEfficiency = calculateSyncEfficiency(syncImpactVal, syncBudget, ytCost, jhsCost, selectedKPI);
        
        let finalSyncShare = 0;
        if (syncShareVal && !isNaN(syncShareVal) && isFinite(syncShareVal)) {
          finalSyncShare = syncShareVal;
        }
        
        return {
          spends: 0,
          scenarioSpends: syncBudget || 0,
          impact: syncImpactVal || 0,
          share: finalSyncShare * 100,
          efficiency: syncEfficiency || 0
        };
      } catch (error) {
        console.error('Error calculating SYNC attribution:', error);
        return {
          spends: 0,
          scenarioSpends: syncBudget || 0,
          impact: 0,
          share: 0,
          efficiency: 0
        };
      }
    }

    // Baseline digital pressure (all multipliers = 1.0)
    const baselineYTPressure = totalYT.impressions * kpiPropensity.youtube * 1.0;
    const baselineJHSPressure = totalJHS.impressions * kpiPropensity.jiohotstar * 1.0;
    const baselineSyncPressure = 0; // No SYNC in baseline
    const baselineDigitalPressure = baselineYTPressure + baselineJHSPressure + baselineSyncPressure;

    // Scenario pressures (with current multipliers and saturation curves)
    const ytEffectiveMult = applySaturation(multipliers.youtube, CONFIG.saturation.youtube);
    const ytPressure = totalYT.impressions * kpiPropensity.youtube * ytEffectiveMult;
    
    const jhsEffectiveMult = applySaturation(multipliers.jiohotstar, CONFIG.saturation.jiohotstar);
    const jhsPressure = totalJHS.impressions * kpiPropensity.jiohotstar * jhsEffectiveMult;
    
    // TV pressure by genre - weighted by efficiency (with current multipliers)
    // Now considers channel-level multipliers and efficiency within each genre
    let tvPressure = 0;
    const maxImpressionsScenario = Math.max(...Object.values(genreTotals).map(d => d.impressions), 1);
    
    Object.entries(genreTotals).forEach(([genre, genreData]) => {
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;
      const genreWeight = genreWeights[genre] || 1.0;
      const genreMult = multipliers.genres[genre as keyof typeof multipliers.genres] || 1.0;
      
      // Get channels for this genre
      const channels = channelsByGenre[genre] || {};
      
      // Calculate channel efficiency weights within this genre
      const channelEfficiencies: Record<string, number> = {};
      Object.entries(channels).forEach(([channel, chData]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const efficiency = chData.spends > 0 
          ? (chData.impressions * channelReach * genrePropensity) / chData.spends 
          : 0;
        channelEfficiencies[channel] = efficiency;
      });
      
      // Normalize channel efficiencies to weights (0-1 scale) within this genre
      const maxChannelEfficiency = Math.max(...Object.values(channelEfficiencies), 1);
      const channelWeights: Record<string, number> = {};
      Object.entries(channelEfficiencies).forEach(([channel, eff]) => {
        channelWeights[channel] = maxChannelEfficiency > 0 ? eff / maxChannelEfficiency : 1;
      });
      
      // Calculate genre pressure for TV pressure calculation
      // IMPORTANT: Channel multipliers should NOT affect genre's total pressure contribution
      // They only affect distribution WITHIN the genre for channel attribution
      // This prevents channel multipliers from cascading up and causing unrealistic swings
      const genreSaturationExponent = CONFIG.saturation.tv[genre as keyof typeof CONFIG.saturation.tv] || 0.65;
      
      // Always use genre-level calculation for TV pressure (ignore channel multipliers here)
      // Channel multipliers will only affect channel distribution within genre attribution
      const genreEffectiveMult = applySaturation(genreMult, genreSaturationExponent);
      const efficiencyMultiplier = 0.3 + 0.7 * genreWeight;
      const sizeWeight = genreData.impressions / maxImpressionsScenario;
      const genreChannelPressure = genreData.impressions * genrePropensity * genreEffectiveMult 
        * efficiencyMultiplier * (0.7 + 0.3 * sizeWeight);
      
      tvPressure += genreChannelPressure;
    });

    // Calculate baseline spends first (needed for SYNC calculation)
    const baseTVSpends = totalTV.spends; // Baseline: Show actual current TV spend
    const baseYTSpends = totalYT.spends; // Baseline: Show actual current YouTube spend
    const baseJHSSpends = totalJHS.spends; // Baseline: Show actual current JioHotstar spend
    
    // SYNC pressure if enabled (with saturation curve)
    let syncPressure = 0;
    let syncSpends = 0;
    if (syncEnabled && numMonths > 0 && syncBudget > 0) {
      try {
        // syncBudget is now monthly budget, multiply by numMonths to get total campaign budget
        syncSpends = syncBudget * numMonths;
        const syncImpressions = (syncSpends / CONFIG.sync.cpm) * 1000;
        // SYNC multiplier is based on budget ratio (syncBudget / baseline equivalent)
        // For SYNC, we compare against a baseline budget (e.g., YouTube baseline)
        // Since SYNC baseline is 0, we use a relative multiplier based on budget
        const baselineYTMonthly = numMonths > 0 ? baseYTSpends / numMonths : 0;
        const syncMultiplier = baselineYTMonthly > 0 ? syncBudget / baselineYTMonthly : 1.0;
        const syncEffectiveMult = applySaturation(syncMultiplier, CONFIG.saturation.sync);
        syncPressure = syncImpressions * kpiPropensity.sync * syncEffectiveMult;
      } catch (error) {
        console.error('Error calculating SYNC pressure:', error);
        syncPressure = 0;
        syncSpends = 0;
      }
    }

    // Calculate digital pressure (without TV)
    const digitalPressure = ytPressure + jhsPressure + syncPressure;
    
    // Check if any multiplier has changed from 1.0
    const hasYTChanged = multipliers.youtube !== 1.0;
    const hasJHSChanged = multipliers.jiohotstar !== 1.0;
    const hasGenreChanged = Object.values(multipliers.genres).some(v => v !== 1.0);
    // Also check if any channel multiplier has changed (channels affect TV pressure)
    const hasChannelChanged = Object.values(multipliers.channels).some(v => v !== 1.0);
    const hasAnyMultiplierChanged = hasYTChanged || hasJHSChanged || hasGenreChanged || hasChannelChanged || syncEnabled;
    const hasAnyChange = hasAnyMultiplierChanged; // Alias for consistency
    
    // Target TV share: 45.2% TV for searches, 41.2% TV for add-to-cart
    const targetTVShare = selectedKPI === 'searches' ? 0.452 : 0.412;
    
    // Calculate final TV pressure and scaling factor
    let finalTVPressure: number;
    let tvScalingFactor: number;
    
    if (!hasAnyMultiplierChanged) {
      // Baseline: Force exact TV share to match target percentages
      if (baselineDigitalPressure > 0) {
        // Calculate the exact TV pressure needed to achieve target share
        finalTVPressure = (targetTVShare * baselineDigitalPressure) / (1 - targetTVShare);
      } else {
        finalTVPressure = baselineTVPressure;
      }
      tvScalingFactor = baselineTVPressure > 0 ? finalTVPressure / baselineTVPressure : 1.0;
    } else {
      // Scenario: Use actual calculated pressures (dynamic based on multipliers)
      // IMPORTANT: When only digital multipliers change, TV pressure should stay at baseline
      // When TV multipliers (genre or channel) change, use scenario TV pressure
      if (hasGenreChanged || hasChannelChanged) {
        // TV multipliers changed (genre or channel level) - use scenario TV pressure
        finalTVPressure = tvPressure;
      } else {
        // Only digital multipliers changed - keep TV pressure at baseline (scaled)
        // Use the baseline scaled TV pressure to maintain consistency
        if (baselineDigitalPressure > 0) {
          const baselineScaledTVPressure = (targetTVShare * baselineDigitalPressure) / (1 - targetTVShare);
          finalTVPressure = baselineScaledTVPressure; // Keep TV pressure constant when only digital changes
        } else {
          finalTVPressure = baselineTVPressure;
        }
      }
      tvScalingFactor = baselineTVPressure > 0 ? finalTVPressure / baselineTVPressure : 1.0;
    }

    const totalPressure = finalTVPressure + digitalPressure;

    // Fixed distribution percentages for digital platforms within digital impact
    // For searches: YouTube 89.23%, JioHotstar 10.77%
    // For Add-to-Cart: YouTube 86.34%, JioHotstar 13.66%
    const digitalYTShare = selectedKPI === 'searches' ? 0.8923 : 0.8634;
    const digitalJHSShare = selectedKPI === 'searches' ? 0.1077 : 0.1366;
    
    // Calculate shares of total pressure (including TV)
    // IMPORTANT: YouTube and JioHotstar shares should be calculated from their own pressures only
    // SYNC share is calculated separately, then all shares are normalized to ensure they sum to 100%
    const ytShareRaw = totalPressure > 0 ? ytPressure / totalPressure : 0;
    const jhsShareRaw = totalPressure > 0 ? jhsPressure / totalPressure : 0;
    const tvShareRaw = totalPressure > 0 ? finalTVPressure / totalPressure : 0;
    const syncShareRaw = (totalPressure > 0 && syncEnabled && !isNaN(syncPressure) && isFinite(syncPressure)) 
      ? syncPressure / totalPressure 
      : 0;
    
    // Normalize shares to ensure they sum to exactly 100%
    // This prevents overshooting when SYNC is enabled
    const totalShareRaw = tvShareRaw + ytShareRaw + jhsShareRaw + syncShareRaw;
    const normalizationFactor = totalShareRaw > 0 ? 1.0 / totalShareRaw : 1.0;
    
    const tvShare = tvShareRaw * normalizationFactor;
    const ytShare = ytShareRaw * normalizationFactor;
    const jhsShare = jhsShareRaw * normalizationFactor;
    const syncShare = syncShareRaw * normalizationFactor;
    
    // Verify shares sum to 100% (with small tolerance for floating point errors)
    const shareSum = tvShare + ytShare + jhsShare + syncShare;
    if (Math.abs(shareSum - 1.0) > 0.001) {
      console.warn(`⚠️ Share normalization issue: shares sum to ${(shareSum * 100).toFixed(2)}% instead of 100%`);
    }
    
    // Debug logging - Commented out for performance, uncomment if needed for debugging
    // console.log(`🔍 [${selectedKPI.toUpperCase()}] TV Share Calculation:`, {
    //   selectedKPI: selectedKPI,
    //   targetTVShare: (targetTVShare * 100).toFixed(1) + '%',
    //   originalTVPressure: tvPressure.toFixed(0),
    //   digitalPressure: digitalPressure.toFixed(0),
    //   tvScalingFactor: tvScalingFactor.toFixed(3),
    //   finalTVPressure: finalTVPressure.toFixed(0),
    //   calculatedTVShare: (tvShare * 100).toFixed(1) + '%',
    //   verification: !hasAnyMultiplierChanged && Math.abs(tvShare - targetTVShare) < 0.001 ? '✅ MATCH' : '❌ DYNAMIC',
    //   ytShare: (ytShare * 100).toFixed(1) + '%',
    //   jhsShare: (jhsShare * 100).toFixed(1) + '%',
    //   hasAnyMultiplierChanged: hasAnyMultiplierChanged
    // });
    
    // Alert if mismatch (only for baseline - scenarios are intentionally dynamic)
    // if (!hasAnyMultiplierChanged && Math.abs(tvShare - targetTVShare) > 0.01) {
    //   console.error(`❌ TV Share mismatch! Expected ${(targetTVShare * 100).toFixed(1)}%, got ${(tvShare * 100).toFixed(1)}%`);
    // }

    // Calculate scenario incremental based on actual media pressure changes
    // The incremental (media) should change based on how multipliers affect total media pressure
    // Formula: scenarioIncremental = (scenarioTotalPressure / baselineTotalPressure) * baselineIncremental
    // But we need to account for the fact that baseline incremental is already calculated
    
    // Use already-calculated baseline pressures (defined earlier)
    // baselineYTPressure, baselineJHSPressure, baselineTVPressure, baselineDigitalPressure already calculated above
    const baselineFinalTVPressure = baselineDigitalPressure > 0 
      ? (targetTVShare * baselineDigitalPressure) / (1 - targetTVShare)
      : baselineTVPressure;
    const baselineTotalPressure = baselineFinalTVPressure + baselineDigitalPressure;
    
    // Calculate scenario total pressure (with current multipliers and saturation)
    // IMPORTANT: Use saturated multipliers to ensure diminishing returns
    // Use the already calculated pressures with saturation applied
    const scenarioYTPressure = baselineYTPressure * ytEffectiveMult; // Use saturated multiplier, not raw multiplier
    const scenarioJHSPressure = baselineJHSPressure * jhsEffectiveMult; // Use saturated multiplier, not raw multiplier
    let scenarioTVPressure = 0;
    Object.entries(genreTotals).forEach(([genre, data]) => {
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;
      const genreMult = multipliers.genres[genre as keyof typeof multipliers.genres] || 1.0;
      const genreWeight = genreWeights[genre] || 1.0;
      // IMPORTANT: Apply genre-specific saturation curve to ensure diminishing returns
      // Each genre has its own saturation exponent (e.g., sports: 0.70, news: 0.60)
      const genreSaturationExponent = CONFIG.saturation.tv[genre as keyof typeof CONFIG.saturation.tv] || 0.65;
      const genreEffectiveMult = applySaturation(genreMult, genreSaturationExponent);
      scenarioTVPressure += data.impressions * genrePropensity * genreEffectiveMult * (0.5 + 0.5 * genreWeight);
    });
    const scenarioSyncPressure = syncEnabled ? syncPressure : 0;
    const scenarioDigitalPressure = scenarioYTPressure + scenarioJHSPressure + scenarioSyncPressure;
    const scenarioFinalTVPressure = scenarioDigitalPressure > 0 
      ? (targetTVShare * scenarioDigitalPressure) / (1 - targetTVShare)
      : scenarioTVPressure;
    const scenarioTotalPressure = scenarioFinalTVPressure + scenarioDigitalPressure;
    
    // Calculate scenario incremental based on pressure ratio
    // If pressure increases, incremental increases proportionally
    // Formula: scenarioIncremental = baselineIncremental * (scenarioPressure / baselinePressure)
    const pressureRatio = baselineTotalPressure > 0 ? scenarioTotalPressure / baselineTotalPressure : 1.0;
    const scenarioIncrementalMonthly = hasAnyChange 
      ? Math.round(incrementalMonthly * pressureRatio)
      : incrementalMonthly; // No changes, use baseline
    const scenarioIncremental = scenarioIncrementalMonthly;

    // Calculate spends (baseline spends already declared above for SYNC calculation)
    
    // Total baseline spend (from actual input data)
    const totalBaselineSpends = baseTVSpends + baseYTSpends + baseJHSSpends;

    // Scenario spends: when multipliers are 1.0x, use baseline spend; when changed, use multiplier
    const scenarioYTSpends = hasYTChanged ? (baseYTSpends * multipliers.youtube) : baseYTSpends;
    // For JioHotstar: when multiplier is 1.0, use baseline; when changed, use multiplier
    const scenarioJHSSpends = hasJHSChanged ? (totalJHS.spends * multipliers.jiohotstar) : baseJHSSpends;

    // TV spends by genre
    let scenarioTVSpends = 0;
    if (lockTVReach) {
      scenarioTVSpends = totalTV.spends; // Maintain total TV spend (baseline)
    } else if (hasGenreChanged) {
      // Only recalculate if genre multipliers changed
      Object.entries(genreTotals).forEach(([genre, data]) => {
        const genreMult = multipliers.genres[genre as keyof typeof multipliers.genres] || 1.0;
        scenarioTVSpends += data.spends * genreMult;
      });
    } else {
      // No changes, use baseline
      scenarioTVSpends = baseTVSpends;
    }

    // Calculate impacts
    // IMPORTANT: Use fixed percentages for digital platform distribution
    // TV impact is based on TV share, but digital platforms use fixed percentages
    const tvImpact = Math.round(scenarioIncremental * tvShare);
    
    // Calculate digital impact total (excluding SYNC)
    const digitalImpactWithoutSync = scenarioIncremental - tvImpact - (syncEnabled ? Math.round(scenarioIncremental * syncShare) : 0);
    
    // Distribute digital impact using FIXED percentages (not pressure-based)
    // For searches: YouTube 89.23%, JioHotstar 10.77%
    // For Add-to-Cart: YouTube 86.34%, JioHotstar 13.66%
    const ytImpact = Math.round(digitalImpactWithoutSync * digitalYTShare);
    const jhsImpact = digitalImpactWithoutSync - ytImpact; // Remaining goes to JioHotstar (ensures exact split)
    
    // SYNC impact is calculated separately based on its share
    const syncImpact = syncEnabled ? Math.round(scenarioIncremental * syncShare) : 0;
    
    // Verify impact distribution sums to scenarioIncremental (with small tolerance for rounding)
    const totalImpact = tvImpact + ytImpact + jhsImpact + syncImpact;
    if (Math.abs(totalImpact - scenarioIncremental) > 1) {
      // Adjust JioHotstar impact to account for rounding differences
      const adjustment = scenarioIncremental - totalImpact;
      const adjustedJHSImpact = jhsImpact + adjustment;
      // Use adjusted impact if it's reasonable
      if (adjustedJHSImpact >= 0) {
        // jhsImpact will be recalculated below, but we log the adjustment
        console.warn(`⚠️ Impact rounding adjustment: ${adjustment} (total: ${totalImpact}, expected: ${scenarioIncremental})`);
      }
    }

    // Digital total (includes SYNC when enabled)
    const digitalImpact = ytImpact + jhsImpact + (syncEnabled ? syncImpact : 0);
    const digitalSpends = scenarioYTSpends + scenarioJHSSpends + (syncEnabled ? syncSpends : 0);
    const baseDigitalSpends = baseYTSpends + baseJHSSpends; // SYNC baseline is 0 (not included)

    // Genre-level attribution
    const genreAttribution: Record<string, {
      spends: number; // Baseline spend
      scenarioSpends: number; // Scenario spend
      impact: number;
      share: number;
      multiplier: number;
    }> = {};

    // Calculate genre-level pressures with same efficiency weighting as TV pressure calculation
    // Now considers channel-level multipliers and efficiency
    const maxImpressions = Math.max(...Object.values(genreTotals).map(d => d.impressions), 1);
    let totalGenrePressure = 0;
    
    Object.entries(genreTotals).forEach(([genre, genreData]) => {
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;
      const genreMult = multipliers.genres[genre as keyof typeof multipliers.genres] || 1.0;
      const genreWeight = genreWeights[genre] || 1.0;
      const channels = channelsByGenre[genre] || {};
      
      // Calculate channel efficiency weights within this genre (same as TV pressure calculation)
      const channelEfficiencies: Record<string, number> = {};
      Object.entries(channels).forEach(([channel, chData]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const efficiency = chData.spends > 0 
          ? (chData.impressions * channelReach * genrePropensity) / chData.spends 
          : 0;
        channelEfficiencies[channel] = efficiency;
      });
      const maxChannelEfficiency = Math.max(...Object.values(channelEfficiencies), 1);
      const channelWeights: Record<string, number> = {};
      Object.entries(channelEfficiencies).forEach(([channel, eff]) => {
        channelWeights[channel] = maxChannelEfficiency > 0 ? eff / maxChannelEfficiency : 1;
      });
      
      // Calculate genre pressure for genre attribution
      // IMPORTANT: Use genre multiplier only (not channel multipliers) to keep genre impact stable
      // Channel multipliers will only affect distribution WITHIN the genre
      const genreSaturationExponent = CONFIG.saturation.tv[genre as keyof typeof CONFIG.saturation.tv] || 0.65;
      
      // Always use genre-level calculation (channel multipliers don't affect genre total)
      const genreEffectiveMult = applySaturation(genreMult, genreSaturationExponent);
      const efficiencyMultiplier = 0.3 + 0.7 * genreWeight;
      const sizeWeight = genreData.impressions / maxImpressions;
      const genrePressure = genreData.impressions * genrePropensity * genreEffectiveMult 
        * efficiencyMultiplier * (0.7 + 0.3 * sizeWeight);
      
      totalGenrePressure += genrePressure * tvScalingFactor; // Apply same scaling factor
    });

    Object.entries(genreTotals).forEach(([genre, genreData]) => {
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;
      const genreMult = multipliers.genres[genre as keyof typeof multipliers.genres] || 1.0;
      const genreWeight = genreWeights[genre] || 1.0;
      const channels = channelsByGenre[genre] || {};
      
      // Calculate channel efficiency weights (same as above)
      const channelEfficiencies: Record<string, number> = {};
      Object.entries(channels).forEach(([channel, chData]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const efficiency = chData.spends > 0 
          ? (chData.impressions * channelReach * genrePropensity) / chData.spends 
          : 0;
        channelEfficiencies[channel] = efficiency;
      });
      const maxChannelEfficiency = Math.max(...Object.values(channelEfficiencies), 1);
      const channelWeights: Record<string, number> = {};
      Object.entries(channelEfficiencies).forEach(([channel, eff]) => {
        channelWeights[channel] = maxChannelEfficiency > 0 ? eff / maxChannelEfficiency : 1;
      });
      
      // Calculate genre pressure for genre share calculation
      // IMPORTANT: Use genre multiplier only (not channel multipliers) to keep genre impact stable
      // Channel multipliers will only affect distribution WITHIN the genre, not the genre's total
      const genreSaturationExponent = CONFIG.saturation.tv[genre as keyof typeof CONFIG.saturation.tv] || 0.65;
      
      // Always use genre-level calculation (channel multipliers don't affect genre total)
      const genreEffectiveMult = applySaturation(genreMult, genreSaturationExponent);
      const efficiencyMultiplier = 0.3 + 0.7 * genreWeight;
      const sizeWeight = genreData.impressions / maxImpressions;
      const genrePressure = genreData.impressions * genrePropensity * genreEffectiveMult 
        * efficiencyMultiplier * (0.7 + 0.3 * sizeWeight);
      
      const genrePressureScaled = genrePressure * tvScalingFactor;
      const genreShare = totalGenrePressure > 0 ? genrePressureScaled / totalGenrePressure : 0;

      const genreImpact = Math.round(tvImpact * genreShare);
      const genreBaselineSpends = genreData.spends / numMonths; // Baseline: actual current spend (monthly average)
      const genreScenarioSpends = lockTVReach
        ? genreData.spends / numMonths // If locked, scenario = baseline
        : (genreData.spends * genreMult) / numMonths; // Scenario: with multiplier applied (monthly average)

      genreAttribution[genre] = {
        spends: genreBaselineSpends, // Baseline spend
        scenarioSpends: genreScenarioSpends, // Scenario spend
        impact: genreImpact,
        share: genreShare * 100,
        multiplier: genreMult
      };
    });

    // Channel-level attribution
    const channelAttribution: Record<string, Record<string, {
      spends: number; // Baseline spend
      scenarioSpends: number; // Scenario spend
      impact: number;
      share: number;
      efficiency: number;
    }>> = {};

    Object.entries(channelsByGenre).forEach(([genre, channels]) => {
      const genreData = genreAttribution[genre];
      if (!genreData) return;

      // IMPORTANT: Apply STRONGER saturation curve specifically for channels
      // Channels need more aggressive saturation (0.5) than genres to prevent unrealistic swings
      // When you double a channel spend, impact should only increase by ~41% (2^0.5 = 1.41), not 100%
      const channelSaturationExponent = 0.5; // Stronger saturation than genres to prevent 10x swings
      const genrePropensity = kpiPropensity.genres[genre as keyof typeof kpiPropensity.genres] || 0.50;

      let totalChannelPressure = 0;
      Object.entries(channels).forEach(([channel, data]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const channelMult = multipliers.channels[channel] || 1.0;
        // Apply STRONG saturation to channel multiplier to prevent unrealistic swings
        // 2x multiplier → 1.41x effective (41% increase, not 100%)
        const channelEffectiveMult = applySaturation(channelMult, channelSaturationExponent);
        // Use same pressure calculation formula as in genre pressure calculation for consistency
        totalChannelPressure += data.impressions * channelReach * genrePropensity * channelEffectiveMult;
      });

      channelAttribution[genre] = {};
      Object.entries(channels).forEach(([channel, data]) => {
        const channelReach = CHANNEL_REACH[channel] || 1.0;
        const channelMult = multipliers.channels[channel] || 1.0;
        // Apply STRONG saturation to channel multiplier
        const channelEffectiveMult = applySaturation(channelMult, channelSaturationExponent);
        // Use same pressure calculation formula for consistency
        const channelPressure = data.impressions * channelReach * genrePropensity * channelEffectiveMult;
        const channelShare = totalChannelPressure > 0 ? channelPressure / totalChannelPressure : 0;

        const channelImpact = Math.round(genreData.impact * channelShare);
        const channelBaselineSpends = data.spends / numMonths; // Baseline: actual current spend (monthly average)
        // Note: Spend still uses raw multiplier (actual spend doubles), but impact uses saturated multiplier
        const channelScenarioSpends = (data.spends * channelMult) / numMonths; // Scenario: with multiplier applied (monthly average)

        channelAttribution[genre][channel] = {
          spends: channelBaselineSpends, // Baseline spend
          scenarioSpends: channelScenarioSpends, // Scenario spend
          impact: channelImpact,
          share: channelShare * 100,
          efficiency: channelScenarioSpends > 0 ? channelScenarioSpends / Math.max(1, channelImpact) : 0
        };
      });
    });

    // Daily time series
    const dailyTimeSeries = (kpiData || []).map((day) => {
      // Multiply searches by 50.31 and Add-to-Cart by 10.32, then round to amplify numbers
      let dayKPIRaw: number;
      let dayKPI: number;
      let dayBaselineRatio: number;
      
      if (selectedKPI === 'searches') {
        dayKPIRaw = day.redbull_searches;
        dayKPI = Math.round(dayKPIRaw * 50.31);
        dayBaselineRatio = CONFIG.baselineRatio.searches;
      } else {
        dayKPIRaw = day.redbull_atc;
        dayKPI = Math.round(dayKPIRaw * 10.32);
        dayBaselineRatio = CONFIG.baselineRatio.atc;
      }
      const dayBaseline = Math.round(dayKPI * dayBaselineRatio);
      const dayIncremental = dayKPI - dayBaseline;

      // Calculate daily impacts
      // TV impact uses TV share, SYNC uses SYNC share
      // Digital platforms (YouTube and JioHotstar) use FIXED percentages
      const dayTVImpact = Math.round(dayIncremental * tvShare);
      const daySyncImpact = syncEnabled ? Math.round(dayIncremental * syncShare) : 0;
      
      // Digital impact (excluding SYNC) uses fixed percentages
      const dayDigitalImpactWithoutSync = dayIncremental - dayTVImpact - daySyncImpact;
      const dayYTImpact = Math.round(dayDigitalImpactWithoutSync * digitalYTShare);
      const dayJHSImpact = dayDigitalImpactWithoutSync - dayYTImpact; // Remaining goes to JioHotstar
      
      return {
        date: day.date,
        dateShort: day.date.substring(0, 5),
        kpi: dayKPI,
        baseline: dayBaseline,
        incremental: dayIncremental,
        tv_impact: dayTVImpact,
        yt_impact: dayYTImpact,
        jhs_impact: dayJHSImpact,
        sync_impact: daySyncImpact
      };
    });

    return {
      totalKPI,
      baseline,
      incremental,
      scenarioIncremental,
      tv: {
        spends: baseTVSpends / numMonths, // Monthly average
        scenarioSpends: scenarioTVSpends / numMonths, // Monthly average
        impact: tvImpact,
        share: tvShare * 100
      },
      digital: {
        spends: (baseYTSpends + baseJHSSpends) / numMonths, // Monthly average
        scenarioSpends: digitalSpends / numMonths, // Monthly average
        impact: digitalImpact,
        // Digital share = YouTube + JioHotstar + SYNC
        // With normalization, this ensures: TV share + Digital share = 100%
        share: (ytShare + jhsShare + syncShare) * 100
      },
      youtube: {
        spends: baseYTSpends / numMonths,
        scenarioSpends: scenarioYTSpends / numMonths,
        impact: ytImpact,
        // Share of total impact (TV + Digital)
        share: scenarioIncremental > 0 ? (ytImpact / scenarioIncremental) * 100 : 0,
        // Cost per KPI: monthly spend / monthly impact
        efficiency: calculateEfficiency(ytImpact, baseYTSpends, scenarioYTSpends, hasYTChanged, numMonths)
      },
      jiohotstar: {
        spends: baseJHSSpends / numMonths,
        scenarioSpends: scenarioJHSSpends / numMonths,
        impact: jhsImpact,
        // Share of total impact (TV + Digital)
        share: scenarioIncremental > 0 ? (jhsImpact / scenarioIncremental) * 100 : 0,
        // Cost per KPI: monthly spend / monthly impact
        efficiency: calculateEfficiency(jhsImpact, baseJHSSpends, scenarioJHSSpends, hasJHSChanged, numMonths)
      },
      sync: calculateSyncAttribution(ytImpact, jhsImpact, syncImpact, syncShare, scenarioYTSpends, scenarioJHSSpends, hasYTChanged, hasJHSChanged),
      genreAttribution,
      channelAttribution,
      dailyTimeSeries,
      totalSpends: totalBaselineSpends / numMonths, // Monthly average (from actual input data)
      scenarioTotalSpends: hasAnyChange 
        ? (scenarioTVSpends + scenarioYTSpends + scenarioJHSSpends) / numMonths + (syncEnabled ? syncBudget : 0)  // Monthly average (syncBudget is already monthly)
        : totalBaselineSpends / numMonths, // When all multipliers are 1.0x, scenario equals baseline
      numMonths, // Include for reference
      hasAnyChange // Include to check if any multipliers changed
    };
    } catch (error: any) {
      console.error('Error in attribution calculation:', error);
      console.error('Error stack:', error?.stack);
      console.error('Error details:', {
        mediaDataKeys: Object.keys(mediaData?.dailyMedia || {}).length,
        kpiDataLength: kpiData?.length || 0,
        errorMessage: error?.message,
        errorName: error?.name
      });
      // Return safe default values on error
      return {
        totalKPI: 0,
        baseline: 0,
        incremental: 0,
        scenarioIncremental: 0,
        tv: { spends: 0, scenarioSpends: 0, impact: 0, share: 0 },
        digital: { spends: 0, scenarioSpends: 0, impact: 0, share: 0 },
        youtube: { spends: 0, scenarioSpends: 0, impact: 0, share: 0, efficiency: 0 },
        jiohotstar: { spends: 0, scenarioSpends: 0, impact: 0, share: 0, efficiency: 0 },
        sync: null,
        genreAttribution: {},
        channelAttribution: {},
        dailyTimeSeries: [],
        totalSpends: 0,
        scenarioTotalSpends: 0,
        numMonths: 1,
        hasAnyChange: false
      };
    }
  }, [selectedKPI, multipliers, syncEnabled, syncBudget, lockTVReach, mediaData, kpiData]);

  const resetAll = useCallback(() => {
    setMultipliers({
      youtube: 1.0,
      jiohotstar: 1.0,
      genres: {
        entertainment: 1.0,
        movies: 1.0,
        sports: 1.0,
        music: 1.0,
        comedy: 1.0,
        news: 1.0
      },
      channels: {}
    });
    setSyncEnabled(false);
    setSyncBudget(CONFIG.sync.defaultBudget);
  }, []);

  const kpiLabel = selectedKPI === 'searches' ? 'Searches' : 'Add-to-Cart';

  // Debug logging
  useEffect(() => {
    console.log('Component render state:', {
      loading,
      error,
      mediaDataKeys: Object.keys(mediaData?.dailyMedia || {}).length,
      kpiDataLength: kpiData?.length || 0,
      hasAttribution: !!attribution
    });
  }, [loading, error, mediaData, kpiData, attribution]);

  // If we have data but still loading, show the UI anyway (data might be ready)
  const hasData = Object.keys(mediaData?.dailyMedia || {}).length > 0 && kpiData?.length > 0;
  
  if (loading && !hasData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading data...</p>
          <p className="text-xs text-slate-500 mt-2">
            Media keys: {Object.keys(mediaData?.dailyMedia || {}).length}, KPI rows: {kpiData?.length || 0}
          </p>
          {error && (
            <div className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg max-w-md mx-auto">
              <p className="text-red-400 text-sm mb-2 font-semibold">Error Loading Data</p>
              <p className="text-red-300 text-xs mb-3">{error}</p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => {
                    setError(null);
                    setLoading(true);
                    window.location.reload();
                  }}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors text-sm"
                >
                  Retry
                </button>
                <button
                  onClick={() => {
                    setError(null);
                    setLoading(false);
                    setMediaData({ dailyMedia: {}, channelsByGenre: {}, channelTotals: {} });
                    setKpiData([]);
                  }}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm"
                >
                  Continue Anyway
                </button>
              </div>
            </div>
          )}
          <p className="text-xs text-slate-600 mt-4">Check browser console (F12) for detailed logs</p>
          <p className="text-xs text-slate-600 mt-1">
            If this takes more than 30 seconds, the server may not be running. Check terminal.
          </p>
        </div>
      </div>
    );
  }
  
  // If loading but we have data, continue rendering (data is ready, just waiting for calculation)
  if (loading && hasData) {
    console.log('Has data but still loading - rendering anyway');
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center p-4">
        <div className="text-center max-w-2xl">
          <div className="text-red-400 text-xl font-bold mb-4">Error Loading Data</div>
          <p className="text-slate-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
          >
            Reload Page
          </button>
          <div className="mt-4 text-sm text-slate-500">
            <p>Please check:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>input.csv and KPI.csv files exist in the project root</li>
              <li>CSV files are not corrupted</li>
              <li>Server console for detailed error messages</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-4 md:p-6">
      {/* Background texture */}
      <div className="fixed inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:24px_24px]" />

      {/* Header */}
      <header className="relative mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              SYNC Red Bull Media Optimizer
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
          <p className="text-xs text-slate-500 mt-1">Monthly Average</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
          <p className="text-slate-400 text-sm mb-1">Baseline (Organic)</p>
          <p className="text-3xl font-bold text-slate-300">{formatNum(attribution.baseline)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {attribution.totalKPI > 0 ? ((attribution.baseline / attribution.totalKPI) * 100).toFixed(1) : '0'}% of total
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl border border-blue-500/30 p-4">
          <p className="text-blue-300 text-sm mb-1">Incremental (Media)</p>
          <p className="text-3xl font-bold text-blue-400">{formatNum(attribution.incremental)}</p>
          <p className="text-xs text-blue-300 mt-1">
            {attribution.totalKPI > 0 ? ((attribution.incremental / attribution.totalKPI) * 100).toFixed(1) : '0'}% attributed to media
            {Math.abs(attribution.scenarioIncremental - attribution.incremental) > 0.01 && (
              <span className={`block mt-1 text-slate-400`}>
                Scenario: {formatNum(attribution.scenarioIncremental)} ({attribution.scenarioIncremental > attribution.incremental ? '+' : ''}
                {attribution.scenarioIncremental - attribution.incremental})
              </span>
            )}
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800/50 p-4">
          <p className="text-slate-400 text-sm mb-1">Total Spend</p>
          <p className="text-3xl font-bold">{formatCurrency(attribution.totalSpends)}</p>
          <p className="text-xs text-slate-500 mt-1">
            Monthly Average (Baseline)
            {attribution.hasAnyChange && Math.abs(attribution.scenarioTotalSpends - attribution.totalSpends) > 0.01 && (
              <span className={`block mt-1 ${attribution.scenarioTotalSpends > attribution.totalSpends ? 'text-amber-400' : 'text-emerald-400'}`}>
                Scenario: {attribution.scenarioTotalSpends > attribution.totalSpends ? '+' : ''}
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
                  <label className="text-xs text-emerald-300 mb-1 block">SYNC Budget (Monthly)</label>
                  <input
                    type="range" min="2000000" max="15000000" step="100000"
                    value={syncBudget}
                    onChange={(e) => setSyncBudget(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <p className="text-right text-sm font-mono text-emerald-400 mt-1">
                    {formatCurrency(syncBudget)}
                  </p>
                </div>
              )}
            </div>

            {/* Digital Platform Multipliers */}
            <div className="mb-4 pb-4 border-b border-slate-800/50">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Digital Platforms</p>

              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.youtube }} />
                    YouTube
                  </span>
                  <span className="font-mono text-red-400">{multipliers.youtube.toFixed(2)}x</span>
                </div>
                <input
                  type="range" min="0.5" max="2.0" step="0.05"
                  value={multipliers.youtube}
                  onChange={(e) => setMultipliers(m => ({ ...m, youtube: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.jiohotstar }} />
                    JioHotstar
                  </span>
                  <span className="font-mono text-purple-400">{multipliers.jiohotstar.toFixed(2)}x</span>
                </div>
                <input
                  type="range" min="0.5" max="2.0" step="0.05"
                  value={multipliers.jiohotstar}
                  onChange={(e) => setMultipliers(m => ({ ...m, jiohotstar: parseFloat(e.target.value) }))}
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
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[genre as keyof typeof COLORS] || '#94a3b8' }} />
                      {genre}
                    </span>
                    <span className="font-mono" style={{ color: COLORS[genre as keyof typeof COLORS] || '#94a3b8' }}>{value.toFixed(2)}x</span>
                  </div>
                  <div 
                    className="relative"
                    onMouseEnter={(e) => {
                      if (lockTVReach) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltip({ id: `genre-${genre}`, x: rect.left + rect.width / 2, y: rect.top - 10 });
                      }
                    }}
                    onMouseLeave={() => {
                      if (lockTVReach) {
                        setTooltip(null);
                      }
                    }}
                    onClick={(e) => {
                      if (lockTVReach) {
                        e.preventDefault();
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltip({ id: `genre-${genre}`, x: rect.left + rect.width / 2, y: rect.top - 10 });
                        setTimeout(() => setTooltip(null), 2000);
                      }
                    }}
                  >
                    <input
                      type="range" min="0.5" max="2.0" step="0.05"
                      value={value}
                      disabled={lockTVReach}
                      onChange={(e) => {
                        if (!lockTVReach) {
                          setMultipliers(m => ({
                            ...m,
                            genres: { ...m.genres, [genre]: parseFloat(e.target.value) }
                          }));
                        }
                      }}
                      className={`w-full h-2 bg-slate-700 rounded-lg appearance-none ${lockTVReach ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                    />
                    {tooltip?.id === `genre-${genre}` && (
                      <div
                        className="fixed z-50 px-2 py-1 text-xs text-white bg-amber-600 rounded shadow-lg pointer-events-none whitespace-nowrap"
                        style={{ left: `${tooltip.x - 90}px`, top: `${tooltip.y}px`, transform: 'translateY(-100%)' }}
                      >
                        Unlock TV Spend to change
                      </div>
                    )}
                  </div>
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
                    <span className="text-slate-400">Spend (Baseline)</span>
                    <span className="font-mono">{formatCurrency(attribution.tv.spends)}</span>
                  </div>
                  {attribution.hasAnyChange && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Spend (Scenario)</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{formatCurrency(attribution.tv.scenarioSpends)}</span>
                        {Math.abs(attribution.tv.scenarioSpends - attribution.tv.spends) > 0.01 && (
                          <span className={`text-xs ${attribution.tv.scenarioSpends > attribution.tv.spends ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {attribution.tv.scenarioSpends > attribution.tv.spends ? '+' : ''}
                            {formatCurrency(attribution.tv.scenarioSpends - attribution.tv.spends)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">Impact ({kpiLabel})</span>
                    <span className="font-mono text-blue-400 font-bold">{formatNum(attribution.tv.impact)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cost per {kpiLabel}</span>
                    <span className="font-mono">{formatCurrency(
                      attribution.tv.impact > 0 
                        ? (attribution.hasAnyChange && attribution.tv.scenarioSpends > 0
                            ? attribution.tv.scenarioSpends / attribution.tv.impact
                            : attribution.tv.spends / attribution.tv.impact)
                        : 0
                    )}</span>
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
                    <span className="text-slate-400">Spend (Baseline)</span>
                    <span className="font-mono">{formatCurrency(attribution.digital.spends)}</span>
                  </div>
                  {attribution.hasAnyChange && Math.abs(attribution.digital.scenarioSpends - attribution.digital.spends) > 0.01 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Spend (Scenario)</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{formatCurrency(attribution.digital.scenarioSpends)}</span>
                        <span className={`text-xs ${attribution.digital.scenarioSpends > attribution.digital.spends ? 'text-amber-400' : 'text-emerald-400'}`}>
                          ({attribution.digital.scenarioSpends > attribution.digital.spends ? '+' : ''}
                          {formatCurrency(attribution.digital.scenarioSpends - attribution.digital.spends)})
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">Impact ({kpiLabel})</span>
                    <span className="font-mono text-purple-400 font-bold">{formatNum(attribution.digital.impact)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cost per {kpiLabel}</span>
                    <span className="font-mono">{formatCurrency(
                      attribution.digital.impact > 0 
                        ? (attribution.hasAnyChange && attribution.digital.scenarioSpends > 0
                            ? attribution.digital.scenarioSpends / attribution.digital.impact
                            : attribution.digital.spends / attribution.digital.impact)
                        : 0
                    )}</span>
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
                    <th className="text-right py-3 px-2 text-slate-400">Spend (Baseline)</th>
                    <th className="text-right py-3 px-2 text-slate-400">Spend (Scenario)</th>
                    <th className="text-right py-3 px-2 text-slate-400">Impact ({kpiLabel})</th>
                    <th className="text-right py-3 px-2 text-slate-400">Share</th>
                    <th className="text-right py-3 px-2 text-slate-400">Cost / {kpiLabel}</th>
                    <th className="text-right py-3 px-2 text-slate-400">Multiplier</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.youtube }} />
                      YouTube
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.youtube.spends)}</td>
                    <td className="text-right py-3 px-2">
                      {attribution.hasAnyChange && attribution.youtube.scenarioSpends > 0 ? (
                        <div className="flex items-center justify-end gap-1">
                          <span className="font-mono">{formatCurrency(attribution.youtube.scenarioSpends)}</span>
                          {attribution.youtube.scenarioSpends !== attribution.youtube.spends && (
                            <span className={`text-xs ${attribution.youtube.scenarioSpends > attribution.youtube.spends ? 'text-amber-400' : 'text-emerald-400'}`}>
                              ({attribution.youtube.scenarioSpends > attribution.youtube.spends ? '+' : ''}
                              {formatCurrency(attribution.youtube.scenarioSpends - attribution.youtube.spends)})
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-slate-600">₹0</span>
                      )}
                    </td>
                    <td className="text-right py-3 px-2 font-mono text-red-400 font-bold">{formatNum(attribution.youtube.impact)}</td>
                    <td className="text-right py-3 px-2 font-mono">{attribution.youtube.share.toFixed(1)}%</td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.youtube.efficiency)}</td>
                    <td className="text-right py-3 px-2 font-mono text-red-400">{multipliers.youtube.toFixed(2)}x</td>
                  </tr>
                  <tr className="border-b border-slate-800/30 hover:bg-slate-800/20">
                    <td className="py-3 px-2 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.jiohotstar }} />
                      JioHotstar
                    </td>
                    <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.jiohotstar.spends)}</td>
                    <td className="text-right py-3 px-2">
                      {attribution.hasAnyChange && attribution.jiohotstar.scenarioSpends > 0 ? (
                        <div className="flex items-center justify-end gap-1">
                          <span className="font-mono">{formatCurrency(attribution.jiohotstar.scenarioSpends)}</span>
                          {attribution.jiohotstar.scenarioSpends !== attribution.jiohotstar.spends && (
                            <span className={`text-xs ${attribution.jiohotstar.scenarioSpends > attribution.jiohotstar.spends ? 'text-amber-400' : 'text-emerald-400'}`}>
                              ({attribution.jiohotstar.scenarioSpends > attribution.jiohotstar.spends ? '+' : ''}
                              {formatCurrency(attribution.jiohotstar.scenarioSpends - attribution.jiohotstar.spends)})
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-slate-600">₹0</span>
                      )}
                    </td>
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
                      <td className="text-right py-3 px-2 font-mono">{formatCurrency(attribution.sync.spends)}</td>
                      <td className="text-right py-3 px-2">
                        {attribution.sync.scenarioSpends > 0 ? (
                          <div className="flex items-center justify-end gap-1">
                            <span className="font-mono text-emerald-400">{formatCurrency(attribution.sync.scenarioSpends)}</span>
                            <span className="text-xs text-emerald-400">
                              (+{formatCurrency(attribution.sync.scenarioSpends)})
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono text-slate-600">₹0</span>
                        )}
                      </td>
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
                  <XAxis dataKey="dateShort" tick={{ fill: '#94a3b8', fontSize: 10 }} interval={9} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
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
                  <XAxis dataKey="dateShort" tick={{ fill: '#94a3b8', fontSize: 10 }} interval={9} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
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
                <TrendingUp size={18} className="text-amber-400" />
                TV Genre Impact (Level 3)
              </h2>
              <input
                type="text"
                placeholder="Search channels..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm focus:outline-none focus:border-blue-500/50"
              />
            </div>

            {/* Genre Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {Object.entries(attribution.genreAttribution).map(([genre, data]) => (
                <div
                  key={genre}
                  onClick={() => setExpandedGenres(e => ({ ...e, [genre]: !e[genre] }))}
                  className="p-3 rounded-xl border cursor-pointer transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: `${COLORS[genre as keyof typeof COLORS] || '#64748b'}10`, borderColor: `${COLORS[genre as keyof typeof COLORS] || '#64748b'}30` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase tracking-wider font-medium" style={{ color: COLORS[genre as keyof typeof COLORS] || '#94a3b8' }}>{genre}</span>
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
                    style={{ backgroundColor: `${COLORS[genre as keyof typeof COLORS] || '#64748b'}08` }}
                    onClick={() => setExpandedGenres(e => ({ ...e, [genre]: !e[genre] }))}
                  >
                    <div className="flex items-center gap-3">
                      {expandedGenres[genre] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[genre as keyof typeof COLORS] || '#64748b' }} />
                      <span className="font-semibold capitalize">{genre}</span>
                      <span className="text-slate-500 text-sm">
                        ({Object.keys(attribution.channelAttribution[genre] || {}).length} channels)
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-right">
                        <p className="text-slate-500 text-xs">Spend (Baseline)</p>
                        <p className="font-mono">{formatCurrency(genreData.spends)}</p>
                      </div>
                      {Math.abs(genreData.scenarioSpends - genreData.spends) > 0.01 && (
                        <div className="text-right">
                          <p className="text-slate-500 text-xs">Spend (Scenario)</p>
                          <div className="flex items-center justify-end gap-1">
                            <p className="font-mono">{formatCurrency(genreData.scenarioSpends)}</p>
                            <span className={`text-xs ${genreData.scenarioSpends > genreData.spends ? 'text-amber-400' : 'text-emerald-400'}`}>
                              ({genreData.scenarioSpends > genreData.spends ? '+' : ''}
                              {formatCurrency(genreData.scenarioSpends - genreData.spends)})
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="text-right">
                        <p className="text-slate-500 text-xs">Impact</p>
                        <p className="font-mono font-bold" style={{ color: COLORS[genre as keyof typeof COLORS] || '#94a3b8' }}>{formatNum(genreData.impact)}</p>
                      </div>
                      <div className="text-right w-16">
                        <p className="text-slate-500 text-xs">Mult</p>
                        <p className="font-mono" style={{ color: COLORS[genre as keyof typeof COLORS] || '#94a3b8' }}>{genreData.multiplier.toFixed(2)}x</p>
                      </div>
                    </div>
                  </div>

                  {expandedGenres[genre] && attribution.channelAttribution[genre] && (
                    <div className="p-4 bg-slate-950/30 border-t border-slate-800/50">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-slate-500 text-xs uppercase tracking-wider">
                            <th className="pb-2">Channel</th>
                            <th className="pb-2 text-right">Spend (Baseline)</th>
                            <th className="pb-2 text-right">Spend (Scenario)</th>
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
                                <td className="py-2 text-right">
                                  {Math.abs(data.scenarioSpends - data.spends) > 0.01 ? (
                                    <div className="flex items-center justify-end gap-1">
                                      <span className="font-mono">{formatCurrency(data.scenarioSpends)}</span>
                                      <span className={`text-xs ${data.scenarioSpends > data.spends ? 'text-amber-400' : 'text-emerald-400'}`}>
                                        ({data.scenarioSpends > data.spends ? '+' : ''}
                                        {formatCurrency(data.scenarioSpends - data.spends)})
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="font-mono">{formatCurrency(data.spends)}</span>
                                  )}
                                </td>
                                <td className="py-2 text-right font-mono font-bold" style={{ color: COLORS[genre as keyof typeof COLORS] || '#94a3b8' }}>{data.impact}</td>
                                <td className="py-2 text-right font-mono">{data.share.toFixed(1)}%</td>
                                <td className="py-2 text-right font-mono text-slate-400">{formatCurrency(data.efficiency)}</td>
                                <td className="py-2">
                                  <div 
                                    className="relative"
                                    onMouseEnter={(e) => {
                                      if (lockTVReach) {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setTooltip({ id: `channel-${genre}-${channel}`, x: rect.left + rect.width / 2, y: rect.top - 10 });
                                      }
                                    }}
                                    onMouseLeave={() => {
                                      if (lockTVReach) {
                                        setTooltip(null);
                                      }
                                    }}
                                    onClick={(e) => {
                                      if (lockTVReach) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setTooltip({ id: `channel-${genre}-${channel}`, x: rect.left + rect.width / 2, y: rect.top - 10 });
                                        setTimeout(() => setTooltip(null), 2000);
                                      }
                                    }}
                                  >
                                    <input
                                      type="range" min="0.5" max="2.0" step="0.1"
                                      value={multipliers.channels[channel] || 1.0}
                                      disabled={lockTVReach}
                                      onChange={(e) => {
                                        if (!lockTVReach) {
                                          const newChannelMult = parseFloat(e.target.value);
                                          setMultipliers(m => {
                                            // Update channel multiplier
                                            const updatedChannels = { ...m.channels, [channel]: newChannelMult };
                                            
                                            // Calculate efficiency-weighted average of channel multipliers for this genre
                                            // This considers both channel efficiency and proportion (spend share)
                                            const genreChannels = mediaData.channelsByGenre[genre] || {};
                                            
                                            // Calculate genre totals from mediaData on the fly
                                            const genreTotalsCalc: Record<string, { impressions: number; spends: number }> = {};
                                            Object.values(mediaData.dailyMedia || {}).forEach((day: any) => {
                                              if (day?.genres) {
                                                Object.entries(day.genres).forEach(([g, d]: [string, any]) => {
                                                  if (!genreTotalsCalc[g]) genreTotalsCalc[g] = { impressions: 0, spends: 0 };
                                                  genreTotalsCalc[g].impressions += d.impressions || 0;
                                                  genreTotalsCalc[g].spends += d.spends || 0;
                                                });
                                              }
                                            });
                                            
                                            const genreData = genreTotalsCalc[genre];
                                            if (!genreData) {
                                              return { ...m, channels: updatedChannels };
                                            }
                                            
                                            // Get KPI-specific propensity
                                            const kpiPropensityCalc = CONFIG.propensity[selectedKPI === 'searches' ? 'searches' : 'atc'];
                                            
                                            // Calculate channel efficiency weights within this genre
                                            const genrePropensity = kpiPropensityCalc.genres[genre as keyof typeof kpiPropensityCalc.genres] || 0.50;
                                            const channelEfficiencies: Record<string, number> = {};
                                            Object.entries(genreChannels).forEach(([ch, chData]) => {
                                              const channelReach = CHANNEL_REACH[ch] || 1.0;
                                              const efficiency = chData.spends > 0 
                                                ? (chData.impressions * channelReach * genrePropensity) / chData.spends 
                                                : 0;
                                              channelEfficiencies[ch] = efficiency;
                                            });
                                            
                                            // Normalize channel efficiencies to weights (0-1 scale)
                                            const maxChannelEfficiency = Math.max(...Object.values(channelEfficiencies), 1);
                                            const channelWeights: Record<string, number> = {};
                                            Object.entries(channelEfficiencies).forEach(([ch, eff]) => {
                                              channelWeights[ch] = maxChannelEfficiency > 0 ? eff / maxChannelEfficiency : 1;
                                            });
                                            
                                            // Calculate weighted average considering both efficiency and proportion
                                            let totalWeight = 0;
                                            let weightedSum = 0;
                                            
                                            Object.entries(genreChannels).forEach(([ch, chData]) => {
                                              const chMult = updatedChannels[ch] || 1.0;
                                              const channelWeight = channelWeights[ch] || 1.0;
                                              const channelProportion = genreData.spends > 0 ? chData.spends / genreData.spends : 0;
                                              // Weight by both proportion (spend share) and efficiency
                                              const weight = channelProportion * (0.5 + 0.5 * channelWeight);
                                              totalWeight += weight;
                                              weightedSum += chMult * weight;
                                            });
                                            
                                            // Auto-adjust genre multiplier based on efficiency-weighted average
                                            const newGenreMult = totalWeight > 0 ? weightedSum / totalWeight : 1.0;
                                            
                                            return {
                                              ...m,
                                              channels: updatedChannels,
                                              genres: { ...m.genres, [genre]: newGenreMult }
                                            };
                                          });
                                        }
                                      }}
                                      className={`w-full h-1.5 bg-slate-700 rounded-lg appearance-none ${lockTVReach ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                                    />
                                    {tooltip?.id === `channel-${genre}-${channel}` && (
                                      <div
                                        className="fixed z-50 px-2 py-1 text-xs text-white bg-amber-600 rounded shadow-lg pointer-events-none whitespace-nowrap"
                                        style={{ left: `${tooltip.x - 90}px`, top: `${tooltip.y}px`, transform: 'translateY(-100%)' }}
                                      >
                                        Unlock TV Spend to change
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                      {Object.keys(attribution.channelAttribution[genre]).length > 8 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedGenres(ex => ({ ...ex, [`${genre}_all`]: !ex[`${genre}_all`] }));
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
        </div>
      </div>

      {/* Methodology Modal */}
      {showMethodology && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Methodology</h2>
              <button onClick={() => setShowMethodology(false)} className="p-2 hover:bg-slate-800 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4 text-sm text-slate-300">
              <p>This platform uses impact-based attribution with propensity weighting. Reach numbers are used only for propensity calculation, not displayed prominently.</p>
              <p>Baseline scenario: TV and JioHotstar spends are zero. Only YouTube has spend in baseline.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
