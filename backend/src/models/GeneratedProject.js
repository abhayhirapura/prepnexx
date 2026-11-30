const mongoose = require('mongoose');

const generatedProjectSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  role: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate'
  },
  problemStatement: {
    type: String,
    required: true
  },
  techStack: [{ type: String }],
  features: [{ type: String }],
  architectureSummary: {
    type: String,
    default: ''
  },
  databaseSchemaPlan: {
    type: String,
    default: ''
  },
  milestones: [{
    phase: String,
    tasks: [String]
  }],
  resumeBullets: [{ type: String }],
  repoUrl: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Idea', 'In Progress', 'Completed'],
    default: 'Idea'
  }
}, { timestamps: true });

module.exports = mongoose.model('GeneratedProject', generatedProjectSchema);
