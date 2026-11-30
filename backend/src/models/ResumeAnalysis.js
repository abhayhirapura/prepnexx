const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'txt'],
    default: 'pdf'
  },
  targetRole: {
    type: String,
    default: 'Software Engineer'
  },
  targetJobDescription: {
    type: String,
    default: ''
  },
  atsScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  structureAnalysis: {
    hasContactInfo: Boolean,
    hasSummary: Boolean,
    hasExperience: Boolean,
    hasEducation: Boolean,
    hasSkills: Boolean,
    hasProjects: Boolean
  },
  skillsFound: [{ type: String }],
  missingSkills: [{ type: String }],
  grammarSuggestions: [{ type: String }],
  formattingSuggestions: [{ type: String }],
  projectImprovements: [{ type: String }],
  recommendations: [{ type: String }],
  rawTextPreview: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
