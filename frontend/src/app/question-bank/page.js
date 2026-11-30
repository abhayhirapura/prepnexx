'use client';

import { apiFetch } from '@/utils/api';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Search, ChevronDown, CheckCircle2, XCircle, Star, BookOpen, 
  Loader2, Award, Filter, RefreshCw, Code, HelpCircle, CheckSquare, 
  FileText, MessageSquare, Terminal, Tag, Building2, Calendar, Sparkles,
  ChevronRight, Layers
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

// Standard 13 CSE Subjects & Topics Taxonomy
const TAXONOMY = {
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
    "SQL": ["SELECT", "JOIN", "GROUP BY", "HAVING", "Subqueries"],
    "Normalization": ["1NF", "2NF", "3NF", "BCNF"],
    "Transactions": ["ACID", "Serializability", "Concurrency Control"],
    "Concurrency": ["Locking Protocols", "Deadlock Handling"],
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

// Rich Offline Fallback Questions Pool
export default function QuestionBank() {
  const { user } = useAuth();
  
  // State for taxonomy & dropdowns
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [subtopic, setSubtopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [questionType, setQuestionType] = useState('');
  const [company, setCompany] = useState('');
  const [year, setYear] = useState('');
  const [search, setSearch] = useState('');

  // State for fetched list & UI states
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openAnswerId, setOpenAnswerId] = useState(null);
  
  // Interactive answers state for MCQs & True/False
  const [userSelectedOption, setUserSelectedOption] = useState({});

  // Dynamic Topics & Subtopics options
  const availableTopics = subject && TAXONOMY[subject] ? Object.keys(TAXONOMY[subject]) : [];
  const availableSubtopics = subject && topic && TAXONOMY[subject]?.[topic] ? TAXONOMY[subject][topic] : [];

  // Reset dependent filters when parent dropdown changes
  const handleSubjectChange = (val) => {
    setSubject(val);
    setTopic('');
    setSubtopic('');
  };

  const handleTopicChange = (val) => {
    setTopic(val);
    setSubtopic('');
  };

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (subject) params.append('subject', subject);
      if (topic) params.append('topic', topic);
      if (subtopic) params.append('subtopic', subtopic);
      if (difficulty) params.append('difficulty', difficulty);
      if (questionType) params.append('questionType', questionType);
      if (company) params.append('company', company);
      if (year) params.append('year', year);

      const res = await apiFetch(`/api/questions?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load the question bank.');
      setQuestions(data.questions);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [search, subject, topic, subtopic, difficulty, questionType, company, year]);

  const handleOptionClick = (questionId, optionKey) => {
    setUserSelectedOption(prev => ({
      ...prev,
      [questionId]: optionKey
    }));
  };

  const resetAllFilters = () => {
    setSubject('');
    setTopic('');
    setSubtopic('');
    setDifficulty('');
    setQuestionType('');
    setCompany('');
    setYear('');
    setSearch('');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-brand-bgDark p-6 md:p-10 space-y-8 font-sans">
      
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
            <span>📚 CSE Smart Question Bank</span>
          </h1>
          <p className="text-xs sm:text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium mt-1">
            Master 13 core CSE subjects categorized by Topics, Subtopics, Question Types, and Difficulty levels.
          </p>
        </div>
        
        {/* Reset Filters CTA */}
        <button
          onClick={resetAllFilters}
          className="inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark hover:bg-slate-100 dark:hover:bg-slate-800 text-brand-textLightSecondary dark:text-brand-textDarkSecondary transition-colors"
        >
          <RefreshCw size={14} />
          <span>Reset All Filters</span>
        </button>
      </div>

      {/* 1. TOPIC HIERARCHY NAVIGATOR (Subject Pills) */}
      <div className="bg-white dark:bg-brand-cardDark p-4 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-3">
        <div className="flex items-center space-x-2 text-xs font-bold text-brand-textLightSecondary dark:text-brand-textDarkSecondary uppercase tracking-wider">
          <Layers size={14} className="text-brand-primary" />
          <span>Core CSE Subjects Hierarchy</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleSubjectChange('')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              !subject
                ? 'bg-brand-primary text-white shadow-soft-glow'
                : 'bg-slate-100 dark:bg-slate-800 text-brand-textLightSecondary hover:text-brand-textLightPrimary dark:hover:text-brand-textDarkPrimary'
            }`}
          >
            All Subjects ({Object.keys(TAXONOMY).length})
          </button>
          
          {Object.keys(TAXONOMY).map((subKey) => (
            <button
              key={subKey}
              onClick={() => handleSubjectChange(subKey)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 ${
                subject === subKey
                  ? 'bg-brand-primary text-white shadow-soft-glow'
                  : 'bg-slate-100 dark:bg-slate-800 text-brand-textLightSecondary hover:text-brand-textLightPrimary dark:hover:text-brand-textDarkPrimary'
              }`}
            >
              <span>{subKey}</span>
            </button>
          ))}
        </div>

        {/* Selected Hierarchy Breadcrumb */}
        {subject && (
          <div className="flex items-center space-x-2 pt-2 text-xs font-semibold text-brand-primary border-t border-brand-borderLight/30 dark:border-brand-borderDark/30">
            <span className="font-bold">{subject}</span>
            {topic && (
              <>
                <ChevronRight size={14} className="text-slate-400" />
                <span className="font-bold text-brand-secondary">{topic}</span>
              </>
            )}
            {subtopic && (
              <>
                <ChevronRight size={14} className="text-slate-400" />
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{subtopic}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* 2. COMPREHENSIVE FILTER TOOLBAR */}
      <div className="bg-white dark:bg-brand-cardDark p-5 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
        
        {/* Top Row: Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-textLightSecondary" size={16} />
          <input
            type="text"
            placeholder="Search questions by keyword, topic, subtopic, tags, or company... 🔍"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
          />
        </div>

        {/* Bottom Row: 7 Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
          
          {/* Subject Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Subject</label>
            <select
              value={subject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary truncate"
            >
              <option value="">All Subjects</option>
              {Object.keys(TAXONOMY).map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {/* Topic Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Topic</label>
            <select
              value={topic}
              onChange={(e) => handleTopicChange(e.target.value)}
              disabled={!subject}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary disabled:opacity-50 disabled:cursor-not-allowed truncate"
            >
              <option value="">{subject ? "All Topics" : "Select Subject First"}</option>
              {availableTopics.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Subtopic Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Subtopic</label>
            <select
              value={subtopic}
              onChange={(e) => setSubtopic(e.target.value)}
              disabled={!topic}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary disabled:opacity-50 disabled:cursor-not-allowed truncate"
            >
              <option value="">{topic ? "All Subtopics" : "Select Topic First"}</option>
              {availableSubtopics.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Difficulty Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary truncate"
            >
              <option value="">All Difficulties</option>
              <option value="Easy">🟢 Easy</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Hard">🔴 Hard</option>
            </select>
          </div>

          {/* Question Type Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Question Type</label>
            <select
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary truncate"
            >
              <option value="">All Types</option>
              <option value="MCQ">Multiple Choice (MCQ)</option>
              <option value="Coding">Coding Problem</option>
              <option value="True/False">True / False</option>
              <option value="Short Answer">Short Answer</option>
              <option value="Interview Question">Interview Question</option>
            </select>
          </div>

          {/* Company Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Company</label>
            <input
              type="text"
              placeholder="e.g. Google"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary truncate"
            />
          </div>

          {/* Year Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary truncate"
            >
              <option value="">All Years</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
            </select>
          </div>

        </div>

      </div>

      {/* 3. QUESTIONS LIST CONTAINER */}
      <div className="space-y-6">
        {loading ? (
          <div className="bg-white dark:bg-brand-cardDark p-12 rounded-premium border border-brand-borderLight dark:border-brand-borderDark flex flex-col items-center justify-center space-y-3">
            <Loader2 className="animate-spin text-brand-primary" size={28} />
            <span className="text-xs text-brand-textLightSecondary font-semibold">Filtering CSE questions repository...</span>
          </div>
        ) : error ? (
          <div className="space-y-3 rounded-premium border p-6">
            <p role="alert">{error}</p>
            <button type="button" onClick={fetchQuestions} className="font-semibold text-brand-primary">Try again</button>
          </div>
        ) : questions.length > 0 ? (
          questions.map((q) => {
            const userChoice = userSelectedOption[q._id];
            const isAnswerOpen = openAnswerId === q._id;

            return (
              <div 
                key={q._id} 
                className="bg-white dark:bg-brand-cardDark p-6 border border-brand-borderLight dark:border-brand-borderDark rounded-premium shadow-soft-glow space-y-4 transition-all"
              >
                
                {/* Header Metadata Badges */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brand-borderLight/30 dark:border-brand-borderDark/30">
                  <div className="flex flex-wrap items-center gap-2">
                    
                    {/* Question Type Badge */}
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-primary/10 text-brand-primary border border-brand-primary/20 flex items-center space-x-1">
                      {q.questionType === 'MCQ' && <CheckSquare size={12} />}
                      {q.questionType === 'Coding' && <Code size={12} />}
                      {q.questionType === 'True/False' && <HelpCircle size={12} />}
                      {q.questionType === 'Short Answer' && <FileText size={12} />}
                      {q.questionType === 'Interview Question' && <MessageSquare size={12} />}
                      <span>{q.questionType}</span>
                    </span>

                    {/* Subject / Topic / Subtopic */}
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                      {q.subject}
                    </span>
                    <span className="text-[10px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                      {q.topic} {q.subtopic ? `→ ${q.subtopic}` : ''}
                    </span>

                    {/* Difficulty Badge */}
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                      q.difficulty === 'Easy'
                        ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                        : q.difficulty === 'Medium'
                        ? 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/20'
                        : 'bg-red-500/10 text-red-600 border border-red-500/20'
                    }`}>
                      {q.difficulty === 'Easy' && '🟢 Easy'}
                      {q.difficulty === 'Medium' && '🟡 Medium'}
                      {q.difficulty === 'Hard' && '🔴 Hard'}
                    </span>

                  </div>

                  {/* Right Tags: Marks, Source, Company */}
                  <div className="flex items-center space-x-3 text-3xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                    {q.marks && (
                      <span className="bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded font-bold">
                        {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                      </span>
                    )}
                    {q.company && (
                      <span className="flex items-center space-x-1 bg-purple-500/10 text-purple-600 px-2 py-0.5 rounded font-bold">
                        <Building2 size={10} />
                        <span>{q.company}</span>
                      </span>
                    )}
                    {q.year && (
                      <span className="flex items-center space-x-1 bg-blue-500/10 text-blue-600 px-2 py-0.5 rounded font-bold">
                        <Calendar size={10} />
                        <span>{q.year}</span>
                      </span>
                    )}
                    {q.source && (
                      <span className="italic text-slate-400 hidden sm:inline">
                        Source label: {q.source} · Verification unavailable
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Prompt */}
                <div className="space-y-2">
                  <h3 className="font-display font-bold text-base sm:text-lg text-brand-textLightPrimary dark:text-brand-textDarkPrimary leading-snug">
                    {q.question}
                  </h3>
                  {q.problemStatement && (
                    <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary leading-relaxed whitespace-pre-line">
                      {q.problemStatement}
                    </p>
                  )}
                </div>

                {/* 4. DYNAMIC RENDER BY QUESTION TYPE */}

                {/* TYPE A: MCQ Options */}
                {q.questionType === 'MCQ' && q.options && q.options.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <p className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Select Correct Option:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, optIdx) => {
                        const optLetter = opt.trim().charAt(0).toUpperCase();
                        const isSelected = userChoice === optLetter || userChoice === opt;
                        const isCorrectOpt = (q.correctAnswer || '').trim().charAt(0).toUpperCase() === optLetter;

                        let btnStyle = 'border-brand-borderLight dark:border-brand-borderDark hover:bg-slate-50 dark:hover:bg-slate-800/60';
                        if (userChoice) {
                          if (isCorrectOpt) {
                            btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-600 font-bold';
                          } else if (isSelected && !isCorrectOpt) {
                            btnStyle = 'border-red-500 bg-red-500/10 text-red-600 font-bold';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleOptionClick(q._id, optLetter)}
                            className={`w-full p-3 text-left rounded-xl border text-xs transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {userChoice && isCorrectOpt && <CheckCircle2 size={16} className="text-emerald-500" />}
                            {userChoice && isSelected && !isCorrectOpt && <XCircle size={16} className="text-red-500" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* TYPE B: True/False Options */}
                {q.questionType === 'True/False' && (
                  <div className="space-y-2 pt-2">
                    <p className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Select Answer:</p>
                    <div className="flex space-x-3 max-w-xs">
                      {['True', 'False'].map((tfVal) => {
                        const isSelected = userChoice === tfVal;
                        const isCorrect = (q.correctAnswer || '').trim().toLowerCase() === tfVal.toLowerCase();

                        let btnStyle = 'border-brand-borderLight dark:border-brand-borderDark hover:bg-slate-50 dark:hover:bg-slate-800';
                        if (userChoice) {
                          if (isCorrect) {
                            btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-600 font-bold';
                          } else if (isSelected && !isCorrect) {
                            btnStyle = 'border-red-500 bg-red-500/10 text-red-600 font-bold';
                          }
                        }

                        return (
                          <button
                            key={tfVal}
                            onClick={() => handleOptionClick(q._id, tfVal)}
                            className={`flex-1 py-2.5 text-center rounded-xl border text-xs font-bold transition-all ${btnStyle}`}
                          >
                            {tfVal}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* TYPE C: Coding Input/Output Examples & Solution Link */}
                {q.questionType === 'Coding' && (
                  <div className="space-y-3 pt-2">
                    {q.constraints && (
                      <div className="p-3 bg-slate-100 dark:bg-slate-800/60 rounded-xl text-2xs font-mono text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                        <span className="font-bold">Constraints:</span> {q.constraints}
                      </div>
                    )}

                    {q.examples && q.examples.length > 0 && (
                      <div className="space-y-2">
                        {q.examples.map((ex, exIdx) => (
                          <div key={exIdx} className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-brand-borderLight/30 dark:border-brand-borderDark/30 text-xs space-y-1">
                            <p><span className="font-bold text-brand-primary">Input:</span> <code className="font-mono">{ex.input}</code></p>
                            <p><span className="font-bold text-emerald-600">Output:</span> <code className="font-mono">{ex.output}</code></p>
                            {ex.explanation && <p className="text-2xs text-brand-textLightSecondary italic">{ex.explanation}</p>}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center space-x-3 pt-2">
                      <Link
                        href={`/coderoom/${q.slug || 'two-sum'}`}
                        className="inline-flex items-center space-x-2 text-xs font-bold px-4 py-2 rounded-xl bg-brand-primary text-white hover:bg-brand-primary/95 transition-all shadow-soft-glow"
                      >
                        <Terminal size={14} />
                        <span>Solve in CodeRoom</span>
                      </Link>
                    </div>
                  </div>
                )}

                {/* Explanation / Model Answer Accordion */}
                <div className="pt-3 border-t border-brand-borderLight/30 dark:border-brand-borderDark/30 flex items-center justify-between">
                  <button
                    onClick={() => setOpenAnswerId(isAnswerOpen ? null : q._id)}
                    className="inline-flex items-center space-x-1.5 text-xs font-extrabold text-brand-primary hover:text-brand-primary/95"
                  >
                    <BookOpen size={14} />
                    <span>{isAnswerOpen ? "Hide Solution & Explanation" : "Reveal Solution & Explanation"}</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    {q.tags && q.tags.map((tag, tIdx) => (
                      <span key={tIdx} className="text-[10px] text-brand-textLightSecondary dark:text-brand-textDarkSecondary bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-semibold hidden md:inline">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Expanded Solution Panel */}
                {isAnswerOpen && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-brand-borderLight dark:border-brand-borderDark rounded-xl space-y-3 animate-fade-in">
                    
                    {q.correctAnswer && (
                      <div className="flex items-center space-x-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={16} />
                        <span>Correct Answer: {q.correctAnswer}</span>
                      </div>
                    )}

                    {q.explanation && (
                      <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                        <p className="font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary mb-1">Explanation:</p>
                        {q.explanation}
                      </div>
                    )}

                    {q.expectedSolution && (
                      <div className="space-y-1">
                        <p className="text-2xs font-extrabold uppercase text-brand-textLightSecondary">Expected Code Solution:</p>
                        <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-2xs overflow-x-auto leading-relaxed">
                          <code>{q.expectedSolution}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })
        ) : (
          <div className="bg-white dark:bg-brand-cardDark p-12 rounded-premium border border-brand-borderLight dark:border-brand-borderDark text-center space-y-3">
            <p className="text-xs text-brand-textLightSecondary font-bold">
              No questions match your current combination of Subject, Topic, Difficulty, or Type.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-xl shadow-soft-glow"
            >
              Reset Filters & View All
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
