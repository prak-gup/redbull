import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processKPIData } from '@/lib/data-processor';

export async function GET() {
  const startTime = Date.now();
  try {
    console.log('[kpi-data] Starting request...');
    const filePath = path.join(process.cwd(), 'KPI.csv');
    
    if (!fs.existsSync(filePath)) {
      console.error('[kpi-data] KPI.csv not found at:', filePath);
      return NextResponse.json({ error: 'KPI.csv file not found' }, { status: 404 });
    }
    
    console.log('[kpi-data] Reading file...');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    if (!fileContent || fileContent.trim().length === 0) {
      console.error('[kpi-data] KPI.csv is empty');
      return NextResponse.json({ error: 'KPI.csv is empty' }, { status: 500 });
    }
    
    console.log('[kpi-data] Processing data... (file size:', fileContent.length, 'chars)');
    const processedData = processKPIData(fileContent);
    const duration = Date.now() - startTime;
    console.log('[kpi-data] ✅ Success! Processed', processedData.length, 'rows in', duration, 'ms');
    return NextResponse.json(processedData);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.error('[kpi-data] ❌ Error after', duration, 'ms:', error);
    console.error('[kpi-data] Error stack:', error?.stack);
    return NextResponse.json({ 
      error: 'Failed to load KPI data',
      message: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}
