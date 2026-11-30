const mongoose = require('mongoose');

const MockInterviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    index: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  status: {
    type: String,
    enum: ['In Progress', 'Completed'],
    default: 'In Progress'
  },
  questions: [{
    questionText: { type: String, required: true },
    questionType: { type: String, enum: ['MCQ', 'Subjective'], default: 'Subjective' },
    options: [String],
    correctAnswer: String,
    userAnswer: String,
    score: { type: Number, default: 0 },
    evaluationText: String
  }],
  overallScore: {
    type: Number,
    default: 0
  },
  communicationScore: {
    type: Number,
    default: 0
  },
  technicalScore: {
    type: Number,
    default: 0
  },
  grammarScore: {
    type: Number,
    default: 0
  },
  confidenceScore: {
    type: Number,
    default: 0
  },
  accuracyScore: {
    type: Number,
    default: 0
  },
  timeManagementScore: {
    type: Number,
    default: 0
  },
  weaknesses: {
    type: [String],
    default: []
  },
  strengths: {
    type: [String],
    default: []
  },
  suggestions: {
    type: [String],
    default: []
  },
  completedAt: {
    type: Date
  },
  transcript: [{
    role: {
      type: String,
      enum: ['assistant', 'user']
    },
    text: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MockInterview', MockInterviewSchema);
