const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getQuestionById,
  getQuestionTaxonomy,
  createQuestion,
  deleteQuestion
} = require('../controllers/questionController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');

router.get('/', getQuestions);
router.get('/taxonomy', getQuestionTaxonomy);
router.get('/:id', getQuestionById);

// Admin Question management
router.post('/', requireAuth, requireRole('admin'), createQuestion);
router.delete('/:id', requireAuth, requireRole('admin'), deleteQuestion);

module.exports = router;
