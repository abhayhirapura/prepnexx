const { isObjectIdOrHexString } = require('mongoose');
const MentorConversation = require('../models/MentorConversation');
const { generateGroqResponse } = require('../services/groqService');

const getConversations = async (req, res, next) => {
  try {
    const list = await MentorConversation.find({ userId: req.user._id })
      .select('title createdAt updatedAt')
      .sort({ updatedAt: -1 });
    res.status(200).json({ success: true, conversations: list });
  } catch (error) {
    next(error);
  }
};

const getConversationById = async (req, res, next) => {
  try {
    const conversation = await MentorConversation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.status(200).json({ success: true, conversation });
  } catch (error) {
    next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, messageText } = req.body;
    if (!messageText || !messageText.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    let conversation;
    if (conversationId) {
      if (!isObjectIdOrHexString(conversationId)) return res.status(400).json({ message: 'Invalid conversation ID.' });
      conversation = await MentorConversation.findOne({ _id: conversationId, userId: req.user._id });
    }

    if (!conversation) {
      conversation = await MentorConversation.create({
        userId: req.user._id,
        title: messageText.slice(0, 35) + '...',
        messages: []
      });
    }

    conversation.messages.push({
      sender: 'user',
      text: messageText,
      timestamp: new Date()
    });

    const context = conversation.messages.slice(-6).map(m => `${m.sender === 'user' ? 'Student' : 'Mentor'}: ${m.text}`).join('\n');

    const prompt = `You are NexxMentor, a world-class senior AI software engineer and career mentor.
Assist the student with their technical doubt, DSA problem, career trajectory, or coding challenge.
Provide clean, concise answers with Markdown formatting and syntax-highlighted code blocks where applicable.

Conversation History:
${context}

Provide your mentor response:`;

    let reply = "I'm here to help you grow as a software engineer. Let's break down this problem step by step.";
    try {
      reply = await generateGroqResponse(prompt);
    } catch (err) {
      console.warn('Groq mentor fallback triggered:', err.message);
    }

    conversation.messages.push({
      sender: 'mentor',
      text: reply,
      timestamp: new Date()
    });

    await conversation.save();

    res.status(200).json({ success: true, conversationId: conversation._id, reply, conversation });
  } catch (error) {
    next(error);
  }
};

const deleteConversation = async (req, res, next) => {
  try {
    const conversation = await MentorConversation.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.status(200).json({ success: true, message: 'Conversation deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  getConversationById,
  sendMessage,
  deleteConversation
};
