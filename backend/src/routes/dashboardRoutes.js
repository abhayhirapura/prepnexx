const express = require('express');
const router = express.Router();
const { getDashboardMetrics } = require('../controllers/dashboardController');
const { requireAuth } = require('../middlewares/authMiddleware');

router.get('/', requireAuth, getDashboardMetrics);

module.exports = router;
