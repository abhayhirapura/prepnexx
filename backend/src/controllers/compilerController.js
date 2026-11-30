const jdoodleService = require('../services/jdoodleService');

/**
 * Run code standalone with JDoodle API & Fallback Engine
 * POST /api/compiler/run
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

module.exports = {
  runCode
};
