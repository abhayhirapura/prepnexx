const { isObjectIdOrHexString } = require('mongoose');
const MockInterview = require('../models/MockInterview');
const geminiService = require('../services/geminiService');

/**
 * 1. Start a New Mock Interview
 */
const startInterview = async (req, res, next) => {
  try {
    const { type, difficulty, length } = req.body;
    const userId = req.user._id;

    if (typeof type !== 'string' || !type.trim() || type.length > 100 || !['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      return res.status(400).json({ message: 'Type and difficulty are required.' });
    }

    const sessionLength = Number(length ?? 6);
    if (!Number.isInteger(sessionLength) || sessionLength < 2 || sessionLength > 20) {
      return res.status(400).json({ message: 'Choose between 2 and 20 questions.' });
    }

    // Pre-generate the sequence of MCQ & Subjective questions
    const generatedQuestions = await geminiService.generateInterviewQuestionsBank(type, difficulty, sessionLength);

    if (!generatedQuestions || generatedQuestions.length === 0) {
      return res.status(500).json({ message: 'Failed to generate interview questions.' });
    }

    const firstQ = generatedQuestions[0];

    const interview = await MockInterview.create({
      userId,
      type,
      difficulty,
      status: 'In Progress',
      questions: generatedQuestions,
      transcript: [{ role: 'assistant', text: firstQ.questionText }]
    });

    res.status(201).json({
      interviewId: interview._id,
      questionText: firstQ.questionText,
      questionType: firstQ.questionType,
      options: firstQ.options || [],
      timer: firstQ.questionType === 'MCQ' ? 30 : 90,
      currentQuestion: 1,
      totalQuestions: generatedQuestions.length,
      overallTimer: 5400 // 90 minutes in seconds
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Submit Answer & Get Next Question
 */
const answerQuestion = async (req, res, next) => {
  try {
    const { interviewId, answer } = req.body;

    if (!isObjectIdOrHexString(interviewId)) return res.status(400).json({ message: 'Invalid interview ID.' });
    const interview = await MockInterview.findOne({ _id: interviewId, userId: req.user._id });
    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found.' });
    }

    if (interview.status === 'Completed') {
      return res.status(400).json({ message: 'Interview is already completed.' });
    }

    const currentIndex = interview.transcript.filter(t => t.role === 'user').length;
    if (currentIndex >= interview.questions.length) {
      return res.status(400).json({ message: 'All questions have already been answered.' });
    }

    const currentQuestionItem = interview.questions[currentIndex];

    // Append user's answer to transcript
    interview.transcript.push({ role: 'user', text: answer });

    // Save user response to questions array
    currentQuestionItem.userAnswer = answer;

    // Immediately grade MCQ questions
    const ansClean = (answer || '').trim();
    const isSkipped = !ansClean || ansClean.startsWith('(Skipped') || ansClean.startsWith('(No response') || ansClean === '(No response - time limit exceeded)';
    
    if (currentQuestionItem.questionType === 'MCQ') {
      if (isSkipped) {
        currentQuestionItem.score = 0;
        currentQuestionItem.evaluationText = "Skipped multiple-choice question.";
      } else {
        const userChoice = ansClean.charAt(0).toUpperCase();
        const correctChoice = (currentQuestionItem.correctAnswer || '').charAt(0).toUpperCase();
        if (userChoice === correctChoice) {
          currentQuestionItem.score = 100;
          currentQuestionItem.evaluationText = "Correct option chosen.";
        } else {
          currentQuestionItem.score = 0;
          currentQuestionItem.evaluationText = `Incorrect option chosen. Correct was ${correctChoice}.`;
        }
      }
    } else {
      // Subjective Pre-evaluation Filter (anti-inflation)
      const isGibberish = !isSkipped && (ansClean.length < 5 || ansClean.toLowerCase() === 'abc');
      if (isSkipped) {
        currentQuestionItem.score = 0;
        currentQuestionItem.evaluationText = "Skipped subjective question.";
      } else if (isGibberish) {
        currentQuestionItem.score = 0;
        currentQuestionItem.evaluationText = "Incomplete response. Provided text is too short or gibberish.";
      }
    }

    const nextIndex = currentIndex + 1;

    // Check if this was the last question
    if (nextIndex >= interview.questions.length) {
      const wrapUpMsg = "Thank you! You have answered all questions. Click 'Process Final Report' to compile your scorecard.";
      interview.transcript.push({ role: 'assistant', text: wrapUpMsg });
      await interview.save();

      return res.status(200).json({
        finished: true,
        nextQuestion: wrapUpMsg,
        updatedProgress: nextIndex,
        remainingQuestions: 0
      });
    }

    const nextQuestionItem = interview.questions[nextIndex];
    interview.transcript.push({ role: 'assistant', text: nextQuestionItem.questionText });
    await interview.save();

    res.status(200).json({
      finished: false,
      nextQuestion: nextQuestionItem.questionText,
      questionType: nextQuestionItem.questionType,
      options: nextQuestionItem.options || [],
      timer: nextQuestionItem.questionType === 'MCQ' ? 30 : 90,
      updatedProgress: nextIndex + 1,
      remainingQuestions: interview.questions.length - nextIndex
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. End Interview & Compile Final Report
 */
const endInterview = async (req, res, next) => {
  try {
    const { interviewId } = req.body;

    if (!isObjectIdOrHexString(interviewId)) return res.status(400).json({ message: 'Invalid interview ID.' });
    const interview = await MockInterview.findOne({ _id: interviewId, userId: req.user._id });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' });
    }

    if (interview.status === 'Completed') {
      return res.status(200).json(interview);
    }

    // Run final dynamic evaluation
    const report = await geminiService.evaluateFullInterview(interview);

    // Save questions with updated scores & evaluations
    interview.questions = report.questions;

    // Save scoring breakdown
    interview.status = 'Completed';
    interview.overallScore = report.overallScore;
    interview.communicationScore = report.communicationScore;
    interview.technicalScore = report.technicalScore;
    interview.grammarScore = report.grammarScore;
    interview.confidenceScore = report.confidenceScore;
    interview.accuracyScore = report.accuracyScore;
    interview.timeManagementScore = report.timeManagementScore;

    // Save recommendations
    interview.strengths = report.strengths;
    interview.weaknesses = report.weaknesses;
    interview.suggestions = report.suggestions;
    interview.completedAt = new Date();

    await interview.save();
    res.status(200).json(interview);
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Get Interview History
 */
const getInterviewHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const history = await MockInterview.find({ userId })
      .sort({ createdAt: -1 })
      .select('type difficulty status overallScore createdAt');
    res.status(200).json(history);
  } catch (error) {
    next(error);
  }
};

/**
 * 5. Get Interview Details
 */
const getInterviewDetails = async (req, res, next) => {
  try {
    const interview = await MockInterview.findOne({ _id: req.params.id, userId: req.user._id });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' });
    }
    const result = interview.toObject();
    if (result.status !== 'Completed') {
      result.questions = result.questions.map(({ correctAnswer, evaluationText, score, ...question }) => question);
    }
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startInterview,
  answerQuestion,
  endInterview,
  getInterviewHistory,
  getInterviewDetails
};
