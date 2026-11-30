const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const { getCompanies, getCompanyByName } = require('../controllers/companyPrepController');

router.get('/', requireAuth, getCompanies);
router.get('/:name', requireAuth, getCompanyByName);

module.exports = router;
