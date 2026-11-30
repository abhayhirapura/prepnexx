'use client';

import { apiFetch } from '@/utils/api';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Video, HelpCircle, Loader2, Sparkles, Plus, Clock, MessageSquare } from 'lucide-react';

export default function MockInterviewSetup() {
  const router = useRouter();
  const { user, getToken } = useAuth();

  const [type, setType] = useState('DSA');
  const [difficulty, setDifficulty] = useState('Medium');
  const [length, setLength] = useState(6);
  const [starting, setStarting] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [startError, setStartError] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await apiFetch('/api/interviews/history', {}, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load interview history.');
      setHistory(data);
      setHistoryError(null);
    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user, getToken]);

  const handleStartInterview = async () => {
    try {
      setStarting(true);

      setStartError(null);
      const res = await apiFetch('/api/interviews/start', {
        method: 'POST',
        body: JSON.stringify({ type, difficulty, length })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to start the interview.');
      router.push(`/mock-interview/${data.interviewId}`);
    } catch (err) {
      setStartError(err.message);
    } finally {
      setStarting(false);
    }
  };

  const categories = [
    { name: 'DSA', desc: 'Data Structures and Algorithms logic, trees, graphs, sorting, and complexity analysis' },
    { name: 'OOPs', desc: 'Object-Oriented Programming principles, classes, inheritance, polymorphism, and abstraction' },
    { name: 'CN', desc: 'Computer Networks protocols, OSI layers, TCP/IP, routing, and network layers' },
    { name: 'DBMS', desc: 'Database Management Systems, relational design, SQL joins, normalization, and ACID properties' },
    { name: 'AI', desc: 'Artificial Intelligence search algorithms, heuristics, expert systems, and NLP concepts' },
    { name: 'ML', desc: 'Machine Learning classification, supervised/unsupervised training, regularization, and metrics' },
    { name: 'HR', desc: 'Human Resources corporate etiquette, behavioral fit, leadership traits, and workplace situations' }
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-brand-bgDark p-6 md:p-10 space-y-8 font-sans">
      
      {/* Header */}
      <div className="relative overflow-hidden p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark bg-white dark:bg-brand-cardDark shadow-soft-glow">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24 text-brand-primary" />
        </div>
        <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
          <span>🤖 AI Mock Interview</span>
        </h1>
        <p className="text-xs sm:text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium mt-1">
          Participate in interactive mock interviews with dynamic follow-ups and detailed placement scorecard breakdowns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SETUP WIDGET */}
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-6 lg:col-span-2 transition-all hover:shadow-premium-glow">
          <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
            <Plus size={18} className="text-brand-primary" />
            <span>Setup New Session</span>
          </h3>

          <div className="space-y-4">
            
            {/* Category Select */}
            <div className="space-y-2">
              <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Select Interview Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setType(cat.name)}
                    className={`p-4 rounded-xl text-left border transition-all duration-200 transform hover:scale-[1.01] ${
                      type === cat.name
                        ? 'border-brand-primary bg-brand-primary/5 text-brand-primary shadow-sm'
                        : 'border-brand-borderLight dark:border-brand-borderDark text-brand-textLightPrimary dark:text-brand-textDarkPrimary hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <p className="text-xs font-bold">{cat.name}</p>
                    <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-1 leading-normal">{cat.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              {/* Difficulty Select */}
              <div className="space-y-2">
                <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Choose Difficulty</label>
                <div className="flex space-x-3">
                  {['Easy', 'Medium', 'Hard'].map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`flex-1 py-3 text-xs font-bold rounded-xl border text-center transition-all duration-200 ${
                        difficulty === diff
                          ? 'border-brand-primary bg-brand-primary text-white shadow-soft-glow'
                          : 'border-brand-borderLight dark:border-brand-borderDark text-brand-textLightPrimary dark:text-brand-textDarkPrimary hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Count Select */}
              <div className="space-y-2">
                <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Question Count</label>
                <div className="flex space-x-3">
                  {[6, 10, 14].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setLength(count)}
                      className={`flex-1 py-3 text-xs font-bold rounded-xl border text-center transition-all duration-200 ${
                        length === count
                          ? 'border-brand-primary bg-brand-primary/10 text-brand-primary border-brand-primary font-black shadow-sm'
                          : 'border-brand-borderLight dark:border-brand-borderDark text-brand-textLightPrimary dark:text-brand-textDarkPrimary hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {count} Qs
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>

          <button
            onClick={handleStartInterview}
            disabled={starting}
            className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition-all duration-200 transform hover:scale-[1.01] shadow-soft-glow disabled:opacity-50"
          >
            {starting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Initializing Interviewer...</span>
              </>
            ) : (
              <span>Start Mock Session</span>
            )}
          </button>
        </div>

        {startError && <p role="alert" className="text-sm text-red-600">{startError}</p>}

        {/* RECENT HISTORICAL REPORTS */}
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4 transition-all hover:shadow-premium-glow">
          <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
            <Clock size={16} className="text-brand-primary" />
            <span>Interview History</span>
          </h3>

          <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
            {loadingHistory ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="animate-spin text-brand-primary" size={20} />
              </div>
            ) : historyError ? (
              <div>
                <p role="alert" className="text-sm text-red-600">{historyError}</p>
                <button type="button" onClick={fetchHistory} className="text-sm text-brand-primary">Try again</button>
              </div>
            ) : history.length > 0 ? (
              history.map((h) => (
                <div 
                  key={h._id} 
                  className="p-3.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark hover:border-brand-primary/45 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors flex justify-between items-center"
                >
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{h.type} Round</h4>
                    <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                      {h.difficulty} • {h.completedAt ? new Date(h.completedAt).toLocaleDateString() : new Date(h.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-brand-primary bg-brand-primary/5 px-2.5 py-1 rounded-lg">
                      {h.overallScore || 0}%
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary text-center py-6">
                No past interview sessions completed yet.
              </p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
