const { literalSearch, pagination } = require('../utils/searchInput');
const Question = require('../models/Question');

/**
 * Standard Subject -> Topic -> Subtopic Taxonomy Map
 */
const STANDARD_TAXONOMY = {
  "DSA": {
    "Array": ["1D Array", "2D Matrix", "Prefix Sum", "Two Pointers", "Sliding Window"],
    "String": ["Basic Manipulation", "Pattern Matching", "Anagrams", "Palindromes"],
    "Linked List": ["Singly Linked List", "Doubly Linked List", "Circular Linked List", "Cycle Detection"],
    "Stack": ["Array/LL Stack", "Expression Evaluation", "Monotonic Stack"],
    "Queue": ["Standard Queue", "Circular Queue", "Priority Queue", "Deque"],
    "Tree": ["Binary Tree", "Tree Traversal", "Diameter & Height", "Lowest Common Ancestor"],
    "BST": ["Insertion & Deletion", "BST Search", "Validate BST", "Lowest Common Ancestor"],
    "Heap": ["Min Heap", "Max Heap", "Kth Element", "Heap Sort"],
    "Graph": ["BFS & DFS", "Cycle Detection", "Dijkstra", "Topological Sort", "MST"],
    "DP": ["1D DP", "2D Grid DP", "Knapsack", "LCS & LIS"],
    "Greedy": ["Activity Selection", "Fractional Knapsack", "Huffman Coding"],
    "Sorting": ["Bubble/Insertion", "Merge Sort", "Quick Sort", "Heap Sort"],
    "Searching": ["Linear Search", "Binary Search", "Ternary Search"]
  },
  "DBMS": {
    "ER Model": ["Entities & Attributes", "Relationships", "ER Diagrams"],
    "Relational Model": ["Relational Algebra", "Keys & Constraints", "Tuple Calculus"],
    "SQL": ["SELECT & DDL/DML", "JOIN Operations", "GROUP BY & HAVING", "Subqueries & Views"],
    "Normalization": ["1NF", "2NF", "3NF", "BCNF"],
    "Transactions": ["ACID Properties", "Transaction States", "Savepoints"],
    "Concurrency": ["Locking Protocols", "Serializability", "Deadlock Handling"],
    "Indexing": ["B-Tree Indexes", "B+ Tree Indexes", "Hash Indexing"]
  },
  "Operating System": {
    "Process": ["Process Control Block", "Process States", "Fork & Exec"],
    "Thread": ["User Threads", "Kernel Threads", "Multithreading Models"],
    "CPU Scheduling": ["FCFS & SJF", "Round Robin", "Priority Scheduling"],
    "Deadlock": ["Coffman Conditions", "Banker's Algorithm", "Detection & Recovery"],
    "Memory Management": ["Contiguous Allocation", "Virtual Memory", "Page Replacement"],
    "Paging": ["Page Table Structure", "TLB", "Segmentation"],
    "File System": ["File Allocation", "Directory Structure", "Disk Scheduling"]
  },
  "Computer Networks": {
    "OSI": ["7-Layer Functions", "Encapsulation", "PDU Types"],
    "TCP/IP": ["4-Layer Architecture", "Protocol Mapping"],
    "IP Addressing": ["IPv4 & Subnetting", "CIDR Notation", "IPv6"],
    "Routing": ["Distance Vector", "Link State (OSPF)", "BGP"],
    "TCP/UDP": ["3-Way Handshake", "Flow & Congestion Control", "UDP Features"],
    "HTTP": ["HTTP Methods", "Status Codes", "Headers & Cookies", "HTTPS & SSL"],
    "DNS": ["Domain Hierarchy", "DNS Resolution Process"],
    "Network Security": ["Firewalls", "Symmetric/Asymmetric Encryption", "RSA"]
  },
  "OOP": {
    "Class/Object": ["Instantiations", "Constructors & Destructors", "Static Members"],
    "Inheritance": ["Single & Multiple", "Method Overriding", "Super Keyword"],
    "Polymorphism": ["Method Overloading", "Method Overriding", "Dynamic Dispatch"],
    "Abstraction": ["Abstract Classes", "Interfaces", "Pure Virtual Functions"],
    "Encapsulation": ["Access Modifiers", "Getters & Setters"],
    "Interfaces": ["Interface Contracts", "Multiple Interface Inheritance"]
  },
  "Java": {
    "Basics": ["Data Types & Operators", "JVM Architecture", "Memory Stack/Heap"],
    "OOP": ["Classes & Objects", "Inheritance", "Polymorphism"],
    "Exception Handling": ["Try-Catch-Finally", "Custom Exceptions", "Checked vs Unchecked"],
    "Collections": ["List Interface", "Set Interface", "Map Interface", "Queue"],
    "Multithreading": ["Thread Class & Runnable", "Synchronization", "Executor Framework"],
    "Java 8+": ["Lambda Expressions", "Functional Interfaces", "Optional Class"],
    "Streams": ["Stream Creation", "Filter & Map", "Collect & Reduce"]
  },
  "Software Engineering": {
    "SDLC": ["Phases", "Feasibility Study"],
    "Models": ["Waterfall Model", "Spiral Model", "V-Model"],
    "Requirements": ["SRS Document", "Functional Requirements", "Non-Functional Requirements"],
    "Design": ["Modular Design", "Coupling & Cohesion", "UML Diagrams"],
    "Testing": ["White Box Testing", "Black Box Testing", "Unit & Integration Testing"],
    "Maintenance": ["Types of Maintenance", "Refactoring"],
    "Agile": ["Scrum Framework", "User Stories", "Sprint Planning"]
  },
  "Computer Organization": {
    "CPU": ["ALU & Control Unit", "Register Set", "Clock Cycles"],
    "Memory": ["RAM vs ROM", "SRAM vs DRAM"],
    "Cache": ["Cache Mapping (Direct, Set-Associative)", "Cache Hits & Misses"],
    "Instruction Set": ["RISC vs CISC", "Addressing Modes"],
    "I/O": ["Programmed I/O", "Interrupt-Driven I/O", "DMA"],
    "Pipelining": ["Pipeline Hazards", "Throughput Calculation"]
  },
  "Compiler Design": {
    "Lexical Analysis": ["Tokens & Lexemes", "Finite Automata"],
    "Parsing": ["Top-Down Parsing (LL)", "Bottom-Up Parsing (LR)", "Parse Trees"],
    "CFG": ["Context-Free Grammars", "Ambiguity"],
    "Semantic Analysis": ["Syntax-Directed Translation", "Symbol Tables"],
    "Code Generation": ["Intermediate Code", "Target Machine Code"]
  },
  "Discrete Mathematics": {
    "Logic": ["Propositional Logic", "Predicates & Quantifiers"],
    "Sets": ["Set Operations", "Venn Diagrams", "Power Sets"],
    "Relations": ["Reflexive/Symmetric/Transitive", "Equivalence Relations"],
    "Functions": ["Injective/Surjective/Bijective", "Composition"],
    "Graph Theory": ["Planar Graphs", "Eulerian & Hamiltonian Paths"],
    "Combinatorics": ["Permutations & Combinations", "Pigeonhole Principle"]
  },
  "Theory of Computation": {
    "DFA": ["Deterministic Finite Automata", "State Minimization"],
    "NFA": ["Non-Deterministic Automata", "NFA to DFA Conversion"],
    "Regular Expression": ["Regex Patterns", "Pumping Lemma for Regular Languages"],
    "CFG": ["Context-Free Languages", "Chomsky Normal Form"],
    "PDA": ["Pushdown Automata", "Equivalence with CFG"],
    "Turing Machine": ["TM Architecture", "Halting Problem & Decidability"]
  },
  "AI/ML": {
    "Search": ["A* Search", "Minimax Algorithm", "Alpha-Beta Pruning"],
    "Knowledge Representation": ["First-Order Logic", "Ontologies"],
    "Supervised Learning": ["Linear Regression", "Logistic Regression", "Decision Trees"],
    "Classification": ["SVM", "Naive Bayes", "KNN", "Random Forest"],
    "Regression": ["MSE Loss", "Gradient Descent", "Polynomial Regression"]
  },
  "Web Development": {
    "HTML": ["Semantic Tags", "Forms & Input Types", "DOM Hierarchy"],
    "CSS": ["Flexbox Layout", "CSS Grid", "Positioning & Box Model"],
    "JavaScript": ["ES6+ Syntax", "Promises & Async/Await", "Closures & Event Loop"],
    "React": ["Components & Props", "useState & useEffect", "Context API", "Virtual DOM"],
    "Node.js": ["Express.js Middleware", "Event Emitter", "Streams & Buffers"],
    "APIs": ["RESTful Standards", "JSON Formatting", "CORS & Authentication"]
  }
};

