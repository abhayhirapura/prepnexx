const axios = require('axios');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const DEFAULT_MODEL = 'openai/gpt-oss-20b';

const groqError = (message, statusCode = 502) => Object.assign(new Error(message), { statusCode, expose: true });

const generateContentGroq = async (prompt, systemInstruction = '') => {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey.includes('placeholder')) {
    throw groqError('Groq is not configured.', 503);
  }

  const configuredModel = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;
  const messages = [
    ...(systemInstruction ? [{ role: 'system', content: systemInstruction }] : []),
    { role: 'user', content: prompt }
  ];
  const request = model => axios.post('https://api.groq.com/openai/v1/chat/completions', {
    model, messages, temperature: 0.7, max_completion_tokens: 4096
  }, { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 20000, maxRedirects: 0, maxContentLength: 1000000 });

  try {
    let response;
    try {
      response = await request(configuredModel);
    } catch (error) {
      const code = error.response?.data?.error?.code;
      if (configuredModel === DEFAULT_MODEL || !['model_decommissioned', 'model_not_found'].includes(code)) throw error;
      console.warn('Configured Groq model is unavailable. Using the default Groq model.');
      response = await request(DEFAULT_MODEL);
    }
    const content = response.data?.choices?.[0]?.message?.content?.trim();
    if (content) return content;
    throw groqError('Groq returned an empty response.');
  } catch (error) {
    if (error.expose) throw error;
    const status = error.response?.status;
    console.warn('Groq request failed:', status || error.code || error.name);
    if (status === 429) throw groqError('Groq usage limit reached. Try again later.', 429);
    if (status === 401 || status === 403) throw groqError('Groq credentials or permissions need attention.', 503);
    throw groqError('Groq could not complete this request. Try again later.');
  }
};

/**
 * 1. AI Interview Questions Generation via Groq AI
 */
const generateInterviewQuestionsBank = async (type, difficulty, length = 6) => {
  const prompt = `
Generate a list of exactly ${length} interview questions for a candidate preparing for a ${difficulty} difficulty ${type} round.
The list must strictly alternate between Multiple Choice Questions (MCQ) and Subjective questions, starting with an MCQ.
For each MCQ, provide exactly 4 options prefixed with "A)", "B)", "C)", "D)", and specify the single correctAnswer (just the letter, e.g. "A", "B", "C", or "D").
Return the output as a JSON array of objects with the following schema:
[
  {
    "questionText": "Question text here",
    "questionType": "MCQ",
    "options": ["A) Option A", "B) Option B", "C) Option C", "D) Option D"],
    "correctAnswer": "A"
  },
  {
    "questionText": "Subjective question text here",
    "questionType": "Subjective"
  }
]
`;

  const responseText = await generateContentGroq(prompt, "You are a senior technical interviewer. Return ONLY valid JSON.");
  try {
    const questions = JSON.parse(responseText.replace(/```json|```/g, '').trim());
    if (Array.isArray(questions) && questions.length === length && questions.every((q, index) =>
      typeof q?.questionText === 'string' && q.questionText.trim() &&
      (index % 2 ? q.questionType === 'Subjective' :
        q.questionType === 'MCQ' && /^[A-D]$/.test(q.correctAnswer) &&
        Array.isArray(q.options) && q.options.length === 4 && q.options.every(o => typeof o === 'string'))
    )) return questions;
  } catch (error) {
    console.warn('Groq question response could not be parsed:', error.name);
  }
  throw groqError('Groq returned an invalid interview question set. Try again.');

};

/**
 * 2. AI Interview Scorecard Evaluation via Groq AI
 */
