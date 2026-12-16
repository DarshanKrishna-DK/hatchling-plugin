'use strict';

// Run with: node --test action/
const test = require('node:test');
const assert = require('node:assert/strict');
const { MARKER, MOODS, WORDS, moodFromStatus, pickMood, prFromEvent, readState, clampSize, cleanSite, imageUrl, cleanMessage, commentBody, main } = require('./react.cjs');

const ID = '0b9d3c4e-1f2a-4b5c-8d7e-9f0a1b2c3d4e';
const SHA = 'a'.repeat(40);

/** A GitHub API double: remembers comments and records every call. */
function github({ comments = [], pulls = [], commitPulls = [], deny = false } = {}) {
  const calls = [];
  let nextId = 100;
  const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
  const fetch = async (url, init) => {
    const u = new URL(url);
    calls.push(`${init.method} ${u.pathname}${u.search}`);
    assert.equal(init.headers.authorization, 'Bearer t0ken');
    if (/\/issues\/\d+\/comments$/.test(u.pathname) && init.method === 'GET') return json(200, u.searchParams.get('page') === '1' ? comments : []);
    if (deny && init.method !== 'GET') return json(403, { message: 'Resource not accessible by integration' });
    if (/\/issues\/\d+\/comments$/.test(u.pathname) && init.method === 'POST') {
      const c = { id: nextId++, body: JSON.parse(init.body).body };
      comments.push(c);
      return json(201, c);
    }
    if (/\/issues\/comments\/\d+$/.test(u.pathname) && init.method === 'PATCH') {
      const c = comments.find((x) => String(x.id) === u.pathname.split('/').pop());
      c.body = JSON.parse(init.body).body;
      return json(200, c);
    }
    if (/\/commits\/[0-9a-f]+\/pulls$/.test(u.pathname)) return json(200, commitPulls);
    if (/\/pulls$/.test(u.pathname)) return json(200, pulls);
    return json(404, { message: 'Not Found' });
  };
  return { fetch, calls, comments };
}

const env = (extra = {}) => ({
  HATCHLING_MASCOT_ID: ID,
  HATCHLING_TOKEN: 't0ken',
  HATCHLING_MOOD: 'auto',
  HATCHLING_SIZE: '140',
  HATCHLING_SITE: 'https://get-hatchling.com',
  GITHUB_REPOSITORY: 'acme/shop',
  GITHUB_EVENT_NAME: 'pull_request',
  GITHUB_RUN_ID: '77',
  ...extra,
});
const opened = { action: 'opened', pull_request: { number: 12, head: { sha: SHA } } };
const run = (deps, e = {}) => {
  const lines = [];
  return main(env(e), { ...deps, log: (l) => lines.push(l) }).then((result) => ({ result, lines }));
};

test('maps results to moods', () => {
  assert.equal(moodFromStatus('success'), 'passed');
  assert.equal(moodFromStatus('FAILURE'), 'failed');
  assert.equal(moodFromStatus('timed_out'), 'failed');
  assert.equal(moodFromStatus('cancelled'), 'review');
  assert.equal(moodFromStatus(''), null);
  assert.equal(moodFromStatus('whatever'), null);
});

test('picks the mood from an explicit mood, then the status, then the event', () => {
  assert.equal(pickMood({ mood: 'merged', status: 'failure', eventName: 'pull_request', event: opened }), 'merged');
  assert.equal(pickMood({ mood: 'auto', status: 'failure', eventName: 'pull_request', event: opened }), 'failed');
  assert.equal(pickMood({ mood: 'auto', status: '', eventName: 'pull_request', event: opened }), 'working');
  assert.equal(pickMood({ mood: '', eventName: 'pull_request', event: { action: 'synchronize' } }), 'working');
  assert.equal(pickMood({ mood: '', eventName: 'pull_request', event: { action: 'ready_for_review' } }), 'review');
  assert.equal(pickMood({ mood: '', eventName: 'pull_request', event: { action: 'closed', pull_request: { merged: true } } }), 'merged');
  assert.equal(pickMood({ mood: '', eventName: 'pull_request', event: { action: 'closed', pull_request: { merged: false } } }), null);
  assert.equal(pickMood({ mood: '', eventName: 'workflow_run', event: { workflow_run: { status: 'completed', conclusion: 'success' } } }), 'passed');
  assert.equal(pickMood({ mood: '', eventName: 'workflow_run', event: { workflow_run: { status: 'completed', conclusion: 'failure' } } }), 'failed');
  assert.equal(pickMood({ mood: '', eventName: 'workflow_run', event: { workflow_run: { status: 'in_progress' } } }), 'working');
  assert.equal(pickMood({ mood: '', eventName: 'pull_request_review', event: {} }), 'review');
  assert.equal(pickMood({ mood: 'nonsense', eventName: 'push', event: {} }), 'working');
});

