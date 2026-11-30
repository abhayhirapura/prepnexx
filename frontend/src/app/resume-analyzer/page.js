'use client';

import { apiFetch } from '@/utils/api';

import React, { useState } from 'react';
import { FileText, Upload, CheckCircle2, AlertTriangle, ArrowRight, Download, BarChart2, Sparkles, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function ResumeAnalyzerPage() {
  const { user, getToken } = useAuth();
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('My_Resume.pdf');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [targetJobDescription, setTargetJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!/\.txt$/i.test(file.name) || file.size > 200000) {
      setError('Choose a plain text file under 200 KB, or paste the text from your PDF or DOCX.');
      e.target.value = '';
      return;
    }
    setError('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      setResumeText(event.target.result);
    };
    reader.onerror = () => setError("The resume file could not be read.");
    reader.readAsText(file);
  };

  const runAnalysis = async () => {
    if (!resumeText.trim()) {
      setError('Please paste or upload your resume text to begin analysis.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await apiFetch(`/api/resume/analyze`, {
        method: 'POST',
        body: JSON.stringify({
          resumeText,
          fileName,
          targetRole,
          targetJobDescription
        })
      }, getToken);

      const data = await res.json();
      if (data.success && data.analysis) {
        setAnalysis(data.analysis);
      } else {
        setError(data.message || 'Failed to analyze resume.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to analysis service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <FileText className="w-8 h-8 text-brand-primary" />
            AI Resume Analyzer & ATS Scorer
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Evaluate your resume structure, estimated ATS match, keyword density, and actionable suggestions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upload & Configuration Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-brand-primary" />
              Upload or Paste Resume
            </h2>

            {/* Target Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full Stack Developer, DevOps Engineer"
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />
            </div>

            {/* Target Job Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Target Job Description (Optional for Keyword Matching)
              </label>
              <textarea
                rows={3}
                value={targetJobDescription}
                onChange={(e) => setTargetJobDescription(e.target.value)}
                placeholder="Paste the target job description or requirements here..."
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />
            </div>

            {/* File Upload Zone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Upload File (.txt, .pdf, .docx text export)
              </label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-4 text-center hover:border-brand-primary cursor-pointer transition">
                <input
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="resume-file-input"
                />
                <label htmlFor="resume-file-input" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <span className="text-sm font-medium text-brand-primary">Click to select file</span>
                  <p className="text-xs text-gray-500 mt-1">{fileName}</p>
                </label>
              </div>
            </div>

            {/* Resume Text Editor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Or Paste Resume Content Directly
              </label>
              <textarea
                rows={8}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste full text of your resume..."
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm font-mono focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={runAnalysis}
              disabled={loading}
              className="w-full py-3 bg-brand-primary text-white rounded-lg font-medium hover:bg-brand-primary/90 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Analyzing Resume with Groq AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Run AI & ATS Analysis
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Pane */}
        <div className="lg:col-span-7 space-y-6">
          {!analysis ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center shadow-sm">
              <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">No Analysis Generated Yet</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
                Paste your resume on the left and click "Run AI & ATS Analysis" to view your heuristic score, skills gap, and recommendations.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* ATS Score Card */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Estimated ATS Compatibility Score</h3>
                    <p className="text-xs text-gray-500">Heuristic estimate based on structure, keywords, and action verbs.</p>
                  </div>
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-brand-primary/10 border-4 border-brand-primary text-brand-primary font-extrabold text-2xl">
                    {analysis.atsScore}
                  </div>
                </div>

                {/* Structure checklist */}
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Structure Breakdown:</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(analysis.structureAnalysis || {}).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                      {val ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      )}
                      <span>{key.replace('has', '')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills Analysis */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Skills & Gap Analysis</h3>
                
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                    Identified Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.skillsFound?.map((skill, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-md text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-2">
                    Missing Recommended Skills for {analysis.targetRole}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.missingSkills?.map((skill, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-md text-xs font-medium">
                        + {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommendations & Bullet Improvements */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI Recommendations & Bullet Improvements</h3>
                
                <ul className="space-y-2">
                  {analysis.recommendations?.map((rec, idx) => (
                    <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                  {analysis.projectImprovements?.map((imp, idx) => (
                    <li key={`imp-${idx}`} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
