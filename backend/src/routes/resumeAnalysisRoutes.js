const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  analyzeResume,
  getAnalysisHistory,
  getAnalysisById
} = require('../controllers/resumeAnalysisController');

router.post('/analyze', requireAuth, analyzeResume);
router.get('/history', requireAuth, getAnalysisHistory);
router.get('/:id', requireAuth, getAnalysisById);

module.exports = router;
