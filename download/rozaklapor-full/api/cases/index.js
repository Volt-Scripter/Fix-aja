const fs = require('fs');
const path = require('path');

// Path to cases data file
const CASES_FILE = path.join(process.cwd(), 'data', 'cases.json');

function readCases() {
  try {
    const data = fs.readFileSync(CASES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return { cases: [] };
  }
}

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { id } = req.query;
    const data = readCases();
    
    if (id) {
      const caseItem = data.cases.find(c => c.id === id);
      if (!caseItem) {
        return res.status(404).json({ success: false, message: 'Kasus tidak ditemukan' });
      }
      return res.status(200).json({ success: true, case: caseItem });
    }

    // Return all verified cases for public view
    const verifiedCases = data.cases.filter(c => c.status === 'verified');

    return res.status(200).json({ success: true, cases: verifiedCases });
  } catch (error) {
    console.error('Get cases error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};
