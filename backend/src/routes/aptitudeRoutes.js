const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const { getQuestions, submitAnswer, getAttempts } = require('../controllers/aptitudeController');

router.get('/questions', requireAuth, getQuestions);
router.get('/attempts', requireAuth, getAttempts);
router.post('/attempts', requireAuth, submitAnswer);

module.exports = router;
