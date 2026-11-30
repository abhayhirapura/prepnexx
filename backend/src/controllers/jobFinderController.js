const JobPosting = require('../models/JobPosting');
const Resume = require('../models/Resume');
const { getBoardJobs } = require('../services/jobBoardService');
const mongoose = require('mongoose');
const { generateGroqResponse } = require('../services/groqService');

const legacySampleUrls = [
  'https://careers.acme.com/jobs/frontend-dev',
  'https://lever.co/nexus/sde-backend',
  'https://veritas-ai.ashbyhq.com/full-stack-intern',
  'https://cloudstream.io/careers/sre'
];
const activeJobs = { verifiedActive: true, applicationUrl: { $nin: legacySampleUrls } };

/**
 * 1. Search Real Job Postings with Filtering
 */
const searchJobs = async (req, res, next) => {
  try {
    const { title, location, workplaceType, experienceLevel } = req.query;
    const page = Math.max(1, Math.min(100, Number.parseInt(req.query.page, 10) || 1));
    const contains = (value, filter) => typeof filter !== 'string' || !filter.trim() ||
      filter === 'All' || (value || '').toLowerCase().includes(filter.trim().toLowerCase());
    const [stored, boards] = await Promise.all([
      JobPosting.find(activeJobs).sort({ postedDate: -1 }).limit(500).lean(),
      getBoardJobs()
    ]);
    if (!stored.length && ((!boards.configured) || (boards.failed && !boards.jobs.length))) {
      return res.status(503).json({ message: boards.configured
        ? 'Configured job boards are temporarily unavailable.'
        : 'No live job boards are configured.' });
    }

    const unique = new Map([...stored, ...boards.jobs].map(job => [job.applicationUrl, job]));
    const matching = [...unique.values()].filter(job =>
      contains([job.title, job.company, ...job.requiredSkills].join(' '), title) &&
      contains(job.location, location) && contains(job.workplaceType, workplaceType) &&
      contains(job.experienceLevel, experienceLevel)
    );
    res.status(200).json({
      success: true, count: matching.length, page, pageSize: 30,
      unavailableBoards: boards.failed, jobs: matching.slice((page - 1) * 30, page * 30)
    });

  } catch (error) {
    next(error);
  }
};

/**
 * 2. AI Resume-Based Job Match & Skill Gap Diagnostics
 */
const matchJobWithResume = async (req, res, next) => {
  try {
    const { jobId, resumeText } = req.body;
    let job;
    if (typeof jobId === 'string' && jobId.startsWith('greenhouse:')) {
      const boards = await getBoardJobs();
      job = boards.jobs.find(candidate => candidate._id === jobId);
    } else if (mongoose.isObjectIdOrHexString(jobId)) {
      job = await JobPosting.findOne({ ...activeJobs, _id: jobId });
    }
    if (!job) return res.status(404).json({ message: 'Job not found' });

    let userResumeText = resumeText;
    if (!userResumeText) {
      // Find user's latest saved resume
      const savedResume = await Resume.findOne({ userId: req.user._id }).sort({ updatedAt: -1 });
      if (savedResume) {
        userResumeText = `${savedResume.summary}\nSkills: ${JSON.stringify(savedResume.skills)}\nExperience: ${JSON.stringify(savedResume.experience)}`;
      }
    }

    if (!userResumeText || userResumeText.trim().length === 0) {
      return res.status(400).json({ 
        message: 'No resume provided or found on profile. Upload or paste resume to run matching.' 
      });
    }

    const prompt = `You are an expert Technical Recruiter.
Compare this candidate's resume with the target job opening:
Job Title: ${job.title} at ${job.company}
Job Requirements: ${job.requiredSkills.join(', ')}
Job Description: ${job.description}

Candidate Resume Details:
"""
${userResumeText.slice(0, 2500)}
"""

Provide an honest, explainable match breakdown in strict JSON:
{
  "matchScore": number (0-100),
  "matchingSkills": ["skill 1", "skill 2"],
  "missingSkills": ["skill 3", "skill 4"],
  "tailoringTips": ["Actionable tip 1", "Actionable tip 2"],
  "coverLetterSnippet": "A compelling 3-sentence intro paragraph tailored specifically to this job role."
}`;

    const response = await generateGroqResponse(prompt);
    let match;
    try {
      match = JSON.parse(response.replace(/```json|```/g, '').trim());
    } catch {
      return res.status(502).json({ message: 'Groq returned an unreadable match. Try again.' });
    }
    if (!Number.isFinite(match?.matchScore) || match.matchScore < 0 || match.matchScore > 100 ||
        !['matchingSkills', 'missingSkills', 'tailoringTips'].every(key =>
          Array.isArray(match[key]) && match[key].every(item => typeof item === 'string'))) {
      return res.status(502).json({ message: 'Groq returned an incomplete match. Try again.' });
    }
    res.status(200).json({ success: true, match, job });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchJobs,
  matchJobWithResume
};
