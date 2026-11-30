'use client';

import Link from 'next/link';
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

const platforms = {
  github: 'GitHub', codeforces: 'Codeforces', leetcode: 'LeetCode', codechef: 'CodeChef',
  hackerrank: 'HackerRank', geeksforgeeks: 'GeeksforGeeks', hackerearth: 'HackerEarth',
  atcoder: 'AtCoder', code360: 'Coding Ninjas / Code360', interviewbit: 'InterviewBit', linkedin: 'LinkedIn'
};
const empty = { slug: '', displayName: '', headline: '', about: '', skills: [], published: false, showPlatforms: false, showMetrics: false };
const field = 'block w-full rounded-lg border border-slate-300 bg-transparent p-2 dark:border-slate-600';
const button = 'rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';

export default function DeveloperHub() {
  const { loading, user, getToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [platform, setPlatform] = useState('github');
  const [handle, setHandle] = useState('');
  const [autoSync, setAutoSync] = useState(false);
  const [solved, setSolved] = useState('');
  const [difficulty, setDifficulty] = useState({ easy: '', medium: '', hard: '' });
  const [consent, setConsent] = useState(false);
  const [insights, setInsights] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const request = useCallback(async (path = '', method = 'GET', body) => {
    const res = await apiFetch('/api/developer-hub' + path, { method, body: body === undefined ? undefined : JSON.stringify(body) }, getToken);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'The Developer Hub request failed.');
    return data.profile;
  }, [getToken]);

  const load = useCallback(async signal => {
    try {
      const snapshot = await request();
      if (signal?.aborted) return;
      setProfile(snapshot);
      setDraft(Object.fromEntries(Object.entries(empty).map(([key, value]) => [
        key, key === 'skills' ? (snapshot?.skills || []).join(', ') : snapshot?.[key] ?? value
      ])));
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    }
  }, [request]);
  const signedIn = Boolean(user);
  useEffect(() => {
    if (loading || !signedIn) return;
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load, loading, signedIn]);

  async function change(path, method, body, success) {
    setPending(true);
    setError('');
    setMessage('');
    try {
      setProfile(await request(path, method, body));
      setMessage(success);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  async function generateInsights(event) {
    event.preventDefault();
    if (!consent || pending) return;
    setPending(true);
    setError('');
    setInsights('');
    try {
      const response = await apiFetch('/api/developer-hub/insights', {
        method: 'POST', body: JSON.stringify({ consent: true })
      }, getToken);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to generate insights.');
      setInsights(data.insights);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(false);
    }
  }

  if (!draft) return <main className="p-8">{error ? <><p role="alert">{error}</p><button type="button" onClick={() => { setError(''); load(); }}>Try again</button></> : <p role="status">Loading Developer Hub…</p>}</main>;

  return (
    <div className="mx-auto max-w-6xl space-y-7 p-6">
      <header>
        <h1 className="text-3xl font-bold">Developer Hub</h1>
        <p className="mt-2 text-sm text-slate-500">Link your coding profiles and choose what visitors can see.</p>
      </header>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {message && <p role="status">{message}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <form className="space-y-4 rounded-xl border p-5" onSubmit={event => {
          event.preventDefault();
          change('', 'PUT', { ...draft, skills: String(draft.skills).split(',').map(skill => skill.trim()).filter(Boolean) }, 'Profile saved.');
        }}>
          <h2 className="text-xl font-semibold">Portfolio settings</h2>
          {[['displayName', 'Display name', 100], ['slug', 'Profile slug', 40], ['headline', 'Headline', 160], ['skills', 'Skills separated by commas', 1200]].map(([key, label, max]) => (
            <label key={key} className="block text-sm">{label}
              <input className={field} maxLength={max} required={key === 'displayName' || key === 'slug'}
                value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
            </label>
          ))}
          <label className="block text-sm">About
            <textarea className={field} rows={4} maxLength={3000} value={draft.about}
              onChange={event => setDraft({ ...draft, about: event.target.value })} />
          </label>
          {[['published', 'Publish my portfolio'], ['showPlatforms', 'Show linked platforms on my portfolio'], ['showMetrics', 'Show platform metrics on my portfolio']].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.checked })} />{label}
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <button className={button} disabled={pending}>Save profile</button>
            {profile?.published && <>
              <Link href={`/u/${profile.slug}`} className="text-brand-primary">Open public profile</Link>
              <button type="button" className="text-sm underline" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(new URL('/u/' + profile.slug, window.location.origin).href);
                  setMessage('Profile link copied.');
                } catch {
                  setError('The browser could not copy the link.');
                }
              }}>Copy link</button>
            </>}
          </div>
        </form>
        <section className="space-y-4 rounded-xl border p-5">
          <h2 className="text-xl font-semibold">Coding platforms</h2>
          {profile?.platforms.some(connection => typeof connection.metrics?.solved === 'number') ? <p className="text-sm">
            {profile.platforms.reduce((sum, connection) => sum + (connection.metrics?.solved ?? 0), 0)} self-reported solves across platforms. Problems may overlap.
          </p> : <p className="text-sm">Connect a profile to see available statistics.</p>}
          <form className="space-y-3" onSubmit={event => {
            event.preventDefault();
            if (Object.values(difficulty).some(Boolean) && Object.values(difficulty).some(value => value === '')) {
              setError('Enter all three difficulty counts or leave all three blank.');
              return;
            }
            const manualDifficulty = Object.values(difficulty).every(value => value !== '')
              ? Object.fromEntries(Object.entries(difficulty).map(([key, value]) => [key, Number(value)])) : undefined;
            if (manualDifficulty && (solved === '' || Object.values(manualDifficulty).reduce((total, value) => total + value, 0) > Number(solved))) {
              setError('Difficulty counts cannot exceed the total solved count.');
              return;
            }
            change('/platforms/' + platform, 'PUT', { handle, autoSync, manualDifficulty, ...(solved === '' ? {} : { manualSolved: Number(solved) }) }, 'Platform saved.');
          }}>
            <label className="block text-sm">Platform
              <select className={field} value={platform} onChange={event => { setPlatform(event.target.value); setHandle(''); setSolved(''); setAutoSync(false); setDifficulty({ easy: '', medium: '', hard: '' }); }}>
                {Object.entries(platforms).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </label>
            <label className="block text-sm">Profile handle
              <input className={field} required value={handle} onChange={event => setHandle(event.target.value)} />
            </label>
            <label className="block text-sm">Manually reported solved count
              <input className={field} type="number" min={0} max={1000000} value={solved} onChange={event => setSolved(event.target.value)} />
            </label>
            {solved !== '' && <div className="grid grid-cols-3 gap-2">
              {Object.keys(difficulty).map(key => <label className="text-sm capitalize" key={key}>{key}
                <input className={field} type="number" min={0} max={1000000} value={difficulty[key]}
                  onChange={event => setDifficulty({ ...difficulty, [key]: event.target.value })} />
              </label>)}
            </div>}
            {['github', 'codeforces'].includes(platform) && <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={autoSync} onChange={event => setAutoSync(event.target.checked)} />Refresh public statistics daily
            </label>}
            <button className={button} disabled={!profile || pending}>Save platform</button>
          </form>
          {profile?.platforms.map(connection => (
            <article key={connection.platform} className="space-y-2 rounded-lg border p-3 text-sm">
              <a className="font-semibold text-brand-primary" target="_blank" rel="noreferrer" href={connection.url}>{platforms[connection.platform]} · {connection.handle}</a>
              <p>{connection.source === 'api' ? 'Public API' : connection.source === 'manual' ? 'Manually reported' : 'Profile link'}
                {connection.updatedAt && ` · ${new Date(connection.updatedAt).toLocaleString()}`}
              </p>
              <PlatformMetrics metrics={connection.metrics} />
              <div className="flex flex-wrap gap-3">
                <button type="button" className="underline" onClick={() => {
                  setPlatform(connection.platform);
                  setHandle(connection.handle);
                  setSolved(connection.source === 'manual' ? String(connection.metrics.solved) : '');
                  setAutoSync(Boolean(connection.autoSync));
                  setDifficulty(Object.fromEntries(['easy', 'medium', 'hard'].map(key => [key, String(connection.metrics?.[key] ?? '')])));
                }}>Edit</button>
                {['github', 'codeforces'].includes(connection.platform) && <button type="button" disabled={pending} className="underline" onClick={() => change(`/platforms/${connection.platform}/sync`, 'POST', undefined, 'Platform refreshed.')}>Sync public data</button>}
                <button type="button" disabled={pending} className="underline" onClick={() => change(`/platforms/${connection.platform}`, 'DELETE', undefined, 'Platform removed.')}>Remove</button>
              </div>
            </article>
          ))}
        </section>
      </div>
      {profile?.platforms.some(connection => connection.source === "api") && <PlatformCharts connections={profile.platforms} />}
      <section className="space-y-3 rounded-xl border p-5">
        <h2 className="text-xl font-semibold">AI practice plan</h2>
        <form className="space-y-3" onSubmit={generateInsights}>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />
            Send my selected platform statistics to Groq to generate a practice plan.
          </label>
          <button className={button} disabled={pending || !consent}>Generate practice plan</button>
        </form>
        {insights && <p className="whitespace-pre-wrap text-sm">{insights}</p>}
      </section>
    </div>
  );
}

