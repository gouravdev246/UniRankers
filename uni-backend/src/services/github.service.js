import { ENV } from '../config/env.js';

/**
 * Helper to build headers for GitHub REST & GraphQL APIs.
 */
function makeHeaders(token) {
    const headers = { 
        'Accept': 'application/vnd.github.v3+json, application/vnd.github.cloak-preview+json',
        'User-Agent': 'UniRankers-App' 
    };
    const authToken = token || ENV.GITHUB_TOKEN || process.env.GITHUB_TOKEN;
    if (authToken && typeof authToken === 'string' && authToken.trim() !== '') {
        headers.Authorization = `Bearer ${authToken.trim()}`;
    }
    return headers;
}

/**
 * Safe fetch helper for GitHub API that automatically falls back to unauthenticated 
 * requests if an expired or invalid token produces a 401 Bad credentials error.
 */
async function safeFetchGitHub(url, token) {
    let res = await fetch(url, { headers: makeHeaders(token) });
    if (res.status === 401) {
        console.warn(`[GitHub API] Token produced 401 Bad credentials. Retrying ${url} without token.`);
        res = await fetch(url, { 
            headers: { 
                'Accept': 'application/vnd.github.v3+json, application/vnd.github.cloak-preview+json',
                'User-Agent': 'UniRankers-App' 
            } 
        });
    }
    return res;
}

/* =========================================================================
   LEGACY GITHUB COMMITS FETCH API (COMMENTED OUT AS REQUESTED)
   =========================================================================

const GITHUB_GRAPHQL = 'https://api.github.com/graphql';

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
    cursor.setTime(cursor.getTime() + 1);
  }

  let total = 0;
  const repoMap = new Map();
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
      warnings.push(`GraphQL HTTP ${res.status} for chunk ${c.from} -> ${c.to}: ${txt}`);
      break;
    }

    const json = await res.json();
    if (json.errors && json.errors.length) {
      warnings.push(`GraphQL errors for chunk ${c.from} -> ${c.to}: ${json.errors.map(e => e.message).join('; ')}`);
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
========================================================================= */

/**
 * Generate the GitHub OAuth authorize URL for user consent.
 */
export function getGitHubOAuthAuthorizeUrl(state, redirectUri = null) {
    const clientId = ENV.GITHUB_CLIENT_ID || process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
        throw new Error('GITHUB_CLIENT_ID is not configured in environment variables.');
    }

    const params = new URLSearchParams({
        client_id: clientId,
        scope: 'read:user,repo',
        state: state || ''
    });

    if (redirectUri && redirectUri.trim() !== '') {
        params.append('redirect_uri', redirectUri.trim());
    }

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

/**
 * Exchange temporary authorization code for a GitHub OAuth Access Token.
 */
export async function exchangeCodeForToken(code, redirectUri = null) {
    const clientId = ENV.GITHUB_CLIENT_ID || process.env.GITHUB_CLIENT_ID;
    const clientSecret = ENV.GITHUB_CLIENT_SECRET || process.env.GITHUB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error('GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET must be configured.');
    }

    const bodyPayload = {
        client_id: clientId,
        client_secret: clientSecret,
        code
    };

    if (redirectUri && redirectUri.trim() !== '') {
        bodyPayload.redirect_uri = redirectUri.trim();
    }

    const response = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'User-Agent': 'UniRankers-App'
        },
        body: JSON.stringify(bodyPayload)
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Failed to exchange GitHub OAuth code (${response.status}): ${errText}`);
    }

    const data = await response.json();
    if (data.error) {
        throw new Error(`GitHub OAuth error: ${data.error_description || data.error}`);
    }

    return data.access_token;
}

/**
 * Fetch authenticated GitHub user's profile, repositories, and commits using OAuth Access Token.
 */
export async function getAuthenticatedGitHubUserData(accessToken) {
    if (!accessToken) {
        throw new Error('Access token is required.');
    }

    const headers = {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': 'UniRankers-App'
    };

    // 1. Fetch Authenticated User Profile
    const userRes = await fetch('https://api.github.com/user', { headers });
    if (!userRes.ok) {
        const errText = await userRes.text();
        throw new Error(`Failed to fetch authenticated GitHub user (${userRes.status}): ${errText}`);
    }
    const userData = await userRes.json();
    const username = userData.login;

    // 2. Fetch User Repositories
    let rawRepos = [];
    try {
        const reposRes = await fetch(
            'https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator', 
            { headers }
        );
        if (reposRes.ok) {
            rawRepos = await reposRes.json();
        }
    } catch (repoErr) {
        console.warn(`Could not fetch repos for ${username}:`, repoErr.message);
    }

    const repositories = (Array.isArray(rawRepos) ? rawRepos : []).map(r => ({
        name: r.name,
        description: r.description || '',
        html_url: r.html_url,
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        language: r.language || 'Other',
        updatedAt: r.updated_at ? new Date(r.updated_at) : new Date()
    }));

    // 3. Fetch Commits count
    let totalCommits = 0;
    try {
        const searchRes = await fetch(
            `https://api.github.com/search/commits?q=author:${encodeURIComponent(username)}`, 
            { 
                headers: {
                    ...headers,
                    'Accept': 'application/vnd.github.cloak-preview+json, application/vnd.github.v3+json'
                } 
            }
        );
        if (searchRes.ok) {
            const searchData = await searchRes.json();
            if (typeof searchData.total_count === 'number') {
                totalCommits = searchData.total_count;
            }
        }
    } catch (commitErr) {
        console.warn(`Could not fetch commits for ${username}:`, commitErr.message);
    }

    // Fallback: estimate from events if search returned 0 or failed
    if (totalCommits === 0) {
        try {
            const eventsRes = await fetch(
                `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`, 
                { headers }
            );
            if (eventsRes.ok) {
                const events = await eventsRes.json();
                if (Array.isArray(events)) {
                    totalCommits = events
                        .filter(e => e.type === 'PushEvent' && e.payload && Array.isArray(e.payload.commits))
                        .reduce((acc, e) => acc + e.payload.commits.length, 0);
                }
            }
        } catch (e) {}
    }

    const totalRepos = userData.public_repos !== undefined ? userData.public_repos : repositories.length;

    return {
        username: userData.login,
        name: userData.name || userData.login,
        avatarUrl: userData.avatar_url || '',
        profileUrl: userData.html_url || `https://github.com/${userData.login}`,
        bio: userData.bio || '',
        totalRepos,
        totalCommits,
        repositories,
        accessToken
    };
}

