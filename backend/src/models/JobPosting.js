const mongoose = require('mongoose');

const jobPostingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    index: true
  },
  company: {
    type: String,
    required: true,
    index: true
  },
  location: {
    type: String,
    default: 'Remote'
  },
  workplaceType: {
    type: String,
    enum: ['Remote', 'Hybrid', 'Onsite'],
    default: 'Remote'
  },
  experienceLevel: {
    type: String,
    enum: ['Fresher', 'Junior', 'Mid', 'Senior'],
    default: 'Fresher'
  },
  requiredSkills: [{ type: String }],
  salary: {
    type: String,
    default: 'Competitive'
  },
  description: {
    type: String,
    required: true
  },
  applicationUrl: {
    type: String,
    required: true
  },
  sourcePlatform: {
    type: String,
    default: 'Company Careers'
  },
  verifiedActive: {
    type: Boolean,
    default: true
  },
  postedDate: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('JobPosting', jobPostingSchema);
