'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

const statusFor = (contest, now) => now < contest.start ? 'Upcoming' : now < contest.end ? 'Live' : 'Completed';

function downloadContest(contest) {
  const timestamp = time => new Date(time).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const title = contest.title.replace(/[\r\n]+/g, ' ').replace(/[\\,;]/g, value => '\\' + value);
  const file = new Blob([[
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PrepNexx//Contest Calendar//EN', 'BEGIN:VEVENT',
    `UID:contest-${contest.id}@prepnexx`, `DTSTAMP:${timestamp(Date.now())}`,
    `DTSTART:${timestamp(contest.start)}`, `DTEND:${timestamp(contest.end)}`,
    `SUMMARY:${title}`, `URL:${contest.url}`, 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `contest-${contest.id}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function remainingTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 86400)}d ${Math.floor(seconds % 86400 / 3600)}h ${Math.floor(seconds % 3600 / 60)}m ${seconds % 60}s`;
}

export default function ContestCalendar({ embedded = false }) {
  const { loading, getToken } = useAuth();
  const [state, setState] = useState({ data: null, error: '', busy: true });
  const [filter, setFilter] = useState('Upcoming');
  const [groupByDay, setGroupByDay] = useState(true);

  async function load() {
    setState(current => ({ ...current, busy: true, error: '' }));
    try {
      const response = await apiFetch('/api/contests/external', {}, getToken);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load contests.');
      setState({ data, error: '', busy: false });
    } catch (error) {
      setState(current => ({ ...current, busy: false, error: error.message }));
    }
  }

  useEffect(() => { if (!loading) load(); }, [loading, getToken]);

  const [now, setNow] = useState(() => Date.now());
  const [local, setLocal] = useState(false);
  const [platform, setPlatform] = useState('');
  const [date, setDate] = useState('');
  const [saving, setSaving] = useState(false);
  const timeOptions = { timeZone: local ? undefined : 'Asia/Kolkata' };
  const bookmarks = state.data?.bookmarks || [];
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  async function toggleBookmark(id) {
    setSaving(true);
    try {
      const response = await apiFetch('/api/contests/external/bookmarks/' + id, {
        method: 'PUT', body: JSON.stringify({ bookmarked: !bookmarks.includes(String(id)) })
      }, getToken);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update bookmark.');
      setState(current => ({ ...current, error: '', data: { ...current.data, bookmarks: data.bookmarks } }));
    } catch (error) {
      setState(current => ({ ...current, error: error.message }));
    } finally {
      setSaving(false);
    }
  }

  const contests = (state.data?.contests || []).filter(contest => statusFor(contest, now) === filter && (!platform || contest.platform === platform) &&
    (!date || new Intl.DateTimeFormat('sv-SE', timeOptions).format(contest.start) === date));
  const groups = contests.reduce((result, contest) => {
    const key = groupByDay ? new Date(contest.start).toLocaleDateString(undefined, { ...timeOptions, dateStyle: 'full' }) : 'Contest list';
    if (!result.has(key)) result.set(key, []);
    result.get(key).push(contest);
    return result;
  }, new Map());
  return <div className="mx-auto max-w-4xl space-y-6 p-6">
    <header className="space-y-2"><h1 className="text-3xl font-bold">External Contest Calendar</h1>
      <p className="text-sm text-slate-500">Contest times default to IST.</p>
      {!embedded && <Link className="text-brand-primary" href="/contests">Coding Contests</Link>}
    </header>
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <label>Status <select value={filter} className="rounded border bg-transparent p-2" onChange={event => setFilter(event.target.value)}>
        {['Upcoming', 'Live', 'Completed'].map(status => <option key={status}>{status}</option>)}
      </select></label>
      <label>Platform <select value={platform} onChange={event => setPlatform(event.target.value)} className="rounded border bg-transparent p-2">
        <option value="">All platforms</option>
        {['Codeforces', 'LeetCode', 'CodeChef', 'AtCoder', 'GeeksforGeeks', 'HackerEarth', 'HackerRank'].map(value => <option key={value}>{value}</option>)}
      </select></label>
      <label>Start date <input type="date" value={date} onChange={event => setDate(event.target.value)} className="rounded border bg-transparent p-2" /></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={local} onChange={event => setLocal(event.target.checked)} />Use local timezone</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={groupByDay} onChange={event => setGroupByDay(event.target.checked)} />Group by date</label>
      <button type="button" className="underline" onClick={load} disabled={state.busy}>Refresh</button>
    </div>
    {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
    {state.busy && <p role="status">Loading contests…</p>}
    {state.data?.sources?.CLIST === 'configuration-required' && <p>Additional platforms require a configured CLIST feed.</p>}
    {Object.entries(state.data?.sources || {}).filter(([, value]) => value === 'unavailable').map(([source]) =>
      <p key={source} role="status">{source} is temporarily unavailable.</p>)}
    {state.data?.stale && <p role="status">Showing the last successful provider response.</p>}
    {state.data && !contests.length && <p>No {filter.toLowerCase()} contests are listed.</p>}
    {[...groups.entries()].map(([day, entries]) => <section className="space-y-3" key={day}>
      <h2 className="text-lg font-semibold">{day}</h2>
      {entries.map(contest => <article className="space-y-2 rounded-lg border p-4" key={contest.id}>
        <h3 className="font-semibold">{contest.title}</h3>
        <p className="text-sm">{new Date(contest.start).toLocaleString(undefined, timeOptions)} · {Math.round((contest.end - contest.start) / 60000)} min · {filter}</p>
        {filter !== 'Completed' && <p className="text-sm">{filter === 'Live' ? 'Ends in' : 'Starts in'} {remainingTime((filter === 'Live' ? contest.end : contest.start) - now)}</p>}
        <div className="flex gap-4 text-sm"><a className="text-brand-primary" href={contest.url} rel="noreferrer" target="_blank">Open on {contest.platform}</a>
          <button type="button" className="underline" onClick={() => downloadContest(contest)}>Add to calendar</button>
          <button type="button" disabled={saving} aria-pressed={bookmarks.includes(String(contest.id))} onClick={() => toggleBookmark(contest.id)}>{bookmarks.includes(String(contest.id)) ? "Remove bookmark" : "Bookmark"}</button></div>
      </article>)}
    </section>)}
  </div>;
}
