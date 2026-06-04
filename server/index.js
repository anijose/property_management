require('dotenv').config();
const express = require('express');
const path = require('path');
const domainRoutes = require('./routes/domain');
const statementsRoutes = require('./routes/statements');
const expensesRoutes = require('./routes/expenses');

const app = express();
const PORT = 3001;
const HOST = '127.0.0.1';

app.use(express.json());

// Serve property images from Files directory
app.use('/images', express.static(path.join(__dirname, '../Files')));

// API routes
app.use('/api', domainRoutes);
app.use('/api', statementsRoutes);
app.use('/api', expensesRoutes);

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
