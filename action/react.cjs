'use strict';

/**
 * Hatchling pull request reaction.
 *
 * Keeps one comment on a pull request showing a Hatchling mascot in a mood that matches how
 * the pull request is going: working, passed, failed, review or merged. The mascot is an
 * image served by Hatchling (/reaction/<mascot id>.svg?mood=...), so this script sends
 * nothing to Hatchling: it only talks to the GitHub API of the repository it runs in.
 *
 * No dependencies. It never fails the workflow: a problem is logged as a notice or a
 * warning and the step ends with success, so a missing right on a fork cannot turn a green
 * build red.
 */

const fs = require('node:fs');

const MARKER = '<!-- hatchling-pr-reaction -->';
const MOODS = ['working', 'passed', 'failed', 'review', 'merged'];
const DEFAULT_SITE = 'https://get-hatchling.com';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Heading and default line for each mood. */
const WORDS = {
  working: { title: 'Checks running', line: 'I am watching the checks run.' },
  passed: { title: 'Checks passed', line: 'Everything passed. Nice work.' },
  failed: { title: 'Checks failed', line: 'Something failed. The run details show where.' },
  review: { title: 'In review', line: 'This is ready for a look.' },
  merged: { title: 'Merged', line: 'Merged. Time to celebrate.' },
};

/** The mood for a job or workflow result, or null when the result says nothing. */
function moodFromStatus(status) {
  switch (String(status || '').trim().toLowerCase()) {
    case 'success':
      return 'passed';
    case 'failure':
    case 'timed_out':
    case 'startup_failure':
    case 'action_required':
      return 'failed';
    case 'cancelled':
    case 'skipped':
    case 'neutral':
    case 'stale':
      return 'review';
    default:
      return null;
  }
}

/**
 * Picks the mood. An explicit mood wins, then the status input, then the event:
 * a merged pull request, a finished workflow run, a review request, or new commits.
 * Returns null when there is nothing to react to (a pull request closed without a merge).
 */
function pickMood({ mood, status, eventName, event }) {
  const asked = String(mood || '').trim().toLowerCase();
  if (MOODS.includes(asked)) return asked;
  const fromStatus = moodFromStatus(status);
  if (fromStatus) return fromStatus;
  const e = event || {};
  if (eventName === 'pull_request' || eventName === 'pull_request_target') {
    if (e.action === 'closed') return e.pull_request && e.pull_request.merged ? 'merged' : null;
    if (e.action === 'ready_for_review' || e.action === 'review_requested') return 'review';
    return 'working';
  }
  if (eventName === 'workflow_run') {
    const run = e.workflow_run || {};
    if (run.status && run.status !== 'completed') return 'working';
    return moodFromStatus(run.conclusion) || 'review';
  }
  if (eventName === 'pull_request_review' || eventName === 'pull_request_review_comment') return 'review';
  if (eventName === 'merge_group') return 'working';
  return 'working';
}

/** The pull request number the event names, or null. */
function prFromEvent({ eventName, event, input }) {
  const given = Number.parseInt(String(input || '').trim(), 10);
  if (Number.isInteger(given) && given > 0) return given;
  const e = event || {};
  if (e.pull_request && Number.isInteger(e.pull_request.number)) return e.pull_request.number;
  if (eventName === 'issue_comment' && e.issue && e.issue.pull_request && Number.isInteger(e.issue.number)) return e.issue.number;
  if (eventName === 'workflow_run') {
    const prs = (e.workflow_run && e.workflow_run.pull_requests) || [];
    if (prs.length && Number.isInteger(prs[0].number)) return prs[0].number;
  }
  return null;
}

/** The head commit of the pull request the event is about, or an empty string. */
function headSha(eventName, event) {
  const e = event || {};
  if (eventName === 'workflow_run') return String((e.workflow_run && e.workflow_run.head_sha) || '');
  return String((e.pull_request && e.pull_request.head && e.pull_request.head.sha) || '');
}

/** Width in pixels, inside what the image route accepts. */
function clampSize(v) {
  const n = Number.parseInt(String(v || '').trim(), 10);
  return Number.isFinite(n) ? Math.max(64, Math.min(512, n)) : 140;
}

/** The site origin: https only (http for localhost), no path, else the public site. */
function cleanSite(v) {
  try {
    const u = new URL(String(v || '').trim() || DEFAULT_SITE);
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    if (u.protocol === 'https:' || (u.protocol === 'http:' && local)) return u.origin;
  } catch {
    /* fall through */
  }
  return DEFAULT_SITE;
}

