const ResumeAnalysis = require('../models/ResumeAnalysis');
const { generateGroqResponse } = require('../services/groqService');

/**
 * Heuristic ATS & Content Analyzer with Groq AI Enhancement
 */
const analyzeResume = async (req, res, next) => {
  try {
    const { resumeText, fileName, targetRole, targetJobDescription } = req.body;

    if (typeof resumeText !== "string" || resumeText.trim().length < 50 || resumeText.length > 200000) {
      return res.status(400).json({ message: 'Resume text must contain between 50 and 200,000 characters.' });
    }

    if ([[fileName, 255], [targetRole, 160], [targetJobDescription, 15000]].some(([value, maximum]) =>
      value !== undefined && (typeof value !== 'string' || value.length > maximum))) {
      return res.status(400).json({ message: 'Invalid resume metadata.' });
    }

    const cleanText = resumeText.trim();
    const role = targetRole || 'Software Engineer';

    // 1. Structural Checks
    const lower = cleanText.toLowerCase();
    const structureAnalysis = {
      hasContactInfo: /(@|github|linkedin|phone|email|\.com)/i.test(cleanText),
      hasSummary: /(summary|objective|about|profile)/i.test(cleanText),
      hasExperience: /(experience|employment|work history|internship)/i.test(cleanText),
      hasEducation: /(education|university|college|bachelor|master|b\.tech|degree)/i.test(cleanText),
      hasSkills: /(skills|technologies|proficiencies|stack)/i.test(cleanText),
      hasProjects: /(projects|portfolio|personal projects|applications)/i.test(cleanText)
    };

    // Calculate baseline heuristic ATS score
    let score = 50;
    if (structureAnalysis.hasContactInfo) score += 8;
    if (structureAnalysis.hasSummary) score += 7;
    if (structureAnalysis.hasExperience) score += 12;
    if (structureAnalysis.hasEducation) score += 8;
    if (structureAnalysis.hasSkills) score += 10;
    if (structureAnalysis.hasProjects) score += 5;
    score = Math.min(100, Math.max(20, score));

    // 2. Groq AI analysis for in-depth insights
    const prompt = `You are a Senior Technical Recruiter and ATS Expert.
Analyze the following resume for the target role: "${role}".
${targetJobDescription ? `Target Job Description: "${targetJobDescription}"` : ''}

Resume Content:
"""
${cleanText.slice(0, 3000)}
"""

Respond in strict JSON with the following structure:
{
  "skillsFound": ["string"],
  "missingSkills": ["string"],
  "grammarSuggestions": ["string"],
  "formattingSuggestions": ["string"],
  "projectImprovements": ["string"],
  "recommendations": ["string"],
  "estimatedScoreModifier": number // between -15 and +15 based on phrasing/impact
}`;

    let aiInsights = {
      skillsFound: ['JavaScript', 'React', 'Problem Solving'],
      missingSkills: ['Cloud deployment (AWS/Docker)', 'Unit Testing', 'CI/CD'],
      grammarSuggestions: ['Use active voice action verbs (e.g., "Architected", "Engineered" instead of "Worked on")'],
      formattingSuggestions: ['Ensure consistent date formatting (e.g. Month Year - Month Year) across all entries'],
      projectImprovements: ['Quantify outcomes with metrics (e.g., "Improved query latency by 35% using indexing")'],
      recommendations: ['Add link to active GitHub profile with pinned repositories demonstrating code quality.'],
      estimatedScoreModifier: 0
    };

    try {
      const response = await generateGroqResponse(prompt);
      const parsed = JSON.parse(response);
      aiInsights = { ...aiInsights, ...parsed };
    } catch (err) {
      console.warn('Groq analysis fallback triggered:', err.message);
    }

    const finalAtsScore = Math.min(100, Math.max(15, score + (aiInsights.estimatedScoreModifier || 0)));

    const record = await ResumeAnalysis.create({
      userId: req.user._id,
      fileName: fileName || 'Uploaded_Resume.pdf',
      fileType: fileName?.endsWith('.docx') ? 'docx' : 'pdf',
      targetRole: role,
      targetJobDescription: targetJobDescription || '',
      atsScore: finalAtsScore,
      structureAnalysis,
      skillsFound: aiInsights.skillsFound || [],
      missingSkills: aiInsights.missingSkills || [],
      grammarSuggestions: aiInsights.grammarSuggestions || [],
      formattingSuggestions: aiInsights.formattingSuggestions || [],
      projectImprovements: aiInsights.projectImprovements || [],
      recommendations: aiInsights.recommendations || [],
      rawTextPreview: cleanText.slice(0, 500)
    });

    res.status(201).json({ success: true, analysis: record });
  } catch (error) {
    next(error);
  }
};

const getAnalysisHistory = async (req, res, next) => {
  try {
    const history = await ResumeAnalysis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.status(200).json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

const getAnalysisById = async (req, res, next) => {
  try {
    const record = await ResumeAnalysis.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) return res.status(404).json({ message: 'Analysis not found' });
    res.status(200).json({ success: true, analysis: record });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeResume,
  getAnalysisHistory,
  getAnalysisById
};
