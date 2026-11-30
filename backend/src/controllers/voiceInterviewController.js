const { isObjectIdOrHexString } = require('mongoose');
const VoiceInterview = require('../models/VoiceInterview');
const { generateGroqResponse } = require('../services/groqService');

const startSession = async (req, res, next) => {
  try {
    const { role, interviewType, difficulty, durationMinutes } = req.body;

    const session = await VoiceInterview.create({
      userId: req.user._id,
      role: role || 'Full Stack Engineer',
      interviewType: interviewType || 'Technical',
      difficulty: difficulty || 'Junior',
      durationMinutes: durationMinutes || 15,
      transcript: [{
        sender: 'ai',
        text: `Hello! I'm your AI technical interviewer today for the ${role || 'Full Stack'} role. Let's start with a brief introduction: could you tell me about yourself and a challenging project you recently built?`,
        timestamp: new Date()
      }]
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
};

const submitAnswerAndGetNextQuestion = async (req, res, next) => {
  try {
    const { sessionId, answerText } = req.body;
    if (typeof answerText !== 'string' || !answerText.trim() || answerText.length > 6000) {
      return res.status(400).json({ message: 'Provide a transcript answer of up to 6,000 characters.' });
    }
    if (!isObjectIdOrHexString(sessionId)) return res.status(400).json({ message: 'Invalid session ID.' });
    const session = await VoiceInterview.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Interview session not found' });

    if (session.completed) return res.status(409).json({ message: 'This interview is complete.' });

    session.transcript.push({
      sender: 'user',
      text: answerText,
      timestamp: new Date()
    });

    const conversationHistory = session.transcript.map(t => `${t.sender === 'ai' ? 'Interviewer' : 'Candidate'}: ${t.text}`).join('\n');

    const prompt = `You are an expert technical interviewer conducting an interview for a ${session.role} position (${session.difficulty} level, ${session.interviewType} focus).
The transcript so far:
${conversationHistory}

Based on the candidate's last response, ask the next logical follow-up question or probe deeper into their technical reasoning. Keep the question concise, professional, and directly conversational (as it will be read via Text-to-Speech).`;

    const nextQuestion = await generateGroqResponse(prompt);

    session.transcript.push({
      sender: 'ai',
      text: nextQuestion,
      timestamp: new Date()
    });

    await session.save();

    res.status(200).json({ success: true, nextQuestion, transcript: session.transcript });
  } catch (error) {
    next(error);
  }
};

const completeSessionAndEvaluate = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!isObjectIdOrHexString(sessionId)) return res.status(400).json({ message: 'Invalid session ID.' });
    const session = await VoiceInterview.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Interview session not found' });

    if (session.completed) return res.json({ success: true, session });
    if (!session.transcript.some(entry => entry.sender === 'user')) {
      return res.status(400).json({ message: 'Answer a question before requesting feedback.' });
    }

    const conversationHistory = session.transcript.map(t => `${t.sender === 'ai' ? 'Interviewer' : 'Candidate'}: ${t.text}`).join('\n');

    const prompt = `You are a Senior Bar Raiser Interviewer. Evaluate this complete mock interview transcript for the ${session.role} position:
${conversationHistory}

Strictly output a JSON evaluation:
{
  "overallScore": number (0-100),
  "technicalScore": number (0-100),
  "communicationScore": number (0-100),
  "summary": "Brief holistic summary",
  "strengths": ["string"],
  "areasForImprovement": ["string"],
  "clarityAndPacingNotes": "Pacing & transcript clarity observations"
}`;

    const response = await generateGroqResponse(prompt);
    let feedback;
    try {
      feedback = JSON.parse(response.replace(/```json|```/g, '').trim());
    } catch {
      return res.status(502).json({ message: 'Groq returned unreadable feedback. Try again.' });
    }
    if (!['overallScore', 'technicalScore', 'communicationScore'].every(key =>
      Number.isFinite(feedback?.[key]) && feedback[key] >= 0 && feedback[key] <= 100)) {
      return res.status(502).json({ message: 'Groq returned incomplete feedback. Try again.' });
    }

    session.feedback = feedback;
    session.completed = true;
    await session.save();

    res.status(200).json({ success: true, session });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startSession,
  submitAnswerAndGetNextQuestion,
  completeSessionAndEvaluate
};
