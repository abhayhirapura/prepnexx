const groqService = require('./groqService');

/**
 * Proxy mapping Gemini calls directly to Groq AI Service
 */
module.exports = {
  generateContentGemini: groqService.generateContentGroq,
  generateInterviewQuestionsBank: groqService.generateInterviewQuestionsBank,
  evaluateFullInterview: groqService.evaluateFullInterview,
  getCodingHint: groqService.getCodingHint,
  getCodeReview: groqService.getCodeReview
};
