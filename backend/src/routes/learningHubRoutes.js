const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  generateTopicStudyMaterial,
  getUserTopics,
  generateProjectIdea,
  getUserProjects
} = require('../controllers/learningHubController');

router.post('/topic/generate', requireAuth, generateTopicStudyMaterial);
router.get('/topics', requireAuth, getUserTopics);
router.post('/project/generate', requireAuth, generateProjectIdea);
router.get('/projects', requireAuth, getUserProjects);

module.exports = router;
