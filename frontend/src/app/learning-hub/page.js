'use client';

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Sparkles, Code, CheckCircle, ExternalLink, 
  HelpCircle, Layers, FolderGit2, RefreshCw, Bookmark, ChevronRight
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

const POPULAR_TOPICS = [
  'React Reconciliation & Virtual DOM',
  'Dynamic Programming - Knapsack Pattern',
  'System Design - Distributed Caching & Redis',
  'Database Indexing (B-Trees vs Hash)',
  'TCP 3-Way Handshake & Congestion Control',
  'Docker Containerization & Networking'
];

export default function LearningHubPage() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [activeTab, setActiveTab] = useState('study'); // 'study' | 'projects'
  
  // Topic Study State
  const [topicInput, setTopicInput] = useState('React Reconciliation & Virtual DOM');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [topicGuide, setTopicGuide] = useState(null);
  const [savedTopics, setSavedTopics] = useState([]);

  // Project Generator State
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [techStackInput, setTechStackInput] = useState('Next.js, Node.js, MongoDB, Redis, WebSockets');
  const [loadingProject, setLoadingProject] = useState(false);
  const [generatedProject, setGeneratedProject] = useState(null);
  const [savedProjects, setSavedProjects] = useState([]);

  const fetchHistory = async () => {
    try {
      const topicRes = await apiFetch('/api/learning-hub/topics', {}, getToken);
      const topicData = await topicRes.json();
      if (topicData.success) {
        setSavedTopics(topicData.topics || []);
        if (topicData.topics?.length > 0 && !topicGuide) {
          setTopicGuide(topicData.topics[0]);
        }
      }

      const projRes = await apiFetch('/api/learning-hub/projects', {}, getToken);
      const projData = await projRes.json();
      if (projData.success) {
        setSavedProjects(projData.projects || []);
        if (projData.projects?.length > 0 && !generatedProject) {
          setGeneratedProject(projData.projects[0]);
        }
      }
    } catch (e) {
      console.error('Fetch learning hub history error:', e);
    }
  };

  useEffect(() => {
    if (!authLoading) fetchHistory();
  }, [user?.clerkId, authLoading]);

  const handleGenerateTopic = async () => {
    if (!topicInput.trim()) return;
    setLoadingTopic(true);
    try {
      const res = await apiFetch('/api/learning-hub/topic/generate', {
        method: 'POST',
        body: JSON.stringify({ topic: topicInput, difficulty })
      }, getToken);
      const data = await res.json();
      if (data.success && data.topicGuide) {
        setTopicGuide(data.topicGuide);
        setSavedTopics(prev => [data.topicGuide, ...prev]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTopic(false);
    }
  };

  const handleGenerateProject = async () => {
    setLoadingProject(true);
    try {
      const res = await apiFetch('/api/learning-hub/project/generate', {
        method: 'POST',
        body: JSON.stringify({ role: targetRole, techStack: techStackInput, difficulty })
      }, getToken);
      const data = await res.json();
      if (data.success && data.project) {
        setGeneratedProject(data.project);
        setSavedProjects(prev => [data.project, ...prev]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProject(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-brand-primary" />
            AI Learning Hub & Smart Study Room
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Deep-dive technical study material, grounded theory, practical code, and portfolio project architecture generators.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('study')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'study'
                ? 'bg-white dark:bg-gray-900 text-brand-primary shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            Topic Study Room
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'projects'
                ? 'bg-white dark:bg-gray-900 text-brand-primary shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            AI Project Generator
          </button>
        </div>
      </div>

      {activeTab === 'study' ? (
        /* TAB 1: TOPIC STUDY ROOM */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Topic Generator */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles size={16} className="text-brand-primary" />
                <span>Explore Technical Topic</span>
              </h2>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Topic or Concept Name</label>
                <input
                  type="text"
                  value={topicInput}
                  onChange={e => setTopicInput(e.target.value)}
                  placeholder="e.g. Distributed Consensus (Raft), React Hooks, SQL Indexes"
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Level</label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 mt-1"
                >
                  <option value="Beginner">Beginner / Fundamentals</option>
                  <option value="Intermediate">Intermediate / SDE Practice</option>
                  <option value="Advanced">Advanced / System Design</option>
                </select>
              </div>

              {/* Quick Pills */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Popular Topics</span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_TOPICS.map((pt, i) => (
                    <button
                      key={i}
                      onClick={() => setTopicInput(pt)}
                      className="px-2 py-1 rounded bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-[10px] text-gray-700 dark:text-gray-300 transition text-left"
                    >
                      {pt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerateTopic}
                disabled={loadingTopic}
                className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition"
              >
                {loadingTopic ? <RefreshCw size={14} className="animate-spin" /> : <BookOpen size={14} />}
                <span>{loadingTopic ? 'Synthesizing Guide...' : 'Generate Study Material'}</span>
              </button>
            </div>

            {/* Saved Topics */}
            {savedTopics.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Recent Topics</span>
                <div className="space-y-1 max-h-56 overflow-y-auto">
                  {savedTopics.map((st, idx) => (
                    <button
                      key={idx}
                      onClick={() => setTopicGuide(st)}
                      className={`w-full p-2 text-left rounded-lg text-xs truncate transition flex items-center justify-between ${
                        topicGuide?._id === st._id
                          ? 'bg-brand-primary/10 text-brand-primary font-bold'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span className="truncate">{st.topic}</span>
                      <ChevronRight size={12} className="opacity-50" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Display: Topic Study Material */}
          <div className="lg:col-span-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-6">
            {!topicGuide ? (
              <div className="text-center py-16 text-gray-400 space-y-2">
                <BookOpen size={36} className="mx-auto opacity-30" />
                <p className="text-sm">Enter any computer science or software engineering topic on the left to start studying.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-brand-primary">
                    Study Guide
                  </span>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white mt-1">{topicGuide.topic}</h2>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">{topicGuide.summary}</p>
                </div>

                {/* Key Concepts */}
                {topicGuide.keyConcepts?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200">
                      Core Concept Pillars
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {topicGuide.keyConcepts.map((kc, i) => (
                        <div key={i} className="p-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 flex items-start gap-2">
                          <CheckCircle size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{kc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Code Snippets */}
                {topicGuide.codeSnippets?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                      <Code size={14} /> Code Architecture & Snippet
                    </h3>
                    {topicGuide.codeSnippets.map((cs, i) => (
                      <div key={i} className="rounded-xl overflow-hidden border border-gray-800 bg-gray-900 text-emerald-400 font-mono text-xs">
                        <div className="p-4 overflow-x-auto whitespace-pre leading-relaxed">
                          {cs.code}
                        </div>
                        {cs.explanation && (
                          <div className="p-3 bg-gray-950 text-gray-400 font-sans text-xs border-t border-gray-800">
                            💡 {cs.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Practice Interview Questions */}
                {topicGuide.practiceQuestions?.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                      <HelpCircle size={14} /> Interview Questions & Explanations
                    </h3>
                    <div className="space-y-2.5">
                      {topicGuide.practiceQuestions.map((pq, i) => (
                        <div key={i} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-1.5">
                          <p className="text-xs font-bold text-gray-900 dark:text-white">Q{i + 1}: {pq.question}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed"><span className="font-semibold text-emerald-600 dark:text-emerald-400">Answer: </span>{pq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Curated Official References */}
                {topicGuide.curatedResources?.length > 0 && (
                  <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-4">
                    {topicGuide.curatedResources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        <ExternalLink size={12} />
                        <span>{res.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TAB 2: AI PROJECT GENERATOR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Project Config */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FolderGit2 size={16} className="text-brand-primary" />
                <span>Configure Project Scope</span>
              </h2>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Target Role</label>
                <select
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 mt-1"
                >
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Frontend Engineer">Frontend Engineer</option>
                  <option value="Backend / Microservices Engineer">Backend Engineer</option>
                  <option value="DevOps & Cloud Engineer">DevOps & Cloud Engineer</option>
                  <option value="AI / ML Engineer">AI / ML Engineer</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Preferred Tech Stack</label>
                <input
                  type="text"
                  value={techStackInput}
                  onChange={e => setTechStackInput(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 mt-1"
                />
              </div>

              <button
                onClick={handleGenerateProject}
                disabled={loadingProject}
                className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition"
              >
                {loadingProject ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                <span>{loadingProject ? 'Architecting Project...' : 'Generate Project Blueprint'}</span>
              </button>
            </div>

            {/* Saved Projects */}
            {savedProjects.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Previous Project Ideas</span>
                <div className="space-y-1 max-h-56 overflow-y-auto">
                  {savedProjects.map((sp, idx) => (
                    <button
                      key={idx}
                      onClick={() => setGeneratedProject(sp)}
                      className={`w-full p-2 text-left rounded-lg text-xs truncate transition flex items-center justify-between ${
                        generatedProject?._id === sp._id
                          ? 'bg-brand-primary/10 text-brand-primary font-bold'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span className="truncate">{sp.title}</span>
                      <ChevronRight size={12} className="opacity-50" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Display: Project Blueprint */}
          <div className="lg:col-span-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-6">
            {!generatedProject ? (
              <div className="text-center py-16 text-gray-400 space-y-2">
                <FolderGit2 size={36} className="mx-auto opacity-30" />
                <p className="text-sm">Configure your target role on the left to synthesize an original engineering portfolio project.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-brand-primary">
                    Project Blueprint
                  </span>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white mt-1">{generatedProject.title}</h2>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">{generatedProject.problemStatement}</p>
                </div>

                {/* Tech Stack */}
                {generatedProject.techStack?.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200">Recommended Tech Stack</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {generatedProject.techStack.map((tech, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-md text-xs font-bold bg-brand-primary/10 text-brand-primary">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Architecture & DB schema */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-1.5 bg-gray-50/50 dark:bg-gray-900/40">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">System Architecture</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{generatedProject.architectureSummary}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-1.5 bg-gray-50/50 dark:bg-gray-900/40">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">Database Schema Strategy</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{generatedProject.databaseSchemaPlan}</p>
                  </div>
                </div>

                {/* Core Features */}
                {generatedProject.features?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-200">Key Engineering Features</h3>
                    <ul className="list-disc pl-5 text-xs text-gray-700 dark:text-gray-300 space-y-1">
                      {generatedProject.features.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Resume Bullets for portfolio */}
                {generatedProject.resumeBullets?.length > 0 && (
                  <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <Sparkles size={13} /> ATS Resume Bullets (For Once Implemented)
                    </h4>
                    <ul className="list-disc pl-5 text-xs text-gray-700 dark:text-gray-300 space-y-1 font-mono">
                      {generatedProject.resumeBullets.map((rb, i) => (
                        <li key={i}>{rb}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
