import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CASES_FILE = path.join(process.cwd(), 'public', 'data', 'cases.json');

// Token store reference for auth
const validTokens = new Set<string>();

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

function writeCases(data: CasesData): void {
  fs.writeFileSync(CASES_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function generateId(): string {
  return `case_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function isValidToken(authHeader: string | null): boolean {
  if (!authHeader) return false;
  const token = authHeader.replace('Bearer ', '');
  // In production, verify against actual token store
  return token && token.length >= 32;
}

export async function POST(request: NextRequest) {
  try {
    // Verify auth
    const authHeader = request.headers.get('authorization');
    if (!isValidToken(authHeader)) {
      return NextResponse.json(
        { success: false, message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, type, chronology, description, dateReported, evidence } = body;

    // Validation
    if (!title || !type || !chronology) {
      return NextResponse.json(
        { success: false, message: 'Field wajib tidak lengkap' },
        { status: 400 }
      );
    }

    // Read existing cases
    const data = readCases();

    // Create new case
    const newCase: Case = {
      id: generateId(),
      title,
      type,
      chronology,
      description: description || '',
      evidence: evidence || [],
      status: 'verified',
      dateReported: dateReported || new Date().toISOString().split('T')[0],
      dateVerified: new Date().toISOString().split('T')[0]
    };

    // Add to beginning of array
    data.cases.unshift(newCase);

    // Save
    writeCases(data);

    return NextResponse.json({
      success: true,
      message: 'Kasus berhasil ditambahkan',
      case: newCase
    });

  } catch (error) {
    console.error('Add case error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
