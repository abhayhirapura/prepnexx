const mongoose = require('mongoose');

const ExampleSchema = new mongoose.Schema({
  input: { type: String, default: '' },
  output: { type: String, default: '' },
  explanation: { type: String, default: '' }
}, { _id: false });

const TestCaseSchema = new mongoose.Schema({
  input: { type: String, default: '' },
  output: { type: String, default: '' }
}, { _id: false });

const QuestionSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
    index: true
  },
  topic: {
    type: String,
    required: true,
    index: true
  },
  subtopic: {
    type: String,
    default: '',
    index: true
  },
  question: {
    type: String,
    required: true
  },
  questionType: {
    type: String,
    enum: ['MCQ', 'Coding', 'True/False', 'Short Answer', 'Interview Question'],
    required: true,
    index: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true,
    index: true
  },
  options: {
    type: [String],
    default: []
  },
  correctAnswer: {
    type: String,
    default: ''
  },
  explanation: {
    type: String,
    default: ''
  },
  marks: {
    type: Number,
    default: 1
  },
  source: {
    type: String,
    default: ''
  },
  tags: {
    type: [String],
    default: []
  },
  company: {
    type: String,
    default: '',
    index: true
  },
  year: {
    type: String,
    default: '',
    index: true
  },
  // Specific fields for Coding questions
  problemStatement: { type: String, default: '' },
  input: { type: String, default: '' },
  output: { type: String, default: '' },
  constraints: { type: String, default: '' },
  examples: [ExampleSchema],
  expectedSolution: { type: String, default: '' },
  testCases: [TestCaseSchema],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Question', QuestionSchema);