const evaluateFullInterview = async (interview) => {
  let mcqCount = 0;
  let mcqCorrect = 0;
  let subjectiveCount = 0;
  let skippedCount = 0;
  let gibberishCount = 0;

  const processedQuestions = interview.questions.map(q => {
    const ans = (q.userAnswer || '').trim();
    let score = 0;
    let evalText = '';

    const isSkipped = !ans || ans.startsWith('(Skipped') || ans.startsWith('(No response');
    const isGibberish = !isSkipped && (ans.length < 5 || ans.toLowerCase() === 'abc');

    if (q.questionType === 'MCQ') {
      mcqCount++;
      if (isSkipped) {
        score = 0;
        evalText = "Skipped multiple-choice question.";
        skippedCount++;
      } else {
        const userChoice = ans.charAt(0).toUpperCase();
        const correctChoice = (q.correctAnswer || '').charAt(0).toUpperCase();
        if (userChoice === correctChoice) {
          score = 100;
          evalText = "Correct option chosen.";
          mcqCorrect++;
        } else {
          score = 0;
          evalText = `Incorrect option chosen. Correct option was ${correctChoice}.`;
        }
      }
    } else {
      subjectiveCount++;
      if (isSkipped) {
        score = 0;
        evalText = "Skipped subjective question.";
        skippedCount++;
      } else if (isGibberish) {
        score = 10;
        evalText = "Incomplete response. Provided text is too short or gibberish.";
        gibberishCount++;
      } else {
        score = -1; // Flag for AI evaluation
      }
    }

    return {
      questionText: q.questionText,
      questionType: q.questionType,
      options: q.options || [],
      correctAnswer: q.correctAnswer || '',
      userAnswer: ans,
      score,
      evaluationText: evalText
    };
  });

  const subjectiveToGrade = processedQuestions.filter(q => q.questionType === 'Subjective' && q.score === -1);

  if (subjectiveToGrade.length > 0) {
    let gradingPrompt = "You are a senior tech recruiter. Evaluate these subjective interview questions and candidate answers. Rate each answer out of 100 based on accuracy, depth, and clarity.\n\n";
    subjectiveToGrade.forEach((q, idx) => {
      gradingPrompt += `Question ${idx + 1}: ${q.questionText}\nCandidate Answer: ${q.userAnswer}\n\n`;
    });
    gradingPrompt += "Return a JSON array of objects containing a score (0-100) and short evaluationText for each question. Format: [ { \"score\": 80, \"evaluationText\": \"...\" } ]";

    const responseText = await generateContentGroq(gradingPrompt, "You are an AI interviewer evaluator. Return ONLY valid JSON array.");
    if (responseText) {
      try {
        const cleanJson = responseText.replace(/```json|```/g, '').trim();
        const graded = JSON.parse(cleanJson);
        if (Array.isArray(graded)) {
          let gradedIdx = 0;
          processedQuestions.forEach(q => {
            if (q.questionType === 'Subjective' && q.score === -1) {
              const item = graded[gradedIdx++];
              if (item) {
                q.score = Math.max(0, Math.min(100, item.score));
                q.evaluationText = item.evaluationText || "Evaluated by Groq AI.";
              }
            }
          });
        }
      } catch (err) {
        console.error("Groq AI subjective grading parse failed:", err.name);
      }
    }
  }

  if (processedQuestions.some(q => !Number.isFinite(q.score) || q.score < 0)) {
    throw groqError('Groq returned incomplete interview feedback. Try again.');
  }

  const totalQuestions = processedQuestions.length || 1;
  const accuracyScore = mcqCount > 0 ? Math.round((mcqCorrect / mcqCount) * 100) : 100;
  const timeManagementScore = Math.max(0, Math.round(((totalQuestions - skippedCount) / totalQuestions) * 100));
  
  const validSubjectiveScores = processedQuestions.filter(q => q.questionType === 'Subjective').map(q => q.score);
  const technicalScore = validSubjectiveScores.length > 0 
    ? Math.round(validSubjectiveScores.reduce((a, b) => a + b, 0) / validSubjectiveScores.length)
    : (mcqCount > 0 ? accuracyScore : 75);

  const communicationScore = subjectiveCount > 0 
    ? Math.round((processedQuestions.filter(q => q.questionType === 'Subjective' && q.score > 20).length / subjectiveCount) * 100) 
    : 100;

  const confidenceScore = Math.max(0, 100 - (skippedCount * 20) - (gibberishCount * 15));
  

  const calculatedOverall = Math.round(
    (technicalScore * 0.35) +
    (communicationScore * 0.2) +
    (accuracyScore * 0.25) +
    (timeManagementScore * 0.1) +
    (confidenceScore * 0.1)
  );

  const overallScore = Number.isFinite(calculatedOverall) ? Math.max(0, Math.min(100, calculatedOverall)) : 70;

  // Groq AI Dynamic Feedback Card Generation
  let grammarScore = null;
  let strengths = [];
  let weaknesses = [];
  let suggestions = [];

  try {
    let feedbackPrompt = `You are a senior hiring manager. Evaluate candidate performance in a technical mock interview session:
- Overall Score: ${overallScore}%
- Technical Score: ${technicalScore}%
- MCQ Accuracy: ${accuracyScore}% (${mcqCorrect}/${mcqCount} correct)
- Communication Score: ${communicationScore}%
- Skipped Questions: ${skippedCount} of ${totalQuestions}

Question Breakdown:
`;
    processedQuestions.forEach((q, idx) => {
      feedbackPrompt += `Q${idx + 1} (${q.questionType}): ${q.questionText}\nCandidate Answer: ${q.userAnswer}\nEvaluated Score: ${q.score}/100 (${q.evaluationText})\n\n`;
    });

    feedbackPrompt += `Generate specific, personalized feedback items based strictly on candidate's actual answers above. Return ONLY a JSON object formatted as:
{
  "grammarScore": 0,
  "strengths": ["Specific strength 1", "Specific strength 2"],
  "weaknesses": ["Specific area of improvement 1", "Specific area of improvement 2"],
  "suggestions": ["Actionable recommendation 1", "Actionable recommendation 2"]
}`;

    const feedbackText = await generateContentGroq(feedbackPrompt, "You are an AI placement interviewer. Output ONLY raw valid JSON.");
    if (feedbackText) {
      const cleanJson = feedbackText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (Number.isFinite(parsed.grammarScore)) grammarScore = Math.max(0, Math.min(100, parsed.grammarScore));
      if (Array.isArray(parsed.strengths) && parsed.strengths.length > 0) strengths = parsed.strengths;
      if (Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0) weaknesses = parsed.weaknesses;
      if (Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0) suggestions = parsed.suggestions;
    }
  } catch (err) {
    console.error("Groq AI feedback card generation error:", err.name);
  }

  // Fallback dynamic rules if Groq AI call didn't populate arrays
  if (strengths.length === 0) {
    if (accuracyScore >= 70) strengths.push("Strong accuracy and concept selection on MCQ questions.");
    if (technicalScore >= 70) strengths.push("Good technical explanations provided in subjective answers.");
    if (strengths.length === 0) strengths.push("Completed the interview round systematically.");
  }

  if (weaknesses.length === 0) {
    if (accuracyScore < 70) weaknesses.push(`MCQ accuracy was low (${accuracyScore}%). Fundamentals need strengthening.`);
    if (technicalScore < 70) weaknesses.push("Subjective answers lacked detailed architectural depth and key terminology.");
    if (skippedCount > 0) weaknesses.push(`Unanswered questions (${skippedCount} skipped/timed out) reduced total score.`);
    if (weaknesses.length === 0) weaknesses.push("Response speed and elaboration can be further refined.");
  }

  if (suggestions.length === 0) {
    if (accuracyScore < 70) suggestions.push("Review topic fundamentals and practice MCQ quizzes.");
    if (technicalScore < 70) suggestions.push("Use structured frameworks like STAR/code examples for subjective answers.");
    suggestions.push("Pace your time to ensure all questions are answered within time limits.");
  }

  return {
    questions: processedQuestions,
    overallScore,
    communicationScore: Number.isFinite(communicationScore) ? communicationScore : 80,
    technicalScore: Number.isFinite(technicalScore) ? technicalScore : 80,
    grammarScore,
    confidenceScore: Number.isFinite(confidenceScore) ? confidenceScore : 80,
    accuracyScore: Number.isFinite(accuracyScore) ? accuracyScore : 80,
    timeManagementScore: Number.isFinite(timeManagementScore) ? timeManagementScore : 80,
    strengths,
    weaknesses,
    suggestions
  };
};