test('finds the pull request number', () => {
  assert.equal(prFromEvent({ eventName: 'pull_request', event: opened }), 12);
  assert.equal(prFromEvent({ eventName: 'push', event: {}, input: '34' }), 34);
  assert.equal(prFromEvent({ eventName: 'workflow_run', event: { workflow_run: { pull_requests: [{ number: 5 }] } } }), 5);
  assert.equal(prFromEvent({ eventName: 'workflow_run', event: { workflow_run: { pull_requests: [] } } }), null);
  assert.equal(prFromEvent({ eventName: 'issue_comment', event: { issue: { number: 8 } } }), null);
  assert.equal(prFromEvent({ eventName: 'push', event: {}, input: 'abc' }), null);
});

test('keeps inputs inside safe bounds', () => {
  assert.equal(clampSize('140'), 140);
  assert.equal(clampSize('2'), 64);
  assert.equal(clampSize('99999'), 512);
  assert.equal(clampSize('big'), 140);
  assert.equal(cleanSite('https://get-hatchling.com/docs?x=1'), 'https://get-hatchling.com');
  assert.equal(cleanSite('http://localhost:3180'), 'http://localhost:3180');
  assert.equal(cleanSite('http://example.com'), 'https://get-hatchling.com');
  assert.equal(cleanSite('javascript:alert(1)'), 'https://get-hatchling.com');
  assert.equal(cleanSite(''), 'https://get-hatchling.com');
  assert.equal(imageUrl('https://get-hatchling.com', ID.toUpperCase(), 'passed', 140), `https://get-hatchling.com/reaction/${ID}.svg?mood=passed&size=140`);
});

test('cleans a custom message to one harmless line', () => {
  assert.equal(cleanMessage('  All good\nhere  '), 'All good here');
  assert.equal(cleanMessage('<img src=x onerror=1> hi'), 'img src=x onerror=1 hi');
  assert.equal(cleanMessage(`${MARKER} sneaky`), 'sneaky');
  assert.ok(!cleanMessage('thanks @octocat').includes('@octocat'));
  assert.equal(cleanMessage('x'.repeat(900)).length, 300);
});

test('writes the comment with the marker, the image, the words and the state', () => {
  const body = commentBody({ site: 'https://get-hatchling.com', mascotId: ID, mood: 'passed', message: '', size: 140, runUrl: 'https://github.com/acme/shop/actions/runs/77', sha: SHA });
  assert.ok(body.startsWith(MARKER));
  assert.ok(body.includes(`<img src="https://get-hatchling.com/reaction/${ID}.svg?mood=passed&size=140" width="140" alt="Mascot reaction: checks passed">`));
  assert.ok(body.includes('**Checks passed.** Everything passed. Nice work.'));
  assert.ok(body.includes('<a href="https://github.com/acme/shop/actions/runs/77">Run details</a>'));
  assert.deepEqual(readState(body), { sha: SHA, mood: 'passed' });
  assert.equal(readState('no state here'), null);
  const custom = commentBody({ site: 'https://get-hatchling.com', mascotId: ID, mood: 'failed', message: 'Lint is unhappy', size: 96, runUrl: '' });
  assert.ok(custom.includes('**Checks failed.** Lint is unhappy'));
  assert.ok(!custom.includes('Run details'));
  assert.equal(readState(custom), null);
});

