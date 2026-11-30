const { z } = require('zod');

// Schema for creating coding problems
const problemSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long'),
  description: z.string().min(10, 'Description must be at least 10 characters long'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  constraints: z.array(z.string()).optional(),
  examples: z.array(z.object({
    input: z.string(),
    output: z.string(),
    explanation: z.string().optional()
  })),
  hints: z.array(z.string()).optional(),
  companyTags: z.array(z.string()).optional(),
  topicTags: z.array(z.string()).optional(),
  timeLimit: z.number().int().positive().optional(),
  memoryLimit: z.number().int().positive().optional()
});

// Schema for starting mock interview
const interviewSchema = z.object({
  type: z.enum(['HR', 'Technical', 'Behavioral', 'Domain-Specific', 'Resume-Based', 'Company-Specific']),
  difficulty: z.enum(['Easy', 'Medium', 'Hard'])
});

// Schema for submitting code execution
const codeSubmissionSchema = z.object({
  problemId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId'),
  code: z.string().min(5, 'Code must not be empty'),
  language: z.enum(['c', 'cpp', 'java', 'python', 'javascript', 'typescript', 'go'])
});

// Validator Middleware Factory
const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: error.errors ? error.errors.map(e => ({ field: e.path.join('.'), message: e.message })) : error.message
    });
  }
};

module.exports = {
  problemSchema,
  interviewSchema,
  codeSubmissionSchema,
  validate
};