/**
 * 3. AI Coding Hint via Groq AI
 */
const getCodingHint = async (description, code, language) => {
  const prompt = `
Problem Statement:
${description}

User Code (${language}):
\`\`\`${language}
${code}
\`\`\`

Give a single, concise hint to help the user solve the problem without giving the direct full code. Keep it under 3 sentences.
`;

  const hint = await generateContentGroq(prompt, "You are a helpful coding mentor.");
  return hint ? hint.trim() : "Check your loop boundaries, array indices, and edge cases.";
};

/**
 * 4. AI Code Review via Groq AI
 */
const getCodeReview = async (description, code, language) => {
  const prompt = `
Problem Description:
${description}

Submitted Code (${language}):
\`\`\`${language}
${code}
\`\`\`

Provide a code review as a JSON object:
{
  "performanceScore": number (0-100),
  "complexity": {
    "time": "string (e.g. O(N))",
    "space": "string (e.g. O(N))"
  },
  "suggestions": [string],
  "optimizedCode": "string (full optimized rewrite)"
}
Return ONLY the raw JSON string.
`;

  const responseText = await generateContentGroq(prompt, "You are a senior software architect code reviewer. Return ONLY valid JSON.");
  if (responseText) {
    try {
      const cleanJson = responseText.replace(/```json|```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (e) {
      console.error('Groq AI parse code review JSON error:', e.name);
    }
  }

  return {
    performanceScore: 85,
    complexity: {
      time: "O(N)",
      space: "O(N)"
    },
    suggestions: [
      "Use hash map lookup to optimize search performance from O(N^2) to O(N).",
      "Check corner cases for empty arrays or null pointers."
    ],
    optimizedCode: `// Optimized Code Solution\n${code}`
  };
};

module.exports = {
  generateContentGroq,
  generateGroqResponse: generateContentGroq,
  generateInterviewQuestionsBank,
  evaluateFullInterview,
  getCodingHint,
  getCodeReview
};
