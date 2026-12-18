import 'dotenv/config';
import mongoose from 'mongoose';
import Issue from './Issue.js';

const examples = [
  { title: 'Login form freezes after invalid password', description: 'On a slow connection, submitting an incorrect password leaves the submit button disabled.', priority: 'High', status: 'Open' },
  { title: 'Export button missing on mobile', description: 'The CSV export action is hidden on narrow screens.', priority: 'Medium', status: 'In Progress' },
  { title: 'Unexpected logout on refresh', description: 'Refreshing the reports page clears the current session.', priority: 'Critical', status: 'Open' },
  { title: 'Typo in settings heading', description: 'Correct the spelling of notification preferences.', priority: 'Low', status: 'Resolved' },
  { title: 'Search results do not reset', description: 'Clearing the search should return all matching records.', priority: 'Medium', status: 'Resolved' }
];
try {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env.');
  await mongoose.connect(process.env.MONGODB_URI);
  for (const issue of examples) {
    await Issue.updateOne({ title: issue.title }, { $setOnInsert: issue }, { upsert: true });
  }
  console.log('Sample issues added; existing issues preserved.');
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally { await mongoose.disconnect(); }
