const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  generateRoadmap,
  getRoadmaps,
  toggleMilestone
} = require('../controllers/roadmapController');

router.post('/generate', requireAuth, generateRoadmap);
router.get('/', requireAuth, getRoadmaps);
router.post('/milestone/toggle', requireAuth, toggleMilestone);

module.exports = router;
