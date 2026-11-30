const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  startSession,
  submitAnswerAndGetNextQuestion,
  completeSessionAndEvaluate
} = require('../controllers/voiceInterviewController');

router.post('/start', requireAuth, startSession);
router.post('/answer', requireAuth, submitAnswerAndGetNextQuestion);
router.post('/complete', requireAuth, completeSessionAndEvaluate);

module.exports = router;
