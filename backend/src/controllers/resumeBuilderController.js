const { isObjectIdOrHexString } = require('mongoose');
const Resume = require('../models/Resume');
const { generateGroqResponse } = require('../services/groqService');

/**
 * Get all resumes for current user
 */
const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, resumes });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single resume by ID
 */
const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    res.status(200).json({ success: true, resume });
  } catch (error) {
    next(error);
  }
};

/**
 * Create or save new resume
 */
const saveResume = async (req, res, next) => {
  try {
    const { id } = req.body;
    const mutable = ['title', 'template', 'personalInfo', 'summary', 'skills', 'education',
      'experience', 'projects', 'certifications', 'customSections'];
    const data = Object.fromEntries(mutable.filter(path => Object.hasOwn(req.body, path))
      .map(path => [path, req.body[path]]));
    if (id && !isObjectIdOrHexString(id)) return res.status(400).json({ message: 'Invalid resume ID' });
    let resume;

    if (id) {
      resume = await Resume.findOneAndUpdate(
        { _id: id, userId: req.user._id },
        { $set: data },
        { new: true, runValidators: true }
      );
    } else {
      resume = await Resume.create({
        ...data,
        userId: req.user._id
      });
    }

    if (!resume) return res.status(404).json({ message: "Resume not found" });
    res.status(200).json({ success: true, resume });
  } catch (error) {
    next(error);
  }
};

/**
 * AI Bullet Point / Summary Enhancement
 */
const aiImproveBullet = async (req, res, next) => {
  try {
    const { rawText, targetRole, type } = req.body;

    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ message: 'Input text is required for AI enhancement.' });
    }

    const prompt = `You are a professional Executive Resume Writer and Technical Recruiter.
Role targeted: ${targetRole || 'Software Engineer'}.
Task: Enhance the following ${type || 'bullet point'} using strong active action verbs, concise technical wording, and quantifiable impact (XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]").
Do NOT invent fake companies or imaginary certifications. Improve the phrasing grounded in the user's provided input.

Input: "${rawText}"

Provide strictly 2 improved alternative versions formatted as a JSON array of strings:
["Version 1", "Version 2"]`;

    let suggestions = [
      rawText,
      `Spearheaded the development of core application modules, improving code maintainability and test coverage.`
    ];

    try {
      const response = await generateGroqResponse(prompt);
      const parsed = JSON.parse(response);
      if (Array.isArray(parsed) && parsed.length > 0) {
        suggestions = parsed;
      }
    } catch (e) {
      console.warn('Groq resume bullet fallback:', e.message);
    }

    res.status(200).json({ success: true, suggestions });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete Resume
 */
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    res.status(200).json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResumes,
  getResumeById,
  saveResume,
  aiImproveBullet,
  deleteResume
};
