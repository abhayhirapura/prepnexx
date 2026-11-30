'use client';

import { apiFetch } from '@/utils/api';

import React, { useState, useEffect } from 'react';
import { Trophy, Calendar, Clock, Award, Users, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import ContestCalendar from '../contest-calendar/page';

function ExistingView() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [requestState, setRequestState] = useState({ loading: true, error: null });
  const [contests, setContests] = useState([]);
  const [registration, setRegistration] = useState(null);
  const [registrationError, setRegistrationError] = useState("");

  const fetchContests = async () => {
    setRequestState({ loading: true, error: null });
    try {
      const res = await apiFetch(`/api/contests`, {}, getToken);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Unable to load contests.');
      setContests(data.contests);
      setRequestState({ loading: false, error: null });
    } catch (err) {
      setRequestState({ loading: false, error: err.message });
    }
  };

  useEffect(() => {
    if (!authLoading) fetchContests();
  }, [user, authLoading]);

  async function register(id) {
    setRegistration(id);
    setRegistrationError('');
    try {
      const response = await apiFetch('/api/contests/' + id + '/register', { method: 'POST' }, getToken);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Registration failed.');
      setContests(current => current.map(contest => contest._id === id ? data.contest : contest));
    } catch (error) {
      setRegistrationError(error.message);
    } finally {
      setRegistration(null);
    }
  }

  if (requestState.loading) {
    return <p className="p-6" role="status">Loading contests…</p>;
  }
  if (requestState.error) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert">{requestState.error}</p>
        <button type="button" className="font-semibold text-brand-primary" onClick={fetchContests}>Try again</button>
      </div>
    );
  }
  if (!contests.length) {
    return <p className="p-6">No PrepNexx contests are scheduled.</p>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Trophy className="w-8 h-8 text-brand-primary" />
          Coding Contests & Real-Time Arena
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Register for scheduled PrepNexx contests and open their practice problems.
        </p>
      </div>

      {registrationError && <p role="alert">{registrationError}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contests.map((contest) => (
          <div
            key={contest._id}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  contest.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300 animate-pulse'
                    : 'bg-brand-primary/10 text-brand-primary'
                }`}>
                  {contest.status}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Users className="w-4 h-4" />
                  <span>{contest.participantCount ?? contest.participants?.length ?? 0} Registered</span>
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{contest.title}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">{contest.description}</p>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>{new Date(contest.startTime).toLocaleDateString()}</span>
              </div>

              {contest.status !== 'Completed' && (
                <button type="button" disabled={contest.registered || registration !== null}
                  onClick={() => register(contest._id)}
                  className="rounded-lg bg-brand-primary px-4 py-2 text-xs font-bold text-white disabled:opacity-60">
                  {contest.registered ? 'Registered' : registration === contest._id ? 'Registering…' : 'Register'}
                </button>
              )}
            </div>
            {contest.problems?.some(problem => problem.slug) && <ul className="space-y-1 text-sm">
              {contest.problems.filter(problem => problem.slug).map(problem =>
                <li key={problem._id}><Link href={'/coderoom/' + problem.slug} className="text-brand-primary">{problem.title}</Link></li>)}
            </ul>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ContestsPage() {
  const [existing, setExisting] = useState(false);
  return <>
    <nav className="mx-auto flex max-w-6xl gap-4 px-6 pt-6 text-sm">
      <button type="button" aria-pressed={!existing} className={!existing ? 'font-bold text-brand-primary' : ''} onClick={() => setExisting(false)}>Discover contests</button>
      <button type="button" aria-pressed={existing} className={existing ? 'font-bold text-brand-primary' : ''} onClick={() => setExisting(true)}>PrepNexx contests</button>
    </nav>
    {existing ? <ExistingView /> : <ContestCalendar embedded />}
  </>;
}
