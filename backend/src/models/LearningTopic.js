const mongoose = require('mongoose');

const learningTopicSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  topic: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'Computer Science'
  },
  notes: {
    type: String,
    default: ''
  },
  summary: {
    type: String,
    default: ''
  },
  keyConcepts: [{ type: String }],
  codeSnippets: [{
    language: String,
    code: String,
    explanation: String
  }],
  practiceQuestions: [{
    question: String,
    answer: String
  }],
  curatedResources: [{
    title: String,
    url: String,
    type: { type: String, default: 'documentation' }
  }],
  isBookmarked: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('LearningTopic', learningTopicSchema);
