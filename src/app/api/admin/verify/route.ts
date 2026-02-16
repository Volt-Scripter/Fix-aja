import { NextRequest, NextResponse } from 'next/server';

// Token store reference (shared with login)
// In production, use Redis or database
const tokenStore = new Map<string, { createdAt: number }>();
const TOKEN_EXPIRY = 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Token diperlukan' },
        { status: 400 }
      );
    }

    // Check if token exists and is valid
    const tokenData = tokenStore.get(token);
    
    if (!tokenData) {
      return NextResponse.json(
        { success: false, message: 'Token tidak valid' },
        { status: 401 }
      );
    }

    // Check if token is expired
    if (Date.now() - tokenData.createdAt > TOKEN_EXPIRY) {
      tokenStore.delete(token);
      return NextResponse.json(
        { success: false, message: 'Token telah kedaluwarsa' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Token valid'
    });

  } catch (error) {
    console.error('Verify error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
