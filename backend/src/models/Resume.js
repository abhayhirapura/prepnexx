const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'My Technical Resume'
  },
  template: {
    type: String,
    enum: ['minimal', 'modern-single', 'swe-fresher', 'experienced-swe', 'full-stack'],
    default: 'minimal'
  },
  personalInfo: {
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    portfolio: { type: String, default: '' },
    targetRole: { type: String, default: 'Software Engineer' }
  },
  summary: {
    type: String,
    default: ''
  },
  skills: {
    languages: [{ type: String }],
    frameworks: [{ type: String }],
    tools: [{ type: String }],
    databases: [{ type: String }]
  },
  education: [{
    institution: String,
    degree: String,
    fieldOfStudy: String,
    startDate: String,
    endDate: String,
    gpa: String,
    location: String
  }],
  experience: [{
    company: String,
    position: String,
    startDate: String,
    endDate: String,
    location: String,
    bullets: [{ type: String }]
  }],
  projects: [{
    title: String,
    role: String,
    techStack: [{ type: String }],
    githubUrl: String,
    liveUrl: String,
    startDate: String,
    endDate: String,
    bullets: [{ type: String }]
  }],
  certifications: [{
    name: String,
    issuer: String,
    issueDate: String,
    credentialUrl: String
  }],
  customSections: [{
    heading: String,
    content: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
