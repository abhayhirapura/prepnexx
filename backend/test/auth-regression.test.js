const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../src/app');

let server;
let base;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server?.close());

test('the dashboard and formerly mock-authenticated routes reject unsigned requests', async () => {
  for (const [method, path] of [
    ['POST', '/api/auth/sync'],
    ['GET', '/api/dashboard'],
    ['POST', '/api/compiler/run'],
    ['GET', '/api/interviews/history'],
    ['GET', '/api/aptitude/questions'],
    ['POST', '/api/aptitude/attempts'],
    ['GET', '/api/company-prep'],
    ['GET', '/api/jobs/search'],
    ['GET', '/api/job-applications'],
    ['GET', '/api/developer-hub'],
    ['GET', '/api/dsa-sheets'],
    ['POST', '/api/developer-hub/insights'],
    ['GET', '/api/contests/external']
  ]) {
    const result = await fetch(base + path, {
      method,
      headers: { 'x-mock-user-id': 'user_test', 'x-mock-user-role': 'admin' }
    });
    assert.equal(result.status, 401, path);
    assert.equal((await result.json()).code, 'TOKEN_REQUIRED', path);
  }
});

test('readiness reports a disconnected database without exposing configuration values', async () => {
  const response = await fetch(base + '/health');
  assert.equal(response.status, 503);
  const payload = await response.json();
  assert.equal(payload.database, 'disconnected');
  for (const value of Object.values(payload.configuration)) assert.equal(typeof value, 'boolean');
});
