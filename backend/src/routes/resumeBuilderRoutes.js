const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  getResumes,
  getResumeById,
  saveResume,
  aiImproveBullet,
  deleteResume
} = require('../controllers/resumeBuilderController');

router.get('/', requireAuth, getResumes);
router.get('/:id', requireAuth, getResumeById);
router.post('/save', requireAuth, saveResume);
router.post('/ai-improve', requireAuth, aiImproveBullet);
router.delete('/:id', requireAuth, deleteResume);

module.exports = router;
