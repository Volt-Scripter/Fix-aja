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

function writeCases(data: CasesData): void {
  fs.writeFileSync(CASES_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function isValidToken(authHeader: string | null): boolean {
  if (!authHeader) return false;
  const token = authHeader.replace('Bearer ', '');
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
    const { id, title, type, chronology, description } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID kasus diperlukan' },
        { status: 400 }
      );
    }

    // Read existing cases
    const data = readCases();

    // Find case index
    const caseIndex = data.cases.findIndex(c => c.id === id);
    if (caseIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Kasus tidak ditemukan' },
        { status: 404 }
      );
    }

    // Update case
    data.cases[caseIndex] = {
      ...data.cases[caseIndex],
      title: title || data.cases[caseIndex].title,
      type: type || data.cases[caseIndex].type,
      chronology: chronology || data.cases[caseIndex].chronology,
      description: description !== undefined ? description : data.cases[caseIndex].description
    };

    // Save
    writeCases(data);

    return NextResponse.json({
      success: true,
      message: 'Kasus berhasil diupdate',
      case: data.cases[caseIndex]
    });

  } catch (error) {
    console.error('Edit case error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
