const mongoose = require('mongoose');

const aptitudeQuestionSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: [
      'Quantitative Aptitude',
      'Logical Reasoning',
      'Verbal Ability',
      'Data Interpretation',
      'Numerical Ability',
      'Analytical Reasoning',
      'Puzzles'
    ],
    required: true,
    index: true
  },
  topic: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  questionText: {
    type: String,
    required: true
  },
  options: [{
    text: String,
    optionKey: String // A, B, C, D
  }],
  correctAnswer: {
    type: String, // 'A', 'B', 'C', or 'D'
    required: true
  },
  explanation: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('AptitudeQuestion', aptitudeQuestionSchema);
