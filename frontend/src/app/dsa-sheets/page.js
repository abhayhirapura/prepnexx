'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

const empty = { title: '', url: '', topic: '', platform: '', difficulty: 'Unspecified', priority: 'Normal', notes: '', deadline: '' };
const input = 'rounded border bg-transparent p-2';
const action = 'rounded bg-brand-primary px-3 py-2 text-white disabled:opacity-50';

export default function Sheets() {
  const { loading, getToken } = useAuth();
  const [sheets, setSheets] = useState([]);
  const [selected, setSelected] = useState('');
  const [title, setTitle] = useState('');
  const [item, setItem] = useState(empty);
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [pending, setPending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');

  async function request(path, method, body) {
    const res = await apiFetch('/api/dsa-sheets' + path, { method, body: body === undefined ? undefined : JSON.stringify(body) }, getToken);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'The sheet request failed.');
    return data;
  }

  async function load() {
    setError('');
    try {
      const data = await request('', 'GET');
      setSheets(data.sheets);
      setSelected(current => current || data.sheets[0]?._id || '');
      setLoaded(true);
    } catch (error) {
      setError(error.message);
    }
  }

  useEffect(() => { if (!loading) load(); }, [loading, getToken]);

  async function update(path, method, body, onSuccess) {
    setPending(true);
    setError('');
    try {
      const { sheet } = await request(path, method, body);
      setSheets(current => current.some(value => value._id === sheet._id)
        ? current.map(value => value._id === sheet._id ? sheet : value) : [...current, sheet]);
      onSuccess?.(sheet);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(false);
    }
  }

  const sheet = sheets.find(value => value._id === selected);
  const rows = sheet?.items.filter(value =>
    (!topic || value.topic.toLowerCase().includes(topic.toLowerCase())) &&
    (!platform || value.platform.toLowerCase().includes(platform.toLowerCase())) &&
    (!difficulty || value.difficulty === difficulty)) || [];
  const completed = sheet?.items.filter(value => value.solved).length || 0;

  return <div className="mx-auto max-w-6xl space-y-6 p-6">
    <h1 className="text-3xl font-bold">DSA Sheets</h1>
    {error && <p role="alert" className="text-red-600">{error}</p>}
    {!loaded ? (error ? <button onClick={load}>Try again</button> : <p role="status">Loading your sheets…</p>) : <>
      <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
        event.preventDefault();
        update('', 'POST', { title }, value => { setSelected(value._id); setTitle(''); });
      }}>
        <label className="grid gap-1">New sheet name<input required maxLength={120} className={input} value={title} onChange={event => setTitle(event.target.value)} /></label>
        <button className={action} disabled={pending}>Create sheet</button>
      </form>
      {sheet ? <>
        <label className="grid max-w-sm gap-1">Your sheets
          <select className={input} value={selected} onChange={event => setSelected(event.target.value)}>
            {sheets.map(value => <option key={value._id} value={value._id}>{value.title}</option>)}
          </select>
        </label>
        <section className="space-y-4 rounded-xl border p-4">
          <h2 className="text-xl font-semibold">{sheet.title}</h2>
          <p>{completed} of {sheet.items.length} solved</p>
          <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" onSubmit={event => {
            event.preventDefault();
            update('/' + selected + '/items', 'POST', { ...item, deadline: item.deadline || null }, () => setItem(empty));
          }}>
            {[['title', 'Problem title', 'text'], ['url', 'Problem URL', 'url'], ['topic', 'Topic', 'text'], ['platform', 'Platform', 'text'], ['deadline', 'Deadline', 'date']].map(([key, label, type]) => (
              <label className="grid gap-1 text-sm" key={key}>{label}<input className={input} type={type} required={key === 'title' || key === 'url'} value={item[key]} onChange={event => setItem({ ...item, [key]: event.target.value })} /></label>
            ))}
            {[['difficulty', ['Unspecified', 'Easy', 'Medium', 'Hard']], ['priority', ['Low', 'Normal', 'High']]].map(([key, values]) => (
              <label className="grid gap-1 text-sm capitalize" key={key}>{key}<select className={input} value={item[key]} onChange={event => setItem({ ...item, [key]: event.target.value })}>
                {values.map(value => <option key={value}>{value}</option>)}
              </select></label>
            ))}
            <label className="grid gap-1 text-sm">Notes<textarea className={input} maxLength={2000} value={item.notes} onChange={event => setItem({ ...item, notes: event.target.value })} /></label>
            <div className="self-end"><button className={action} disabled={pending}>Add problem</button></div>
          </form>
        </section>
        <div className="flex flex-wrap gap-3">
          <input aria-label="Filter by topic" className={input} placeholder="Filter by topic" value={topic} onChange={event => setTopic(event.target.value)} />
          <input aria-label="Filter by platform" className={input} placeholder="Filter by platform" value={platform} onChange={event => setPlatform(event.target.value)} />
          <select aria-label="Filter by difficulty" className={input} value={difficulty} onChange={event => setDifficulty(event.target.value)}>
            <option value="">All difficulties</option>{['Easy', 'Medium', 'Hard', 'Unspecified'].map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
        {rows.length ? <ul className="space-y-3">{rows.map(value => {
          const path = '/' + selected + '/items/' + value._id;
          return <li className="space-y-2 rounded-lg border p-4" key={value._id}>
            <a className="font-semibold text-brand-primary" href={value.url} target="_blank" rel="noreferrer">{value.title}</a>
            <p className="text-sm">{[value.topic, value.platform, value.difficulty, value.priority + ' priority', value.deadline?.slice(0, 10)].filter(Boolean).join(' · ')}</p>
            {value.notes && <p className="whitespace-pre-wrap text-sm">{value.notes}</p>}
            <div className="flex flex-wrap gap-4 text-sm">
              {['solved', 'revision'].map(key => <label key={key} className="flex items-center gap-1 capitalize">
                <input type="checkbox" checked={value[key]} disabled={pending} onChange={event => update(path, 'PATCH', { solved: value.solved, revision: value.revision, [key]: event.target.checked })} />{key}
              </label>)}
              <button type="button" disabled={pending} className="underline" onClick={() => update(path, 'DELETE')}>Remove problem</button>
            </div>
          </li>;
        })}</ul> : <p>No problems match your filters.</p>}
      </> : <p>Create a sheet to start tracking problems.</p>}
    </>}
  </div>;
}
