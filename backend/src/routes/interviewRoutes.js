const express = require('express');
const router = express.Router();
const {
  startInterview,
  answerQuestion,
  endInterview,
  getInterviewHistory,
  getInterviewDetails
} = require('../controllers/interviewController');
const { requireAuth } = require('../middlewares/authMiddleware');

router.use(requireAuth); // All routes require authentication

router.post('/start', startInterview);
router.post('/answer', answerQuestion);
router.post('/end', endInterview);
router.get('/history', getInterviewHistory);
router.get('/:id', getInterviewDetails);

module.exports = router;
