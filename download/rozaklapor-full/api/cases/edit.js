const fs = require('fs');
const path = require('path');

const CASES_FILE = path.join(process.cwd(), 'data', 'cases.json');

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
    const { id, title, type, chronology, description } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: 'ID kasus diperlukan' });
    }

    const data = readCases();
    const caseIndex = data.cases.findIndex(c => c.id === id);

    if (caseIndex === -1) {
      return res.status(404).json({ success: false, message: 'Kasus tidak ditemukan' });
    }

    data.cases[caseIndex] = {
      ...data.cases[caseIndex],
      title: title || data.cases[caseIndex].title,
      type: type || data.cases[caseIndex].type,
      chronology: chronology || data.cases[caseIndex].chronology,
      description: description !== undefined ? description : data.cases[caseIndex].description
    };

    writeCases(data);

    return res.status(200).json({ success: true, message: 'Kasus berhasil diupdate', case: data.cases[caseIndex] });
  } catch (error) {
    console.error('Edit case error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};
