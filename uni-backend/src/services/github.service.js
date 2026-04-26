import fetch from 'node-fetch'; // Required for Node < 18 or explicitly if global fetch is preferred
import { ENV } from '../config/env.js';

const GITHUB_GRAPHQL = 'https://api.github.com/graphql';

function makeHeaders(token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `bearer ${token}`;
    return headers;
}
const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!, $maxRepos: Int) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      commitContributionsByRepository(maxRepositories: $maxRepos) {
        repository {
          nameWithOwner
          isPrivate
        }
        contributions {
          totalCount
        }
      }
    }
  }
}
`;

/**
 * getTotalCommitContributions(username, options)
 */
export async function getTotalCommitContributions(username, options = {}) {
     if (!username) throw new Error('username required');

  const token = options.token || process.env.GITHUB_TOKEN || '';
  const from = options.from || '1970-01-01T00:00:00Z';
  const to = options.to || new Date().toISOString();
  const chunkYears = Number.isFinite(options.chunkYears) ? options.chunkYears : 1;
  const maxReposPerChunk = options.maxReposPerChunk || 100;

  // Build chunks: [ {from, to}, ... ] where each is chunkYears long
  const start = new Date(from);
  const end = new Date(to);
  if (isNaN(start) || isNaN(end) || start > end) throw new Error('Invalid from/to range');

  const chunks = [];
  let cursor = new Date(start);
  while (cursor < end) {
    const chunkStart = new Date(cursor);
    const chunkEnd = new Date(chunkStart);
    chunkEnd.setUTCFullYear(chunkEnd.getUTCFullYear() + chunkYears);
    if (chunkEnd > end) chunkEnd.setTime(end.getTime());
    chunks.push({ from: chunkStart.toISOString(), to: chunkEnd.toISOString() });
    cursor = new Date(chunkEnd);
    // move cursor forward by 1 millisecond to avoid any overlaps (GraphQL ranges are inclusive/exclusive semantics)
    cursor.setTime(cursor.getTime() + 1);
  }

  let total = 0;
  const repoMap = new Map(); // repo -> { repository, isPrivate, count }
  const warnings = [];

  for (const c of chunks) {
    const body = {
      query: QUERY,
      variables: { login: username, from: c.from, to: c.to, maxRepos: maxReposPerChunk },
    };

    const res = await fetch(GITHUB_GRAPHQL, {
      method: 'POST',
      headers: makeHeaders(token),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const txt = await res.text();
      // If rate limit or auth error, include chunk info and return partial results
      warnings.push(`GraphQL HTTP ${res.status} for chunk ${c.from} -> ${c.to}: ${txt}`);
      // stop further querying to avoid more errors
      break;
    }

    const json = await res.json();
    if (json.errors && json.errors.length) {
      warnings.push(`GraphQL errors for chunk ${c.from} -> ${c.to}: ${json.errors.map(e => e.message).join('; ')}`);
      // stop further querying
      break;
    }

    const user = json.data && json.data.user;
    if (!user) {
      warnings.push(`User not found or inaccessible for chunk ${c.from} -> ${c.to}`);
      break;
    }

    const coll = user.contributionsCollection || {};
    const chunkTotal = coll.totalCommitContributions || 0;
    total += chunkTotal;

    const byRepo = coll.commitContributionsByRepository || [];
    for (const item of byRepo) {
      const repoName = item.repository ? item.repository.nameWithOwner : 'unknown';
      const isPrivate = item.repository ? Boolean(item.repository.isPrivate) : false;
      const count = (item.contributions && item.contributions.totalCount) || 0;
      if (!repoMap.has(repoName)) {
        repoMap.set(repoName, { repository: repoName, isPrivate, count });
      } else {
        const existing = repoMap.get(repoName);
        existing.count += count;
      }
    }

    // If commitContributionsByRepository length === maxReposPerChunk, we may have hit the cap for this chunk
    if (Array.isArray(byRepo) && byRepo.length >= maxReposPerChunk) {
      warnings.push(`Chunk ${c.from} -> ${c.to} returned ${byRepo.length} repos (hit maxRepositories=${maxReposPerChunk}) — some repos may be omitted in this chunk.`);
    }
  }

  const breakdown = Array.from(repoMap.values()).sort((a, b) => b.count - a.count);

  return {
    username,
    from,
    to,
    totalCommitContributions: total,
    breakdown,
    chunksQueried: chunks.length,
    warnings,
  };
}