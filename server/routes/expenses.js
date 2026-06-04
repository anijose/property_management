const express = require('express');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { getConfig, readJSON } = require('../propertyConfig');
const router = express.Router();

const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function writeJSON(p, d) { fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8'); }

function toFY(month, year) {
  if (month >= 7) return `FY ${year}-${String(year + 1).slice(2)}`;
  return `FY ${year - 1}-${String(year).slice(2)}`;
}

function readExcelEntries(excelPath) {
  const wb   = XLSX.readFile(excelPath);
  const ws   = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  const entries = [];
  for (let i = 1; i < rows.length; i++) {
    const [item, dateSerial, amount] = rows[i];
    if (!item || amount === '' || amount === null || amount === undefined) continue;
    const d = XLSX.SSF.parse_date_code(dateSerial);
    if (!d) continue;
    const isoDate = `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`;
    entries.push({
      key: `${item}_${isoDate}`,
      description: item,
      date: isoDate,
      month: `${MONTH_ABBR[d.m - 1]} ${d.y}`,
      year: toFY(d.m, d.y),
      amount: Number(amount),
    });
  }
  return entries;
}

// GET /api/expenses?propertyId=xxx
router.get('/expenses', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });

  const processed = new Set(readJSON(path.join(config.dataDir, 'processed-expenses.json')));
  try {
    const entries = readExcelEntries(path.join(config.filesDir, config.expenseFile));
    res.json(entries.map((e) => ({ ...e, processed: processed.has(e.key) })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/expenses/import?propertyId=xxx
router.post('/expenses/import', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });

  const { keys } = req.body;
  if (!Array.isArray(keys) || keys.length === 0) return res.status(400).json({ error: 'keys array required' });

  const processedPath = path.join(config.dataDir, 'processed-expenses.json');
  const parsedPath    = path.join(config.dataDir, 'parsed-expenses.json');
  const processed     = new Set(readJSON(processedPath));
  const existing      = readJSON(parsedPath);

  let allEntries;
  try { allEntries = readExcelEntries(path.join(config.filesDir, config.expenseFile)); }
  catch (err) { return res.status(500).json({ error: err.message }); }

  const entryMap = new Map(allEntries.map((e) => [e.key, e]));
  const imported = [];

  for (const key of keys) {
    if (processed.has(key)) continue;
    const entry = entryMap.get(key);
    if (!entry) continue;
    imported.push(entry);
    processed.add(key);
  }

  if (imported.length > 0) {
    writeJSON(parsedPath,    [...existing, ...imported]);
    writeJSON(processedPath, [...processed]);
  }
  res.json({ imported: imported.length, entries: imported });
});

// GET /api/parsed-expenses?propertyId=xxx
router.get('/parsed-expenses', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });
  res.json(readJSON(path.join(config.dataDir, 'parsed-expenses.json')));
});

module.exports = router;
