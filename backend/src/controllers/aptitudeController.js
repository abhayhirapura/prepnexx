const mongoose = require('mongoose');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const AptitudeAttempt = require('../models/AptitudeAttempt');

const getQuestions = async (req, res, next) => {
  try {
    const { category, topic, difficulty } = req.query;
    const limit = Math.max(1, Math.min(50, Number.parseInt(req.query.limit, 10) || 10));
    const page = Math.max(1, Math.min(1000, Number.parseInt(req.query.page, 10) || 1));
    const query = Object.fromEntries(Object.entries({ category, topic, difficulty })
      .filter(([, value]) => typeof value === 'string' && value && value !== 'All'));
    const topicQuery = query.category ? { category: query.category } : {};
    const [questions, total, topics] = await Promise.all([
      AptitudeQuestion.find(query).sort({ _id: 1 }).skip((page - 1) * limit)
        .limit(limit).select('-correctAnswer -explanation'),
      AptitudeQuestion.countDocuments(query),
      AptitudeQuestion.distinct('topic', topicQuery)
    ]);
    res.status(200).json({ success: true, questions, total, page, limit, topics: topics.sort() });
  } catch (error) {
    next(error);
  }
};

const submitAnswer = async (req, res, next) => {
  try {
    const { questionId, selectedOption, attemptId } = req.body;
    if (!mongoose.isObjectIdOrHexString(questionId) || typeof selectedOption !== 'string' ||
        typeof attemptId !== 'string' || !/^[a-f0-9-]{36}$/i.test(attemptId)) {
      return res.status(400).json({ message: 'A question, option, and attempt ID are required.' });
    }
    const question = await AptitudeQuestion.findById(questionId);
    if (!question) return res.status(404).json({ message: 'Question not found.' });
    if (!question.options.some(option => option.optionKey === selectedOption)) {
      return res.status(400).json({ message: 'Choose a valid answer option.' });
    }

    const owner = { userId: req.user._id, attemptId };
    const attempt = await AptitudeAttempt.findOneAndUpdate(owner, { $setOnInsert: {
      questionId, selectedOption, correct: question.correctAnswer === selectedOption
    } }, { upsert: true, new: true, runValidators: true });
    if (!attempt.questionId.equals(questionId) || attempt.selectedOption !== selectedOption) {
      return res.status(409).json({ message: 'This attempt has already been submitted.' });
    }
    res.json({ correct: attempt.correct, correctAnswer: question.correctAnswer, explanation: question.explanation });
  } catch (error) {
    next(error);
  }
};

const getAttempts = async (req, res, next) => {
  try {
    const [attempts, byTopic] = await Promise.all([
      AptitudeAttempt.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10)
        .select('questionId selectedOption correct createdAt').populate('questionId', 'questionText topic'),
      AptitudeAttempt.aggregate([
        { $match: { userId: req.user._id } },
        { $lookup: { from: AptitudeQuestion.collection.name, localField: 'questionId', foreignField: '_id', as: 'question' } },
        { $unwind: '$question' },
        { $group: { _id: '$question.topic', attempts: { $sum: 1 }, correct: { $sum: { $cond: ['$correct', 1, 0] } } } },
        { $match: { attempts: { $gte: 3 } } },
        { $project: { topic: '$_id', _id: 0, attempts: 1, accuracy: { $divide: ['$correct', '$attempts'] } } },
        { $match: { accuracy: { $lt: 0.6 } } },
        { $sort: { accuracy: 1, topic: 1 } },
        { $limit: 5 }
      ])
    ]);
    res.json({ attempts, weakTopics: byTopic });
  } catch (error) {
    next(error);
  }
};

module.exports = { getQuestions, submitAnswer, getAttempts };
