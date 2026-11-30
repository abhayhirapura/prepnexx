const mongoose = require('mongoose');

const mentorConversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'New Mentorship Discussion'
  },
  messages: [{
    sender: {
      type: String,
      enum: ['user', 'mentor'],
      required: true
    },
    text: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('MentorConversation', mentorConversationSchema);