test('every mood has words, with no em dashes or contractions', () => {
  for (const m of MOODS) {
    const text = `${WORDS[m].title} ${WORDS[m].line}`;
    assert.ok(text.length > 10, m);
    assert.ok(!/[—–]/.test(text), m);
    assert.ok(!/\b\w+n't\b|\bit's\b|\bI'm\b/i.test(text), m);
  }
});

test('adds one comment, then updates the same one', async () => {
  const gh = github();
  const first = await run({ fetch: gh.fetch, event: opened });
  assert.equal(first.result.mood, 'working');
  assert.equal(first.result.pr, 12);
  assert.equal(gh.comments.length, 1);
  assert.ok(gh.calls.includes('POST /repos/acme/shop/issues/12/comments'));

  const second = await run({ fetch: gh.fetch, event: opened }, { HATCHLING_STATUS: 'success' });
  assert.equal(second.result.mood, 'passed');
  assert.equal(second.result.commentId, first.result.commentId);
  assert.equal(gh.comments.length, 1);
  assert.ok(gh.comments[0].body.includes('mood=passed'));
  assert.ok(gh.calls.some((c) => c.startsWith('PATCH /repos/acme/shop/issues/comments/')));

  const same = await run({ fetch: gh.fetch, event: opened }, { HATCHLING_STATUS: 'success' });
  assert.equal(same.result.changed, false);
});

test('a late "working" does not replace the result for the same commit', async () => {
  const gh = github();
  await run({ fetch: gh.fetch, event: { workflow_run: { status: 'completed', conclusion: 'failure', head_sha: SHA, pull_requests: [{ number: 12 }] } } }, { GITHUB_EVENT_NAME: 'workflow_run' });
  assert.ok(gh.comments[0].body.includes('Checks failed'));
  const late = await run({ fetch: gh.fetch, event: { action: 'synchronize', pull_request: { number: 12, head: { sha: SHA } } } });
  assert.equal(late.result.mood, 'failed');
  assert.equal(late.result.changed, false);
  assert.ok(gh.comments[0].body.includes('Checks failed'));
  // A new commit starts over, and an explicit mood always shows.
  const next = await run({ fetch: gh.fetch, event: { action: 'synchronize', pull_request: { number: 12, head: { sha: 'b'.repeat(40) } } } });
  assert.equal(next.result.mood, 'working');
  assert.ok(gh.comments[0].body.includes('Checks running'));
});

test('finds the pull request of a run from a fork', async () => {
  const gh = github({ commitPulls: [], pulls: [{ number: 31, head: { sha: SHA } }] });
  const event = { workflow_run: { status: 'completed', conclusion: 'success', head_sha: SHA, head_branch: 'fix', head_repository: { owner: { login: 'friend' } }, pull_requests: [], html_url: 'https://github.com/acme/shop/actions/runs/9' } };
  const { result } = await run({ fetch: gh.fetch, event }, { GITHUB_EVENT_NAME: 'workflow_run' });
  assert.equal(result.pr, 31);
  assert.equal(result.mood, 'passed');
  assert.ok(gh.calls.some((c) => c.includes('/pulls?state=open') && c.includes('friend%3Afix')));
  assert.ok(gh.comments[0].body.includes('https://github.com/acme/shop/actions/runs/9'));
});

test('never fails the workflow: no rights, no pull request, bad input', async () => {
  const denied = github({ deny: true });
  const a = await run({ fetch: denied.fetch, event: opened });
  assert.equal(a.result.skipped, 'no-permission');
  assert.ok(a.lines.some((l) => l.startsWith('::notice::') && l.includes('fork')));

  const b = await run({ fetch: github().fetch, event: {} }, { GITHUB_EVENT_NAME: 'push' });
  assert.equal(b.result.skipped, 'no-pull-request');

  const c = await run({ fetch: github().fetch, event: opened }, { HATCHLING_MASCOT_ID: 'my mascot"><script>' });
  assert.equal(c.result.skipped, 'mascot-id');
  assert.ok(c.lines[0].startsWith('::warning::'));

  const d = await run({ fetch: github().fetch, event: { action: 'closed', pull_request: { number: 12, merged: false } } });
  assert.equal(d.result.skipped, 'nothing-to-react-to');

  const e = await run({ fetch: async () => { throw new Error('network down'); }, event: opened });
  assert.equal(e.result.skipped, 'error');
  assert.ok(e.lines.some((l) => l.startsWith('::warning::') && l.includes('network down')));

  const f = await run({ fetch: github().fetch, event: opened }, { HATCHLING_TOKEN: '' });
  assert.equal(f.result.skipped, 'context');
});

test('writes its outputs', async () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hatchling-')), 'out');
  fs.writeFileSync(file, '');
  const gh = github();
  await run({ fetch: gh.fetch, event: { action: 'closed', pull_request: { number: 12, merged: true, head: { sha: SHA } } } }, { GITHUB_OUTPUT: file });
  const out = fs.readFileSync(file, 'utf8');
  assert.match(out, /^mood=merged$/m);
  assert.match(out, /^comment-id=100$/m);
});
