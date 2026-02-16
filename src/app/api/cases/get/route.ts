import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Path to cases data file
const CASES_FILE = path.join(process.cwd(), 'public', 'data', 'cases.json');

interface Case {
  id: string;
  title: string;
  type: string;
  chronology: string;
  description: string;
  evidence: string[];
  status: string;
  dateReported: string;
  dateVerified: string;
}

interface CasesData {
  cases: Case[];
}

function readCases(): CasesData {
  try {
    const data = fs.readFileSync(CASES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Return empty structure if file doesn't exist
    return { cases: [] };
  }
}

function writeCases(data: CasesData): void {
  fs.writeFileSync(CASES_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// GET - Get all verified cases or single case by ID
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const caseId = searchParams.get('id');
    
    const data = readCases();
    
    if (caseId) {
      const caseItem = data.cases.find(c => c.id === caseId);
      if (!caseItem) {
        return NextResponse.json(
          { success: false, message: 'Kasus tidak ditemukan' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        case: caseItem
      });
    }

    // Return all verified cases for public view
    const verifiedCases = data.cases.filter(c => c.status === 'verified');

    return NextResponse.json({
      success: true,
      cases: verifiedCases
    });

  } catch (error) {
    console.error('Get cases error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
