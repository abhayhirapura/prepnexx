const CompanyPreparation = require('../models/CompanyPreparation');
const Question = require('../models/Question');
const CodingProblem = require('../models/CodingProblem');

const getCompanies = async (req, res, next) => {
  try {
    let companies = await CompanyPreparation.find().sort({ name: 1 });

    if (companies.length < 8) {
      const comprehensiveCompanies = [
        {
          name: 'Google',
          tier: 'Tier 1 Product',
          overview: 'Google interview processes heavily emphasize algorithmic problem solving, scalable systems, and Googliness/leadership traits.',
          hiringRounds: [
            { roundNumber: 1, title: 'Online Coding Assessment', focus: 'DSA: Two DSA problems in 90 minutes', tips: 'Focus on optimal complexity and modular code.' },
            { roundNumber: 2, title: 'Technical Phone Screen', focus: 'DSA / Algorithms on shared doc', tips: 'Speak your thoughts aloud.' },
            { roundNumber: 3, title: 'Onsite (4-5 Technical Rounds)', focus: 'Graphs, Dynamic Programming, System Design, Googliness', tips: 'Clarify constraints early and test edge cases.' }
          ],
          frequentlyAskedTopics: ['Dynamic Programming', 'Graph Traversal (BFS/DFS)', 'Tries', 'Concurrency'],
          commonCodingPatterns: ['Sliding Window', 'Topological Sort', 'Monotonic Stack'],
          prepChecklist: [
            { task: 'Solve 100+ LeetCode Medium/Hard problems', category: 'Coding' },
            { task: 'Review System Design Primer & distributed caches', category: 'System Design' },
            { task: 'Prepare STAR method stories for Googliness', category: 'Behavioral' }
          ]
        },
        {
          name: 'Amazon',
          tier: 'Tier 1 Product',
          overview: 'Amazon heavily tests its 16 Leadership Principles alongside DSA and object-oriented low-level/high-level design.',
          hiringRounds: [
            { roundNumber: 1, title: 'Online Assessment (OA 1 & OA 2)', focus: 'Coding + Work Style Assessment', tips: 'Align your choices with Customer Obsession and Ownership.' },
            { roundNumber: 2, title: 'Final Loop (4 Rounds)', focus: 'DSA, LLD / HLD, Leadership Principles with Bar Raiser', tips: 'Every answer must highlight Leadership Principles.' }
          ],
          frequentlyAskedTopics: ['Binary Trees', 'Priority Queues / Heaps', 'Object Oriented Design'],
          commonCodingPatterns: ['BFS / Level Order', 'Two Pointers', 'Intervals'],
          prepChecklist: [
            { task: 'Write 2 distinct STAR stories for all 16 Leadership Principles', category: 'Behavioral' },
            { task: 'Practice Tree and Heap problems', category: 'Coding' }
          ]
        },
        {
          name: 'Microsoft',
          tier: 'Tier 1 Product',
          overview: 'Microsoft focuses on clean code readability, modularity, data structures, and computer science fundamentals.',
          hiringRounds: [
            { roundNumber: 1, title: 'Codility Online Assessment', focus: '3 coding challenges in 60-90 minutes', tips: 'Check boundary conditions and zero/empty test cases.' },
            { roundNumber: 2, title: 'Technical Rounds (3-4 rounds)', focus: 'Linked Lists, Strings, Trees, System Design', tips: 'Write production-ready code with good variable names.' }
          ],
          frequentlyAskedTopics: ['Linked Lists', 'Binary Search', 'Trees & Recursion'],
          commonCodingPatterns: ['Fast and Slow Pointers', 'Binary Search Variants'],
          prepChecklist: [
            { task: 'Review OS, DBMS, and OOP concepts', category: 'Core CS' },
            { task: 'Practice Linked Lists and String manipulation', category: 'Coding' }
          ]
        },
        {
          name: 'Meta',
          tier: 'Tier 1 Product',
          overview: 'Meta emphasizes high-speed, bug-free execution of two medium coding problems in 45 minutes.',
          hiringRounds: [
            { roundNumber: 1, title: 'Initial Technical Screen', focus: 'Two Medium problems in 45 minutes', tips: 'Speed and syntax correctness are paramount.' },
            { roundNumber: 2, title: 'Full Loop', focus: 'Coding (2 rounds), System Design / Architecture, Behavioral', tips: 'Design scalable distributed data feeds and caching.' }
          ],
          frequentlyAskedTopics: ['Binary Search', 'Tree Traversals', 'Graph Cycle Detection'],
          commonCodingPatterns: ['BFS', 'Sliding Window', 'Two Pointers'],
          prepChecklist: [
            { task: 'Time yourself solving Medium problems in under 18 minutes each', category: 'Coding' },
            { task: 'Review distributed architecture for timeline and newsfeed', category: 'System Design' }
          ]
        },
        {
          name: 'Tata Consultancy Services (TCS)',
          tier: 'Service-Based MNC',
          overview: 'TCS NQT assesses cognitive aptitude, verbal reasoning, and foundational programming logic.',
          hiringRounds: [
            { roundNumber: 1, title: 'TCS NQT (Cognitive & Technical)', focus: 'Aptitude, Reasoning, Verbal, Coding', tips: 'Manage time strictly across sections.' },
            { roundNumber: 2, title: 'Technical + HR Interview', focus: 'Basic OOP, SQL queries, Final Year Project', tips: 'Be confident in explaining your project architecture.' }
          ],
          frequentlyAskedTopics: ['Basic Arrays and Strings', 'SQL Joins & Group By', 'OOP Concepts'],
          commonCodingPatterns: ['String Reverse', 'Fibonacci/Prime series', 'Array Sorting'],
          prepChecklist: [
            { task: 'Practice Quantitative Aptitude (Time & Work, Percentages)', category: 'Aptitude' },
            { task: 'Prepare detailed explanation of academic project', category: 'Project' }
          ]
        },
        {
          name: 'Infosys',
          tier: 'Service-Based MNC',
          overview: 'Infosys SP / DSE hiring tests analytical problem solving, basic DSA, and SQL queries.',
          hiringRounds: [
            { roundNumber: 1, title: 'Online Assessment (HackWithInfy / InfyTQ)', focus: 'DSA Problems + Aptitude', tips: 'Master array and string manipulation.' },
            { roundNumber: 2, title: 'Technical Interview', focus: 'OOP, DBMS, OS concepts, and Coding walk-through', tips: 'Know the 4 pillars of OOP and SQL normalization.' }
          ],
          frequentlyAskedTopics: ['DBMS Normalization', 'SQL Aggregations', 'Polymorphism & Inheritance'],
          commonCodingPatterns: ['Prefix Sums', 'Hash Maps'],
          prepChecklist: [
            { task: 'Review DBMS ACID properties and transactions', category: 'Core CS' },
            { task: 'Solve 30 Easy/Medium array problems', category: 'Coding' }
          ]
        },
        {
          name: 'Adobe',
          tier: 'Tier 1 Product',
          overview: 'Adobe interviews test mathematical problem solving, geometry algorithms, trees, and object-oriented architecture.',
          hiringRounds: [
            { roundNumber: 1, title: 'Online Coding Test', focus: 'DSA + Technical Aptitude', tips: 'Double check test cases on edge inputs.' },
            { roundNumber: 2, title: 'Technical Rounds (3 Rounds)', focus: 'Complex Trees, DP, C++/Java OOP, Design', tips: 'Demonstrate clean, memory-efficient data structures.' }
          ],
          frequentlyAskedTopics: ['Binary Search Trees', 'Dynamic Programming', 'Memory Management'],
          commonCodingPatterns: ['Tree DFS/BFS', 'Bit Manipulation'],
          prepChecklist: [
            { task: 'Practice Tree serialization and lowest common ancestor', category: 'Coding' },
            { task: 'Review Design Patterns (Factory, Observer, Singleton)', category: 'Design' }
          ]
        },
        {
          name: 'Accenture',
          tier: 'Service-Based MNC',
          overview: 'Accenture tests cognitive assessment, technical MCQs, coding fundamentals, and communication skills.',
          hiringRounds: [
            { roundNumber: 1, title: 'Cognitive & Technical Assessment', focus: 'English Ability, Critical Thinking, Pseudo-code', tips: 'Practice pseudo-code output tracing.' },
            { roundNumber: 2, title: 'Coding Round', focus: '2 fundamental coding problems in 45 min', tips: 'Ensure code handles zero and negative numbers.' },
            { roundNumber: 3, title: 'Communication Assessment & Interview', focus: 'Pronunciation, fluency, resume discussion', tips: 'Speak clearly and confidently.' }
          ],
          frequentlyAskedTopics: ['Pseudo-code analysis', 'String operations', 'Basic OOP'],
          commonCodingPatterns: ['Linear Search', 'Array manipulation'],
          prepChecklist: [
            { task: 'Practice pseudo-code tracing and bitwise operator questions', category: 'Technical' },
            { task: 'Prepare structured responses on team conflict resolution', category: 'HR' }
          ]
        }
      ];

      for (const comp of comprehensiveCompanies) {
        await CompanyPreparation.findOneAndUpdate(
          { name: comp.name },
          { $setOnInsert: comp },
          { upsert: true, new: true }
        );
      }
      companies = await CompanyPreparation.find().sort({ name: 1 });
    }

    res.status(200).json({ success: true, companies });
  } catch (error) {
    next(error);
  }
};

const getCompanyByName = async (req, res, next) => {
  try {
    const company = await CompanyPreparation.findOne({ name: req.params.name });
    if (!company) return res.status(404).json({ message: 'Company not found' });

    const [questions, problems] = await Promise.all([
      Question.find({ company: company.name }).limit(20).select('question subject topic difficulty questionType'),
      CodingProblem.find({ companyTags: company.name }).limit(10).select('title slug difficulty topicTags')
    ]);

    res.status(200).json({ 
      success: true, 
      company,
      relatedQuestions: questions,
      relatedProblems: problems
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCompanies,
  getCompanyByName
};
