const API_ROOT = 'https://api.github.com';

function authHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'oss-maintainer-copilot'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function requestJson(fetchImpl, url, token) {
  const response = await fetchImpl(url, { headers: authHeaders(token) });
  if (!response.ok) {
    const body = response.text ? await response.text() : '';
    throw new Error(`GitHub request failed ${response.status}: ${body}`);
  }
  return response.json();
}

function repoUrl(repo, path) {
  return `${API_ROOT}/repos/${repo}${path}`;
}

function flattenTree(tree) {
  return (tree || [])
    .filter((item) => item.type === 'file' || item.type === 'blob')
    .map((item) => item.path)
    .filter(Boolean);
}

async function attachPullFiles({ repo, pulls, token, fetchImpl }) {
  const enriched = [];
  for (const pull of pulls) {
    const files = await requestJson(fetchImpl, repoUrl(repo, `/pulls/${pull.number}/files?per_page=100`), token);
    enriched.push({ ...pull, files });
  }
  return enriched;
}

async function fetchRepositorySnapshot({ repo, token, fetchImpl = globalThis.fetch }) {
  if (!fetchImpl) {
    throw new Error('This Node.js runtime does not provide fetch. Use Node 18 or newer.');
  }
  if (!/^[^/]+\/[^/]+$/.test(repo || '')) {
    throw new Error('Repository must use owner/name format.');
  }

  const repository = await requestJson(fetchImpl, repoUrl(repo, ''), token);
  const branch = encodeURIComponent(repository.default_branch || 'main');

  const [tree, issues, openPulls, closedPulls] = await Promise.all([
    requestJson(fetchImpl, repoUrl(repo, `/git/trees/${branch}?recursive=1`), token),
    requestJson(fetchImpl, repoUrl(repo, '/issues?state=open&per_page=100'), token),
    requestJson(fetchImpl, repoUrl(repo, '/pulls?state=open&per_page=30'), token),
    requestJson(fetchImpl, repoUrl(repo, '/pulls?state=closed&sort=updated&direction=desc&per_page=30'), token)
  ]);

  const pulls = await attachPullFiles({ repo, pulls: openPulls, token, fetchImpl });

  return {
    repository,
    files: flattenTree(tree.tree),
    issues: issues.filter((issue) => !issue.pull_request),
    pulls,
    mergedPulls: closedPulls.filter((pull) => pull.merged_at)
  };
}

module.exports = {
  fetchRepositorySnapshot
};
