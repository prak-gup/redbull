/**
 * Data processing functions for media and KPI data
 */

import { parseCSV, normalizeChannelName, classifyGenre } from './utils';
import { CONFIG, CHANNEL_REACH } from './config';

export interface MediaRow {
  date: string;
  media: string;
  impressions: number;
  spends: number;
  genre: string;
  chnlShr: number;
  type: string;
}

export interface KPIRow {
  date: string;
  redbull_searches: number;
  redbull_atc: number;
}

export interface ProcessedMediaData {
  dailyMedia: Record<string, {
    tv: { impressions: number; spends: number };
    youtube: { impressions: number; spends: number };
    jiohotstar: { impressions: number; spends: number };
    genres: Record<string, { impressions: number; spends: number }>;
    channels: Record<string, { impressions: number; spends: number; genre: string; chnlShr: number; reach: number }>;
  }>;
  channelsByGenre: Record<string, Record<string, { impressions: number; spends: number; chnlShr: number; reach: number }>>;
  channelTotals: Record<string, { impressions: number; spends: number; genre: string; chnlShr: number; reach: number }>;
}

export function processMediaData(csvString: string): ProcessedMediaData {
  const rows = parseCSV(csvString) as MediaRow[];
  const dailyMedia: ProcessedMediaData['dailyMedia'] = {};
  const channelsByGenre: ProcessedMediaData['channelsByGenre'] = {};
  const channelTotals: ProcessedMediaData['channelTotals'] = {};

  rows.forEach(row => {
    const date = String(row.date || '').trim();
    if (!date) return; // Skip rows without date
    
    const type = String(row.type || '').toLowerCase() || 'digital';
    const media = String(row.media || '').toLowerCase() || '';
    
    // Use genre directly from CSV if it's a valid genre name, otherwise classify
    const genreFromCSV = String(row.genre || '').toLowerCase().trim();
    const validGenres = ['entertainment', 'movies', 'sports', 'music', 'comedy', 'news'];
    const genre = validGenres.includes(genreFromCSV) 
      ? genreFromCSV 
      : classifyGenre(genreFromCSV || media);
    
    const channel = normalizeChannelName(String(row.media || ''));
    const impressions = parseFloat(String(row.impressions || 0)) || 0;
    const spends = parseFloat(String(row.spends || 0)) || 0;
    // Handle both "chnl_shr" and "chnl_shr_" (from "chnl shr%")
    const chnlShr = parseFloat(String((row as any).chnl_shr || (row as any).chnl_shr_ || 0)) || 0;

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
      } else if (media.includes('jiohotstar') || media.includes('hotstar') || media.includes('jiostar') || media.includes('jio star')) {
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
      const reach = CHANNEL_REACH[channel] || 0.5;
      if (!dailyMedia[date].channels[channel]) {
        dailyMedia[date].channels[channel] = {
          impressions: 0,
          spends: 0,
          genre,
          chnlShr,
          reach
        };
      }
      dailyMedia[date].channels[channel].impressions += impressions;
      dailyMedia[date].channels[channel].spends += spends;

      // Aggregate channels by genre
      if (!channelsByGenre[genre]) channelsByGenre[genre] = {};
      if (!channelsByGenre[genre][channel]) {
        channelsByGenre[genre][channel] = {
          impressions: 0,
          spends: 0,
          chnlShr,
          reach
        };
      }
      channelsByGenre[genre][channel].impressions += impressions;
      channelsByGenre[genre][channel].spends += spends;

      // Total channel aggregates
      if (!channelTotals[channel]) {
        channelTotals[channel] = {
          impressions: 0,
          spends: 0,
          genre,
          chnlShr,
          reach
        };
      }
      channelTotals[channel].impressions += impressions;
      channelTotals[channel].spends += spends;
    }
  });

  return { dailyMedia, channelsByGenre, channelTotals };
}

export function processKPIData(csvString: string): KPIRow[] {
  const rows = parseCSV(csvString);
  
  // Convert date format from "01/06/25" to "01-Jun-25" to match input.csv format
  function convertDateFormat(dateStr: string): string {
    // Handle different date formats
    let parts: string[] = [];
    
    // Try parsing as "DD/MM/YY" format first
    if (dateStr.includes('/')) {
      parts = dateStr.split('/');
    } else if (dateStr.includes('-')) {
      // Already in correct format
      return dateStr;
    } else {
      // If it's just a number, we can't convert it properly
      console.warn(`Unable to parse date: ${dateStr}`);
      return dateStr;
    }
    
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      const year = parts[2];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthIndex = parseInt(month);
      if (monthIndex >= 1 && monthIndex <= 12) {
        const monthName = monthNames[monthIndex - 1];
        return `${day}-${monthName}-${year}`;
      }
    }
    return dateStr;
  }
  
  return rows.map(row => {
    const dateStr = String(row.date || '');
    return {
      date: convertDateFormat(dateStr),
      redbull_searches: parseFloat(String(row.redbull_searches)) || 0,
      redbull_atc: parseFloat(String(row.redbull_atc)) || 0
    };
  });
}