/**
 * Fetch GitHub user profile, commits count, and public repositories by username (for re-sync).
 */
export async function getGitHubUserData(username, token = null) {
    const cleanUsername = (username || '').trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
    if (!cleanUsername) {
        throw new Error('GitHub username is required');
    }

    // 1. Fetch GitHub User Profile
    const userRes = await safeFetchGitHub(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}`, token);
    if (userRes.status === 404) {
        throw new Error(`GitHub user "${cleanUsername}" not found.`);
    }
    if (userRes.status === 403) {
        const errJson = await userRes.json().catch(() => ({}));
        if (errJson.message && errJson.message.toLowerCase().includes('rate limit')) {
            throw new Error('GitHub API rate limit exceeded. Please connect via GitHub OAuth to enable unlimited authenticated sync.');
        }
    }
    if (!userRes.ok) {
        const errText = await userRes.text();
        throw new Error(`GitHub API error (${userRes.status}): ${errText}`);
    }

    let userData = {};
    if (userRes.ok) {
        userData = await userRes.json();
    }

    // 2. Fetch User Public Repositories (sorted by recent update)
    let rawRepos = [];
    try {
        const reposRes = await safeFetchGitHub(
            `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/repos?per_page=100&sort=updated&type=owner`, 
            token
        );
        if (reposRes.ok) {
            rawRepos = await reposRes.json();
        } else if (reposRes.status === 403) {
            const errJson = await reposRes.json().catch(() => ({}));
            if (errJson.message && errJson.message.toLowerCase().includes('rate limit')) {
                throw new Error('GitHub API rate limit exceeded while fetching repositories. Please connect via GitHub OAuth.');
            }
        }
    } catch (repoErr) {
        console.warn(`Could not fetch repos for ${cleanUsername}:`, repoErr.message);
        if (repoErr.message.includes('rate limit')) {
            throw repoErr;
        }
    }

    const repositories = (Array.isArray(rawRepos) ? rawRepos : []).map(r => ({
        name: r.name,
        description: r.description || '',
        html_url: r.html_url,
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        language: r.language || 'Other',
        updatedAt: r.updated_at ? new Date(r.updated_at) : new Date()
    }));

    // 3. Fetch Total Commits Count
    let totalCommits = 0;
    try {
        const searchRes = await safeFetchGitHub(
            `https://api.github.com/search/commits?q=author:${encodeURIComponent(cleanUsername)}`, 
            token
        );
        if (searchRes.ok) {
            const searchData = await searchRes.json();
            if (typeof searchData.total_count === 'number') {
                totalCommits = searchData.total_count;
            }
        } else {
            const eventsRes = await safeFetchGitHub(
                `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/events/public?per_page=100`, 
                token
            );
            if (eventsRes.ok) {
                const events = await eventsRes.json();
                if (Array.isArray(events)) {
                    totalCommits = events
                        .filter(e => e.type === 'PushEvent' && e.payload && Array.isArray(e.payload.commits))
                        .reduce((acc, e) => acc + e.payload.commits.length, 0);
                }
            }
        }
    } catch (commitErr) {
        console.warn(`Could not fetch commits for ${cleanUsername}:`, commitErr.message);
    }

    const totalRepos = userData.public_repos !== undefined ? userData.public_repos : repositories.length;

    return {
        username: userData.login || cleanUsername,
        name: userData.name || cleanUsername,
        avatarUrl: userData.avatar_url || '',
        profileUrl: userData.html_url || `https://github.com/${cleanUsername}`,
        bio: userData.bio || '',
        totalRepos,
        totalCommits,
        repositories
    };
}