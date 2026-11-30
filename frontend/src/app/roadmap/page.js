'use client';

import React, { useState, useEffect } from 'react';
import { 
  Compass, CheckCircle2, Circle, Target, Calendar, 
  Sparkles, BookOpen, Clock, RefreshCw, ExternalLink, ChevronRight, Layers
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

const CAREER_TRACKS = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Software Development Engineer (SDE)',
  'MERN Stack Developer',
  'Java Backend Engineer',
  'Python Developer',
  'DevOps & Cloud Engineer',
  'Data Analyst',
  'AI / Machine Learning Engineer',
  'Android Developer',
  'QA Automation Engineer'
];

export default function RoadmapPage() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [roadmaps, setRoadmaps] = useState([]);
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  
  // Generator form
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [targetCompany, setTargetCompany] = useState('Google / Top Tech');
  const [studyHours, setStudyHours] = useState(15);
  const [durationWeeks, setDurationWeeks] = useState(8);
  const [preferredLanguage, setPreferredLanguage] = useState('JavaScript / TypeScript');
  const [loading, setLoading] = useState(false);

  const fetchRoadmaps = async () => {
    try {
      const res = await apiFetch('/api/roadmap', {}, getToken);
      const data = await res.json();
      if (data.success && data.roadmaps?.length > 0) {
        setRoadmaps(data.roadmaps);
        setActiveRoadmap(data.roadmaps[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!authLoading) fetchRoadmaps();
  }, [user?.clerkId, authLoading]);

  const generateNewRoadmap = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({
          targetRole,
          experienceLevel,
          targetCompany,
          studyHoursPerWeek: Number(studyHours),
          durationWeeks: Number(durationWeeks),
          preferredLanguage
        })
      }, getToken);

      const data = await res.json();
      if (data.success && data.roadmap) {
        setActiveRoadmap(data.roadmap);
        setRoadmaps(prev => [data.roadmap, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleMilestone = async (index) => {
    if (!activeRoadmap) return;
    try {
      const res = await apiFetch('/api/roadmap/milestone/toggle', {
        method: 'POST',
        body: JSON.stringify({
          roadmapId: activeRoadmap._id,
          milestoneIndex: index
        })
      }, getToken);

      const data = await res.json();
      if (data.success && data.roadmap) {
        setActiveRoadmap(data.roadmap);
        setRoadmaps(prev => prev.map(r => r._id === data.roadmap._id ? data.roadmap : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Compass className="w-8 h-8 text-brand-primary" />
          Personalized AI Learning Roadmap
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Structured week-by-week technical curriculum, skill gap diagnosis, and verifiable documentation resources.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Roadmap Creation Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-brand-primary" />
              Configure Custom Roadmap
            </h2>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Target Career Track</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs focus:ring-2 focus:ring-brand-primary focus:outline-none"
              >
                {CAREER_TRACKS.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="Beginner">Beginner / Student</option>
                  <option value="Intermediate">Intermediate (1-3 yrs)</option>
                  <option value="Advanced">Advanced (3+ yrs)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Language</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                >
                  <option value="JavaScript / TypeScript">JavaScript/TS</option>
                  <option value="Java">Java</option>
                  <option value="Python">Python</option>
                  <option value="C++">C++</option>
                  <option value="Go">Go</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Target Company</label>
              <input
                type="text"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g. Google, Amazon, Microsoft, TCS"
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Hours / Week</label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={studyHours}
                  onChange={(e) => setStudyHours(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Duration (Weeks)</label>
                <input
                  type="number"
                  min="2"
                  max="52"
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-xs"
                />
              </div>
            </div>

            <button
              onClick={generateNewRoadmap}
              disabled={loading}
              className="w-full py-2.5 bg-brand-primary text-white rounded-lg font-semibold hover:bg-brand-primary/90 transition flex items-center justify-center gap-2 text-xs shadow-sm"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? 'Synthesizing Curriculum...' : 'Generate AI Roadmap'}</span>
            </button>
          </div>

          {/* Previous Roadmaps List */}
          {roadmaps.length > 1 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Your Saved Roadmaps</h3>
              <div className="space-y-1">
                {roadmaps.map(r => (
                  <button
                    key={r._id}
                    onClick={() => setActiveRoadmap(r)}
                    className={`w-full p-2.5 text-left text-xs rounded-lg transition flex items-center justify-between ${
                      activeRoadmap?._id === r._id
                        ? 'bg-brand-primary/10 text-brand-primary font-bold'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="truncate">{r.targetRole} ({r.durationWeeks}w)</span>
                    <span className="text-[10px] opacity-75">{r.progressPercentage}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Roadmap Display */}
        <div className="lg:col-span-8 space-y-6">
          {!activeRoadmap ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center shadow-sm">
              <Compass className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">No Active Roadmap Selected</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                Select your preferred career track on the left to generate an adaptive, milestone-driven preparation roadmap.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Meta Card */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-gray-900 dark:text-white">{activeRoadmap.targetRole} Roadmap</h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Target: {activeRoadmap.targetCompany} • {activeRoadmap.durationWeeks} Weeks • {activeRoadmap.studyHoursPerWeek} hrs/week
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs text-gray-500">Curriculum Progress</span>
                    <p className="text-lg font-bold text-brand-primary">{activeRoadmap.progressPercentage}%</p>
                  </div>
                  <div className="w-24 bg-gray-100 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-brand-primary h-full transition-all duration-500"
                      style={{ width: `${activeRoadmap.progressPercentage}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Skill Gaps Identified */}
              {activeRoadmap.skillGaps?.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                    <Target size={14} /> Key Competencies & Skill Gaps Targeted
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeRoadmap.skillGaps.map((gap, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                        {gap}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Milestones Timeline */}
              <div className="space-y-4">
                {activeRoadmap.milestones?.map((milestone, idx) => (
                  <div
                    key={idx}
                    className={`bg-white dark:bg-gray-800 rounded-xl border p-5 shadow-sm transition ${
                      milestone.completed
                        ? 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          onClick={() => toggleMilestone(idx)}
                          className="mt-1 flex-shrink-0 text-emerald-500 hover:text-emerald-600 transition"
                          title={milestone.completed ? 'Mark incomplete' : 'Mark completed'}
                        >
                          {milestone.completed ? (
                            <CheckCircle2 className="w-6 h-6 fill-current text-emerald-500" />
                          ) : (
                            <Circle className="w-6 h-6 text-gray-300 dark:text-gray-600" />
                          )}
                        </button>
                        <div className="space-y-2 flex-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-brand-primary">
                            Week {milestone.week} Milestone
                          </span>
                          <h3 className="text-base font-bold text-gray-900 dark:text-white">{milestone.title}</h3>
                          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{milestone.description}</p>

                          {/* Topics List */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {milestone.topics?.map((topic, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-[11px] font-medium"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>

                          {/* Resources Links */}
                          {milestone.resources?.length > 0 && (
                            <div className="pt-2 border-t border-gray-100 dark:border-gray-700/60 flex flex-wrap gap-3">
                              {milestone.resources.map((res, rIdx) => (
                                <a
                                  key={rIdx}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1 text-[11px] font-semibold text-brand-primary hover:underline"
                                >
                                  <BookOpen size={12} />
                                  <span>{res.title}</span>
                                  <ExternalLink size={10} />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
