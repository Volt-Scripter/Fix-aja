const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CASES_FILE = path.join(process.cwd(), 'data', 'cases.json');

// Token validation
const activeTokens = new Map();

function isValidToken(authHeader) {
  if (!authHeader) return false;
  const token = authHeader.replace('Bearer ', '');
  return token && token.length >= 32;
}

function readCases() {
  try {
    const data = fs.readFileSync(CASES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { cases: [] };
  }
}

function writeCases(data) {
  fs.writeFileSync(CASES_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function generateId() {
  return `case_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  // Verify auth
  const authHeader = req.headers.authorization;
  if (!isValidToken(authHeader)) {
    return res.status(401).json({ success: false, message: 'Tidak terautentikasi' });
  }

  try {
    const { title, type, chronology, description, dateReported, evidence, evidenceImages } = req.body;

    if (!title || !type || !chronology) {
      return res.status(400).json({ success: false, message: 'Field wajib tidak lengkap' });
    }

    const data = readCases();

    const newCase = {
      id: generateId(),
      title,
      type,
      chronology,
      description: description || '',
      evidence: evidence || [],
      evidenceImages: evidenceImages || [],
      status: 'verified',
      dateReported: dateReported || new Date().toISOString().split('T')[0],
      dateVerified: new Date().toISOString().split('T')[0]
    };

    data.cases.unshift(newCase);
    writeCases(data);

    return res.status(200).json({ success: true, message: 'Kasus berhasil ditambahkan', case: newCase });
  } catch (error) {
    console.error('Add case error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};
