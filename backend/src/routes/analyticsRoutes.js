const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const { getDeveloperAnalytics } = require('../controllers/analyticsController');

router.get('/developer-stats', requireAuth, getDeveloperAnalytics);

module.exports = router;
