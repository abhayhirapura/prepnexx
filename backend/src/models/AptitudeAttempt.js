const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User', index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'AptitudeQuestion' },
  attemptId: { type: String, required: true },
  selectedOption: { type: String, required: true },
  correct: { type: Boolean, required: true }
}, { timestamps: true });

schema.index({ userId: 1, attemptId: 1 }, { unique: true });
module.exports = mongoose.model('AptitudeAttempt', schema);
