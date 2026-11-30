const axios = require('axios');
const { codeforcesApi } = require('./developerProviders');
let cached;
let inFlight;

async function codeforcesContests() {
  if (cached && Date.now() - cached.fetchedAt < 300000) return { ...cached, stale: false };
  if (inFlight) return inFlight;
  inFlight = codeforcesApi('contest.list', { gym: false }).then(rows => {
    cached = {
      fetchedAt: Date.now(),
      contests: rows.filter(row => Number.isInteger(row.id) && Number.isFinite(row.startTimeSeconds) &&
        Number.isFinite(row.durationSeconds) && row.durationSeconds > 0).map(row => ({
        id: row.id, title: row.name, platform: 'Codeforces',
        start: row.startTimeSeconds * 1000, end: (row.startTimeSeconds + row.durationSeconds) * 1000,
        url: `https://codeforces.com/contest/${row.id}`
      })).sort((a, b) => a.start - b.start)
    };
    return { ...cached, stale: false };
  }).catch(error => {
    if (cached) return { ...cached, stale: true };
    throw Object.assign(new Error('Codeforces contest data is temporarily unavailable.'), {
      status: error.response?.status === 429 ? 429 : 502, expose: true
    });
  }).finally(() => { inFlight = undefined; });
  return inFlight;
}
const contestPlatforms = {
  'leetcode.com': 'LeetCode', 'codechef.com': 'CodeChef', 'atcoder.jp': 'AtCoder',
  'geeksforgeeks.org': 'GeeksforGeeks', 'hackerearth.com': 'HackerEarth', 'hackerrank.com': 'HackerRank'
};
let clistCache;
let clistPending;
let clistRetryAfter = 0;

function clistContest(row) {
  if (!Number.isInteger(row.id) || typeof row.event !== 'string' || !row.event.trim()) return null;
  let url;
  try { url = new URL(row.href); } catch { return null; }
  const platform = Object.entries(contestPlatforms).find(([domain]) =>
    url.hostname === domain || url.hostname.endsWith('.' + domain))?.[1];
  if (!platform || url.protocol !== 'https:' || url.username || url.password) return null;
  const parse = value => typeof value === 'string'
    ? Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : value + 'Z') : NaN;
  const start = parse(row.start);
  const end = parse(row.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  return { id: 'clist-' + row.id, title: row.event.trim().slice(0, 200), platform, start, end, url: url.href };
}

async function clistContests() {
  const username = process.env.CLIST_USERNAME?.trim();
  const key = process.env.CLIST_API_KEY?.trim();
  if (!username || !key) return { status: 'configuration-required', contests: [] };
  if (clistCache && Date.now() - clistCache.fetchedAt < 300000) return clistCache;
  if (Date.now() < clistRetryAfter) return clistCache
    ? { ...clistCache, status: 'stale' } : { status: 'unavailable', contests: [] };
  if (!clistPending) {
    clistPending = axios.get('https://clist.by/api/v4/contest/', {
      timeout: 10000, maxRedirects: 0, maxContentLength: 2500000,
      headers: { Authorization: `ApiKey ${username}:${key}` },
      params: { limit: 200, order_by: 'start', end__gte: new Date(Date.now() - 7 * 86400000).toISOString() }
    }).then(({ data }) => {
      if (!Array.isArray(data.objects)) throw new Error('Invalid CLIST payload');
      clistCache = { status: 'available', fetchedAt: Date.now(), contests: data.objects.map(clistContest).filter(Boolean) };
      return clistCache;
    }).catch(() => {
      clistRetryAfter = Date.now() + 300000;
      return clistCache ? { ...clistCache, status: 'stale' } : { status: 'unavailable', contests: [] };
    }).finally(() => { clistPending = undefined; });
  }
  return clistPending;
}

async function listExternalContests() {
  const [codeforces, clist] = await Promise.all([
    codeforcesContests().catch(() => null), clistContests()
  ]);
  const contests = [...new Map([...(codeforces?.contests || []), ...clist.contests]
    .map(contest => [contest.url, contest])).values()].sort((a, b) => a.start - b.start);
  return {
    contests,
    stale: Boolean(codeforces?.stale || clist.status === 'stale'),
    sources: { Codeforces: codeforces ? (codeforces.stale ? 'stale' : 'available') : 'unavailable', CLIST: clist.status }
  };
}
module.exports = { listExternalContests, clistContest };