function imageUrl(site, mascotId, mood, size) {
  return `${site}/reaction/${mascotId.toLowerCase()}.svg?mood=${mood}&size=${size}`;
}

/** One line of plain text: no line breaks, no HTML, no mentions that would notify people. */
function cleanMessage(v) {
  return String(v || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/@(?=[A-Za-z0-9])/g, '@\u200b')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}

/** The comment, starting with the hidden marker that finds it again on the next run. */
function commentBody({ site, mascotId, mood, message, size, runUrl, sha }) {
  const words = WORDS[mood];
  const line = cleanMessage(message) || words.line;
  const foot = [];
  if (runUrl) foot.push(`<a href="${runUrl}">Run details</a>`);
  foot.push(`Mascot by <a href="${site}">Hatchling</a>`);
  return [
    MARKER,
    ...(sha && /^[0-9a-f]{7,64}$/i.test(sha) ? [`<!-- hatchling:sha=${sha.toLowerCase()};mood=${mood} -->`] : []),
    `<a href="${site}"><img src="${imageUrl(site, mascotId, mood, size)}" width="${size}" alt="Mascot reaction: ${words.title.toLowerCase()}"></a>`,
    '',
    `**${words.title}.** ${line}`,
    '',
    `<sub>${foot.join(' · ')}</sub>`,
    '',
  ].join('\n');
}

class ApiError extends Error {
  constructor(status, text) {
    super(`GitHub answered ${status}${text ? `: ${text}` : ''}`);
    this.status = status;
  }
}

