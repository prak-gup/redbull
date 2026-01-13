import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { processMediaData } from '@/lib/data-processor';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'input.csv');
    
    if (!fs.existsSync(filePath)) {
      console.error('input.csv not found at:', filePath);
      return NextResponse.json({ error: 'input.csv file not found' }, { status: 404 });
    }
    
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    if (!fileContent || fileContent.trim().length === 0) {
      return NextResponse.json({ error: 'input.csv is empty' }, { status: 500 });
    }
    
    const processedData = processMediaData(fileContent);
    return NextResponse.json(processedData);
  } catch (error: any) {
    console.error('Error loading media data:', error);
    return NextResponse.json({ 
      error: 'Failed to load media data',
      message: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}
