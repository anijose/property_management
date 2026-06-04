const express = require('express');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
const { getConfig, readJSON } = require('../propertyConfig');
const router = express.Router();

const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTH_MAP  = { Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12 };

function writeJSON(p, d)  { fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8'); }

// Australian FY: July 1 – June 30. Month 7–12 → FY year/year+1; month 1–6 → FY year-1/year.
function toFY(month, year) {
  if (month >= 7) return `FY ${year}-${String(year + 1).slice(2)}`;
  return `FY ${year - 1}-${String(year).slice(2)}`;
}

function parseStatementNumber(filename) {
  const m = filename.match(/Statement #(\d+)/i);
  return m ? parseInt(m[1], 10) : null;
}

function parseStatementDate(text) {
  const m = text.match(/Statement\s+#\d+\s+(\d{1,2})\s+(\w{3})\s+(\d{4})/i);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const month = MONTH_MAP[m[2]] ?? 0;
  const year = parseInt(m[3], 10);
  if (!month) return null;
  return { day, month, year, iso: `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}` };
}

function parseYouReceived(text) {
  const m = text.match(/You\s+Received\s*\$?([\d,]+\.\d{2})/i);
  if (!m) return null;
  return parseFloat(m[1].replace(',', ''));
}

async function parseStatementPDF(filesDir, filename) {
  const buffer = fs.readFileSync(path.join(filesDir, filename));
  const data   = await pdfParse(buffer);
  const text   = data.text;

  const statementNumber = parseStatementNumber(filename);
  const dateInfo = parseStatementDate(text);
  const amount   = parseYouReceived(text);

  if (!dateInfo || amount === null) {
    throw new Error(`Could not parse date or amount. Text snippet: ${text.substring(0, 300)}`);
  }

  return {
    filename,
    statementNumber,
    statementDate: dateInfo.iso,
    month: `${MONTH_ABBR[dateInfo.month - 1]} ${dateInfo.year}`,
    year:  toFY(dateInfo.month, dateInfo.year),
    description: 'Rent',
    amount,
  };
}

// GET /api/statements?propertyId=xxx
router.get('/statements', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });

  const processed = new Set(readJSON(path.join(config.dataDir, 'processed-statements.json')));
  let files;
  try {
    files = fs.readdirSync(config.filesDir)
      .filter((f) => /^Statement #\d+/i.test(f) && f.endsWith('.pdf'));
  } catch { return res.json([]); }

  files.sort((a, b) => (parseStatementNumber(a) ?? 0) - (parseStatementNumber(b) ?? 0));
  res.json(files.map((filename) => ({
    filename,
    statementNumber: parseStatementNumber(filename),
    processed: processed.has(filename),
  })));
});

// POST /api/statements/import?propertyId=xxx
router.post('/statements/import', async (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });

  const { filenames } = req.body;
  if (!Array.isArray(filenames) || filenames.length === 0) {
    return res.status(400).json({ error: 'filenames array required' });
  }

  const processedPath = path.join(config.dataDir, 'processed-statements.json');
  const entriesPath   = path.join(config.dataDir, 'parsed-entries.json');
  const processedSet  = new Set(readJSON(processedPath));
  const existing      = readJSON(entriesPath);

  const imported = [], errors = [];

  for (const filename of filenames) {
    if (processedSet.has(filename)) { errors.push({ filename, error: 'Already processed' }); continue; }
    try {
      const entry = await parseStatementPDF(config.filesDir, filename);
      imported.push(entry);
      processedSet.add(filename);
      // Move to archive
      const archiveDir = path.join(config.filesDir, 'archive');
      if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir);
      fs.renameSync(path.join(config.filesDir, filename), path.join(archiveDir, filename));
    } catch (err) {
      errors.push({ filename, error: err.message });
    }
  }

  if (imported.length > 0) {
    writeJSON(entriesPath, [...existing, ...imported]);
    writeJSON(processedPath, [...processedSet]);
  }

  res.json({ imported: imported.length, entries: imported, errors });
});

// GET /api/parsed-entries?propertyId=xxx
router.get('/parsed-entries', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });
  res.json(readJSON(path.join(config.dataDir, 'parsed-entries.json')));
});

module.exports = router;
