import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = await readFile(new URL('../src/utils/api.js', import.meta.url), 'utf8');
const { apiFetch } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('refreshes an invalid token once, even if Clerk rejects the refreshed token', async (context) => {
  const seen = [];
  const options = [];
  context.mock.method(globalThis, 'fetch', async (_, request) => {
    seen.push(request.headers.get('Authorization'));
    return Response.json({ code: 'INVALID_TOKEN' }, { status: 401 });
  });
  const response = await apiFetch('/api/dashboard', {}, async option => {
    options.push(option);
    return option?.skipCache ? 'fresh' : 'cached';
  });
  assert.equal(response.status, 401);
  assert.deepEqual(options, [undefined, { skipCache: true }]);
  assert.deepEqual(seen, ['Bearer cached', 'Bearer fresh']);
});

test('rejects cross-origin endpoints before requesting a token', async () => {
  let retrieved = false;
  await assert.rejects(apiFetch('https://example.com/api/dashboard', {}, async () => {
    retrieved = true;
  }), /Invalid PrepNexx API endpoint/);
  assert.equal(retrieved, false);
});

test('preserves multipart form framing and does not attach a caller-provided token', async (context) => {
  const form = new FormData();
  form.append('file', new Blob(['example']), 'sample.txt');
  context.mock.method(globalThis, 'fetch', async (_, { body, headers, redirect }) => {
    assert.equal(body, form);
    assert.equal(headers.get('content-type'), null);
    assert.equal(headers.get('authorization'), 'Bearer session');
    assert.equal(redirect, 'error');
    return Response.json({ success: true });
  });
  await apiFetch('/api/upload', { method: 'POST', body: form, headers: { Authorization: 'Bearer other' } }, async () => 'session');
});
