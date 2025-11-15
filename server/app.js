// app.js
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const adminRoutes = require('./routes/adminRoutes');
const customers = require('./routes/customers');
const production = require('./routes/production');
const purchase = require('./routes/purchase');
const dashboard = require('./routes/dashboard');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'https://stirring-donut-d0c970.netlify.app',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/admin', adminRoutes);
app.use('/api/customers', customers);
app.use('/api/production', production);
app.use('/api/purchase', purchase);
app.use('/api/dashboard', dashboard);

app.get('/health', (_, res) => res.json({ ok: true }));

app.use(errorHandler);

module.exports = app;
