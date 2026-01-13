import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processKPIData } from '@/lib/data-processor';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'KPI.csv');
    
    if (!fs.existsSync(filePath)) {
      console.error('KPI.csv not found at:', filePath);
      return NextResponse.json({ error: 'KPI.csv file not found' }, { status: 404 });
    }
    
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    if (!fileContent || fileContent.trim().length === 0) {
      return NextResponse.json({ error: 'KPI.csv is empty' }, { status: 500 });
    }
    
    const processedData = processKPIData(fileContent);
    return NextResponse.json(processedData);
  } catch (error: any) {
    console.error('Error loading KPI data:', error);
    return NextResponse.json({ 
      error: 'Failed to load KPI data',
      message: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}
