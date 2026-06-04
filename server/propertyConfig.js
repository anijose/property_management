const path = require('path');

const CONFIGS = {
  '7orvalia': {
    filesDir: path.join(__dirname, '../Files/7Orvalia'),
    dataDir:  path.join(__dirname, 'data/7orvalia'),
    expenseFile: 'Interest and other expenses.xlsx',
  },
  '3sologinkin': {
    filesDir: path.join(__dirname, '../Files/3Sologinkin'),
    dataDir:  path.join(__dirname, 'data/3sologinkin'),
    expenseFile: 'Interest and other expenses.xlsx',
  },
};

function getConfig(propertyId) {
  return CONFIGS[propertyId] || null;
}

// Strip UTF-8 BOM that PowerShell's Out-File can add
function readJSON(p) {
  const raw = require('fs').readFileSync(p, 'utf8').replace(/^﻿/, '');
  return JSON.parse(raw);
}

module.exports = { getConfig, readJSON };
