const mongoose = require('mongoose');

const peerSessionSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  participants: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['interviewer', 'candidate', 'peer'], default: 'peer' },
    joinedAt: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['waiting', 'active', 'ended'],
    default: 'waiting'
  },
  interviewTopic: {
    type: String,
    default: 'Full Stack & DSA'
  },
  codeContent: {
    type: String,
    default: '// Collaborative Code Room\n// Start writing code together in real-time\n\nfunction solution() {\n  console.log("PrepNexx Peer Session Initialized");\n}\n'
  },
  codeLanguage: {
    type: String,
    default: 'javascript'
  },
  messages: [{
    senderId: String,
    senderName: String,
    text: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('PeerSession', peerSessionSchema);
