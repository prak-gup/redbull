/**
 * Utility functions for data processing and formatting
 */

export function formatCurrency(val: number): string {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
  return `₹${Math.round(val).toLocaleString()}`;
}

export function formatNum(val: number): string {
  if (val >= 100000) return `${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
  return val?.toLocaleString() || '0';
}

export function parseCSV(csvString: string): any[] {
  const lines = csvString.trim().split('\n');
  if (lines.length < 2) return [];
  
  // Parse CSV handling quoted fields
  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }
  
  // Parse header line
  const headerValues = parseCSVLine(lines[0]);
  const headers = headerValues.map(h => {
    // Convert "chnl shr%" to "chnl_shr"
    return h.trim().toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  });
  
  return lines.slice(1).map(line => {
    const values = parseCSVLine(line);
    const obj: any = {};
    headers.forEach((h, i) => {
      let val = values[i]?.trim().replace(/"/g, '') || '';
      
      // Preserve date strings (containing / or -)
      if (h === 'date' || val.includes('/') || val.match(/^\d{1,2}-\w{3}-\d{2}$/)) {
        obj[h] = val;
      } else {
        // Handle Indian number format (e.g., "52,77,921.00")
        val = val.replace(/,/g, '');
        obj[h] = isNaN(parseFloat(val)) || val === '' ? val : parseFloat(val);
      }
    });
    return obj;
  });
}

export function normalizeChannelName(name: string): string {
  return name?.toLowerCase().trim().replace(/\s+/g, ' ') || '';
}

export function classifyGenre(genreStr: string): string {
  const normalized = genreStr?.toLowerCase() || '';
  const genreMap: Record<string, string[]> = {
    entertainment: ['entertainment', 'general entertainment', 'gec'],
    movies: ['movies', 'movie', 'cinema', 'bollywood'],
    sports: ['sports', 'sport'],
    music: ['music'],
    comedy: ['comedy'],
    news: ['news']
  };
  
  for (const [category, keywords] of Object.entries(genreMap)) {
    if (keywords.some(k => normalized.includes(k))) return category;
  }
  return 'entertainment'; // Default
}
