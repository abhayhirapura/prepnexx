const CodingProblem = require('../models/CodingProblem');
const TestCase = require('../models/TestCase');
const Question = require('../models/Question');
const { seedAptitudePractice } = require('./aptitudeQuestions');

const seedDB = async () => {
  try {
    await seedAptitudePractice();

    // 1. Check & Seed Coding Problems
    const problemCount = await CodingProblem.countDocuments();
    if (problemCount === 0) {
      console.log('🌱 Seeding initial coding problems...');
      
      const twoSum = await CodingProblem.create({
        title: "Two Sum",
        slug: "two-sum",
        description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
        difficulty: "Easy",
        constraints: [
          "2 <= nums.length <= 10^4",
          "-10^9 <= nums[i] <= 10^9",
          "-10^9 <= target <= 10^9"
        ],
        examples: [
          {
            input: "nums = [2,7,11,15], target = 9",
            output: "[0,1]",
            explanation: "Because nums[0] + nums[1] == 2 + 7 == 9, we return [0, 1]."
          },
          {
            input: "nums = [3,2,4], target = 6",
            output: "[1,2]"
          }
        ],
        hints: [
          "A brute force approach would search all pairs. Can we do better with a Hash Map?",
          "For each element x, we check if target - x exists in our seen hash map."
        ],
        companyTags: ["Google", "Amazon", "Adobe"],
        topicTags: ["Arrays", "Hash Tables"]
      });

      // Insert test cases for Two Sum
      await TestCase.create([
        {
          problemId: twoSum._id,
          input: "[2,7,11,15]\n9",
          expectedOutput: "[0,1]",
          isHidden: false
        },
        {
          problemId: twoSum._id,
          input: "[3,2,4]\n6",
          expectedOutput: "[1,2]",
          isHidden: false
        },
        {
          problemId: twoSum._id,
          input: "[3,3]\n6",
          expectedOutput: "[0,1]",
          isHidden: true
        }
      ]);

      const validParentheses = await CodingProblem.create({
        title: "Valid Parentheses",
        slug: "valid-parentheses",
        description: "Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.",
        difficulty: "Easy",
        constraints: [
          "1 <= s.length <= 10^4",
          "s consists of parentheses only '()[]{}'."
        ],
        examples: [
          {
            input: "s = \"()\"",
            output: "true"
          },
          {
            input: "s = \"()[]{}\"",
            output: "true"
          },
          {
            input: "s = \"(]\"",
            output: "false"
          }
        ],
        hints: [
          "Use a Stack data structure.",
          "Push opening brackets. Pop on closing brackets and match."
        ],
        companyTags: ["Microsoft", "Facebook", "Google"],
        topicTags: ["Strings", "Stacks"]
      });

      // Insert test cases for Valid Parentheses
      await TestCase.create([
        {
          problemId: validParentheses._id,
          input: "()",
          expectedOutput: "true",
          isHidden: false
        },
        {
          problemId: validParentheses._id,
          input: "()[]{}",
          expectedOutput: "true",
          isHidden: false
        },
        {
          problemId: validParentheses._id,
          input: "(]",
          expectedOutput: "false",
          isHidden: false
        },
        {
          problemId: validParentheses._id,
          input: "([)]",
          expectedOutput: "false",
          isHidden: true
        }
      ]);

      console.log('✅ Coding problems and test cases seeded successfully.');
    }

    // 2. Check & Seed Smart Questions
    const questionCount = await Question.countDocuments({ subject: { $exists: true } });
    if (questionCount === 0) {
      console.log('🌱 Seeding initial smart question bank database with 13 CSE Subjects...');
      await Question.deleteMany({}); // Reset old format questions if any
      
      await Question.create([
        // DBMS
        {
          subject: "DBMS",
          topic: "Normalization",
          subtopic: "3NF",
          question: "Which normal form is specifically designed to eliminate transitive dependencies?",
          questionType: "MCQ",
          difficulty: "Easy",
          options: ["A. 1NF", "B. 2NF", "C. 3NF", "D. BCNF"],
          correctAnswer: "C",
          explanation: "Third Normal Form (3NF) ensures that every non-key attribute is non-transitively dependent on the primary key (removes X -> Y and Y -> Z transitive chains).",
          marks: 1,
          source: "GATE 2022",
          tags: ["Normalization", "Database Design", "3NF"],
          company: "Google",
          year: "2022"
        },
        {
          subject: "DBMS",
          topic: "SQL",
          subtopic: "JOIN",
          question: "What is the key difference between INNER JOIN and LEFT OUTER JOIN in SQL?",
          questionType: "Short Answer",
          difficulty: "Easy",
          options: [],
          correctAnswer: "INNER JOIN returns only rows with matching keys in both tables, whereas LEFT OUTER JOIN returns all rows from the left table along with matching rows from the right table (filling NULLs when no match exists).",
          explanation: "INNER JOIN filters out unmatched records from both tables. LEFT OUTER JOIN preserves all left-side rows regardless of right-side key existence.",
          marks: 2,
          source: "Standard DBMS Textbook",
          tags: ["SQL", "Joins", "Databases"],
          company: "Amazon",
          year: "2023"
        },
        {
          subject: "DBMS",
          topic: "Transactions",
          subtopic: "ACID",
          question: "Atomicity in ACID properties ensures that either all operations of a transaction execute successfully or none do.",
          questionType: "True/False",
          difficulty: "Easy",
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "Atomicity refers to the 'all-or-nothing' execution rule for database transactions.",
          marks: 1,
          source: "Interview Prep",
          tags: ["ACID", "Transactions"],
          company: "Microsoft",
          year: "2023"
        },

        // DSA
        {
          subject: "DSA",
          topic: "Array",
          subtopic: "Two Pointers",
          question: "Two Sum II - Input Array Is Sorted",
          questionType: "Coding",
          difficulty: "Medium",
          problemStatement: "Given a 1-indexed array of integers numbers that is already sorted in non-decreasing order, find two numbers such that they add up to a specific target number.",
          input: "numbers = [2,7,11,15], target = 9",
          output: "[1,2]",
          constraints: "2 <= numbers.length <= 3 * 10^4\nArray is sorted in ascending order.",
          examples: [
            {
              input: "numbers = [2,7,11,15], target = 9",
              output: "[1,2]",
              explanation: "The sum of 2 and 7 is 9. Therefore index1 = 1, index2 = 2. We return [1, 2]."
            }
          ],
          expectedSolution: "function twoSum(numbers, target) {\n  let left = 0, right = numbers.length - 1;\n  while (left < right) {\n    let sum = numbers[left] + numbers[right];\n    if (sum === target) return [left + 1, right + 1];\n    else if (sum < target) left++;\n    else right--;\n  }\n  return [];\n}",
          testCases: [{ input: "[2,7,11,15]\n9", output: "[1,2]" }],
          marks: 5,
          source: "LeetCode 167",
          tags: ["Array", "Two Pointers", "Binary Search"],
          company: "Amazon",
          year: "2024"
        },
        {
          subject: "DSA",
          topic: "Tree",
          subtopic: "BST",
          question: "What is the worst-case time complexity for searching an element in an unbalanced Binary Search Tree (BST)?",
          questionType: "MCQ",
          difficulty: "Medium",
          options: ["A. O(1)", "B. O(log N)", "C. O(N)", "D. O(N log N)"],
          correctAnswer: "C",
          explanation: "In an unbalanced (skewed) BST, the height can become N, degenerating into a linked list structure with O(N) search time.",
          marks: 1,
          source: "GATE 2021",
          tags: ["BST", "Trees", "Time Complexity"],
          company: "TCS",
          year: "2021"
        },
        {
          subject: "DSA",
          topic: "Graph",
          subtopic: "BFS & DFS",
          question: "How do you detect a cycle in a directed graph using DFS and recursion stacks?",
          questionType: "Interview Question",
          difficulty: "Hard",
          options: [],
          correctAnswer: "Maintain three vertex coloring states: UNVISITED (0), VISITING (1), VISITED (2). If DFS encounters an adjacent node marked as VISITING (currently in the recursion stack), a back-edge and cycle exist.",
          explanation: "A back edge pointing to a node currently in the active recursion call stack confirms a cycle in directed graphs.",
          marks: 5,
          source: "Google Tech Interview",
          tags: ["Graph", "DFS", "Cycle Detection"],
          company: "Google",
          year: "2023"
        },

        // Operating System
        {
          subject: "Operating System",
          topic: "Deadlock",
          subtopic: "Coffman Conditions",
          question: "Which of the following is NOT one of the 4 necessary Coffman conditions for a deadlock?",
          questionType: "MCQ",
          difficulty: "Medium",
          options: ["A. Mutual Exclusion", "B. Preemption Allowed", "C. Hold and Wait", "D. Circular Wait"],
          correctAnswer: "B",
          explanation: "The 4 Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption (preemption NOT allowed), and Circular Wait.",
          marks: 1,
          source: "GATE 2020",
          tags: ["Deadlock", "Coffman Conditions", "OS"],
          company: "Infosys",
          year: "2020"
        },

        // Computer Networks
        {
          subject: "Computer Networks",
          topic: "TCP/UDP",
          subtopic: "3-Way Handshake",
          question: "Describe the packets exchanged during a standard TCP 3-Way Connection Handshake.",
          questionType: "Short Answer",
          difficulty: "Easy",
          options: [],
          correctAnswer: "1. Client sends SYN (Synchronize)\n2. Server responds with SYN-ACK (Synchronize-Acknowledge)\n3. Client sends ACK (Acknowledge) to establish connection.",
          explanation: "TCP establishes reliable connection state using SYN, SYN-ACK, and ACK sequence numbers.",
          marks: 2,
          source: "Networking Standards",
          tags: ["TCP", "Handshake", "Networks"],
          company: "Cisco",
          year: "2023"
        },

        // OOP
        {
          subject: "OOP",
          topic: "Polymorphism",
          subtopic: "Method Overloading",
          question: "Method Overloading is an example of Runtime (Dynamic) Polymorphism.",
          questionType: "True/False",
          difficulty: "Easy",
          options: ["True", "False"],
          correctAnswer: "False",
          explanation: "Method Overloading is resolved at Compile Time (Static Polymorphism). Method Overriding is resolved at Runtime (Dynamic Polymorphism).",
          marks: 1,
          source: "Java Certifications",
          tags: ["OOP", "Polymorphism", "Compile-Time"],
          company: "Wipro",
          year: "2022"
        },

        // Java
        {
          subject: "Java",
          topic: "Collections",
          subtopic: "Map Interface",
          question: "What is the default initial capacity and load factor of HashMap in Java?",
          questionType: "MCQ",
          difficulty: "Medium",
          options: ["A. 16 and 0.75", "B. 10 and 0.5", "C. 32 and 0.8", "D. 8 and 0.75"],
          correctAnswer: "A",
          explanation: "Java HashMap defaults to an initial capacity of 16 buckets and a load factor threshold of 0.75 (rehashes when 75% full).",
          marks: 1,
          source: "Oracle Java Docs",
          tags: ["Java", "Collections", "HashMap"],
          company: "Adobe",
          year: "2023"
        },

        // Web Development
        {
          subject: "Web Development",
          topic: "React",
          subtopic: "Virtual DOM",
          question: "Explain how React's Reconciliation process diffs the Virtual DOM tree to update the Real DOM.",
          questionType: "Interview Question",
          difficulty: "Medium",
          options: [],
          correctAnswer: "React creates a Virtual DOM snapshot when state changes. It executes a heuristic O(N) diffing algorithm comparing key identities and element types against the previous Virtual DOM tree, batching minimal mutations to the real DOM.",
          explanation: "Reconciliation avoids slow direct DOM rewrites by calculating minimum patches in JavaScript memory before writing to the browser DOM.",
          marks: 3,
          source: "Frontend Engineering Round",
          tags: ["React", "Virtual DOM", "Frontend"],
          company: "Meta",
          year: "2024"
        },

        // AI/ML
        {
          subject: "AI/ML",
          topic: "Classification",
          subtopic: "Supervised Learning",
          question: "Which metric is best suited to evaluate a medical diagnosis classification model on a highly imbalanced dataset?",
          questionType: "MCQ",
          difficulty: "Hard",
          options: ["A. Accuracy", "B. Recall / Sensitivity", "C. Mean Squared Error", "D. R-Squared"],
          correctAnswer: "B",
          explanation: "In medical diagnostics, Recall (Sensitivity) measures the proportion of actual positive disease cases correctly identified, minimizing dangerous False Negatives.",
          marks: 1,
          source: "ML Practice",
          tags: ["ML", "Metrics", "Recall"],
          company: "Microsoft",
          year: "2023"
        }
      ]);
      console.log('✅ Question bank seeded successfully with CSE subjects taxonomy.');
    }
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

module.exports = { seedDB };
