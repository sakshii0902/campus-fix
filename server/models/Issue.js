const mongoose = require('mongoose');

const CATEGORIES = ['water', 'electricity', 'wifi', 'hostel', 'classroom', 'other'];
const STATUSES = ['open', 'in-progress', 'resolved'];
const PRIORITIES = ['low', 'medium', 'high'];

// One entry per status change. Embedded inside the issue (no separate collection),
// because a timeline is only ever read together with its issue.
const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 300, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description must be at most 1000 characters'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Invalid category' },
      required: [true, 'Category is required'],
    },
    location: { type: String, required: [true, 'Location is required'], trim: true, maxlength: 100 },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    status: { type: String, enum: STATUSES, default: 'open' },
    reportedBy: { type: String, required: [true, 'Your name is required'], trim: true, maxlength: 60 },
    contact: { type: String, trim: true, maxlength: 60, default: '' },
    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

// Speeds up the filters used on the list page.
issueSchema.index({ status: 1, category: 1, createdAt: -1 });

const Issue = mongoose.model('Issue', issueSchema);

module.exports = { Issue, CATEGORIES, STATUSES, PRIORITIES };
