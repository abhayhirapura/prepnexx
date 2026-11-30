const express = require('express');
const router = express.Router();
const {
  getProblems,
  getProblemBySlug,
  runCode,
  getAiHint,
  getAiReview,
  createProblem
} = require('../controllers/problemController');
const {
  submitSolution,
  getSubmissionsForProblem
} = require('../controllers/submissionController');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');

// Public / Authenticated Problem Routes
router.get('/', getProblems);
router.get('/:slug', getProblemBySlug);
router.post('/run', requireAuth, runCode);
router.post('/hint', requireAuth, getAiHint);
router.post('/review', requireAuth, getAiReview);
router.post('/:slug/submit', requireAuth, submitSolution);
router.get('/:slug/submissions', requireAuth, getSubmissionsForProblem);

// Admin Coding Problem Routes
router.post('/', requireAuth, requireAdmin, createProblem);

module.exports = router;
