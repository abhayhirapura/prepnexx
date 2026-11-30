const mongoose = require('mongoose');

const platformSchema = new mongoose.Schema({
  platform: String,
  handle: String,
  url: String,
  source: { type: String, enum: ['link', 'manual', 'api'], default: 'link' },
  metrics: mongoose.Schema.Types.Mixed,
  updatedAt: Date,
  syncStartedAt: Date,
  autoSync: { type: Boolean, default: false }
}, { _id: false });

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  slug: { type: String, unique: true, sparse: true },
  displayName: { type: String, default: '' },
  headline: { type: String, default: '' },
  about: { type: String, default: '' },
  skills: { type: [String], default: [] },
  published: { type: Boolean, default: false },
  showPlatforms: { type: Boolean, default: false },
  showMetrics: { type: Boolean, default: false },
  platforms: { type: [platformSchema], default: [] }
}, { timestamps: true, optimisticConcurrency: true });

module.exports = mongoose.model('DeveloperProfile', schema);
