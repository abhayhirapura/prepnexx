const axios = require('axios');
const http = axios.create({ timeout: 12000, maxRedirects: 0, maxContentLength: 4_000_000 });
const platforms = {
  github: ['https://github.com/', /^[a-z0-9][a-z0-9-]{0,38}$/i],
  codeforces: ['https://codeforces.com/profile/', /^[a-z0-9_.-]{3,24}$/i],
  leetcode: ['https://leetcode.com/u/', /^[a-z0-9_-]{1,40}$/i],
  codechef: ['https://www.codechef.com/users/', /^[a-z0-9_]{1,40}$/i],
  hackerrank: ['https://www.hackerrank.com/profile/', /^[a-z0-9_]{1,40}$/i],
  geeksforgeeks: ['https://www.geeksforgeeks.org/user/', /^[a-z0-9_]{1,50}$/i],
  hackerearth: ['https://www.hackerearth.com/@', /^[a-z0-9_.-]{1,40}$/i],
  atcoder: ['https://atcoder.jp/users/', /^[a-z0-9_]{1,40}$/i],
  code360: ['https://www.naukri.com/code360/profile/', /^[a-z0-9_-]{1,64}$/i],
  interviewbit: ['https://www.interviewbit.com/profile/', /^[a-z0-9_-]{1,64}$/i],
  linkedin: ['https://www.linkedin.com/in/', /^[a-z0-9_%~-]{1,100}$/i]
};

function profileUrl(platform, handle) {
  if (!Object.hasOwn(platforms, platform)) return null;
  const [base, pattern] = platforms[platform];
  if (typeof handle !== 'string' || !pattern.test(handle) || handle === '.' || handle === '..') return null;
  return base + encodeURIComponent(handle);
}

async function github(handle) {
  const url = 'https://api.github.com/users/' + encodeURIComponent(handle);
  const options = { headers: { Accept: 'application/vnd.github+json' } };
  const { data: profile } = await http.get(url, options);
  const { data: repositories } = await http.get(url + '/repos', {
    ...options, params: { per_page: 100, sort: 'updated', type: 'owner' }
  });
  const ownerRepositories = repositories.filter(repo => !repo.private && !repo.fork);
  const languages = {};
  for (const repo of ownerRepositories) {
    if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1;
  }
  return {
    publicRepositories: profile.public_repos,
    repositoriesSampled: repositories.length,
    starsInSample: ownerRepositories.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    languages,
    repositories: ownerRepositories.slice(0, 12).map(repo => ({
      name: repo.name, url: profileUrl('github', handle) + '/' + encodeURIComponent(repo.name),
      stars: repo.stargazers_count, language: repo.language
    }))
  };
}

async function codeforcesApi(method, params) {
  const { data } = await http.get('https://codeforces.com/api/' + method, { params });
  if (data.status !== 'OK' || !Array.isArray(data.result)) throw new Error('Codeforces request failed.');
  return data.result;
}

async function codeforces(handle) {
  const [profile] = await codeforcesApi('user.info', { handles: handle });
  const submissions = await codeforcesApi('user.status', { handle, from: 1, count: 500 });
  const contests = await codeforcesApi('user.rating', { handle });
  const accepted = new Map();
  const recent = [];
  const activity = {};
  for (const submission of submissions) {
    if (submission.creationTimeSeconds) {
      const day = new Date(submission.creationTimeSeconds * 1000).toISOString().slice(0, 10);
      activity[day] = (activity[day] || 0) + 1;
    }
    const problem = submission.problem;
    if (recent.length < 15 && problem?.name && submission.creationTimeSeconds) recent.push({ title: problem.name, verdict: submission.verdict, time: submission.creationTimeSeconds });
    const contest = problem?.contestId ?? problem?.problemsetName;
    if (submission.verdict === 'OK' && contest && problem.index) {
      accepted.set(contest + ':' + problem.index, problem);
    }
  }
  const topics = {};
  for (const problem of accepted.values()) {
    for (const tag of problem.tags || []) topics[tag] = (topics[tag] || 0) + 1;
  }
  return {
    rating: profile.rating ?? null, maxRating: profile.maxRating ?? null,
    rank: profile.rank ?? null, maxRank: profile.maxRank ?? null,
    acceptedInSample: accepted.size, submissionsSampled: submissions.length,
    ratedContests: contests.length, topics, activity, recent,
    ratingHistory: contests.slice(-100).map(contest => ({
      contest: contest.contestName, rating: contest.newRating, time: contest.ratingUpdateTimeSeconds
    }))
  };
}

const adapters = { github, codeforces };
module.exports = { profileUrl, adapters, codeforcesApi };
