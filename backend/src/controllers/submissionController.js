const Submission = require('../models/Submission');
const CodingProblem = require('../models/CodingProblem');
const TestCase = require('../models/TestCase');
const jdoodleService = require('../services/jdoodleService');

/**
 * Submit Code & Execute Against Real Test Cases (Including Hidden)
 * POST /api/problems/:slug/submit
 */
const submitSolution = async (req, res, next) => {
  try {
    const { code, language } = req.body;
    const { slug } = req.params;
    const userId = req.user._id;

    if (!code || !language) {
      return res.status(400).json({ message: 'Code and programming language are required.' });
    }

    const problem = await CodingProblem.findOne({ slug });
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // Retrieve all test cases for this problem (visible and hidden)
    const testCases = await TestCase.find({ problemId: problem._id });

    if (!testCases.length) {
      return res.status(409).json({ message: 'This problem has no judge test cases.' });
    }

    let passedCount = 0;
    let failedTestCase = null;
    let totalExecTime = 0;
    let peakMemory = 0;
    let status = 'Accepted';
    const judgeStatuses = {
      'COMPILATION ERROR': 'Compile Error',
      'TIME LIMIT EXCEEDED': 'Time Limit Exceeded',
      'MEMORY LIMIT EXCEEDED': 'Memory Limit Exceeded'
    };

    for (const tc of testCases) {
      const result = await jdoodleService.runCodeStandalone(code, language, tc.input, slug);
      totalExecTime += result.executionTime;
      peakMemory = Math.max(peakMemory, result.memoryUsage);
      const actual = result.stdout.trim();
      const expected = tc.expectedOutput.trim();
      const isMatch = slug === 'two-sum'
        ? actual.replace(/\s/g, '') === expected.replace(/\s/g, '')
        : actual === expected;

      if (result.success && isMatch) {
        passedCount++;
      } else if (!failedTestCase) {
        status = result.success ? 'Wrong Answer' : judgeStatuses[result.status] || 'Runtime Error';
        failedTestCase = tc.isHidden ? { isHidden: true } : {
          input: tc.input, expected, actual: result.success ? actual : result.stderr, isHidden: false
        };
      }
    }

    const totalTests = testCases.length;
    const allPassed = passedCount === totalTests;
    // Calculate score
    const performanceScore = allPassed ? 100 : Math.round((passedCount / totalTests) * 100);

    // Save submission record
    const submission = await Submission.create({
      userId,
      problemId: problem._id,
      code,
      language,
      status,
      performanceScore,
      executionTime: totalExecTime / totalTests,
      memoryUsage: peakMemory,
      passedCount,
      totalCount: totalTests
    });

    res.status(200).json({
      success: true,
      submission: {
        id: submission._id,
        status,
        passedCount,
        totalTests,
        performanceScore,
        executionTime: submission.executionTime,
        memoryUsage: submission.memoryUsage,
        failedTestCase
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user submission history for a problem
 * GET /api/problems/:slug/submissions
 */
const getSubmissionsForProblem = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const problem = await CodingProblem.findOne({ slug });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const submissions = await Submission.find({ 
      problemId: problem._id, 
      userId: req.user._id 
    }).sort({ createdAt: -1 }).limit(20);

    res.status(200).json({ success: true, submissions });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitSolution,
  getSubmissionsForProblem
};
