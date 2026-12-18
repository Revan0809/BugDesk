import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import routes from './routes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (_, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ database: connected ? 'connected' : 'disconnected' });
});
app.use('/api/issues', routes);
app.use((_, res) => res.status(404).json({ message: 'Endpoint not found.' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
  if (err.status === 413) return res.status(413).json({ message: 'Request is too large.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid issue data.' });
  console.error(err.name);
  res.status(500).json({ message: 'Server error. Please try again.' });
});

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('Create server/.env and set MONGODB_URI.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`BugDesk API on http://localhost:${port}`));
}
start().catch(err => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
