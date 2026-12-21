const express = require('express');
const cors = require('cors');
const issueRoutes = require('./routes/issueRoutes');
const adminOnly = require('./middleware/adminOnly');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// The Express app is created here and exported without listening,
// so tests can use it directly through Supertest.
const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',');
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
// Lets the admin page check that the key it was given is correct.
app.get('/api/admin/verify', adminOnly, (req, res) => res.json({ ok: true }));
app.use('/api/issues', issueRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
