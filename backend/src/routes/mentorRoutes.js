const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const {
  getConversations,
  getConversationById,
  sendMessage,
  deleteConversation
} = require('../controllers/mentorController');

router.get('/conversations', requireAuth, getConversations);
router.get('/conversations/:id', requireAuth, getConversationById);
router.post('/message', requireAuth, sendMessage);
router.delete('/conversations/:id', requireAuth, deleteConversation);

module.exports = router;
