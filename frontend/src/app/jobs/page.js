'use client';

import React, { useState, useEffect } from 'react';
import { 
  Briefcase, Search, MapPin, DollarSign, Building, 
  ExternalLink, Sparkles, Filter, CheckCircle2, AlertTriangle, ArrowRight
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

export default function JobFinderPage() {
  const { user, loading: authLoading, getToken } = useAuth();
  
  const [jobs, setJobs] = useState([]);
  const [jobError, setJobError] = useState(null);
  const [matchError, setMatchError] = useState(null);
  const [savedJobs, setSavedJobs] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTitle, setSearchTitle] = useState('');
  const [location, setLocation] = useState("");
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 30, count: 0 });
  const [workplaceType, setWorkplaceType] = useState('All');
  const [experienceLevel, setExperienceLevel] = useState('All');
  
  // AI Matching state
  const [selectedJob, setSelectedJob] = useState(null);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  const fetchJobs = async (page = 1) => {
    setLoading(true);
    setJobError(null);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (location) params.append("location", location);
      if (searchTitle) params.append('title', searchTitle);
      if (workplaceType !== 'All') params.append('workplaceType', workplaceType);
      if (experienceLevel !== 'All') params.append('experienceLevel', experienceLevel);

      const res = await apiFetch(`/api/jobs/search?${params.toString()}`, {}, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load jobs.');
      setJobs(data.jobs);
      setPageInfo({ page: data.page, pageSize: data.pageSize, count: data.count });
      if (data.unavailableBoards) setJobError('Some job boards are temporarily unavailable.');
    } catch (error) {
      setJobs([]);
      setPageInfo({ page: 1, pageSize: 30, count: 0 });
      setJobError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) fetchJobs();
  }, [user?.clerkId, authLoading, workplaceType, experienceLevel]);

  const handleMatchJob = async (job) => {
    setSelectedJob(job);
    setMatchingLoading(true);
    setMatchResult(null);
    setMatchError(null);
    try {
      const res = await apiFetch('/api/jobs/match', {
        method: 'POST',
        body: JSON.stringify({ jobId: job._id })
      }, getToken);

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to match this job.');
      setMatchResult(data.match);
    } catch (error) {
      setMatchError(error.message);
    } finally {
      setMatchingLoading(false);
    }
  };

  const saveJob = async (job) => {
    setSavingId(job._id);
    setJobError(null);
    try {
      const res = await apiFetch('/api/job-applications', {
        method: 'POST',
        body: JSON.stringify({
          companyName: job.company, jobRole: job.title, applicationLink: job.applicationUrl,
          jobDescription: job.description, location: job.location, salary: job.salary, status: 'Saved'
        })
      }, getToken);
      if (!res.ok) throw new Error((await res.json()).message || 'Unable to save this job.');
      setSavedJobs(current => [...current, job._id]);
    } catch (error) {
      setJobError(error.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-brand-primary" />
            Real-Time AI Job Finder & Skill Matcher
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Discover verified tech openings, compare your resume against required qualifications, and diagnose skill gaps.
          </p>
        </div>
      </div>

      {jobError && <p role="alert" className="text-sm text-red-600">{jobError}</p>}
      {matchError && <p role="alert" className="text-sm text-red-600">{matchError}</p>}
      {/* Search & Filters */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            value={searchTitle}
            onChange={e => setSearchTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchJobs()}
            placeholder="Search by job title, company, or skills (e.g. React, Node.js)..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-3">
          <input value={location} onChange={event => setLocation(event.target.value)}
            aria-label="Location" placeholder="City or country"
            className="min-w-0 rounded-lg border border-gray-200 p-2 text-xs dark:border-gray-700 dark:bg-gray-900"
          />
          <select
            aria-label="Work arrangement"
            value={workplaceType}
            onChange={e => setWorkplaceType(e.target.value)}
            className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="All">All Locations</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
          </select>

          <select
            value={experienceLevel}
            onChange={e => setExperienceLevel(e.target.value)}
            className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="All">All Experience</option>
            <option value="Fresher">Fresher / Graduate</option>
            <option value="Junior">Junior (1-3 yrs)</option>
            <option value="Mid">Mid Level</option>
          </select>

          <button
            onClick={() => fetchJobs(1)}
            className="px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-lg hover:bg-brand-primary/95 transition shadow-sm"
          >
            Search
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Job Listings (Left 7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-500 font-bold px-1">
            <span>Job Listings ({pageInfo.count})</span>
            <span>Direct Public ATS Links</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading verified openings...</div>
          ) : jobs.length === 0 ? (
            <div className="p-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-center text-gray-400">
              No matching listings found. Try relaxing your search criteria.
            </div>
          ) : (
            jobs.map(job => (
              <div
                key={job._id}
                className={`bg-white dark:bg-gray-800 rounded-xl border p-5 shadow-sm space-y-4 transition ${
                  selectedJob?._id === job._id
                    ? 'border-brand-primary ring-1 ring-brand-primary'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">{job.title}</h3>
                    <p className="text-xs font-semibold text-brand-primary mt-0.5 flex items-center gap-1.5">
                      <Building size={13} />
                      <span>{job.company}</span>
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-200 dark:border-emerald-800">
                    {job.experienceLevel || "Experience unavailable"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {job.location || "Location unavailable"}{job.workplaceType && ` (${job.workplaceType})`}</span>
                  {job.salary && <span className="flex items-center gap-1"><DollarSign size={12} /> {job.salary}</span>}
                </div>

                <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2 leading-relaxed">
                  {job.description.slice(0, 600)}{job.description.length > 600 ? "…" : ""}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((sk, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-[11px] font-medium">
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                  <button
                    onClick={() => handleMatchJob(job)}
                    className="inline-flex items-center space-x-1.5 text-xs font-bold text-brand-primary hover:underline"
                  >
                    <Sparkles size={13} />
                    <span>Run AI Match & Gap Analysis</span>
                  </button>

                  <a
                    href={job.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold hover:opacity-90 transition"
                  >
                    <span>Apply on {job.sourcePlatform}</span>
                    <ExternalLink size={11} />
                  </a>
                  <button type="button" onClick={() => saveJob(job)}
                    disabled={savingId !== null || savedJobs.includes(job._id)}
                    className="text-sm font-semibold text-brand-primary disabled:opacity-50"
                  >
                    {savedJobs.includes(job._id) ? 'Saved to Tracker' : savingId === job._id ? 'Saving…' : 'Save to Tracker'}
                  </button>
                </div>
              </div>
            ))
          )}
          {!loading && pageInfo.count > pageInfo.pageSize && (
            <nav aria-label="Job result pages" className="flex items-center justify-between gap-3 text-sm">
              <button type="button" disabled={pageInfo.page === 1} className="disabled:opacity-40" onClick={() => fetchJobs(pageInfo.page - 1)}>Previous</button>
              <span>Page {pageInfo.page} of {Math.ceil(pageInfo.count / pageInfo.pageSize)}</span>
              <button type="button" disabled={pageInfo.page * pageInfo.pageSize >= pageInfo.count} className="disabled:opacity-40" onClick={() => fetchJobs(pageInfo.page + 1)}>Next</button>
            </nav>
          )}
        </div>

        {/* AI Match & Gap Analysis Drawer (Right 5 Cols) */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
              <Sparkles size={16} className="text-brand-primary" />
              <span>Resume Match & Skill Gap Diagnostics</span>
            </h2>

            {!selectedJob ? (
              <div className="py-12 text-center text-gray-400 space-y-2">
                <Briefcase size={32} className="mx-auto opacity-30" />
                <p className="text-xs">Select any job on the left and click "Run AI Match" to evaluate alignment against your profile resume.</p>
              </div>
            ) : matchingLoading ? (
              <div className="py-12 text-center space-y-2">
                <Sparkles size={32} className="mx-auto text-brand-primary animate-pulse" />
                <p className="text-xs font-bold text-gray-700 dark:text-gray-300">Comparing qualifications with {selectedJob.title}...</p>
              </div>
            ) : matchResult ? (
              <div className="space-y-4">
                {/* Score badge */}
                <div className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500">Candidate Match Score</span>
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{selectedJob.title}</p>
                  </div>
                  <div className="text-2xl font-black text-brand-primary">
                    {matchResult.matchScore}%
                  </div>
                </div>

                {/* Matching Skills */}
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 size={13} /> Matching Competencies
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.matchingSkills?.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1">
                    <AlertTriangle size={13} /> Missing / Gap Skills
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.missingSkills?.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Resume Tailoring Tips */}
                {matchResult.tailoringTips?.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                      Application Tailoring Recommendations
                    </h4>
                    <ul className="list-disc pl-4 text-xs text-gray-600 dark:text-gray-300 space-y-1">
                      {matchResult.tailoringTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Cover letter snippet */}
                {matchResult.coverLetterSnippet && (
                  <div className="p-3 bg-brand-primary/5 rounded-xl border border-brand-primary/20 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary">Tailored Application Intro</span>
                    <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-sans">{matchResult.coverLetterSnippet}</p>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
