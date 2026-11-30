const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { errorHandler } = require('./middlewares/errorMiddleware');

const { frontendOrigin } = require('./config/runtime');
const app = express();

// Security Middlewares
app.disable('x-powered-by');
app.set('query parser', 'simple');
app.use(helmet());
app.use(cors({
  origin: frontendOrigin(),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
}));

// Request Rate Limiter for general endpoints
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP, please try again later.' }
});

const expensiveLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: req => req.method !== 'POST',
  message: { message: 'Too many AI or execution requests. Try again in a minute.' }
});
app.use(/^\/api\/(?:compiler|interviews|voice-interview|mentor|resume|resume-builder|learning-hub|roadmap|jobs|problems|developer-hub)(?:\/|$)/, expensiveLimiter);

// Parse requests
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
morgan.token('safe-path', req => req.originalUrl.split('?')[0]);
app.use(morgan(':method :safe-path :status :response-time ms'));

// Apply rate limiter to API routes
app.use('/api/', limiter);

// Basic Route for health check
app.get('/health', (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  const configured = (...names) => names.every(name => {
    const value = process.env[name]?.trim();
    return value && !value.includes('placeholder');
  });
  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? 'ok' : 'unavailable',
    database: databaseReady ? 'connected' : 'disconnected',
    configuration: {
      clerk: configured('CLERK_SECRET_KEY'),
      groq: configured('GROQ_API_KEY'),
      jdoodle: configured('JDOODLE_CLIENT_ID', 'JDOODLE_CLIENT_SECRET')
    }
  });
});

// Import route handlers
const authRoutes = require('./routes/authRoutes');
const problemRoutes = require('./routes/problemRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const questionRoutes = require('./routes/questionRoutes');
const compilerRoutes = require('./routes/compilerRoutes');
const resumeAnalysisRoutes = require('./routes/resumeAnalysisRoutes');
const resumeBuilderRoutes = require('./routes/resumeBuilderRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const voiceInterviewRoutes = require('./routes/voiceInterviewRoutes');
const jobApplicationRoutes = require('./routes/jobApplicationRoutes');
const aptitudeRoutes = require('./routes/aptitudeRoutes');
const companyPrepRoutes = require('./routes/companyPrepRoutes');
const mentorRoutes = require('./routes/mentorRoutes');
const contestRoutes = require('./routes/contestRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const learningHubRoutes = require('./routes/learningHubRoutes');
const jobFinderRoutes = require('./routes/jobFinderRoutes');

// Wire routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/compiler', compilerRoutes);
app.use('/api/resume', resumeAnalysisRoutes);
app.use('/api/resume-builder', resumeBuilderRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/voice-interview', voiceInterviewRoutes);
app.use('/api/job-applications', jobApplicationRoutes);
app.use('/api/aptitude', aptitudeRoutes);
app.use('/api/company-prep', companyPrepRoutes);
app.use('/api/mentor', mentorRoutes);
app.use('/api/contests', contestRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/learning-hub', learningHubRoutes);
app.use('/api/jobs', jobFinderRoutes);
app.use('/api/developer-hub', require('./routes/developerHubRoutes'));
app.use('/api/dsa-sheets', require('./routes/dsaSheetRoutes'));

// Error handling middleware (should be last)
app.use(errorHandler);

module.exports = app;
