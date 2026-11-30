const mongoose = require('mongoose');

const learningRoadmapSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  targetRole: {
    type: String,
    required: true
  },
  experienceLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  targetCompany: {
    type: String,
    default: 'Any Tier-1 Tech'
  },
  studyHoursPerWeek: {
    type: Number,
    default: 15
  },
  durationWeeks: {
    type: Number,
    default: 12
  },
  skillGaps: [{ type: String }],
  milestones: [{
    week: Number,
    title: String,
    description: String,
    topics: [String],
    resources: [{
      title: String,
      url: String,
      type: { type: String, default: 'documentation' }
    }],
    completed: { type: Boolean, default: false }
  }],
  dailyTasks: [{
    day: Number,
    task: String,
    completed: { type: Boolean, default: false }
  }],
  progressPercentage: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('LearningRoadmap', learningRoadmapSchema);