function client({ api, token, fetchImpl }) {
  return async function call(method, path, body) {
    const res = await fetchImpl(`${api}${path}`, {
      method,
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${token}`,
        'x-github-api-version': '2022-11-28',
        'user-agent': 'hatchling-pr-reaction',
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      let text = '';
      try {
        text = String((await res.json()).message || '').slice(0, 200);
      } catch {
        /* no JSON body */
      }
      throw new ApiError(res.status, text);
    }
    return res.status === 204 ? null : res.json();
  };
}

/**
 * The open pull request a finished workflow run belongs to, for runs that do not list one
 * (a pull request from a fork). Matches the head commit first, then the head branch.
 */
async function findPullRequest(call, repo, run) {
  if (!run || !run.head_sha) return null;
  try {
    const byCommit = await call('GET', `/repos/${repo}/commits/${run.head_sha}/pulls?per_page=20`);
    const open = (byCommit || []).find((p) => p.state === 'open' && p.head && p.head.sha === run.head_sha);
    if (open) return open.number;
  } catch {
    /* the commit lives in a fork: try the branch */
  }
  const owner = run.head_repository && run.head_repository.owner && run.head_repository.owner.login;
  if (!owner || !run.head_branch) return null;
  const list = await call('GET', `/repos/${repo}/pulls?state=open&per_page=20&head=${encodeURIComponent(`${owner}:${run.head_branch}`)}`);
  const hit = (list || []).find((p) => p.head && p.head.sha === run.head_sha) || (list || [])[0];
  return hit ? hit.number : null;
}

/** The commit and mood a comment was last written for, or null. */
function readState(body) {
  const m = /<!-- hatchling:sha=([0-9a-f]{7,64});mood=([a-z]+) -->/.exec(String(body || ''));
  return m ? { sha: m[1], mood: m[2] } : null;
}

/**
 * Updates the comment that carries the marker, or adds one. Returns its id. `keep` names a
 * commit whose result must not be replaced: when the comment already shows passed or failed
 * for that commit, a late "working" is dropped (the two workflows can finish out of order).
 */
async function upsertComment(call, repo, pr, body, keep) {
  for (let page = 1; page <= 10; page++) {
    const comments = await call('GET', `/repos/${repo}/issues/${pr}/comments?per_page=100&page=${page}`);
    const mine = (comments || []).find((c) => typeof c.body === 'string' && c.body.includes(MARKER));
    if (mine) {
      if (mine.body.trim() === body.trim()) return { id: mine.id, changed: false };
      const was = readState(mine.body);
      if (keep && was && was.sha === keep.toLowerCase() && (was.mood === 'passed' || was.mood === 'failed')) return { id: mine.id, changed: false, kept: was.mood };
      const updated = await call('PATCH', `/repos/${repo}/issues/comments/${mine.id}`, { body });
      return { id: updated.id, changed: true };
    }
    if (!comments || comments.length < 100) break;
  }
  const created = await call('POST', `/repos/${repo}/issues/${pr}/comments`, { body });
  return { id: created.id, changed: true };
}

function setOutput(env, name, value) {
  if (!env.GITHUB_OUTPUT) return;
  try {
    fs.appendFileSync(env.GITHUB_OUTPUT, `${name}=${String(value).replace(/[\r\n]+/g, ' ')}\n`);
  } catch {
    /* outputs are a convenience */
  }
}

/**
 * Runs once. `deps` lets the tests pass an event, a fetch and a log. Resolves with what
 * happened; rejects only on a programming error (the caller turns that into a warning).
 */
async function main(env = process.env, deps = {}) {
  const log = deps.log || ((line) => console.log(line));
  const fetchImpl = deps.fetch || globalThis.fetch;
  const done = (result, line) => {
    if (line) log(line);
    setOutput(env, 'mood', result.mood || '');
    setOutput(env, 'comment-id', result.commentId || '');
    return result;
  };

  const mascotId = String(env.HATCHLING_MASCOT_ID || '').trim();
  if (!UUID.test(mascotId)) {
    return done({ skipped: 'mascot-id' }, '::warning::Hatchling: mascot-id is missing or is not a mascot id. Copy it from the Pull requests page of your mascot in the Hatchling dashboard.');
  }
  const token = String(env.HATCHLING_TOKEN || '').trim();
  const repo = String(env.GITHUB_REPOSITORY || '').trim();
  if (!token || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return done({ skipped: 'context' }, '::notice::Hatchling: no token or repository here, so there is nothing to comment on.');

  let event = deps.event;
  if (!event) {
    try {
      event = JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
    } catch {
      event = {};
    }
  }
  const eventName = String(env.GITHUB_EVENT_NAME || '');
  const mood = pickMood({ mood: env.HATCHLING_MOOD, status: env.HATCHLING_STATUS, eventName, event });
  if (!mood) return done({ skipped: 'nothing-to-react-to' }, '::notice::Hatchling: this pull request was closed without a merge, so the comment is left as it is.');

  const api = String(env.GITHUB_API_URL || 'https://api.github.com').replace(/\/+$/, '');
  const call = client({ api, token, fetchImpl });
  try {
    let pr = prFromEvent({ eventName, event, input: env.HATCHLING_PR_NUMBER });
    if (!pr && eventName === 'workflow_run') pr = await findPullRequest(call, repo, event.workflow_run);
    if (!pr) return done({ skipped: 'no-pull-request', mood: '' }, '::notice::Hatchling: this run does not belong to an open pull request, so there is nothing to comment on.');

    const site = cleanSite(env.HATCHLING_SITE);
    const server = String(env.GITHUB_SERVER_URL || 'https://github.com').replace(/\/+$/, '');
    const runUrl = eventName === 'workflow_run' && event.workflow_run && event.workflow_run.html_url ? event.workflow_run.html_url : env.GITHUB_RUN_ID ? `${server}/${repo}/actions/runs/${env.GITHUB_RUN_ID}` : '';
    const sha = headSha(eventName, event);
    const body = commentBody({ site, mascotId, mood, message: env.HATCHLING_MESSAGE, size: clampSize(env.HATCHLING_SIZE), runUrl, sha });
    // Only a mood picked from the event can be late; one that was asked for always shows.
    const picked = !MOODS.includes(String(env.HATCHLING_MOOD || '').trim().toLowerCase()) && !moodFromStatus(env.HATCHLING_STATUS);
    const out = await upsertComment(call, repo, pr, body, picked && mood === 'working' ? sha : '');
    const shown = out.kept || mood;
    return done({ mood: shown, pr, commentId: out.id, changed: out.changed }, `Hatchling: pull request #${pr} shows "${shown}".`);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 403 || e.status === 401 || e.status === 404)) {
      return done(
        { skipped: 'no-permission', mood },
        '::notice::Hatchling: this run may not write pull request comments. That is normal for a pull request from a fork; add "pull-requests: write" under permissions for pull requests from this repository.',
      );
    }
    return done({ skipped: 'error', mood }, `::warning::Hatchling: the comment was not updated (${e && e.message ? e.message : 'unknown error'}).`);
  }
}

module.exports = { MARKER, MOODS, WORDS, moodFromStatus, pickMood, prFromEvent, headSha, readState, clampSize, cleanSite, imageUrl, cleanMessage, commentBody, findPullRequest, upsertComment, main };

if (require.main === module) {
  main().catch((e) => {
    console.log(`::warning::Hatchling: ${e && e.message ? e.message : 'unexpected error'}`);
  });
}
