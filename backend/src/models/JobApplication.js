const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  companyName: {
    type: String,
    required: true
  },
  jobRole: {
    type: String,
    required: true
  },
  jobDescription: {
    type: String,
    default: ''
  },
  salary: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: 'Remote / Hybrid'
  },
  applicationLink: {
    type: String,
    default: ''
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  interviewDate: {
    type: Date
  },
  recruiterContact: {
    name: String,
    email: String,
    phone: String
  },
  notes: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: [
      'Saved',
      'Preparing',
      'Applied',
      'Assessment',
      'Shortlisted',
      'Interview Scheduled',
      'Interview Completed',
      'Technical Interview',
      'HR Interview',
      'Offer',
      'Offer Received',
      'Rejected',
      'Withdrawn',
      'Accepted'
    ],
    default: 'Applied'
  }
}, { timestamps: true });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);
