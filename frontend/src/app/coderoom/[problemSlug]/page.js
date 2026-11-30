'use client';

import { apiFetch } from '@/utils/api';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Editor from '@monaco-editor/react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { 
  Play, Sparkles, Code, Loader2, Maximize2, Minimize2, RotateCcw, Copy, Trash2, CheckCircle2, ChevronRight, AlertCircle, FileText
} from 'lucide-react';

const DEFAULT_TEMPLATES = {
  javascript: `// JavaScript Online Editor\nconsole.log("Hello, World!");\n`,
  python: `# Python Online Editor\nprint("Hello, World!")\n`,
  java: `// Java Online Editor\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n`,
  cpp: `// C++ Online Editor\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}\n`,
  c: `// C Online Editor\n#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n`
};

const BUILT_IN_PROBLEM_TEMPLATES = {
  'two-sum': {
    templates: {
      javascript: `function twoSum(nums, target) {
    // Write your code here
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
      python: `def twoSum(nums, target):
    # Write your code here
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); ++i) {
            int complement = target - nums[i];
            if (seen.count(complement)) {
                return {seen[complement], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
      c: `#include <stdlib.h>

/**
 * Note: The returned array must be malloced, assume caller calls free().
 */
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int* result = (int*)malloc(2 * sizeof(int));
    *returnSize = 2;
    for (int i = 0; i < numsSize; i++) {
        for (int j = i + 1; j < numsSize; j++) {
            if (nums[i] + nums[j] == target) {
                result[0] = i;
                result[1] = j;
                return result;
            }
        }
    }
    return result;
}`,
      java: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[] {};
    }
}`
    }
  },
  'valid-parentheses': {
    templates: {
      javascript: `function isValid(s) {
    // Return whether the brackets are balanced.
    return false;
}`,
      cpp: `#include <string>
class Solution {
public:
    bool isValid(const std::string& s) {
        // Return whether the brackets are balanced.
        return false;
    }
};`,
      c: `#include <stdio.h>

int main(void) {
    char input[10002];
    if (!fgets(input, sizeof input, stdin)) return 1;
    // Print true or false.
    puts("false");
    return 0;
}`,
      java: `import java.util.Stack;

class Solution {
    public boolean isValid(String s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }
}`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        stack = []
        mapping = {")": "(", "}": "{", "]": "["}
        for char in s:
            if char in mapping:
                top_element = stack.pop() if stack else '#'
                if mapping[char] != top_element:
                    return False
            else:
                stack.append(char)
        return not stack`
    }
  }
};

