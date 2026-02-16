import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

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
  } catch {
    return { cases: [] };
  }
}

// GET - Get all verified cases (public endpoint)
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
