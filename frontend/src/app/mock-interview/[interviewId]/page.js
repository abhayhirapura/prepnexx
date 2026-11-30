'use client';

import { apiFetch } from '@/utils/api';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Send, Sparkles, Loader2, ArrowLeft, Award, ThumbsUp, ThumbsDown, Clock, AlertTriangle, CheckCircle2, ShieldAlert
} from 'lucide-react';

const OFFLINE_DEMO_QUESTIONS_BANK = {
  DSA: [
    {
      questionText: "What is the time complexity of searching in a balanced Binary Search Tree (BST)?",
      questionType: "MCQ",
      options: ["A) O(1)", "B) O(log N)", "C) O(N)", "D) O(N log N)"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the difference between an array and a linked list, and when to use which.",
      questionType: "Subjective"
    },
    {
      questionText: "Which data structure operates on a First-In-First-Out (FIFO) basis?",
      questionType: "MCQ",
      options: ["A) Stack", "B) Queue", "C) Tree", "D) Hash Table"],
      correctAnswer: "B"
    },
    {
      questionText: "What is dynamic programming? Explain the concept of memoization with Fibonacci sequence.",
      questionType: "Subjective"
    },
    {
      questionText: "Which data structure is primarily used to implement recursion in computer programs?",
      questionType: "MCQ",
      options: ["A) Queue", "B) Stack", "C) Linked List", "D) Binary Tree"],
      correctAnswer: "B"
    },
    {
      questionText: "How does Dijkstra's algorithm find the shortest path in a weighted graph?",
      questionType: "Subjective"
    },
    {
      questionText: "In-order traversal of a Binary Search Tree (BST) visits nodes in which order?",
      questionType: "MCQ",
      options: ["A) Reverse sorted order", "B) Sorted ascending order", "C) Pre-order traversal", "D) Randomized order"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the difference between Depth First Search (DFS) and Breadth First Search (BFS) in trees/graphs.",
      questionType: "Subjective"
    },
    {
      questionText: "What is the average-case time complexity of searching for an element in a Hash Table?",
      questionType: "MCQ",
      options: ["A) O(log N)", "B) O(1)", "C) O(N)", "D) O(N log N)"],
      correctAnswer: "B"
    },
    {
      questionText: "What is a collision in a Hash Table? Explain chaining and open addressing techniques to resolve it.",
      questionType: "Subjective"
    }
  ],
  OOPs: [
    {
      questionText: "Which Object-Oriented Programming (OOP) concept supports code reusability through hierarchical classes?",
      questionType: "MCQ",
      options: ["A) Polymorphism", "B) Inheritance", "C) Encapsulation", "D) Abstraction"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the four main pillars of Object-Oriented Programming with real-world analogies.",
      questionType: "Subjective"
    },
    {
      questionText: "Restricting direct access to an object's components and bundling data and methods together is known as:",
      questionType: "MCQ",
      options: ["A) Inheritance", "B) Encapsulation", "C) Abstraction", "D) Polymorphism"],
      correctAnswer: "B"
    },
    {
      questionText: "What is the difference between an abstract class and an interface? When should you use which?",
      questionType: "Subjective"
    },
    {
      questionText: "Defining multiple methods with the same name but different parameter signatures in a single class is:",
      questionType: "MCQ",
      options: ["A) Method overriding", "B) Method overloading", "C) Operator overloading", "D) Runtime polymorphism"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain runtime polymorphism (method overriding) and how it is achieved in OOP.",
      questionType: "Subjective"
    },
    {
      questionText: "The ability of an object to take on many forms depending on execution context is:",
      questionType: "MCQ",
      options: ["A) Inheritance", "B) Polymorphism", "C) Encapsulation", "D) Abstraction"],
      correctAnswer: "B"
    },
    {
      questionText: "What are constructors and destructors? Explain the role of a copy constructor in C++ or Java.",
      questionType: "Subjective"
    },
    {
      questionText: "Hiding complexity and showing only essential interfaces to users is achieved via:",
      questionType: "MCQ",
      options: ["A) Encapsulation", "B) Abstraction", "C) Polymorphism", "D) Inheritance"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the difference between composition and inheritance (HAS-A vs IS-A relationship).",
      questionType: "Subjective"
    }
  ],
  CN: [
    {
      questionText: "Which layer of the OSI model handles logical routing of data packets across different networks?",
      questionType: "MCQ",
      options: ["A) Physical Layer", "B) Network Layer", "C) Transport Layer", "D) Application Layer"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the differences between TCP and UDP protocols, and provide typical use cases for each.",
      questionType: "Subjective"
    },
    {
      questionText: "Which protocol is used to assign IP addresses dynamically to devices on a network?",
      questionType: "MCQ",
      options: ["A) DNS", "B) DHCP", "C) SMTP", "D) HTTP"],
      correctAnswer: "B"
    },
    {
      questionText: "Can you explain the 7 layers of the OSI model and the primary function of each layer?",
      questionType: "Subjective"
    },
    {
      questionText: "What is the standard port number used for secure HTTPS web traffic?",
      questionType: "MCQ",
      options: ["A) 80", "B) 443", "C) 8080", "D) 22"],
      correctAnswer: "B"
    },
    {
      questionText: "What is the Domain Name System (DNS) and how does DNS resolution work step-by-step?",
      questionType: "Subjective"
    },
    {
      questionText: "Transmission Control Protocol (TCP) is categorized as which type of protocol?",
      questionType: "MCQ",
      options: ["A) Connectionless", "B) Connection-oriented", "C) Stateless", "D) Route-defined"],
      correctAnswer: "B"
    },
    {
      questionText: "How does the TCP three-way handshake work during connection establishment?",
      questionType: "Subjective"
    },
    {
      questionText: "An Internet Protocol (IP) address is used at which layer of the network stack?",
      questionType: "MCQ",
      options: ["A) Data Link Layer", "B) Network Layer", "C) Transport Layer", "D) Physical Layer"],
      correctAnswer: "B"
    },
    {
      questionText: "What is the difference between IPv4 and IPv6, and why is the transition to IPv6 necessary?",
      questionType: "Subjective"
    }
  ],
  DBMS: [
    {
      questionText: "Which SQL constraint is used to uniquely identify each record in a database table?",
      questionType: "MCQ",
      options: ["A) Unique Key", "B) Primary Key", "C) Foreign Key", "D) Default Key"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the ACID properties of database transactions with real-world examples.",
      questionType: "Subjective"
    },
    {
      questionText: "In database transactions, what does the letter 'A' stand for in the acronym ACID?",
      questionType: "MCQ",
      options: ["A) Accuracy", "B) Atomicity", "C) Authority", "D) Availability"],
      correctAnswer: "B"
    },
    {
      questionText: "What is database normalization? Explain 1NF, 2NF, and 3NF design forms.",
      questionType: "Subjective"
    },
    {
      questionText: "A key that links a primary key of another table is called a:",
      questionType: "MCQ",
      options: ["A) Super Key", "B) Foreign Key", "C) Primary Key", "D) Candidate Key"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the differences between SQL (Relational) and NoSQL (Document) databases. When to use MongoDB over PostgreSQL?",
      questionType: "Subjective"
    },
    {
      questionText: "Which SQL command is used to remove all records from a table without deleting the table structure?",
      questionType: "MCQ",
      options: ["A) DELETE", "B) TRUNCATE", "C) DROP", "D) REMOVE"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain database indexing and how it improves query retrieval times. What are the downsides?",
      questionType: "Subjective"
    },
    {
      questionText: "Which JOIN returns all records when there is a match in either the left or the right table?",
      questionType: "MCQ",
      options: ["A) Inner Join", "B) Full Outer Join", "C) Left Outer Join", "D) Self Join"],
      correctAnswer: "B"
    },
    {
      questionText: "What is a transaction deadlock in DBMS? How can it be detected and prevented?",
      questionType: "Subjective"
    }
  ],
  AI: [
    {
      questionText: "The Turing Test was originally designed in artificial intelligence to measure a machine's:",
      questionType: "MCQ",
      options: ["A) Computing power", "B) Human-like intelligence", "C) Database retrieval speed", "D) Electrical efficiency"],
      correctAnswer: "B"
    },
    {
      questionText: "What is Artificial Intelligence? Explain the distinction between Weak AI and Strong (General) AI.",
      questionType: "Subjective"
    },
    {
      questionText: "A search algorithm that expands nodes based on the lowest cumulative path cost is:",
      questionType: "MCQ",
      options: ["A) Depth-First Search", "B) Uniform Cost Search", "C) Breadth-First Search", "D) Greedy Best-First"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain state space search in AI and how heuristic functions help guide search algorithms.",
      questionType: "Subjective"
    },
    {
      questionText: "In artificial intelligence, what does NLP stand for?",
      questionType: "MCQ",
      options: ["A) Network Logic Protocol", "B) Natural Language Processing", "C) Neural Layer Platform", "D) Node Layout Programming"],
      correctAnswer: "B"
    },
    {
      questionText: "What is reinforcement learning? Explain agent, environment, state, action, and reward.",
      questionType: "Subjective"
    },
    {
      questionText: "Expert systems are computer programs built using which primary components?",
      questionType: "MCQ",
      options: ["A) CPU and RAM only", "B) Knowledge base and inference engine", "C) Graph networks and databases", "D) Neural layers"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the differences between supervised, unsupervised, and semi-supervised learning methods.",
      questionType: "Subjective"
    },
    {
      questionText: "Which heuristic search algorithm is optimal and complete if the heuristic is admissible?",
      questionType: "MCQ",
      options: ["A) Depth-First Search", "B) A* Search", "C) Greedy Search", "D) Hill Climbing"],
      correctAnswer: "B"
    },
    {
      questionText: "What is Natural Language Processing? Explain tokenization, stemming, and lemmatization.",
      questionType: "Subjective"
    }
  ],
  ML: [
    {
      questionText: "Which algorithm is commonly used for classification tasks by dividing data points using splitting criteria?",
      questionType: "MCQ",
      options: ["A) Linear Regression", "B) Decision Tree", "C) K-Means Clustering", "D) Principal Component Analysis"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the bias-variance tradeoff in machine learning. How do you balance underfitting vs overfitting?",
      questionType: "Subjective"
    },
    {
      questionText: "K-Means is a popular machine learning algorithm categorized under which type?",
      questionType: "MCQ",
      options: ["A) Supervised Learning", "B) Unsupervised Learning", "C) Reinforcement Learning", "D) Semi-supervised Learning"],
      correctAnswer: "B"
    },
    {
      questionText: "How does a Decision Tree algorithm make splits? Explain entropy and information gain.",
      questionType: "Subjective"
    },
    {
      questionText: "Overfitting in machine learning models represents a situation where the model:",
      questionType: "MCQ",
      options: ["A) Fails to find patterns in train data", "B) Performs well on training data but poorly on unseen test data", "C) Performs equally well on both sets", "D) Converges too fast"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain the difference between L1 (Lasso) and L2 (Ridge) regularization techniques.",
      questionType: "Subjective"
    },
    {
      questionText: "Which of the following evaluation metrics is commonly used to measure regression model errors?",
      questionType: "MCQ",
      options: ["A) Accuracy", "B) Mean Squared Error", "C) F1-Score", "D) Precision"],
      correctAnswer: "B"
    },
    {
      questionText: "What is a confusion matrix? Explain Precision, Recall, and F1-Score.",
      questionType: "Subjective"
    },
    {
      questionText: "Which of these is a widely used machine learning technique for dimensionality reduction?",
      questionType: "MCQ",
      options: ["A) K-Nearest Neighbors", "B) Principal Component Analysis (PCA)", "C) Logistic Regression", "D) Random Forest"],
      correctAnswer: "B"
    },
    {
      questionText: "Explain how Gradient Descent works to minimize cost functions during machine learning model training.",
      questionType: "Subjective"
    }
  ],
  HR: [
    {
      questionText: "What is considered standard professional protocol when resigning from an organization?",
      questionType: "MCQ",
      options: ["A) Leaving without informing", "B) Providing a formal notice period", "C) Complaining on social media", "D) Deleting source files"],
      correctAnswer: "B"
    },
    {
      questionText: "Tell me about yourself, your career path, and why you are interested in our organization.",
      questionType: "Subjective"
    },
    {
      questionText: "What is the best way to handle negative constructive criticism from a team leader?",
      questionType: "MCQ",
      options: ["A) Resign immediately", "B) Listen carefully, ask clarifying questions, and make a plan to improve", "C) Defend yourself aggressively", "D) Ignore the feedback"],
      correctAnswer: "B"
    },
    {
      questionText: "Describe a time you faced a difficult conflict in a team. How did you handle and resolve it?",
      questionType: "Subjective"
    },
    {
      questionText: "Where do you see yourself in five years, and how does this role fit your career plans?",
      questionType: "Subjective"
    },
    {
      questionText: "What is the primary corporate goal of holding regular employee performance appraisal reviews?",
      questionType: "MCQ",
      options: ["A) Criticizing personal habits", "B) Evaluating past contributions and aligning future growth", "C) Increasing workload", "D) Reducing salary benefits"],
      correctAnswer: "B"
    },
    {
      questionText: "Which professional platform is considered best suited for corporate business networking?",
      questionType: "MCQ",
      options: ["A) Instagram", "B) LinkedIn", "C) TikTok", "D) Pinterest"],
      correctAnswer: "B"
    },
    {
      questionText: "What are your greatest professional strengths, and how do you plan to address your weaknesses?",
      questionType: "Subjective"
    },
    {
      questionText: "Why should our company choose you over other qualified candidates for this position?",
      questionType: "Subjective"
    },
    {
      questionText: "Which method is commonly recommended to structure answers in behavioral interviews?",
      questionType: "MCQ",
      options: ["A) Guessing", "B) STAR Method (Situation, Task, Action, Result)", "C) Short summaries", "D) Question-back method"],
      correctAnswer: "B"
    }
  ]
};

OFFLINE_DEMO_QUESTIONS_BANK.Technical = OFFLINE_DEMO_QUESTIONS_BANK.DSA;

const shuffleArray = (array) => {
  if (!Array.isArray(array) || array.length === 0) return [];
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const generateDemoQuestions = (category, length) => {
  const normCat = category ? category.trim() : '';
  const pool = OFFLINE_DEMO_QUESTIONS_BANK[normCat] 
    || OFFLINE_DEMO_QUESTIONS_BANK[category] 
    || OFFLINE_DEMO_QUESTIONS_BANK.Technical 
    || OFFLINE_DEMO_QUESTIONS_BANK.DSA 
    || Object.values(OFFLINE_DEMO_QUESTIONS_BANK)[0] 
    || [];

  const shuffledPool = shuffleArray(pool);
  if (!shuffledPool || shuffledPool.length === 0) return [];
  
  const result = [];
  const count = length || 5;
  for (let i = 0; i < count; i++) {
    const item = shuffledPool[i % shuffledPool.length];
    if (!item) continue;
    
    if (item.questionType === 'MCQ' && Array.isArray(item.options)) {
      const cleanedOptions = item.options.map(o => o.replace(/^[A-D]\)\s*/, ''));
      const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
      const letters = ['A', 'B', 'C', 'D'];
      const newOptions = [];
      let newCorrect = 'A';
      
      order.forEach((origIdx, newIdx) => {
        newOptions.push(`${letters[newIdx]}) ${cleanedOptions[origIdx]}`);
        const origLetter = ['A', 'B', 'C', 'D'][origIdx];
        if (origLetter === item.correctAnswer) {
          newCorrect = letters[newIdx];
        }
      });
      
      result.push({
        questionText: item.questionText,
        questionType: 'MCQ',
        options: newOptions,
        correctAnswer: newCorrect
      });
    } else {
      result.push({
        questionText: item.questionText,
        questionType: item.questionType || 'Subjective',
        options: item.options || [],
        correctAnswer: item.correctAnswer || ''
      });
    }
  }
  return result;
};


export default function MockInterviewSession() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loading: authLoading, getToken } = useAuth();

  const interviewId = params.interviewId;
  const isDemo = interviewId === 'demo-session-99';

  // State Variables
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [finished, setFinished] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [interview, setInterview] = useState(null);

  // Active Questions State
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);

  // Inputs State
  const [textAnswer, setTextAnswer] = useState('');
  const [selectedMCQ, setSelectedMCQ] = useState('');

  // Timers State
  const [overallTimeLeft, setOverallTimeLeft] = useState(5400); // 90 mins (5400s)
  const [questionTimeLeft, setQuestionTimeLeft] = useState(90); // 30s MCQ / 90s Subjective

  // Timer References
  const overallTimerRef = useRef(null);
  const questionTimerRef = useRef(null);

  // Sync / Load Initial Data
  const initializeSession = async () => {
    setError(null);
    setLoading(true);
    try {
      // 1. Check LocalStorage cache for recovery
      const cachedSessionKey = `prepnex-interview-active-${interviewId}`;
      const cached = localStorage.getItem(cachedSessionKey);

      if (isDemo && cached) {
        const saved = JSON.parse(cached);
        setQuestions(saved.questions || []);
        setCurrentIdx(saved.currentIdx || 0);
        setUserAnswers(saved.userAnswers || []);
        setOverallTimeLeft(saved.overallTimeLeft !== undefined ? saved.overallTimeLeft : 5400);
        setQuestionTimeLeft(saved.questionTimeLeft !== undefined ? saved.questionTimeLeft : 90);
        setTextAnswer(saved.textAnswer || '');
        setSelectedMCQ(saved.selectedMCQ || '');
        setFinished(saved.finished || false);
        setReportData(saved.reportData || null);
        setShowReport(saved.showReport || false);
        setInterview(saved.interview || null);
        setLoading(false);
        return;
      }

      // 2. Offline Demo Setup
      if (isDemo) {
        const qCount = parseInt(searchParams.get('length'), 10) || 6;
        const category = searchParams.get('type') || 'Technical';
        const demoQs = generateDemoQuestions(category, qCount);
        setQuestions(demoQs);
        setQuestionTimeLeft(demoQs[0]?.questionType === 'MCQ' ? 30 : 90);
        setInterview({ type: category, difficulty: searchParams.get('difficulty') || 'Medium' });
        setLoading(false);
        return;
      }

      // 3. Online Active Setup
      const res = await apiFetch(`/api/interviews/${interviewId}`, {}, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load this interview.');
      setInterview(data);

      if (data.status === 'Completed') {
        setFinished(true);
        setReportData(data);
        setShowReport(true);
        setQuestions(data.questions || []);
      } else {
        setQuestions(data.questions || []);
        // Match current progress index
        const answeredCount = data.transcript.filter(t => t.role === 'user').length;
        setCurrentIdx(answeredCount);
        setUserAnswers(data.transcript.filter(t => t.role === 'user').map(t => t.text));
        setFinished(answeredCount >= data.questions.length);
        const currentQ = data.questions[answeredCount];
        setQuestionTimeLeft(currentQ ? (currentQ.questionType === 'MCQ' ? 30 : 90) : 90);
      }
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) initializeSession();
  }, [interviewId, authLoading]);

  // Persist State to LocalStorage on changes
  useEffect(() => {
    if (loading || !isDemo) return;
    const sessionData = {
      questions,
      currentIdx,
      userAnswers,
      overallTimeLeft,
      questionTimeLeft,
      textAnswer,
      selectedMCQ,
      finished,
      reportData,
      showReport,
      interview
    };
    localStorage.setItem(`prepnex-interview-active-${interviewId}`, JSON.stringify(sessionData));
  }, [loading, questions, currentIdx, userAnswers, overallTimeLeft, questionTimeLeft, textAnswer, selectedMCQ, finished, reportData, showReport, interview]);

  // Sound Beep Generator (Anti-cheat/timeout alert)
  const playBeep = (freq = 600, duration = 0.08) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  };

  // Timer Tick Handling
  useEffect(() => {
    if (loading || finished || showReport || processing) return;

    // Overall Session Timer Tick
    overallTimerRef.current = setInterval(() => {
      setOverallTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(overallTimerRef.current);
          clearInterval(questionTimerRef.current);
          handleTimeoutSubmitInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Per-Question Timer Tick
    questionTimerRef.current = setInterval(() => {
      setQuestionTimeLeft(prev => {
        if (prev <= 1) {
          // Play buzzer beep
          playBeep(400, 0.25);
          autoSubmitQuestionTimeout();
          return 0;
        }
        if (prev <= 6) {
          playBeep(700, 0.06);
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(overallTimerRef.current);
      clearInterval(questionTimerRef.current);
    };
  }, [loading, finished, showReport, processing, currentIdx]);

  // Alert on Page Leave/Refresh
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!finished && !showReport) {
        const msg = 'Leaving will forfeit your active interview progress. Are you sure?';
        e.returnValue = msg;
        return msg;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [finished, showReport]);

  // Auto-Submit on Overall Timeout
  const handleTimeoutSubmitInterview = async () => {
    setProcessing(true);
    // Fill remaining questions with timeout answers
    const remainingCount = questions.length - userAnswers.length;
    const updatedAnswers = [...userAnswers];
    for (let i = 0; i < remainingCount; i++) {
      updatedAnswers.push("(No response - overall interview session timeout exceeded)");
    }
    setUserAnswers(updatedAnswers);
    setFinished(true);
    setProcessing(false);
    playBeep(300, 0.5);
    await handleCompileReport(updatedAnswers);
  };

  // Auto-Submit on single Question Timeout
  const autoSubmitQuestionTimeout = async () => {
    await submitResponse("(No response - time limit exceeded)");
  };

  // Submit Answer Action
  const submitResponse = async (ansText) => {
    if (processing || !questions[currentIdx]) return;
    setError(null);
    setProcessing(true);

    const activeQ = questions[currentIdx];
    const finalAnswer = ansText !== undefined ? ansText : (activeQ.questionType === 'MCQ' ? selectedMCQ : textAnswer);

    const nextAnswers = [...userAnswers, finalAnswer];
    const isLast = currentIdx + 1 >= questions.length;

    if (isDemo) {
      setUserAnswers(nextAnswers);
      setTextAnswer('');
      setSelectedMCQ('');
      setTimeout(async () => {
        if (isLast) {
          setFinished(true);
          setProcessing(false);
          await handleCompileReport(nextAnswers);
        } else {
          const nextQIdx = currentIdx + 1;
          setCurrentIdx(nextQIdx);
          setQuestionTimeLeft(questions[nextQIdx].questionType === 'MCQ' ? 30 : 90);
          setProcessing(false);
        }
      }, 1000);
      return;
    }

    try {

      const res = await apiFetch('/api/interviews/answer', {
        method: 'POST',
        body: JSON.stringify({ interviewId, answer: finalAnswer })
      }, getToken);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Unable to save your answer.');
      setUserAnswers(nextAnswers);
      setTextAnswer('');
      setSelectedMCQ('');

      if (data.finished) {
        setFinished(true);
        setProcessing(false);
        await handleCompileReport(nextAnswers);
      } else {
        const nextQIdx = currentIdx + 1;
        setCurrentIdx(nextQIdx);
        setQuestionTimeLeft(data.timer || (questions[nextQIdx].questionType === 'MCQ' ? 30 : 90));
        setProcessing(false);
      }
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  // Compile scorecard report
  const handleCompileReport = async (finalAnswersArray = userAnswers) => {
    setEvaluating(true);

    if (isDemo) {
      setTimeout(() => {
        // Evaluate offline based on rubric
        let totalScore = 0;
        let mcqCorrect = 0;
        let mcqCount = 0;
        let subjectiveCount = 0;
        let skippedCount = 0;
        let gibberishCount = 0;

        const evaluatedQs = questions.map((q, i) => {
          const ans = (finalAnswersArray[i] || '').trim();
          let score = 0;
          let evalText = '';

          const isSkipped = !ans || ans.startsWith('(Skipped') || ans.startsWith('(No response');
          const isGibberish = !isSkipped && (ans.length < 5 || ans.toLowerCase() === 'abc');

          if (q.questionType === 'MCQ') {
            mcqCount++;
            if (isSkipped) {
              score = 0;
              evalText = "Skipped multiple choice question.";
              skippedCount++;
            } else {
              const uChoice = ans.charAt(0).toUpperCase();
              const cChoice = q.correctAnswer.charAt(0).toUpperCase();
              if (uChoice === cChoice) {
                score = 100;
                evalText = "Correct option chosen.";
                mcqCorrect++;
              } else {
                score = 0;
                evalText = `Incorrect option chosen. Correct was ${cChoice}.`;
              }
            }
          } else {
            subjectiveCount++;
            if (isSkipped) {
              score = 0;
              evalText = "Skipped subjective question.";
              skippedCount++;
            } else if (isGibberish) {
              score = 0;
              evalText = "Incomplete response. Provided text is too short or gibberish.";
              gibberishCount++;
            } else {
              const words = ans.split(/\s+/).length;
              if (words < 10) {
                score = 30;
                evalText = "Very short response. Needs more details.";
              } else if (words < 25) {
                score = 60;
                evalText = "Basic answer. Mentioned core concepts but lacks depth.";
              } else {
                score = 85;
                evalText = "Good response with reasonable details.";
              }
            }
          }

          return {
            ...q,
            userAnswer: ans,
            score,
            evaluationText: evalText
          };
        });

        const accuracyScore = mcqCount > 0 ? Math.round((mcqCorrect / mcqCount) * 100) : 100;
        const timeManagementScore = Math.max(0, Math.round(((questions.length - skippedCount) / questions.length) * 100));
        
        const validSubScores = evaluatedQs.filter(q => q.questionType === 'Subjective').map(q => q.score);
        const technicalScore = validSubScores.length > 0 
          ? Math.round(validSubScores.reduce((a, b) => a + b, 0) / validSubScores.length)
          : 80;

        let communicationScore = 100;
        if (subjectiveCount > 0) {
          const validSub = evaluatedQs.filter(q => q.questionType === 'Subjective' && q.score > 10).length;
          communicationScore = Math.round((validSub / subjectiveCount) * 100);
        }

        const confidenceScore = Math.max(0, 100 - (skippedCount * 20) - (gibberishCount * 15));
        const grammarScore = (skippedCount + gibberishCount === questions.length) ? 0 : 85;

        const overallScore = Math.round(
          (technicalScore * 0.3) +
          (communicationScore * 0.2) +
          (accuracyScore * 0.25) +
          (timeManagementScore * 0.15) +
          (confidenceScore * 0.1)
        );

        const strengths = [];
        const weaknesses = [];
        const suggestions = [];

        if (accuracyScore >= 80) strengths.push("Strong performance in multiple choice questions.");
        else weaknesses.push("Factual MCQ accuracy was low, indicating weak fundamentals.");

        if (communicationScore >= 70) strengths.push("Descriptive answers had reasonable sentence structures.");
        else weaknesses.push("Descriptive answers were lacking depth, too short, or missing details.");

        if (skippedCount > 0) {
          weaknesses.push("Reluctance to attempt questions (high number of skips/timeouts).");
          suggestions.push("Manage time better to prevent question timeouts and skips.");
        }

        if (gibberishCount > 0) {
          weaknesses.push("Answers containing gibberish ('abc') were marked very weak.");
          suggestions.push("Avoid gibberish responses. Focus on technical core concepts.");
        }

        if (strengths.length === 0) strengths.push("Successfully finished session questions.");
        if (weaknesses.length === 0) weaknesses.push("No major weaknesses found.");
        if (suggestions.length === 0) suggestions.push("Keep practicing to gain placement confidence.");

        const report = {
          overallScore,
          communicationScore,
          technicalScore,
          grammarScore,
          confidenceScore,
          accuracyScore,
          timeManagementScore,
          strengths,
          weaknesses,
          suggestions,
          questions: evaluatedQs
        };

        // Cache completed report
        const cachedHistory = localStorage.getItem('prepnex-interview-history');
        const historyList = cachedHistory ? JSON.parse(cachedHistory) : [];
        const newRecord = {
          _id: `demo-${Date.now()}`,
          type: 'Technical',
          difficulty: 'Medium',
          overallScore,
          status: 'Completed',
          completedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('prepnex-interview-history', JSON.stringify([newRecord, ...historyList]));

        setReportData(report);
        setShowReport(true);
        setEvaluating(false);
      }, 2500);
      return;
    }

    try {

      const res = await apiFetch('/api/interviews/end', {
        method: 'POST',
        body: JSON.stringify({ interviewId })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to generate the interview report.');
      setError(null);
      setReportData(data);
      setShowReport(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleDonePractice = () => {
    localStorage.removeItem(`prepnex-interview-active-${interviewId}`);
    router.push('/mock-interview');
  };

  // Safe report metrics extraction for rendering
  const rOverall = reportData?.overallScore ?? 0;
  const rTech = reportData ? (Number.isFinite(reportData.technicalScore) ? reportData.technicalScore : rOverall) : 0;
  const rComm = reportData ? (Number.isFinite(reportData.communicationScore) ? reportData.communicationScore : rOverall) : 0;
  const rAcc = reportData ? (Number.isFinite(reportData.accuracyScore) ? reportData.accuracyScore : rOverall) : 0;
  const rTime = reportData ? (Number.isFinite(reportData.timeManagementScore) ? reportData.timeManagementScore : rOverall) : 0;
  const rConf = reportData ? (Number.isFinite(reportData.confidenceScore) ? reportData.confidenceScore : rOverall) : 0;
  const rGram = reportData ? (Number.isFinite(reportData.grammarScore) ? reportData.grammarScore : null) : 0;

  const rStrengths = (reportData?.strengths && reportData.strengths.length > 0) 
    ? reportData.strengths 
    : ["Demonstrated solid core technical understanding."];
  const rWeaknesses = (reportData?.weaknesses && reportData.weaknesses.length > 0) 
    ? reportData.weaknesses 
    : ["Focus on optimizing response depth and speed."];
  const rSuggestions = (reportData?.suggestions && reportData.suggestions.length > 0) 
    ? reportData.suggestions 
    : ["Continue practicing under timed interview conditions."];

  // Helper formatting for overall timer
  const formatOverallTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return hrs > 0 ? `${hrs}:${mins}:${secs}` : `${mins}:${secs}`;
  };

  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 size={36} className="animate-spin text-brand-primary" />
        <p className="text-xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
          Connecting to AI interviewer...
        </p>
      </div>
    );
  }

  // Active question item details
  const activeQ = questions[currentIdx];
  const progressPercent = questions.length > 0 ? Math.round((currentIdx / questions.length) * 100) : 0;

  return (
    <div className="min-h-[calc(100vh-72px)] bg-slate-50/50 dark:bg-brand-bgDark flex flex-col justify-between font-sans">
      
      {error && (
        <div className="p-4 text-sm text-red-600" role="alert">
          {error}
          {!interview && <button type="button" className="ml-3 underline" onClick={initializeSession}>Try again</button>}
        </div>
      )}
      {/* 1. TOP BAR CONTROL */}
      <div className="border-b border-brand-borderLight dark:border-brand-borderDark px-6 py-3 bg-white dark:bg-brand-cardDark flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleDonePractice}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 className="text-xs font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary uppercase tracking-wider">
              {isDemo ? 'Technical' : (interview?.type || 'Technical')} Mock Session
            </h2>
            <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
              Difficulty: {isDemo ? 'Medium' : (interview?.difficulty || 'Medium')} • Status: {showReport ? 'Evaluated' : 'Active'}
            </p>
          </div>
        </div>

        {/* Overall Interview Session Clock */}
        {!showReport && (
          <div className="flex items-center space-x-2 bg-brand-primary/5 text-brand-primary border border-brand-primary/20 px-3 py-1.5 rounded-xl font-bold text-xs shadow-sm">
            <Clock size={14} className="animate-pulse" />
            <span className="font-mono">{formatOverallTime(overallTimeLeft)}</span>
          </div>
        )}
      </div>

      {/* 2. MAIN BODY PANEL */}
      <div className="flex-1 p-6 flex flex-col items-center justify-center max-w-4xl w-full mx-auto">
        
        {!showReport ? (
          
          /* LIVE Q&A DIALOG CARD SCREEN */
          <div className="w-full space-y-6">
            
            {/* Progress Bar Header */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-2xs font-extrabold text-brand-textLightSecondary uppercase tracking-wider">
                <span>Progress: Question {currentIdx + 1} of {questions.length}</span>
                <span>{progressPercent}% Complete</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-premium-gradient rounded-full transition-all duration-500 shadow-purple-glow"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Main Question Dialog Card */}
            <div className="bg-white dark:bg-brand-cardDark border border-brand-borderLight dark:border-brand-borderDark rounded-premium p-6 md:p-8 shadow-soft-glow relative transition-all duration-300 hover:shadow-premium-glow">
              
              {/* Question Countdown Circular widget */}
              <div className="absolute top-4 right-4 flex items-center space-x-2">
                <span className="text-3xs font-extrabold text-brand-textLightSecondary uppercase">Timer</span>
                <div className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black ${
                  questionTimeLeft <= 10 
                    ? 'text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 animate-pulse' 
                    : 'text-brand-primary bg-brand-primary/5 border border-brand-primary/20'
                }`}>
                  {questionTimeLeft}s
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-4 pt-4">
                <div className="inline-flex text-[10px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-full bg-brand-primary/5 text-brand-primary border border-brand-primary/10">
                  {activeQ?.questionType || 'Subjective'} Question
                </div>
                <h3 className="font-display font-extrabold text-sm md:text-base leading-relaxed text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                  {activeQ?.questionText || 'Loading question...'}
                </h3>
              </div>

              {/* Answers Input Area */}
              <div className="mt-8 border-t border-slate-100 dark:border-slate-800/80 pt-6">
                
                {activeQ?.questionType === 'MCQ' ? (
                  
                  /* MCQ Selection Layout */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeQ.options?.map((option, index) => {
                      const optChar = option.trim().charAt(0).toUpperCase();
                      const isSelected = selectedMCQ === option;
                      return (
                        <button
                          key={index}
                          type="button"
                          disabled={processing}
                          onClick={() => {
                            setSelectedMCQ(option);
                            playBeep(800, 0.05);
                          }}
                          className={`p-4 rounded-xl text-left border text-xs font-bold transition-all duration-150 transform hover:scale-[1.01] flex items-center space-x-3 disabled:opacity-50 ${
                            isSelected
                              ? 'border-brand-primary bg-brand-primary/5 text-brand-primary shadow-sm ring-1 ring-brand-primary'
                              : 'border-brand-borderLight dark:border-brand-borderDark text-brand-textLightPrimary dark:text-brand-textDarkPrimary hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black tracking-wider transition-colors ${
                            isSelected ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}>
                            {optChar}
                          </div>
                          <span className="flex-1">{option.replace(/^[A-D]\)\s*/, '')}</span>
                        </button>
                      );
                    })}
                  </div>

                ) : (

                  /* Subjective Text Area Input Layout */
                  <div className="space-y-3">
                    <textarea
                      placeholder="Type your detailed response here (Minimum 5 characters for full evaluation)..."
                      value={textAnswer}
                      onChange={(e) => {
                        setTextAnswer(e.target.value);
                      }}
                      disabled={processing}
                      rows={5}
                      className="w-full px-4 py-3 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all disabled:opacity-50"
                    />
                    <div className="flex justify-between items-center text-3xs font-semibold text-brand-textLightSecondary">
                      <span>Length: {textAnswer.trim().length} character(s)</span>
                      <span>Rubric limits apply</span>
                    </div>
                  </div>

                )}

              </div>
            </div>

            {/* Anti-Cheat submitting button panels */}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => submitResponse("(Skipped question)")}
                disabled={processing}
                className="px-5 py-2.5 border border-brand-borderLight dark:border-brand-borderDark bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-xs font-extrabold rounded-xl transition-all disabled:opacity-50 text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-1.5"
              >
                <span>Skip Question</span>
              </button>

              <button
                type="button"
                onClick={() => submitResponse()}
                disabled={processing || (activeQ?.questionType === 'MCQ' ? !selectedMCQ : !textAnswer.trim())}
                className="px-6 py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold rounded-xl disabled:opacity-50 transition-all shadow-soft-glow flex items-center space-x-2"
              >
                {processing ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                <span>Submit & Next</span>
              </button>
            </div>

          </div>

        ) : (

          /* FINAL PERFORMANCE SCORECARD */
          <div className="w-full space-y-6 py-4 animate-fade-in">
            
            {/* Scorecard Widget Banner */}
            <div className="bg-white dark:bg-brand-cardDark border border-brand-borderLight dark:border-brand-borderDark rounded-premium p-6 md:p-8 shadow-soft-glow grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
              <div className="md:col-span-3 space-y-2">
                <div className="inline-flex items-center space-x-1.5 text-xs text-brand-primary font-bold bg-brand-primary/5 px-2.5 py-0.5 rounded-full border border-brand-primary/10">
                  <Award size={12} />
                  <span>Placement Evaluation Complete</span>
                </div>
                <h3 className="font-display font-extrabold text-xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                  Mock Interview Feedback Card
                </h3>
                <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary leading-relaxed">
                  Your metrics have been dynamically processed. Check the breakdowns and suggestions below to focus your practice.
                </p>
              </div>

              {/* Overall Score Circle */}
              <div className="flex flex-col items-center justify-center">
                <div className="w-24 h-24 rounded-full border-4 border-brand-primary flex flex-col items-center justify-center bg-brand-primary/5 shadow-purple-glow">
                  <span className="text-2xl font-black text-brand-primary">{rOverall}%</span>
                  <span className="text-[9px] font-bold text-brand-textLightSecondary dark:text-brand-textDarkSecondary uppercase">Overall</span>
                </div>
              </div>
            </div>

            {/* Score Metric Bars Breakdown */}
            <div className="bg-white dark:bg-brand-cardDark p-6 border border-brand-borderLight dark:border-brand-borderDark rounded-premium shadow-soft-glow space-y-4">
              <h4 className="font-display font-bold text-xs text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
                <Sparkles size={14} className="text-brand-primary" />
                <span>Performance Breakdown</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                
                {/* 1. Technical Knowledge */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-3xs font-extrabold uppercase">
                    <span>Technical Knowledge</span>
                    <span>{rTech}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${rTech}%` }} />
                  </div>
                </div>

                {/* 2. Communication */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-3xs font-extrabold uppercase">
                    <span>Communication</span>
                    <span>{rComm}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: `${rComm}%` }} />
                  </div>
                </div>

                {/* 3. Accuracy */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-3xs font-extrabold uppercase">
                    <span>Accuracy (MCQs)</span>
                    <span>{rAcc}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${rAcc}%` }} />
                  </div>
                </div>

                {/* 4. Time Management */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-3xs font-extrabold uppercase">
                    <span>Time Management</span>
                    <span>{rTime}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500" style={{ width: `${rTime}%` }} />
                  </div>
                </div>

                {/* 5. Confidence */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-3xs font-extrabold uppercase">
                    <span>Confidence & Pace</span>
                    <span>{rConf}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${rConf}%` }} />
                  </div>
                </div>

                {/* 6. Grammar & Vocab */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-3xs font-extrabold uppercase">
                    <span>Grammar & Vocab</span>
                    <span>{rGram === null ? "Unavailable" : `${rGram}%`}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-pink-500" style={{ width: `${rGram ?? 0}%` }} />
                  </div>
                </div>

              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="bg-white dark:bg-brand-cardDark p-5 border border-brand-borderLight dark:border-brand-borderDark rounded-premium shadow-soft-glow space-y-3">
                <h4 className="font-display font-bold text-xs text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5">
                  <ThumbsUp size={14} />
                  <span>Key Strengths</span>
                </h4>
                <ul className="space-y-2 text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium list-disc pl-4">
                  {rStrengths.map((str, idx) => <li key={idx}>{str}</li>)}
                </ul>
              </div>

              <div className="bg-white dark:bg-brand-cardDark p-5 border border-brand-borderLight dark:border-brand-borderDark rounded-premium shadow-soft-glow space-y-3">
                <h4 className="font-display font-bold text-xs text-red-500 dark:text-red-400 flex items-center space-x-1.5">
                  <ThumbsDown size={14} />
                  <span>Areas of Improvement</span>
                </h4>
                <ul className="space-y-2 text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium list-disc pl-4">
                  {rWeaknesses.map((weak, idx) => <li key={idx}>{weak}</li>)}
                </ul>
              </div>

            </div>

            {/* Dynamic Recommendations Panel */}
            <div className="bg-white dark:bg-brand-cardDark p-6 border border-brand-borderLight dark:border-brand-borderDark rounded-premium shadow-soft-glow space-y-3">
              <h4 className="font-display font-bold text-xs text-brand-primary flex items-center space-x-1.5">
                <CheckCircle2 size={14} />
                <span>Actionable Recommendations</span>
              </h4>
              <div className="space-y-2">
                {rSuggestions.map((sug, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-2xs font-medium text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                    <CheckCircle2 size={12} className="text-brand-primary flex-shrink-0" />
                    <span>{sug}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed Question Review Panel */}
            <div className="bg-white dark:bg-brand-cardDark p-6 border border-brand-borderLight dark:border-brand-borderDark rounded-premium shadow-soft-glow space-y-4">
              <h4 className="font-display font-bold text-xs text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
                <ShieldAlert size={14} className="text-brand-primary" />
                <span>Detailed Question Review</span>
              </h4>

              <div className="space-y-4">
                {reportData.questions?.map((q, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-3xs font-extrabold uppercase bg-brand-primary/5 text-brand-primary px-2 py-0.5 rounded border border-brand-primary/10">
                        Q{idx + 1} ({q.questionType})
                      </span>
                      <span className={`text-2xs font-extrabold ${q.score >= 70 ? 'text-emerald-500' : q.score >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                        Score: {q.score}/100
                      </span>
                    </div>
                    <p className="text-xs font-bold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{q.questionText}</p>
                    <div className="text-2xs font-medium space-y-1">
                      <p className="text-brand-textLightSecondary">Answer: <span className="font-semibold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{q.userAnswer || '(Skipped)'}</span></p>
                      <p className="text-brand-textLightSecondary">Evaluation: <span className="font-semibold italic text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{q.evaluationText || 'Evaluated'}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button 
                onClick={handleDonePractice}
                className="px-6 py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-xs shadow-soft-glow"
              >
                Done Practice
              </button>
            </div>

          </div>

        )}

      </div>

      {/* 3. REPORT COMPILING LOADING OVERLAY */}
      {evaluating && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex flex-col items-center justify-center z-50 space-y-4">
          <Loader2 className="animate-spin text-white" size={42} />
          <p className="text-white text-sm font-extrabold tracking-wide uppercase">
            Compiling Placement Report...
          </p>
          <p className="text-white/80 text-3xs font-semibold animate-pulse">
            AI is analyzing responses against Placement Criteria
          </p>
        </div>
      )}

    </div>
  );
}
