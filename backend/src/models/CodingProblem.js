const mongoose = require('mongoose');

const CodingProblemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  description: {
    type: String, // supports markdown
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true,
    index: true
  },
  constraints: {
    type: [String],
    default: []
  },
  examples: [{
    input: String,
    output: String,
    explanation: String
  }],
  hints: {
    type: [String],
    default: []
  },
  editorial: {
    type: String, // markdown editorial solutions
    default: ''
  },
  companyTags: {
    type: [String],
    default: [],
    index: true
  },
  topicTags: {
    type: [String],
    default: [],
    index: true
  },
  timeLimit: {
    type: Number,
    default: 2000 // default 2 seconds (in ms)
  },
  memoryLimit: {
    type: Number,
    default: 51200 // default 50 MB (in KB)
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CodingProblem', CodingProblemSchema);
