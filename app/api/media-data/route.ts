import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processMediaData } from '@/lib/data-processor';

export async function GET() {
  const startTime = Date.now();
  try {
    console.log('[media-data] Starting request...');
    const filePath = path.join(process.cwd(), 'input.csv');
    
    if (!fs.existsSync(filePath)) {
      console.error('[media-data] input.csv not found at:', filePath);
      return NextResponse.json({ error: 'input.csv file not found' }, { status: 404 });
    }
    
    console.log('[media-data] Reading file...');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    if (!fileContent || fileContent.trim().length === 0) {
      console.error('[media-data] input.csv is empty');
      return NextResponse.json({ error: 'input.csv is empty' }, { status: 500 });
    }
    
    console.log('[media-data] Processing data... (file size:', fileContent.length, 'chars)');
    const processedData = processMediaData(fileContent);
    const duration = Date.now() - startTime;
    console.log('[media-data] ✅ Success! Processed in', duration, 'ms');
    return NextResponse.json(processedData);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.error('[media-data] ❌ Error after', duration, 'ms:', error);
    console.error('[media-data] Error stack:', error?.stack);
    return NextResponse.json({ 
      error: 'Failed to load media data',
      message: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}
