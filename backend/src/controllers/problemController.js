const { literalSearch, pagination } = require('../utils/searchInput');
const CodingProblem = require('../models/CodingProblem');
const TestCase = require('../models/TestCase');
const geminiService = require('../services/geminiService');
const jdoodleService = require('../services/jdoodleService');

/**
 * 1. Get All Coding Problems
 */
const getProblems = async (req, res, next) => {
  try {
    const { search, difficulty, topic, company, page: rawPage, limit: rawLimit } = req.query;
    const [page, limit] = pagination(rawPage, rawLimit, 10);
    const filter = {};

    if (typeof search === 'string' && search) {
      filter.title = { $regex: literalSearch(search), $options: 'i' };
    }
    if (typeof difficulty === 'string' && difficulty) {
      filter.difficulty = difficulty;
    }
    if (typeof topic === 'string' && topic) {
      filter.topicTags = topic;
    }
    if (typeof company === 'string' && company) {
      filter.companyTags = company;
    }

    const skipIndex = (page - 1) * limit;
    const total = await CodingProblem.countDocuments(filter);
    const problems = await CodingProblem.find(filter)
      .skip(skipIndex)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      problems
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Get Single Coding Problem
 */
const getProblemBySlug = async (req, res, next) => {
  try {
    const problem = await CodingProblem.findOne({ slug: req.params.slug });
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    const testCases = await TestCase.find({ problemId: problem._id, isHidden: false }).select('input expectedOutput -_id');
    res.status(200).json({ problem, testCases });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. Run Code (standalone)
 */
const runCode = async (req, res, next) => {
  try {
    const { code, language, stdin = '', problemSlug = '' } = req.body;
    
    if (!code) {
      return res.status(400).json({ message: 'Source code is required.' });
    }
    if (!language) {
      return res.status(400).json({ message: 'Programming language is required.' });
    }

    const executionResult = await jdoodleService.runCodeStandalone(code, language, stdin, problemSlug);
    res.status(200).json(executionResult);
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Get AI Hint
 */
const getAiHint = async (req, res, next) => {
  try {
    const { problemId, code, language } = req.body;
    const problem = await CodingProblem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    const hint = await geminiService.getCodingHint(problem.description, code, language);
    res.status(200).json({ hint });
  } catch (error) {
    next(error);
  }
};

/**
 * 5. Get AI Review
 */
const getAiReview = async (req, res, next) => {
  try {
    const { problemId, code, language } = req.body;
    const problem = await CodingProblem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    const review = await geminiService.getCodeReview(problem.description, code, language);
    res.status(200).json(review);
  } catch (error) {
    next(error);
  }
};

/**
 * 6. Admin: Create coding problem
 */
const createProblem = async (req, res, next) => {
  try {
    const { title, description, difficulty, constraints, examples, hints, companyTags, topicTags, timeLimit, memoryLimit } = req.body;
    if (typeof title !== 'string' || !title.trim() || !Array.isArray(examples) ||
        examples.length === 0 || examples.some(example => typeof example?.input !== 'string' ||
          typeof example?.output !== 'string' || !example.output.length)) {
      return res.status(400).json({ message: 'A title and at least one input/output example are required.' });
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const problem = await CodingProblem.create({
      title,
      slug,
      description,
      difficulty,
      constraints,
      examples,
      hints,
      companyTags,
      topicTags,
      timeLimit,
      memoryLimit
    });

    await TestCase.insertMany(examples.map(example => ({
      problemId: problem._id, input: example.input, expectedOutput: example.output, isHidden: false
    })));
    res.status(201).json({ success: true, problem });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProblems,
  getProblemBySlug,
  runCode,
  getAiHint,
  getAiReview,
  createProblem
};
