import mongoose from 'mongoose';
import { PRIORITIES, STATUSES } from './validation.js';

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 5, maxlength: 1000 },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: STATUSES, default: 'Open' }
}, { timestamps: true });

export default mongoose.model('Issue', issueSchema);