/**
 * 1. Get List of Questions (Paginated & Filtered)
 */
const getQuestions = async (req, res, next) => {
  try {
    const { 
      search, 
      subject, 
      topic, 
      subtopic, 
      difficulty, 
      questionType, 
      company, 
      year, 
      page: rawPage, 
      limit: rawLimit 
    } = req.query;

    const [page, limit] = pagination(rawPage, rawLimit, 20);
    const filter = {};

    if (typeof search === 'string' && search) {
      filter.$or = [
        { question: { $regex: literalSearch(search), $options: 'i' } },
        { topic: { $regex: literalSearch(search), $options: 'i' } },
        { subtopic: { $regex: literalSearch(search), $options: 'i' } },
        { explanation: { $regex: literalSearch(search), $options: 'i' } },
        { tags: { $regex: literalSearch(search), $options: 'i' } },
        { source: { $regex: literalSearch(search), $options: 'i' } }
      ];
    }

    if (typeof subject === 'string' && subject) filter.subject = subject;
    if (typeof topic === 'string' && topic) filter.topic = topic;
    if (typeof subtopic === 'string' && subtopic) filter.subtopic = subtopic;
    if (typeof difficulty === 'string' && difficulty) filter.difficulty = difficulty;
    if (typeof questionType === 'string' && questionType) filter.questionType = questionType;
    if (typeof company === 'string' && company) filter.company = { $regex: literalSearch(company), $options: 'i' };
    if (typeof year === 'string' && year) filter.year = year;

    const skipIndex = (page - 1) * limit;
    const total = await Question.countDocuments(filter);
    const questions = await Question.find(filter)
      .skip(skipIndex)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      questions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Get Single Question
 */
const getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(200).json(question);
  } catch (error) {
    next(error);
  }
};

