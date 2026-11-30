const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const { searchJobs, matchJobWithResume } = require('../controllers/jobFinderController');

router.get('/search', requireAuth, searchJobs);
router.post('/match', requireAuth, matchJobWithResume);

module.exports = router;
