'use client';

import { apiFetch } from '@/utils/api';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { 
  Flame, Award, Code, CheckCircle, Video, 
  ArrowRight, Play, Loader2, Sparkles, RefreshCw 
} from 'lucide-react';

export default function Dashboard() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isClient, setIsClient] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const res = await apiFetch('/api/dashboard', {}, getToken);
      const stats = await res.json();
      if (!res.ok) throw new Error(stats.message || 'Failed to load dashboard statistics.');
      setData(stats);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsClient(true);
    if (!authLoading) {
      fetchDashboardData();
    }
  }, [authLoading, getToken]);

  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 size={40} className="animate-spin text-brand-primary" />
        <p className="text-sm font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
          Compiling your placement stats...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center space-y-4 px-6 text-center">
        <div className="p-4 rounded-full bg-red-100 dark:bg-red-950/20 text-red-500">
          <RefreshCw size={24} />
        </div>
        <h3 className="font-display font-bold text-lg text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
          Could not sync analytics
        </h3>
        <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-sm">
          {error || "Dashboard statistics are unavailable."}
        </p>
        <button 
          onClick={fetchDashboardData}
          className="px-5 py-2 bg-brand-primary text-white font-semibold rounded-xl text-xs"
        >
          Try Reconnecting
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-900/10 p-6 md:p-10 space-y-8 font-sans">
      
      {/* Welcome & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
            Welcome back, {user?.name || 'Developer'}!
          </h1>
          <p className="text-xs sm:text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium">
            Here is an overview of your interview preparation activity.
          </p>
        </div>
        
        {/* Streak Counter Widget */}
        <div className="inline-flex items-center space-x-3 bg-white dark:bg-brand-cardDark border border-brand-borderLight dark:border-brand-borderDark px-4 py-2 rounded-xl shadow-soft-glow">
          <Flame className="text-orange-500 fill-orange-500 animate-pulse" size={20} />
          <div>
            <p className="text-xs font-bold leading-none text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
              {data.streak} Day Coding Streak
            </p>
            <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-semibold">
              Keep it up! Submit code daily
            </p>
          </div>
        </div>
      </div>

      {/* Grid 1: Metrics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Coding Progress */}
        <div className="bg-white dark:bg-brand-cardDark p-5 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-2xs font-extrabold text-brand-textLightSecondary dark:text-brand-textDarkSecondary uppercase tracking-wider">Coding Practice</span>
            <div className="p-2 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-lg"><Code size={16} /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
              {data.codingProgress.totalSolved} <span className="text-xs font-normal text-brand-textLightSecondary">/ {data.codingProgress.totalProblems} solved</span>
            </h3>
            <div className="flex justify-between items-center text-3xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-2">
              <span className="text-emerald-500 font-bold">Easy: {data.codingProgress.easy.solved}</span>
              <span className="text-yellow-500 font-bold">Med: {data.codingProgress.medium.solved}</span>
              <span className="text-red-500 font-bold">Hard: {data.codingProgress.hard.solved}</span>
            </div>
          </div>
        </div>

        {/* Mock Interview Stats */}
        <div className="bg-white dark:bg-brand-cardDark p-5 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-2xs font-extrabold text-brand-textLightSecondary dark:text-brand-textDarkSecondary uppercase tracking-wider">Mock Interviews</span>
            <div className="p-2 bg-purple-500/10 text-purple-500 border border-purple-500/20 rounded-lg"><Video size={16} /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
              {data.interviewStats.totalInterviews} <span className="text-xs font-normal text-brand-textLightSecondary">completed</span>
            </h3>
            <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-semibold mt-2">
              {data.interviewStats.interviewAttempts} attempts · Average score: <span className="text-brand-primary font-bold">{data.interviewStats.avgScore}%</span>
            </p>
          </div>
        </div>

        {/* Level & Badge Achievements */}
        <div className="bg-white dark:bg-brand-cardDark p-5 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-2xs font-extrabold text-brand-textLightSecondary dark:text-brand-textDarkSecondary uppercase tracking-wider">Coding Accuracy</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-lg"><Award size={16} /></div>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-1.5">
              <span>{data.codingProgress.accuracy}% acceptance rate</span>
            </h3>
            <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-semibold mt-2.5">
              {data.codingProgress.totalAttempted} distinct problems attempted
            </p>
          </div>
        </div>

      </div>

      {data.supplementary && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Job Tracker', data.supplementary.jobs, value => `${value.saved} saved · ${value.tracked} tracked`, 'No jobs tracked.', '/job-tracker'],
            ['Aptitude Performance', data.supplementary.aptitude, value => `${value.correct} of ${value.attempts} correct`, 'No attempts yet.', '/aptitude'],
            ['Learning Progress', data.supplementary.roadmap, value => `${value.targetRole} · ${value.progressPercentage}% complete`, 'No roadmap yet.', '/roadmap'],
            ['Latest ATS Score', data.supplementary.resume, value => `${value.atsScore}/100`, 'No resume analysis yet.', '/resume-analyzer'],
            ['Upcoming Contests', data.supplementary.contests, value => value.length ? value[0].title : 'No upcoming PrepNexx contests.', 'No upcoming PrepNexx contests.', '/contests']
          ].map(([title, result, format, empty, href]) => (
            <div key={title} className="rounded-premium border border-brand-borderLight bg-white p-5 dark:border-brand-borderDark dark:bg-brand-cardDark">
              <Link href={href} className="text-sm font-bold text-brand-primary">{title}</Link>
              <p className="mt-2 text-sm">{result?.error || (result?.data ? format(result.data) : empty)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Grid 2: Charts Recharts (Weekly Activity & Radar skills) */}
      {isClient && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Weekly Activity Bar Chart */}
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow lg:col-span-2 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Weekly Activity</h3>
              <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-semibold">Accepted and total submissions over the last seven UTC days</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyActivity}>
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                  <Bar dataKey="Solved" fill="#5B5CF6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Total" fill="#60A5FA" radius={[4, 4, 0, 0]} opacity={0.3} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Skill Radar Chart */}
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Skill Analysis</h3>
              <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-semibold">Share of attempted problems solved by topic</p>
            </div>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart outerRadius={70} data={data.skillsRadar}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#94a3b8" fontSize={9} />
                  <Radar name="Skills" dataKey="A" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* Grid 3: Activity Feed and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Activities */}
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
          <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Recent Activities</h3>
          <div className="space-y-4">
            {data.activities && data.activities.length > 0 ? (
              data.activities.map((act, idx) => (
                <div key={idx} className="flex justify-between items-center border-b border-brand-borderLight/30 dark:border-brand-borderDark/30 pb-3 last:border-none last:pb-0">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-xl text-xs ${
                      act.type === 'coding' ? 'bg-blue-500/10 text-blue-500' : 'bg-purple-500/10 text-purple-500'
                    }`}>
                      {act.type === 'coding' ? <Code size={14} /> : <Video size={14} />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{act.title}</p>
                      <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                        {new Date(act.date).toLocaleDateString()} at {new Date(act.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className={`text-3xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${
                      act.status === 'Accepted' || act.score >= 80
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-yellow-500/10 text-yellow-600'
                    }`}>
                      {act.type === 'coding' ? act.status : `Score: ${act.score}%`}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                No recent submissions or interviews. Solve problems to populate feed.
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-1.5">
              <Sparkles size={16} className="text-brand-primary" />
              <span>Recommended Next Practice</span>
            </h3>
            <span className="text-3xs font-bold text-brand-primary uppercase bg-brand-primary/10 px-2 py-0.5 rounded-full">AI Curated</span>
          </div>
          
          <div className="space-y-4">
            {data.recommendations.map((rec, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-brand-borderLight dark:border-brand-borderDark hover:border-brand-primary/40 dark:hover:border-brand-primary/40 transition-colors flex justify-between items-center">
                <div className="space-y-1 pr-4">
                  <span className="text-3xs font-bold uppercase tracking-wider text-brand-textLightSecondary dark:text-brand-textDarkSecondary">{rec.type}</span>
                  <h4 className="text-xs font-bold text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{rec.title}</h4>
                  <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">{rec.desc}</p>
                </div>
                <Link 
                  href={rec.link}
                  className="p-2 bg-brand-primary/5 hover:bg-brand-primary text-brand-primary hover:text-white rounded-lg transition-all"
                >
                  <Play size={14} className="fill-current" />
                </Link>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