/**
 * 3. Get Question Taxonomy Mapping & Unique Filters Data
 */
const getQuestionTaxonomy = async (req, res, next) => {
  try {
    const companies = await Question.distinct('company');
    const years = await Question.distinct('year');

    res.status(200).json({
      taxonomy: STANDARD_TAXONOMY,
      companies: companies.filter(Boolean),
      years: years.filter(Boolean)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Create Question (Admin)
 */
const createQuestion = async (req, res, next) => {
  try {
    const { 
      subject, 
      topic, 
      subtopic, 
      question, 
      questionType, 
      difficulty, 
      options, 
      correctAnswer, 
      explanation, 
      marks, 
      source, 
      tags, 
      company, 
      year,
      problemStatement,
      input,
      output,
      constraints,
      examples,
      expectedSolution,
      testCases
    } = req.body;

    if (!subject || !topic || !question || !questionType || !difficulty) {
      return res.status(400).json({ message: 'Subject, topic, question, questionType, and difficulty are required.' });
    }

    const newQuestion = await Question.create({
      subject,
      topic,
      subtopic: subtopic || '',
      question,
      questionType,
      difficulty,
      options: options || [],
      correctAnswer: correctAnswer || '',
      explanation: explanation || '',
      marks: marks || 1,
      source: source || '',
      tags: tags || [],
      company: company || '',
      year: year || '',
      problemStatement: problemStatement || '',
      input: input || '',
      output: output || '',
      constraints: constraints || '',
      examples: examples || [],
      expectedSolution: expectedSolution || '',
      testCases: testCases || []
    });

    res.status(201).json({ success: true, question: newQuestion });
  } catch (error) {
    next(error);
  }
};

/**
 * 5. Delete Question (Admin)
 */
const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(200).json({ success: true, message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuestions,
  getQuestionById,
  getQuestionTaxonomy,
  createQuestion,
  deleteQuestion
};