function PlatformMetrics({ metrics }) {
  if (!metrics) return <p>Statistics unavailable.</p>;
  return <dl className="flex flex-wrap gap-x-4 gap-y-1">
    {Object.entries({
      'Reported solved': metrics.solved, 'Reported easy': metrics.easy, 'Reported medium': metrics.medium, 'Reported hard': metrics.hard, 'Accepted in submission sample': metrics.acceptedInSample,
      'Submissions sampled': metrics.submissionsSampled, 'Rated contests': metrics.ratedContests,
      'Rank': metrics.rank, 'Highest rank': metrics.maxRank, 'Rating': metrics.rating, 'Highest rating': metrics.maxRating, 'Public repositories': metrics.publicRepositories,
      'Stars in sampled non-fork repositories': metrics.starsInSample
    }).filter(([, value]) => value != null).map(([label, value]) => (
      <div key={label}><dt className="text-slate-500">{label}</dt><dd className="font-semibold">{value}</dd></div>
    ))}
  </dl>;
}

function PlatformCharts({ connections }) {
  const codeforces = connections.find(item => item.platform === 'codeforces' && item.source === 'api')?.metrics;
  const github = connections.find(item => item.platform === 'github' && item.source === 'api')?.metrics;
  const [range, setRange] = useState(30);
  const cutoff = new Date(Date.now() - range * 86400000).toISOString().slice(0, 10);
  const activity = Object.entries(codeforces?.activity || {}).filter(([day]) => day >= cutoff)
    .sort(([a], [b]) => a.localeCompare(b)).map(([day, submissions]) => ({ day, submissions }));
  const languages = Object.entries(github?.languages || {}).sort((a, b) => b[1] - a[1])
    .slice(0, 8).map(([language, repositories]) => ({ language, repositories }));
  const ratings = (codeforces?.ratingHistory || []).map(record => ({
    ...record, day: new Date(record.time * 1000).toLocaleDateString()
  }));
  return <section className="space-y-4 rounded-xl border p-5">
    <h2 className="text-xl font-semibold">Platform analytics</h2>
    <div className="grid gap-6 lg:grid-cols-2">
      {codeforces && <div className="space-y-2">
        <h3 className="font-semibold">Codeforces submission activity</h3>
        <label className="text-sm">Date range <select className="rounded border bg-transparent p-1" value={range} onChange={event => setRange(Number(event.target.value))}>
          {[7, 30, 90, 365].map(days => <option key={days} value={days}>{days} days</option>)}
        </select></label>
        <p className="text-xs text-slate-500">Uses up to the 500 latest submissions. Days use UTC.</p>
        {activity.length ? <div className="h-56"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={activity}><XAxis dataKey="day" minTickGap={24} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="submissions" fill="#6366f1" /></BarChart>
        </ResponsiveContainer></div> : <p className="text-sm">No sampled submissions in this range.</p>}
      </div>}
      {codeforces && <div className="space-y-2">
        <h3 className="font-semibold">Activity heatmap and streaks</h3>
        <ActivityHeatmap activity={codeforces.activity || {}} />
        <h3 className="font-semibold">Most solved topics in the sample</h3>
        <p className="text-sm">{Object.entries(codeforces.topics || {}).sort((a, b) => b[1] - a[1]).slice(0, 8)
          .map(([topic, count]) => `${topic} (${count})`).join(' · ') || 'No tagged solves in the sample.'}</p>
        <h3 className="font-semibold">Recent submissions</h3>
        <ul className="space-y-1 text-sm">{(codeforces.recent || []).slice(0, 5).map((item, index) => <li key={index}>{item.title} · {item.verdict}</li>)}</ul>
      </div>}
      {ratings.length > 0 && <div className="space-y-2">
        <h3 className="font-semibold">Codeforces contest rating</h3>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%">
          <LineChart data={ratings}><XAxis dataKey="day" minTickGap={24} /><YAxis domain={['auto', 'auto']} /><Tooltip /><Line dataKey="rating" stroke="#6366f1" /></LineChart>
        </ResponsiveContainer></div>
      </div>}
      {languages.length > 0 && <div className="space-y-2">
        <h3 className="font-semibold">GitHub repository languages</h3>
        <p className="text-xs text-slate-500">Primary languages in sampled non-fork public repositories.</p>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={languages}><XAxis dataKey="language" minTickGap={15} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="repositories" fill="#6366f1" /></BarChart>
        </ResponsiveContainer></div>
      </div>}
    </div>
  </section>;
}

function ActivityHeatmap({ activity }) {
  const iso = timestamp => new Date(timestamp).toISOString().slice(0, 10);
  const day = 86400000;
  const today = Math.floor(Date.now() / day) * day;
  const days = Array.from({ length: 364 }, (_, index) => iso(today - (363 - index) * day));
  const active = Object.keys(activity).sort();
  let streak = 0;
  let longest = 0;
  let prior;
  for (const date of active) {
    streak = Date.parse(date) - Date.parse(prior) === day ? streak + 1 : 1;
    longest = Math.max(longest, streak);
    prior = date;
  }
  const current = prior === iso(today) || prior === iso(today - day) ? streak : 0;
  return <>
    <p className="text-sm">Current streak {current} days · Longest observed streak {longest} days</p>
    <div className="overflow-x-auto" aria-label="Submission activity over the past 52 weeks">
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
        {days.map(date => <span key={date} title={`${date}: ${activity[date] || 0} sampled submissions`}
          className={`h-2.5 w-2.5 rounded-sm ${activity[date] ? 'bg-brand-primary' : 'bg-slate-200 dark:bg-slate-700'}`} />)}
      </div>
    </div>
    <p className="text-xs text-slate-500">Observed UTC activity within the provider sample.</p>
  </>;
}