export default function CodeRoomWorkspace() {
  const params = useParams();
  const router = useRouter();
  const { getToken } = useAuth();
  const { theme } = useTheme();

  const slug = params?.problemSlug || 'two-sum';

  // State Management
  const [problemError, setProblemError] = useState(null);
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [testCases, setTestCases] = useState([]);
  const [history, setHistory] = useState(null);
  const [historyError, setHistoryError] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  
  // Compiler state
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [terminalResult, setTerminalResult] = useState(null);

  // Left Panel tabs & AI Assistant drawer
  const [leftTab, setLeftTab] = useState('description'); // 'description' | 'editorial'
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiDrawerType, setAiDrawerType] = useState('hint'); // 'hint' | 'review'
  const [aiLoading, setAiLoading] = useState(false);
  const [aiContent, setAiContent] = useState('');

  // Resizable left panel width state
  const [leftWidth, setLeftWidth] = useState(42); // percentage
  const isResizing = useRef(false);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchProblemDetails();
    setLeftTab("description");
  }, [slug]);

  const fetchProblemDetails = async () => {
    setLoading(true);
    setProblemError(null);
    try {
      const res = await apiFetch(`/api/problems/${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (!res.ok || !data.problem) throw new Error(data.message || 'Unable to load this problem.');
      const templates = { ...BUILT_IN_PROBLEM_TEMPLATES[slug]?.templates, ...data.problem.templates };
      const currentProblem = { ...data.problem, templates };
      setProblem(currentProblem);
      setTestCases(data.testCases || []);
      setStdin(data.testCases?.[0]?.input ?? "");
      setInitialCode(currentProblem, language);
    } catch (err) {
      setProblem(null);
      setProblemError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const change = () => setFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === containerRef.current) await document.exitFullscreen();
      else await containerRef.current?.requestFullscreen();
    } catch {
      setTerminalOpen(true);
      setTerminalResult({ status: 'FULLSCREEN UNAVAILABLE', stderr: 'Your browser did not allow fullscreen.' });
    }
  };

  async function loadSubmissionHistory() {
    setHistory(null);
    setHistoryError(null);
    try {
      const res = await apiFetch(`/api/problems/${encodeURIComponent(slug)}/submissions`, {}, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load submission history.');
      setHistory(data.submissions);
    } catch (error) {
      setHistoryError(error.message);
    }
  }

  const setInitialCode = (probObj, lang) => {
    if (probObj?.templates && probObj.templates[lang]) {
      setCode(probObj.templates[lang]);
    } else if (DEFAULT_TEMPLATES[lang]) {
      setCode(DEFAULT_TEMPLATES[lang]);
    } else {
      setCode(`// Write your ${lang} solution here`);
    }
    setLoading(false);
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (problem) {
      setInitialCode(problem, newLang);
    }
  };

  // Handle panel resizing
  const handleMouseDown = () => {
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isResizing.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    if (newWidth > 20 && newWidth < 70) {
      setLeftWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  /**
   * Action: Real-Time Compile and Run Code via JDoodle API
   */
  const handleRunCode = async () => {
    if (!problem) return;
    try {
      setRunning(true);
      setTerminalOpen(true);
      setTerminalResult(null);


      const res = await apiFetch(`/api/compiler/run`, {
        method: 'POST',
        body: JSON.stringify({
          code,
          language,
          stdin,
          problemSlug: problem?.slug || slug || 'two-sum'
        })
      }, getToken);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw Object.assign(new Error(errorData.message || 'Execution engine returned an error.'), { status: res.status });
      }
      
      const data = await res.json();
      setTerminalResult(data);
    } catch (err) {
      setTerminalResult({
        status: err.status === 401 ? 'AUTHENTICATION ERROR' : err.status === 429 ? 'RATE LIMIT EXCEEDED' : err.status >= 500 ? 'PROVIDER UNAVAILABLE' : 'EXECUTION REQUEST ERROR',
        stderr: err.message || 'JDoodle execution engine is currently processing.',
        stdout: '',
        compile_output: '',
        executionTime: 0,
        memoryUsage: 0
      });
    } finally {
      setRunning(false);
    }
  };

  /**
   * Action: Submit Code against All Test Cases & Record Persistence
   */
  const handleSubmitCode = async () => {
    if (!problem) return;
    try {
      setSubmitting(true);
      setTerminalOpen(true);
      setTerminalResult(null);


      const res = await apiFetch(`/api/problems/${problem?.slug || slug}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          code,
          language
        })
      }, getToken);

      const data = await res.json();
      if (!res.ok) {
        throw Object.assign(new Error(data.message || 'Submission failed.'), { status: res.status });
      }

      const sub = data.submission;
      if (leftTab === "history") loadSubmissionHistory();
      setTerminalResult({
        status: sub.status === 'Accepted' ? 'SUCCESS' : sub.status.toUpperCase(),
        stdout: sub.status === 'Accepted' 
          ? `🎉 Accepted!\nPassed: ${sub.passedCount}/${sub.totalTests} test cases\nAvg Runtime: ${sub.executionTime} ms\nScore: ${sub.performanceScore}/100`
          : `❌ ${sub.status}\nPassed: ${sub.passedCount}/${sub.totalTests} test cases\nFailed on: ${sub.failedTestCase?.isHidden ? 'Hidden test case' : sub.failedTestCase ? `Input: ${sub.failedTestCase.input}\nExpected: ${sub.failedTestCase.expected}\nActual: ${sub.failedTestCase.actual}` : 'Runtime condition'}`,
        stderr: '',
        compile_output: '',
        executionTime: Number(sub.executionTime ?? 0),
        memoryUsage: sub.memoryUsage ?? null
      });
    } catch (err) {
      setTerminalResult({
        status: err.status === 401 ? 'AUTHENTICATION ERROR' : 'SUBMISSION ERROR',
        stderr: err.message || 'Unable to submit solution.',
        stdout: '',
        compile_output: '',
        executionTime: 0,
        memoryUsage: 0
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyOutput = () => {
    if (terminalResult) {
      const outputText = terminalResult.compile_output || terminalResult.stderr || terminalResult.stdout || '';
      navigator.clipboard.writeText(outputText);
    }
  };

  const handleClearOutput = () => {
    setTerminalResult(null);
  };

  /**
   * Action: Fetch AI Hint / Code Review
   */
  const handleAiAssist = async (type) => {
    if (!problem) return;
    try {
      setAiDrawerOpen(true);
      setAiDrawerType(type);
      setAiLoading(true);
      setAiContent('');


      const endpoint = type === 'hint' ? 'hint' : 'review';
      const res = await apiFetch(`/api/problems/${endpoint}`, {
        method: 'POST',
        body: JSON.stringify({
          problemId: problem._id,
          code,
          language
        })
      }, getToken);
      const data = await res.json();
      
      if (type === 'hint') {
        setAiContent(data.hint || "Try checking dynamic mapping keys.");
      } else {
        const suggestionsList = data.suggestions ? data.suggestions.map(s => `- ${s}`).join('\n') : '- Code logic is valid.';
        const explanation = `### AI Code Review Report\n- **Complexity**: Time: ${data.complexity?.time || 'O(N)'}, Space: ${data.complexity?.space || 'O(N)'}\n- **Performance Index**: ${data.performanceScore || 85}/100\n\n#### Suggestions:\n${suggestionsList}\n\n#### Optimized Rewrite:\n\`\`\`${language}\n${data.optimizedCode || code}\n\`\`\``;
        setAiContent(explanation);
      }
    } catch (err) {
      setAiContent("Check your code logic! Ensure that arrays are not traversed double-loop. An O(N) HashMap solution yields faster run-time scores.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center space-y-4 bg-white dark:bg-brand-bgDark">
        <Loader2 size={36} className="animate-spin text-brand-primary" />
        <p className="text-xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
          Opening CodeRoom Workspace...
        </p>
      </div>
    );
  }

  if (problemError) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert">{problemError}</p>
        <button type="button" className="text-brand-primary font-semibold" onClick={fetchProblemDetails}>Try again</button>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className={`${fullscreen ? 'min-h-dvh' : 'min-h-[calc(100dvh-72px)]'} flex min-w-0 flex-col text-brand-textLightPrimary dark:text-brand-textDarkPrimary relative bg-white dark:bg-brand-bgDark lg:flex-row`}
    >
      
      {/* LEFT PANEL: DESCRIPTION & DETAILS */}
      <div 
        className={`flex min-w-0 w-full flex-col overflow-hidden border-brand-borderLight bg-white dark:border-brand-borderDark dark:bg-brand-bgDark lg:w-[var(--description-width)] lg:border-r ${fullscreen ? 'lg:h-dvh' : 'lg:h-[calc(100dvh-72px)]'}`}
        style={{ '--description-width': `${leftWidth}%` }}
      >
        {/* Navigation Tabs */}
        <div className="flex border-b border-brand-borderLight dark:border-brand-borderDark px-4 py-2 bg-slate-50 dark:bg-slate-900/10">
          <button
            onClick={() => setLeftTab('description')}
            className={`px-3 py-1.5 text-3xs font-bold uppercase tracking-wider rounded-lg transition-colors ${
              leftTab === 'description'
                ? 'bg-brand-primary/10 text-brand-primary'
                : 'text-brand-textLightSecondary dark:text-brand-textDarkSecondary hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Description
          </button>
          <button type="button" aria-pressed={leftTab === "history"}
            onClick={() => { setLeftTab("history"); loadSubmissionHistory(); }}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold hover:text-brand-primary"
          >
            Submission History
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {leftTab === 'description' ? (
            <div className="space-y-6">
              <div>
                <div className="flex items-center space-x-3">
                  <h1 className="text-2xl font-display font-extrabold tracking-tight">
                    {problem?.title}
                  </h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    problem?.difficulty === 'Easy'
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                      : problem?.difficulty === 'Medium'
                      ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                      : 'bg-red-500/10 text-red-500 border border-red-500/20'
                  }`}>
                    {problem?.difficulty}
                  </span>
                </div>
              </div>

              {/* Description Body */}
              <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed space-y-4">
                <p className="whitespace-pre-line text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                  {problem?.description}
                </p>

                {/* Examples */}
                {problem?.examples && problem.examples.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Examples</h3>
                    {problem.examples.map((ex, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-brand-borderLight dark:border-brand-borderDark space-y-2 font-mono text-2xs">
                        <div className="flex items-start space-x-2">
                          <span className="font-bold text-brand-primary">Input:</span>
                          <span className="text-slate-800 dark:text-slate-200">{ex.input}</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">Output:</span>
                          <span className="text-slate-800 dark:text-slate-200">{ex.output}</span>
                        </div>
                        {ex.explanation && (
                          <div className="text-3xs text-slate-500 font-sans italic pt-1 border-t border-slate-200 dark:border-slate-800">
                            {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Constraints */}
                {problem?.constraints && problem.constraints.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Constraints</h3>
                    <ul className="list-disc pl-5 space-y-1 text-2xs font-mono text-slate-600 dark:text-slate-400">
                      {problem.constraints.map((c, cIdx) => (
                        <li key={cIdx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : historyError ? (
            <div className="space-y-2">
              <p role="alert">{historyError}</p>
              <button type="button" onClick={loadSubmissionHistory} className="text-brand-primary">Try again</button>
            </div>
          ) : !history ? <p role="status">Loading submissions…</p>
            : history.length ? (
              <ul className="space-y-3 text-sm">
                {history.map(submission => (
                  <li key={submission._id} className="rounded-lg border p-3">
                    <strong>{submission.status}</strong> · {submission.language}
                    {submission.totalCount > 0 && ` · ${submission.passedCount}/${submission.totalCount} passed`}
                    <div>{new Date(submission.createdAt).toLocaleString()}</div>
                  </li>
                ))}
              </ul>
            ) : <p>No submissions yet.</p>}
        </div>

        {/* Left Footer Action Buttons (AI Hint / Review) */}
        <div className="p-4 border-t border-brand-borderLight dark:border-brand-borderDark bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleAiAssist('hint')}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-3xs hover:bg-amber-500/20 transition-colors"
            >
              <Sparkles size={12} />
              <span>Get AI Hint</span>
            </button>
            <button
              onClick={() => handleAiAssist('review')}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold text-3xs hover:bg-purple-500/20 transition-colors"
            >
              <Code size={12} />
              <span>AI Code Review</span>
            </button>
          </div>
        </div>
      </div>

      {/* RESIZER DRAG HANDLE */}
      <div 
        onMouseDown={handleMouseDown}
        className="hidden w-1.5 cursor-col-resize self-stretch lg:block hover:bg-brand-primary/50 active:bg-brand-primary transition-colors z-10 flex-shrink-0"
      />

      {/* RIGHT PANEL: MONACO EDITOR & TERMINAL */}
      <div className={`relative flex min-h-[36rem] min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-brand-bgDark ${fullscreen ? "lg:h-dvh" : "lg:h-[calc(100dvh-72px)]"}`}>
        
        {/* Editor Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-slate-900/10">
          <div className="flex items-center space-x-3">
            <span className="text-3xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Language:</span>
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-brand-borderLight dark:border-brand-borderDark bg-white dark:bg-slate-900 text-xs font-semibold text-brand-textLightPrimary dark:text-brand-textDarkPrimary focus:outline-none focus:ring-1 focus:ring-brand-primary"
            >
              <option value="java">Java (JDK 17)</option>
              <option value="python">Python 3.9</option>
              <option value="cpp">C++ (GCC 11)</option>
              <option value="c">C (GCC 11)</option>
              <option value="javascript">JavaScript (Node.js 17)</option>
              <option value="typescript">TypeScript</option>
              <option value="go">Go</option>
            </select>
            <button type="button" onClick={() => setInitialCode(problem, language)} title="Reset starter code" aria-label="Reset starter code">
              <RotateCcw size={15} />
            </button>
            <button type="button" onClick={toggleFullscreen} title={fullscreen ? "Exit fullscreen" : "Fullscreen"} aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
              {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleRunCode}
              disabled={running || submitting}
              className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 text-gray-800 dark:text-gray-200 text-xs font-bold transition-all disabled:opacity-50"
            >
              {running ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} className="fill-current text-emerald-500" />}
              <span>Run Code</span>
            </button>
            <button
              onClick={handleSubmitCode}
              disabled={submitting || running}
              className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
            >
              {submitting ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
              <span>Submit Solution</span>
            </button>
          </div>
        </div>

        {/* Monaco Editor Container */}
        <div className="flex-1 relative overflow-hidden">
          <Editor
            height="100%"
            language={language === 'cpp' || language === 'c' ? 'cpp' : language}
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            value={code}
            onChange={(value) => setCode(value || '')}
            options={{
              fontSize: 13,
              fontFamily: 'Consolas, Courier New, monospace',
              automaticLayout: true,
              scrollBeyondLastLine: false,
              wordWrap: 'on'
            }}
          />
        </div>

        {/* Compiler Terminal Drawer */}
        {terminalOpen && (
          <div className="h-64 shrink-0 bg-white dark:bg-brand-cardDark border-t border-brand-borderLight dark:border-brand-borderDark flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-2 border-b border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-slate-900/10">
              <span className="text-3xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Compiler Terminal</span>
              
              <div className="flex items-center space-x-2">
                {terminalResult && (
                  <>
                    <button 
                      onClick={handleCopyOutput}
                      title="Copy output to clipboard"
                      className="text-brand-textLightSecondary hover:text-brand-textLightPrimary p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-all"
                    >
                      <Copy size={12} />
                    </button>
                    <button 
                      onClick={handleClearOutput}
                      title="Clear compilation results"
                      className="text-brand-textLightSecondary hover:text-brand-textLightPrimary p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </>
                )}
                <button 
                  onClick={() => setTerminalOpen(false)}
                  className="text-brand-textLightSecondary hover:text-brand-textLightPrimary p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                >
                  <Minimize2 size={12} />
                </button>
              </div>
            </div>

            {/* Split layout: Input Panel (left) and Output Panel (right) */}
            <div className="flex-1 flex divide-x divide-brand-borderLight dark:divide-brand-borderDark overflow-hidden bg-slate-950 text-slate-100">
              
              {/* INPUT PANEL (LEFT) */}
              <div className="w-1/2 flex flex-col h-full">
                <div className="px-4 py-1.5 border-b border-slate-900 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Standard Input (stdin)
                </div>
                {testCases.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-3 py-1">
                    {testCases.map((testCase, index) => (
                      <button key={index} type="button" aria-pressed={stdin === testCase.input}
                        onClick={() => setStdin(testCase.input)} className="text-2xs font-semibold text-brand-primary"
                        title={`Expected: ${testCase.expectedOutput}`}>
                        Case {index + 1}
                      </button>
                    ))}
                  </div>
                )}
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Provide program inputs here (one per line)..."
                  className="flex-1 p-3 bg-slate-950 text-slate-100 font-mono text-2xs border-0 outline-none resize-none placeholder-slate-700 focus:ring-0 focus:outline-none"
                />
              </div>

              {/* OUTPUT PANEL (RIGHT) */}
              <div className="w-1/2 flex flex-col h-full">
                <div className="px-4 py-1.5 border-b border-slate-900 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Execution Output
                </div>
                <div className="flex-1 p-4 font-mono text-2xs overflow-y-auto space-y-3 select-text">
                  {running ? (
                    <div className="h-full flex items-center justify-center space-x-2 text-slate-400">
                      <Loader2 className="animate-spin text-brand-primary" size={14} />
                      <span className="font-sans font-semibold">Executing program on JDoodle...</span>
                    </div>
                  ) : terminalResult ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-3xs">
                        <span className="font-sans font-bold text-slate-500">Status:</span>
                        <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                          terminalResult.status === 'Accepted' || terminalResult.status === 'ACCEPTED'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : terminalResult.status?.includes('Error') || terminalResult.status?.includes('ERROR') || terminalResult.status?.includes('Failed') || terminalResult.status?.includes('Time Limit')
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                        }`}>
                          {terminalResult.status}
                        </span>
                      </div>

                      {terminalResult.executionTime !== undefined && (
                        <div className="text-slate-500 flex space-x-4 text-3xs font-sans">
                          <span>Time: {terminalResult.executionTime} ms</span>
                          <span>Memory: {terminalResult.memoryUsage} KB</span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-900">
                        {terminalResult.compile_output ? (
                          <div className="space-y-1">
                            <span className="font-sans font-bold text-red-400">Compilation Error:</span>
                            <pre className="text-red-400 whitespace-pre-wrap font-mono text-2xs bg-red-950/20 p-2 rounded border border-red-900/30">{terminalResult.compile_output}</pre>
                          </div>
                        ) : terminalResult.stderr ? (
                          <div className="space-y-1">
                            <span className="font-sans font-bold text-red-400">
                              {terminalResult.status === 'TIME LIMIT EXCEEDED' || terminalResult.status?.includes('Time Limit') ? 'Time Limit Exceeded:' : 'Details / stderr:'}
                            </span>
                            <pre className="text-red-400 whitespace-pre-wrap font-mono text-2xs bg-red-950/20 p-2 rounded border border-red-900/30">{terminalResult.stderr}</pre>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="font-sans font-bold text-slate-400">stdout:</span>
                            <pre className="text-slate-100 whitespace-pre-wrap font-mono text-2xs bg-slate-900/50 p-2 rounded border border-slate-900">{terminalResult.stdout || '(No output)'}</pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-600 font-sans">Write code, configure stdin, and click 'Run Code' to execute.</p>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Footer Bar */}
        <div className="flex justify-between items-center border-t border-brand-borderLight dark:border-brand-borderDark px-6 py-3 bg-white dark:bg-brand-cardDark">
          <button
            onClick={() => setTerminalOpen(!terminalOpen)}
            className="text-xs font-semibold px-4 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Terminal Console
          </button>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={handleRunCode}
              disabled={running}
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold transition-all disabled:opacity-50 shadow-soft-glow"
            >
              {running ? <Loader2 size={14} className="animate-spin" /> : <Play size={12} className="fill-current" />}
              <span>Run Code</span>
            </button>
          </div>
        </div>

        {/* AI Assistant Floating Drawer */}
        {aiDrawerOpen && (
          <div className="absolute bottom-16 left-6 right-6 max-h-[60vh] bg-white dark:bg-brand-cardDark border border-brand-borderLight dark:border-brand-borderDark rounded-2xl shadow-2xl p-6 flex flex-col z-30 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-brand-borderLight dark:border-brand-borderDark">
              <div className="flex items-center space-x-2">
                <Sparkles size={16} className="text-brand-primary" />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  {aiDrawerType === 'hint' ? 'AI Hint Assistance' : 'AI Code Review & Optimization'}
                </h3>
              </div>
              <button 
                onClick={() => setAiDrawerOpen(false)}
                className="p-1 rounded-lg text-brand-textLightSecondary hover:text-brand-textLightPrimary hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Minimize2 size={14} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 text-xs space-y-3">
              {aiLoading ? (
                <div className="flex items-center justify-center space-x-2 py-8 text-brand-primary">
                  <Loader2 size={20} className="animate-spin" />
                  <span className="font-semibold">Analyzing code structure with Groq AI...</span>
                </div>
              ) : (
                <div className="whitespace-pre-wrap text-brand-textLightPrimary dark:text-brand-textDarkPrimary leading-relaxed font-sans">
                  {aiContent}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
