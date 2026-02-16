const crypto = require('crypto');

// Token store reference (shared with login)
const activeTokens = new Map();
const TOKEN_EXPIRY = 24 * 60 * 60 * 1000;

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
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Token diperlukan' });
    }

    const tokenData = activeTokens.get(token);
    
    if (!tokenData) {
      return res.status(401).json({ success: false, message: 'Token tidak valid' });
    }

    if (Date.now() - tokenData.createdAt > TOKEN_EXPIRY) {
      activeTokens.delete(token);
      return res.status(401).json({ success: false, message: 'Token telah kedaluwarsa' });
    }

    return res.status(200).json({ success: true, message: 'Token valid' });
  } catch (error) {
    console.error('Verify error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};
