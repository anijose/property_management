const express = require('express');
const fs = require('fs');
const path = require('path');
const { getConfig, readJSON } = require('../propertyConfig');
const router = express.Router();

function writeJSON(p, d) { fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8'); }

function mvPath(config) { return path.join(config.dataDir, 'market-value.json'); }

// GET /api/market-value?propertyId=xxx
router.get('/market-value', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });
  res.json(readJSON(mvPath(config)));
});

// POST /api/market-value?propertyId=xxx
router.post('/market-value', (req, res) => {
  const config = getConfig(req.query.propertyId);
  if (!config) return res.status(400).json({ error: 'Unknown propertyId' });
  const { value, asOf, notes, loanAmount } = req.body;
  const data = {
    value:      value      !== undefined ? Number(value)      : null,
    asOf:       asOf       || null,
    notes:      notes      || '',
    loanAmount: loanAmount !== undefined ? Number(loanAmount) : null,
  };
  writeJSON(mvPath(config), data);
  res.json(data);
});

module.exports = router;
