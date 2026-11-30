const mongoose = require('mongoose');

const companyPreparationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  logo: {
    type: String,
    default: ''
  },
  tier: {
    type: String,
    enum: ['Tier 1 Product', 'Tier 2 Product', 'Service-Based MNC', 'High Growth Startup'],
    default: 'Tier 1 Product'
  },
  overview: {
    type: String,
    required: true
  },
  hiringRounds: [{
    roundNumber: Number,
    title: String,
    focus: String,
    tips: String
  }],
  frequentlyAskedTopics: [{ type: String }],
  commonCodingPatterns: [{ type: String }],
  prepChecklist: [{
    task: String,
    category: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('CompanyPreparation', companyPreparationSchema);
