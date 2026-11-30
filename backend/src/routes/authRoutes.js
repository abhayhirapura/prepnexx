const express = require('express');
const router = express.Router();
const { syncProfile, getProfile, updateProfile, assignRole } = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');

router.post('/sync', requireAuth, syncProfile);
router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, updateProfile);
router.post('/assign-role', requireAuth, requireAdmin, assignRole);

module.exports = router;
