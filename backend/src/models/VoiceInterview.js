const mongoose = require('mongoose');

const voiceInterviewSchema = new mongoose.Schema({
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
  interviewType: {
    type: String,
    enum: ['Technical', 'HR', 'Behavioral', 'System Design'],
    default: 'Technical'
  },
  difficulty: {
    type: String,
    enum: ['Junior', 'Mid', 'Senior'],
    default: 'Junior'
  },
  durationMinutes: {
    type: Number,
    default: 15
  },
  transcript: [{
    sender: { type: String, enum: ['ai', 'user'] },
    text: String,
    timestamp: { type: Date, default: Date.now }
  }],
  feedback: {
    overallScore: { type: Number, min: 0, max: 100 },
    technicalScore: { type: Number, min: 0, max: 100 },
    communicationScore: { type: Number, min: 0, max: 100 },
    summary: String,
    strengths: [String],
    areasForImprovement: [String],
    clarityAndPacingNotes: String
  },
  completed: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('VoiceInterview', voiceInterviewSchema);
