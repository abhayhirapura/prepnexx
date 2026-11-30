'use client';

import React, { useState, useEffect } from 'react';
import { Activity, Flame, Award, CheckCircle2, Github, Code2, TrendingUp, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';
import Link from 'next/link';
import DeveloperHub from '../developer-hub/page';

function ExistingView() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/analytics/developer-stats', {}, getToken);
      const resData = await res.json();
      if (resData.success) {
        setData(resData);
      } else {
        setError(resData.message || 'Failed to fetch developer analytics.');
      }
    } catch (err) {
      console.error(err);
      setError('Unable to connect to analytics service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) fetchStats();
  }, [user?.clerkId, authLoading]);

  const stats = data?.stats || {
    streak: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    totalSolved: 0,
    totalSubmissions: 0,
    totalXP: 0,
    totalInterviews: 0,
    jobsApplied: 0,
    latestAtsScore: null,
    roadmapProgress: 0
  };

  const github = data?.github;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Activity className="w-8 h-8 text-brand-primary" />
            Developer Analytics & Progress Tracker
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Real-time, database-verified statistics on coding submissions, interviews, and verified developer presence.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 shadow-sm transition self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center">
            <Flame className="w-7 h-7 fill-current" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium">Daily Streak</span>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.streak} Days</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium">Unique Solved</span>
            <p className="text-2xl font-black text-gray-900 dark:text-white">
              {stats.totalSolved} Problems
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium">Platform Activity</span>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.totalXP} XP</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center">
            <Github className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium">Public Repos</span>
            <p className="text-2xl font-black text-gray-900 dark:text-white">
              {github?.connected ? github.publicRepos : 'Not Connected'}
            </p>
          </div>
        </div>
      </div>

      {/* Difficulty Breakdown (Real Database Numbers) */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">DSA Problem Difficulty Breakdown</h2>
          <span className="text-xs text-gray-500">Based on your accepted solutions</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-xl">
            <span className="text-xs font-bold uppercase text-emerald-600">Easy Difficulty</span>
            <p className="text-3xl font-black text-emerald-700 dark:text-emerald-400 mt-2">{stats.easySolved}</p>
            <p className="text-xs text-gray-500 mt-1">Foundational data structures & string algorithms.</p>
          </div>

          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-xl">
            <span className="text-xs font-bold uppercase text-amber-600">Medium Difficulty</span>
            <p className="text-3xl font-black text-amber-700 dark:text-amber-400 mt-2">{stats.mediumSolved}</p>
            <p className="text-xs text-gray-500 mt-1">Trees, Graphs, Backtracking, and Two Pointers.</p>
          </div>

          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 rounded-xl">
            <span className="text-xs font-bold uppercase text-rose-600">Hard Difficulty</span>
            <p className="text-3xl font-black text-rose-700 dark:text-rose-400 mt-2">{stats.hardSolved}</p>
            <p className="text-xs text-gray-500 mt-1">Advanced Dynamic Programming & Segment Trees.</p>
          </div>
        </div>
      </div>

      {/* Cross-Platform Career Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Mock Interviews Completed</span>
          <p className="text-3xl font-black text-gray-900 dark:text-white">{stats.totalInterviews}</p>
          <p className="text-xs text-gray-500">Technical, HR & AI Voice mock rounds.</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Job Applications Tracked</span>
          <p className="text-3xl font-black text-gray-900 dark:text-white">{stats.jobsApplied}</p>
          <p className="text-xs text-gray-500">Applications in active recruitment pipelines.</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Latest Resume ATS Score</span>
          <p className="text-3xl font-black text-brand-primary">
            {stats.latestAtsScore !== null ? `${stats.latestAtsScore}/100` : 'No Analysis Yet'}
          </p>
          <p className="text-xs text-gray-500">Evaluated with AI Resume Analyzer.</p>
        </div>
      </div>

      {/* GitHub Integration Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Github className="w-5 h-5" />
            <span>GitHub Profile Synchronization</span>
          </h3>
          <p className="text-xs text-gray-500">
            {github?.connected 
              ? `Connected to GitHub user @${github.username} (${github.followers} followers, ${github.publicRepos} public repositories)`
              : 'Connect your GitHub profile in your account settings to display verified repository stats.'}
          </p>
        </div>

        <Link
          href="/profile"
          className="px-4 py-2 rounded-xl border border-brand-primary/30 text-brand-primary hover:bg-brand-primary/5 text-xs font-bold transition self-start sm:self-auto"
        >
          {github?.connected ? 'Manage Connection' : 'Connect GitHub'}
        </Link>
      </div>
    </div>
  );
}

export default function DeveloperTrackerPage() {
  const [existing, setExisting] = useState(true);
  return <>
    <nav className="mx-auto flex max-w-6xl gap-4 px-6 pt-6 text-sm">
      <button type="button" aria-pressed={!existing} className={!existing ? 'font-bold text-brand-primary' : ''} onClick={() => setExisting(false)}>Connected profiles</button>
      <button type="button" aria-pressed={existing} className={existing ? 'font-bold text-brand-primary' : ''} onClick={() => setExisting(true)}>PrepNexx progress</button>
    </nav>
    {existing ? <ExistingView /> : <DeveloperHub embedded />}
  </>;
}
