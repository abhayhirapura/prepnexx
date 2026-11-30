const mongoose = require('mongoose');

const item = new mongoose.Schema({
  title: String,
  url: String,
  topic: String,
  platform: String,
  difficulty: String,
  priority: String,
  notes: String,
  deadline: Date,
  solved: { type: Boolean, default: false },
  revision: { type: Boolean, default: false }
});
const sheet = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  items: { type: [item], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('DSASheet', sheet);
