import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const inputPath = path.join(process.cwd(), 'input.csv');
    const kpiPath = path.join(process.cwd(), 'KPI.csv');
    
    const inputExists = fs.existsSync(inputPath);
    const kpiExists = fs.existsSync(kpiPath);
    
    return NextResponse.json({
      status: 'ok',
      files: {
        input: {
          exists: inputExists,
          path: inputPath,
          size: inputExists ? fs.statSync(inputPath).size : 0
        },
        kpi: {
          exists: kpiExists,
          path: kpiPath,
          size: kpiExists ? fs.statSync(kpiPath).size : 0
        }
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      status: 'error',
      error: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}
