const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication
} = require('../controllers/jobApplicationController');

router.get('/', requireAuth, getApplications);
router.post('/', requireAuth, createApplication);
router.put('/:id', requireAuth, updateApplication);
router.delete('/:id', requireAuth, deleteApplication);

module.exports = router;
