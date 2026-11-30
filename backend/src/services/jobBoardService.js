const axios = require('axios');

const CACHE_TTL = 5 * 60 * 1000;
const boards = new Map();

function getBoardDefinitions() {
  return (process.env.GREENHOUSE_JOB_BOARDS ?? 'stripe:Stripe').split(',').map(entry => {
    const [token, company] = entry.split(':').map(value => value.trim());
    return { token, company };
  }).filter(({ token, company }) => /^[a-z0-9_-]+$/i.test(token) && company);
}

function httpsUrl(url) {
  try {
    return new URL(url).protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function plainText(html) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  function decode(value) {
    return value.replace(/&(?:#(\d{1,7})|#x([a-f0-9]{1,6})|([a-z]+));/gi, (entity, decimal, hex, name) => {
      if (name) return Object.hasOwn(entities, name.toLowerCase()) ? entities[name.toLowerCase()] : entity;
      const code = decimal ? Number(decimal) : Number.parseInt(hex, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    });
  }
  return decode(decode(html)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function loadBoard({ token, company }) {
  const cached = boards.get(token);
  if (cached && cached.expiresAt > Date.now()) return cached.result;
  const result = axios.get(`https://boards-api.greenhouse.io/v1/boards/${token}/jobs`, {
    params: { content: true },
    timeout: 8000,
    maxRedirects: 0,
    maxContentLength: 10_000_000
  }).then(({ data }) => {
    if (!Array.isArray(data.jobs)) throw new Error('Unexpected Greenhouse response');
    return data.jobs.filter(job => job.internal_job_id && job.title && httpsUrl(job.absolute_url)).map(job => ({
      _id: `greenhouse:${token}:${job.id}`,
      title: job.title,
      company,
      location: job.location?.name || null,
      description: plainText(job.content || ''),
      requiredSkills: [],
      workplaceType: null,
      experienceLevel: null,
      salary: null,
      applicationUrl: job.absolute_url,
      sourcePlatform: 'Greenhouse',
      postedDate: job.first_published || null,
      lastFetchedAt: new Date().toISOString()
    }));
  }).catch(error => {
    boards.delete(token);
    throw error;
  });
  boards.set(token, { expiresAt: Date.now() + CACHE_TTL, result });
  return result;
}

async function getBoardJobs() {
  const definitions = getBoardDefinitions();
  const results = await Promise.allSettled(definitions.map(loadBoard));
  return {
    configured: definitions.length > 0,
    jobs: results.flatMap(result => result.status === 'fulfilled' ? result.value : []),
    failed: results.filter(result => result.status === 'rejected').length
  };
}

module.exports = { getBoardJobs };
