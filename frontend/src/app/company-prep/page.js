'use client';

import { apiFetch } from '@/utils/api';

import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { Building2, CheckSquare, Layers, Award, ExternalLink, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function CompanyPrepPage() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [requestState, setRequestState] = useState({ loading: true, error: null });
  const [companies, setCompanies] = useState([]);
  const [details, setDetails] = useState(null);
  const [detailError, setDetailError] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const fetchCompanies = async () => {
    setRequestState({ loading: true, error: null });
    try {
      const res = await apiFetch(`/api/company-prep`, {}, getToken);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Unable to load companies.');
      setCompanies(data.companies);
      setSelectedCompany(data.companies[0] || null);
      setRequestState({ loading: false, error: null });
    } catch (err) {
      setRequestState({ loading: false, error: err.message });
    }
  };

  useEffect(() => {
    if (!authLoading) fetchCompanies();
  }, [user, authLoading]);

  useEffect(() => {
    if (!selectedCompany || authLoading) return;
    const controller = new AbortController();
    setDetails(null);
    setDetailError(null);
    async function loadDetails() {
      try {
        const res = await apiFetch(`/api/company-prep/${encodeURIComponent(selectedCompany.name)}`, {
          signal: controller.signal
        }, getToken);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unable to load company practice.');
        setDetails(data);
      } catch (error) {
        if (!controller.signal.aborted) setDetailError(error.message);
      }
    }
    loadDetails();
    return () => controller.abort();
  }, [selectedCompany, authLoading, getToken]);

  if (requestState.loading) {
    return <p className="p-6" role="status">Loading companies…</p>;
  }
  if (requestState.error) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert">{requestState.error}</p>
        <button type="button" className="font-semibold text-brand-primary" onClick={fetchCompanies}>Try again</button>
      </div>
    );
  }
  if (!companies.length) {
    return <p className="p-6">No company tracks are available.</p>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Building2 className="w-8 h-8 text-brand-primary" />
          Company-Specific Placement Track
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Explore preparation topics and practice questions tagged for each employer. Hiring rounds vary by role and location.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Company List */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-2">
            Target Companies
          </h2>
          {companies.map((comp) => (
            <button
              key={comp._id}
              onClick={() => setSelectedCompany(comp)}
              className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition ${
                selectedCompany?._id === comp._id
                  ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-bold shadow-sm'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-50'
              }`}
            >
              <div>
                <h3 className="text-base">{comp.name}</h3>
                <span className="text-xs text-gray-500 font-normal">{comp.tier}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>

        {/* Selected Company Profile & Rounds */}
        <div className="lg:col-span-8 space-y-6">
          {selectedCompany && (
            <div className="space-y-6">
            <section className="space-y-3 rounded-xl border bg-white p-5 dark:bg-gray-800">
              <h2 className="font-bold">Company-tagged practice</h2>
              {detailError ? <p role="alert" className="text-sm text-red-600">{detailError}</p> :
                !details ? <p role="status" className="text-sm">Loading practice questions…</p> :
                !details.relatedProblems.length && !details.relatedQuestions.length ? <p className="text-sm">No practice questions are tagged for this company.</p> : (
                  <ul className="space-y-2 text-sm">
                    {details.relatedProblems.map(problem => (
                      <li key={problem._id}><Link className="text-brand-primary" href={`/coderoom/${problem.slug}`}>{problem.title}</Link> · {problem.difficulty} · Coding practice</li>
                    ))}
                    {details.relatedQuestions.map(question => (
                      <li key={question._id}>{question.question} · {question.difficulty} · Question bank practice</li>
                    ))}
                  </ul>
                )}
            </section>

              {/* Overview Card */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                    {selectedCompany.name}
                  </h2>
                  <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-semibold">
                    {selectedCompany.tier}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {selectedCompany.overview}
                </p>
              </div>

              {/* Recruitment Rounds */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-brand-primary" />
                  Hiring & Assessment Rounds
                </h3>

                <div className="space-y-3">
                  {selectedCompany.hiringRounds?.map((round, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-100 dark:border-gray-700 space-y-1"
                    >
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                        Round {round.roundNumber} • {round.title}
                      </span>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{round.focus}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">💡 Tip: {round.tips}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Topics & Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-3">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">Frequently Asked Topics</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCompany.frequentlyAskedTopics?.map((topic, i) => (
                      <span key={i} className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-xs font-medium rounded-md text-gray-800 dark:text-gray-200">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-3">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-500" />
                    Preparation Checklist
                  </h4>
                  <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-2">
                    {selectedCompany.prepChecklist?.map((chk, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                        <span>{chk.task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
