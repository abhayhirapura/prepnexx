'use client';

import { apiFetch } from '@/utils/api';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  ShieldAlert, Shield, PlusCircle, Database, 
  BarChart3, Loader2, CheckCircle2, AlertTriangle, Key 
} from 'lucide-react';

export default function AdminPanel() {
  const { user, role, getToken } = useAuth();
  
  const [activeTab, setActiveTab] = useState('problem'); // problem, question, stats
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Problem creation form states
  const [probTitle, setProbTitle] = useState('');
  const [probDesc, setProbDesc] = useState('');
  const [probDiff, setProbDiff] = useState('Easy');
  const [probTopic, setProbTopic] = useState('');
  const [probCompany, setProbCompany] = useState('');
  const [probInput, setProbInput] = useState('');
  const [probOutput, setProbOutput] = useState('');

  // Question creation form states
  const [qTitle, setQTitle] = useState('');
  const [qContent, setQContent] = useState('');
  const [qCat, setQCat] = useState('Subject');
  const [qSubCat, setQSubCat] = useState('');
  const [qDiff, setQDiff] = useState('Easy');
  const [qAnswer, setQAnswer] = useState('');

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const topicTags = probTopic.split(',').map(t => t.trim()).filter(t => t.length > 0);
      const companyTags = probCompany.split(',').map(c => c.trim()).filter(c => c.length > 0);


      const problemRes = await apiFetch('/api/problems', {
        method: 'POST',
        body: JSON.stringify({
          title: probTitle,
          description: probDesc,
          difficulty: probDiff,
          topicTags,
          companyTags,
          examples: [{ input: probInput, output: probOutput }]
        })
      }, getToken);

      if (!problemRes.ok) {
        const errData = await problemRes.json();
        throw new Error(errData.message || 'Failed to create coding problem.');
      }
      
      setSuccess(true);
      setProbTitle('');
      setProbDesc('');
      setProbTopic('');
      setProbCompany('');
      setProbInput('');
      setProbOutput('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);


      const res = await apiFetch('/api/questions', {
        method: 'POST',
        body: JSON.stringify({
          title: qTitle,
          content: qContent,
          category: qCat,
          subCategory: qSubCat,
          difficulty: qDiff,
          answer: qAnswer
        })
      }, getToken);

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to create question.');
      }

      setSuccess(true);
      setQTitle('');
      setQContent('');
      setQSubCat('');
      setQAnswer('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Locked Screen: Student mode active
  if (role !== 'admin') {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center space-y-4 px-6 text-center">
        <div className="p-4 rounded-full bg-yellow-100 dark:bg-yellow-950/20 text-yellow-600">
          <ShieldAlert size={28} />
        </div>
        <h3 className="font-display font-extrabold text-lg text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
          Admin Profile Access Required
        </h3>
        <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-sm leading-relaxed">
          Please click on the <strong className="text-brand-primary">Student Mode</strong> badge in the top navigation bar and select <strong className="text-brand-primary">Admin Profile</strong> to unlock admin control.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-brand-bgDark p-6 md:p-10 space-y-8 font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
            <Shield className="text-brand-secondary" size={24} />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-xs sm:text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium">
            Manage practice coding problems, update technical questions databases, and monitor usage limits.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-brand-borderLight dark:border-brand-borderDark pb-2 gap-4">
        <button
          onClick={() => { setActiveTab('problem'); setSuccess(false); setError(null); }}
          className={`flex items-center space-x-1.5 pb-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'problem'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-brand-textLightSecondary'
          }`}
        >
          <PlusCircle size={14} />
          <span>Create Problem</span>
        </button>
        <button
          onClick={() => { setActiveTab('question'); setSuccess(false); setError(null); }}
          className={`flex items-center space-x-1.5 pb-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'question'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-brand-textLightSecondary'
          }`}
        >
          <Database size={14} />
          <span>Create Question</span>
        </button>
        <button
          onClick={() => { setActiveTab('stats'); setSuccess(false); setError(null); }}
          className={`flex items-center space-x-1.5 pb-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'stats'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-brand-textLightSecondary'
          }`}
        >
          <BarChart3 size={14} />
          <span>System Analytics</span>
        </button>
      </div>

      {/* Notification banner */}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center space-x-2 text-xs font-bold max-w-3xl mx-auto">
          <CheckCircle2 size={16} />
          <span>Action completed successfully and saved to MongoDB!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center space-x-2 text-xs font-bold max-w-3xl mx-auto">
          <AlertTriangle size={16} />
          <span>Error: {error}</span>
        </div>
      )}

      {/* Forms Container */}
      <div className="max-w-3xl mx-auto bg-white dark:bg-brand-cardDark p-6 md:p-8 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow">
        
        {activeTab === 'problem' && (
          <form onSubmit={handleCreateProblem} className="space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Create Coding Problem</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Problem Title</label>
                <input
                  type="text"
                  placeholder="e.g. Fizz Buzz"
                  value={probTitle}
                  onChange={(e) => setProbTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Difficulty</label>
                <select
                  value={probDiff}
                  onChange={(e) => setProbDiff(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-3xs font-extrabold uppercase text-slate-400">Problem Description (Supports Markdown)</label>
              <textarea
                placeholder="Describe constraints, variables, expected results..."
                value={probDesc}
                onChange={(e) => setProbDesc(e.target.value)}
                required
                rows={4}
                className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary leading-normal"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Topic Tags (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Arrays, Sorting"
                  value={probTopic}
                  onChange={(e) => setProbTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Company Tags</label>
                <input
                  type="text"
                  placeholder="e.g. Google, Amazon"
                  value={probCompany}
                  onChange={(e) => setProbCompany(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-brand-borderLight/30">
              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Example Input (String representation)</label>
                <input
                  type="text"
                  placeholder="e.g. nums = [2,7,11,15], target = 9"
                  value={probInput}
                  onChange={(e) => setProbInput(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Expected Output</label>
                <input
                  type="text"
                  placeholder="e.g. [0,1]"
                  value={probOutput}
                  onChange={(e) => setProbOutput(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-xs shadow-soft-glow"
            >
              {loading ? "Saving to Database..." : "Publish Problem"}
            </button>
          </form>
        )}

        {activeTab === 'question' && (
          <form onSubmit={handleCreateQuestion} className="space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Create Interview Question</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Question Title</label>
                <input
                  type="text"
                  placeholder="e.g. What is polymorphism?"
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Difficulty</label>
                <select
                  value={qDiff}
                  onChange={(e) => setQDiff(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-3xs font-extrabold uppercase text-slate-400">Brief Description / Topic</label>
              <textarea
                placeholder="Outline question context details..."
                value={qContent}
                onChange={(e) => setQContent(e.target.value)}
                required
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary leading-normal"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Category</label>
                <select
                  value={qCat}
                  onChange={(e) => setQCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                >
                  <option value="Subject">📐 Subject</option>
                  <option value="Role">💼 Role</option>
                  <option value="Company">🏢 Company</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-3xs font-extrabold uppercase text-slate-400">Sub-Category (Company Name or Subject Field)</label>
                <input
                  type="text"
                  placeholder="e.g. Operating Systems, Google"
                  value={qSubCat}
                  onChange={(e) => setQSubCat(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-3xs font-extrabold uppercase text-slate-400">Reference Answer (Supports Markdown)</label>
              <textarea
                placeholder="Outline correct technical answers or guidelines..."
                value={qAnswer}
                onChange={(e) => setQAnswer(e.target.value)}
                required
                rows={5}
                className="w-full px-3 py-2 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary leading-normal"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-xs shadow-soft-glow"
            >
              {loading ? "Saving to Database..." : "Publish Question"}
            </button>
          </form>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Placement Preparation Platform Stats</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-brand-borderLight text-center">
                <p className="text-2xs font-extrabold text-slate-400 uppercase">Total User Registrations</p>
                <p className="text-xl font-black text-brand-primary mt-1">12,410</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-brand-borderLight text-center">
                <p className="text-2xs font-extrabold text-slate-400 uppercase">Daily Active Candidates</p>
                <p className="text-xl font-black text-brand-secondary mt-1">452</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-brand-borderLight text-center col-span-2">
                <p className="text-2xs font-extrabold text-slate-400 uppercase flex justify-center space-x-1.5">
                  <Key size={12} className="text-brand-accent" />
                  <span>External API Key Consumption</span>
                </p>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-3 max-w-sm mx-auto">
                  <div className="bg-brand-accent h-full" style={{ width: '42%' }}></div>
                </div>
                <p className="text-3xs text-brand-textLightSecondary mt-1.5 font-bold">Gemini API Credits remaining: 58%</p>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
