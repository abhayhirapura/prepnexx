const LearningTopic = require('../models/LearningTopic');
const GeneratedProject = require('../models/GeneratedProject');
const { generateGroqResponse } = require('../services/groqService');

/**
 * 1. Generate Structured Topic Guide & Resources
 */
const generateTopicStudyMaterial = async (req, res, next) => {
  try {
    const { topic, difficulty = 'Intermediate' } = req.body;
    if (!topic || !topic.trim()) {
      return res.status(400).json({ message: 'Topic is required.' });
    }

    const cleanTopic = topic.trim();
    const prompt = `You are a Principal Computer Science Educator.
Create a structured technical study guide for the topic: "${cleanTopic}".
Target audience level: ${difficulty}.
Include beginner-friendly explanation, key concepts, a clean practical code snippet with explanation, 2 interview questions with solutions, and 2 verified official documentation URLs (e.g. MDN, Official language or framework docs).

Strictly output a JSON object:
{
  "summary": "Clear, concise high-level overview of ${cleanTopic}",
  "keyConcepts": ["concept 1", "concept 2", "concept 3", "concept 4"],
  "codeSnippets": [
    {
      "language": "javascript",
      "code": "// Practical code example\\n",
      "explanation": "Walkthrough of how this snippet functions"
    }
  ],
  "practiceQuestions": [
    {
      "question": "Realistic technical interview question",
      "answer": "Concise model answer"
    }
  ],
  "curatedResources": [
    {
      "title": "Official Documentation or Guide",
      "url": "https://developer.mozilla.org",
      "type": "documentation"
    }
  ]
}`;

    let resultData = {
      summary: `${cleanTopic} is a core computer science and software engineering concept critical for scalable application development.`,
      keyConcepts: ['Foundational Theory', 'Performance Complexity', 'Real-world Practical Patterns', 'Edge Case Handling'],
      codeSnippets: [{
        language: 'javascript',
        code: `// ${cleanTopic} Demonstration\nfunction executeConcept() {\n  console.log('Understanding ${cleanTopic}');\n}\nexecuteConcept();`,
        explanation: 'Demonstrates baseline implementation pattern and invocation.'
      }],
      practiceQuestions: [{
        question: `How would you explain ${cleanTopic} in a technical interview?`,
        answer: `Break down the core problem it solves, its time/space trade-offs, and how it is applied in production.`
      }],
      curatedResources: [{
        title: 'MDN Web Docs / Official References',
        url: 'https://developer.mozilla.org',
        type: 'documentation'
      }]
    };

    try {
      const response = await generateGroqResponse(prompt);
      const parsed = JSON.parse(response);
      resultData = { ...resultData, ...parsed };
    } catch (e) {
      console.warn('Groq topic generation fallback:', e.message);
    }

    // Save topic study guide in DB
    const record = await LearningTopic.create({
      userId: req.user._id,
      topic: cleanTopic,
      category: 'Software Engineering',
      summary: resultData.summary,
      keyConcepts: resultData.keyConcepts || [],
      codeSnippets: resultData.codeSnippets || [],
      practiceQuestions: resultData.practiceQuestions || [],
      curatedResources: resultData.curatedResources || []
    });

    res.status(201).json({ success: true, topicGuide: record });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Get User Study Topics History
 */
const getUserTopics = async (req, res, next) => {
  try {
    const topics = await LearningTopic.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, topics });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. Generate High-Impact Portfolio Project Idea
 */
const generateProjectIdea = async (req, res, next) => {
  try {
    const { role, techStack, difficulty = 'Intermediate' } = req.body;
    const targetRole = role || 'Full Stack Developer';
    const stack = techStack || 'React, Node.js, MongoDB, WebSockets';

    const prompt = `You are a Senior Engineering Hiring Manager and Architect.
Generate an impressive, production-grade portfolio project specification for a "${targetRole}" aspiring candidate.
Tech Stack: ${stack}.
Difficulty: ${difficulty}.
Ensure the project solves a real problem, has distinct technical depth (e.g. concurrency, caching, real-time sync, or microservice architecture), and provides ATS-friendly resume bullet points.

Strictly return a JSON object:
{
  "title": "Creative, impressive project title",
  "problemStatement": "Clear problem this project solves",
  "techStack": ["React", "Node.js", "Express", "MongoDB", "Redis"],
  "features": ["Feature 1", "Feature 2", "Feature 3", "Feature 4"],
  "architectureSummary": "High level system architecture description",
  "databaseSchemaPlan": "Summary of data models and relationships",
  "milestones": [
    {"phase": "Phase 1: Foundation & Auth", "tasks": ["Task A", "Task B"]},
    {"phase": "Phase 2: Core Engine", "tasks": ["Task C", "Task D"]},
    {"phase": "Phase 3: Real-Time & Caching", "tasks": ["Task E", "Task F"]}
  ],
  "resumeBullets": [
    "Architected [System] with [Tech] achieving [Metric]",
    "Engineered [Module] resulting in [Performance improvement]"
  ]
}`;

    let projectPlan = {
      title: 'Distributed Real-Time Collaboration Workspace',
      problemStatement: 'Engineers need a low-latency collaborative code editor with state conflict resolution and role-based permissions.',
      techStack: ['Next.js', 'Node.js', 'Socket.IO', 'MongoDB', 'Redis'],
      features: ['Real-time Operational Transformation / CRDT sync', 'JWT RBAC Authorization', 'Containerized Sandboxed Execution', 'Redis Pub/Sub messaging'],
      architectureSummary: 'Client-server WebSocket architecture with Redis Pub/Sub backplane for multi-node horizontal scaling.',
      databaseSchemaPlan: 'Users, Workspaces, Files, ActivityLogs collections with compound indexes.',
      milestones: [
        { phase: 'Phase 1: Core Setup', tasks: ['Scaffold Next.js and Express', 'Establish Clerk JWT verification'] },
        { phase: 'Phase 2: Real-time Sockets', tasks: ['Implement Socket.IO rooms', 'Add delta synchronization'] }
      ],
      resumeBullets: [
        'Architected collaborative developer workspace supporting 50+ concurrent users with real-time WebSocket state synchronization.',
        'Decreased query latency by 30% by implementing Redis caching for active room state.'
      ]
    };

    try {
      const response = await generateGroqResponse(prompt);
      const parsed = JSON.parse(response);
      projectPlan = { ...projectPlan, ...parsed };
    } catch (e) {
      console.warn('Groq project generation fallback:', e.message);
    }

    const savedProject = await GeneratedProject.create({
      userId: req.user._id,
      role: targetRole,
      title: projectPlan.title,
      difficulty,
      problemStatement: projectPlan.problemStatement,
      techStack: projectPlan.techStack,
      features: projectPlan.features,
      architectureSummary: projectPlan.architectureSummary,
      databaseSchemaPlan: projectPlan.databaseSchemaPlan,
      milestones: projectPlan.milestones,
      resumeBullets: projectPlan.resumeBullets
    });

    res.status(201).json({ success: true, project: savedProject });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Get User Generated Projects
 */
const getUserProjects = async (req, res, next) => {
  try {
    const projects = await GeneratedProject.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, projects });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateTopicStudyMaterial,
  getUserTopics,
  generateProjectIdea,
  getUserProjects
};
