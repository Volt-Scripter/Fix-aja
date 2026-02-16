const crypto = require('crypto');

// ============================================
// PASSWORD CONFIGURATION (BACKEND ONLY)
// Password: RozakLapor2024!Secure
// Stored as SHA-256 hash - NEVER exposed to frontend
// ============================================

// SHA-256 hash of "RozakLapor2024!Secure"
const ADMIN_PASSWORD_HASH = '48b536869257accfbab7d643af9ca10a48407508d807171f76238813a18c6d27';

// Token store (in-memory)
const activeTokens = new Map();
const TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ success: false, message: 'Password diperlukan' });
    }

    const providedHash = hashPassword(password);
    const hashBuffer1 = Buffer.from(providedHash, 'hex');
    const hashBuffer2 = Buffer.from(ADMIN_PASSWORD_HASH, 'hex');

    if (hashBuffer1.length !== hashBuffer2.length) {
      return res.status(401).json({ success: false, message: 'Password salah' });
    }

    const isValid = crypto.timingSafeEqual(hashBuffer1, hashBuffer2);

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Password salah' });
    }

    // Clean expired tokens
    const now = Date.now();
    for (const [token, data] of activeTokens.entries()) {
      if (now - data.createdAt > TOKEN_EXPIRY) {
        activeTokens.delete(token);
      }
    }

    const token = generateToken();
    activeTokens.set(token, { createdAt: now });

    return res.status(200).json({ success: true, message: 'Login berhasil', token });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};
