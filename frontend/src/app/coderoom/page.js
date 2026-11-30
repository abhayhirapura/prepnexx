'use client';

import { apiFetch } from '@/utils/api';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Terminal, Search, Code, Sparkles, Filter, CheckCircle2, ChevronRight, Award, Flame, ArrowUpRight
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function CodeRoomList() {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProblems();
  }, [search, difficultyFilter]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (difficultyFilter !== 'All') params.append('difficulty', difficultyFilter);

      const res = await apiFetch(`/api/problems?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load the coding problem library.');
      setProblems(data.problems);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredProblems = problems.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
      (p.topicTags && p.topicTags.some(t => t.toLowerCase().includes(search.toLowerCase())));
    const matchesDiff = difficultyFilter === 'All' || p.difficulty === difficultyFilter;
    return matchesSearch && matchesDiff;
  });

  return (
    <div className="min-h-screen pt-6 pb-20 pr-6 bg-white dark:bg-brand-bgDark font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-primary/10 via-purple-500/10 to-brand-secondary/10 p-8 border border-brand-primary/20 shadow-soft-glow">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary font-bold text-xs">
              <Terminal size={14} />
              <span>Real-Time CodeRoom Compiler</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
              PrepNex <span className="bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">CodeRoom</span>
            </h1>
            <p className="text-xs sm:text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium leading-relaxed">
              Practice coding in standard interview languages with JDoodle real-time execution engine, test case runner, time & memory metrics, and Groq AI hints.
            </p>

            <div className="pt-2 flex items-center space-x-4">
              <Link 
                href="/coderoom/two-sum" 
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-xs transition-all shadow-soft-glow"
              >
                <Code size={14} />
                <span>Launch Quick CodeRoom Sandbox</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50 dark:bg-brand-cardDark p-4 rounded-2xl border border-brand-borderLight dark:border-brand-borderDark">
          
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-textLightSecondary" />
            <input
              type="text"
              placeholder="Search problem title or topic tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-brand-borderLight dark:border-brand-borderDark rounded-xl text-xs font-semibold text-brand-textLightPrimary dark:text-brand-textDarkPrimary placeholder-brand-textLightSecondary focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
            />
          </div>

          {/* Difficulty Dropdown */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Filter size={14} className="text-brand-textLightSecondary" />
            <span className="text-xs font-bold text-brand-textLightSecondary">Difficulty:</span>
            <div className="flex space-x-1">
              {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    difficultyFilter === diff
                      ? 'bg-brand-primary text-white'
                      : 'bg-white dark:bg-slate-900 border border-brand-borderLight dark:border-brand-borderDark text-brand-textLightSecondary hover:text-brand-textLightPrimary'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Problems List Table / Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
              Coding Problems ({filteredProblems.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {loading && <p role="status" className="p-3 text-sm">Loading problems…</p>}
            {error && <p role="alert" className="p-3 text-sm">{error} <button type="button" className="text-brand-primary underline" onClick={fetchProblems}>Try again</button></p>}
            {!loading && !error && !filteredProblems.length && <p className="p-3 text-sm">No problems match this search.</p>}
            {!loading && !error && filteredProblems.map((prob, idx) => (
              <div 
                key={prob._id || idx}
                className="glass-panel p-5 rounded-2xl border border-brand-borderLight dark:border-brand-borderDark hover:border-brand-primary/40 bg-white dark:bg-brand-cardDark flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:shadow-soft-glow group"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xs font-bold text-slate-400">#{idx + 1}</span>
                    <Link 
                      href={`/coderoom/${prob.slug}`}
                      className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary group-hover:text-brand-primary transition-colors"
                    >
                      {prob.title}
                    </Link>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      prob.difficulty === 'Easy'
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : prob.difficulty === 'Medium'
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        : 'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
                      {prob.difficulty}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {prob.topicTags && prob.topicTags.map((tag, tIdx) => (
                      <span key={tIdx} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                        {tag}
                      </span>
                    ))}
                    {prob.companyTags && prob.companyTags.map((comp, cIdx) => (
                      <span key={cIdx} className="px-2 py-0.5 rounded-md bg-purple-500/10 text-[10px] font-semibold text-purple-600 dark:text-purple-400 border border-purple-500/20">
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-brand-borderLight dark:border-brand-borderDark">
                  <Link
                    href={`/coderoom/${prob.slug}`}
                    className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold transition-all shadow-soft-glow"
                  >
                    <Terminal size={14} />
                    <span>Solve in CodeRoom</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
