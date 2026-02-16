import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// ============================================
// PASSWORD CONFIGURATION (BACKEND ONLY)
// Password: RozakLapor2024!Secure
// Stored as SHA-256 hash - NEVER exposed to frontend
// ============================================

// SHA-256 hash of "RozakLapor2024!Secure"
const ADMIN_PASSWORD_HASH = '48b536869257accfbab7d643af9ca10a48407508d807171f76238813a18c6d27';

// Token store (in-memory, resets on server restart)
const activeTokens = new Map<string, { createdAt: number }>();
const TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function cleanExpiredTokens(): void {
  const now = Date.now();
  for (const [token, data] of activeTokens.entries()) {
    if (now - data.createdAt > TOKEN_EXPIRY) {
      activeTokens.delete(token);
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { success: false, message: 'Password diperlukan' },
        { status: 400 }
      );
    }

    // Hash the provided password and compare
    const providedHash = hashPassword(password);

    // Use timing-safe comparison to prevent timing attacks
    const hashBuffer1 = Buffer.from(providedHash, 'hex');
    const hashBuffer2 = Buffer.from(ADMIN_PASSWORD_HASH, 'hex');
    
    // Ensure buffers are same length
    if (hashBuffer1.length !== hashBuffer2.length) {
      return NextResponse.json(
        { success: false, message: 'Password salah' },
        { status: 401 }
      );
    }

    const isValid = crypto.timingSafeEqual(hashBuffer1, hashBuffer2);

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Password salah' },
        { status: 401 }
      );
    }

    // Clean expired tokens
    cleanExpiredTokens();

    // Generate new token
    const token = generateToken();
    activeTokens.set(token, { createdAt: Date.now() });

    return NextResponse.json({
      success: true,
      message: 'Login berhasil',
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

// Export for use in other modules
export { activeTokens, TOKEN_EXPIRY, cleanExpiredTokens };
