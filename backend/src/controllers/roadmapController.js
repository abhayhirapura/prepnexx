const { isObjectIdOrHexString } = require('mongoose');
const LearningRoadmap = require('../models/LearningRoadmap');
const { generateGroqResponse } = require('../services/groqService');

const generateRoadmap = async (req, res, next) => {
  try {
    const { 
      targetRole, 
      experienceLevel, 
      targetCompany, 
      studyHoursPerWeek, 
      durationWeeks, 
      currentSkills,
      preferredLanguage
    } = req.body;

    const role = targetRole || 'Full Stack Developer';
    const level = experienceLevel || 'Beginner';
    const company = targetCompany || 'Top Tech Companies';
    const hours = studyHoursPerWeek || 15;
    const weeks = durationWeeks || 8;
    const lang = preferredLanguage || 'JavaScript/TypeScript';

    const prompt = `You are a Principal Software Engineering Career Coach and Curriculum Architect.
Generate an exhaustive, highly structured, week-by-week learning roadmap for a student targeting the position: "${role}" at "${company}".
Experience level: ${level}.
Preferred Programming Language: ${lang}.
Study commitment: ${hours} hours/week for ${weeks} weeks.
Current skills: ${currentSkills ? currentSkills.join(', ') : 'Foundational computer science concepts'}.

Instructions:
1. Cover comprehensive theory, coding exercises, system design, projects, and interview preparation.
2. For each week milestone, provide real, concrete topics, subtopics, actionable tasks, and legitimate documentation resources (e.g. MDN, Official Docs, React.dev, NeetCode, roadmap.sh). Do NOT invent fake URLs.
3. Outline specific daily tasks for immediate execution.

Output strictly a JSON object conforming to this schema:
{
  "skillGaps": ["gap 1", "gap 2", "gap 3", "gap 4"],
  "milestones": [
    {
      "week": 1,
      "title": "Milestone Title",
      "description": "Clear learning outcome description",
      "topics": ["topic 1", "topic 2", "topic 3"],
      "resources": [
        {"title": "Resource Name", "url": "https://official-doc-url.com", "type": "documentation"}
      ]
    }
  ],
  "dailyTasks": [
    {"day": 1, "task": "Actionable daily assignment"}
  ]
}`;

    let parsedPlan = {
      skillGaps: ['Data Structures & Algorithms', 'Production Architecture', 'Database Optimization', 'Distributed Caching'],
      milestones: [
        {
          week: 1,
          title: 'Foundations, Data Structures & Algorithmic Complexity',
          description: 'Master time and space complexity (Big-O), arrays, strings, two-pointer techniques, and sliding window patterns.',
          topics: ['Asymptotic Analysis', 'Two Pointers', 'Sliding Window', 'Hash Map Lookups'],
          resources: [
            { title: 'NeetCode 150 Core Roadmap', url: 'https://neetcode.io/roadmap', type: 'guide' },
            { title: 'MDN JavaScript Data Structures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures', type: 'documentation' }
          ],
          completed: false
        },
        {
          week: 2,
          title: 'Core Backend Services, Security & API Engineering',
          description: 'Build production-ready, secure RESTful APIs with input validation, JWT authentication, and structured logging.',
          topics: ['JWT Authentication', 'Express Middleware', 'Data Modeling with MongoDB', 'Rate Limiting'],
          resources: [
            { title: 'Express.js Security Best Practices', url: 'https://expressjs.com/en/advanced/best-practice-security.html', type: 'documentation' },
            { title: 'Mongoose Schema Design Docs', url: 'https://mongoosejs.com/docs/guide.html', type: 'documentation' }
          ],
          completed: false
        },
        {
          week: 3,
          title: 'High-Performance Frontend & State Management',
          description: 'Deep dive into React 18 reconciliation, hooks optimization (useMemo, useCallback), and responsive UI engineering.',
          topics: ['React Server Components', 'Context & Performance', 'Tailwind CSS Layouts', 'Client Caching'],
          resources: [
            { title: 'Official React Documentation', url: 'https://react.dev', type: 'documentation' },
            { title: 'Next.js App Router Guide', url: 'https://nextjs.org/docs', type: 'documentation' }
          ],
          completed: false
        },
        {
          week: 4,
          title: 'System Design, Microservices & Interview Readiness',
          description: 'Understand caching strategies with Redis, database indexing, horizontal scaling, and mock interview practice.',
          topics: ['Database Indexing', 'Redis Caching', 'Load Balancing', 'Behavioral STAR Method'],
          resources: [
            { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'guide' }
          ],
          completed: false
        }
      ],
      dailyTasks: [
        { day: 1, task: 'Solve 2 Hash Map & Two-Sum algorithmic problems on LeetCode.', completed: false },
        { day: 2, task: 'Implement custom JWT authentication and bearer verification middleware.', completed: false },
        { day: 3, task: 'Design relational & non-relational database models for high-concurrency ordering.', completed: false },
        { day: 4, task: 'Build responsive full-stack view with skeleton loaders and error boundaries.', completed: false }
      ]
    };

    try {
      const response = await generateGroqResponse(prompt);
      const parsed = JSON.parse(response);
      if (parsed.milestones && parsed.milestones.length > 0) {
        parsedPlan = { ...parsedPlan, ...parsed };
      }
    } catch (err) {
      console.warn('Groq roadmap fallback triggered:', err.message);
    }

    const roadmap = await LearningRoadmap.create({
      userId: req.user._id,
      targetRole: role,
      experienceLevel: level,
      targetCompany: company,
      studyHoursPerWeek: hours,
      durationWeeks: weeks,
      skillGaps: parsedPlan.skillGaps || [],
      milestones: (parsedPlan.milestones || []).map(m => ({ ...m, completed: false })),
      dailyTasks: (parsedPlan.dailyTasks || []).map(d => ({ ...d, completed: false })),
      progressPercentage: 0
    });

    res.status(201).json({ success: true, roadmap });
  } catch (error) {
    next(error);
  }
};

const getRoadmaps = async (req, res, next) => {
  try {
    const roadmaps = await LearningRoadmap.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, roadmaps });
  } catch (error) {
    next(error);
  }
};

const toggleMilestone = async (req, res, next) => {
  try {
    const { roadmapId, milestoneIndex } = req.body;
    if (!isObjectIdOrHexString(roadmapId)) return res.status(400).json({ message: 'Invalid roadmap ID.' });
    const roadmap = await LearningRoadmap.findOne({ _id: roadmapId, userId: req.user._id });
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });

    if (roadmap.milestones && roadmap.milestones[milestoneIndex] !== undefined) {
      roadmap.milestones[milestoneIndex].completed = !roadmap.milestones[milestoneIndex].completed;
      const completedCount = roadmap.milestones.filter(m => m.completed).length;
      roadmap.progressPercentage = Math.round((completedCount / roadmap.milestones.length) * 100);
      await roadmap.save();
    }

    res.status(200).json({ success: true, roadmap });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateRoadmap,
  getRoadmaps,
  toggleMilestone
};
