const express = require('express');
const router = express.Router();
const { runCode } = require('../controllers/compilerController');
const { requireAuth } = require('../middlewares/authMiddleware');

// Authenticated code execution route
router.post('/run', requireAuth, runCode);

module.exports = router;
