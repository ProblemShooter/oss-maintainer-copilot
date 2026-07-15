const test = require('node:test');
const assert = require('node:assert/strict');

const { fetchRepositorySnapshot } = require('../src/github');

function response(data) {
  return {
    ok: true,
    status: 200,
    async json() {
      return data;
    }
  };
}

test('fetches repository snapshot from GitHub REST endpoints with auth header', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/repos/owner/project')) {
      return response({ full_name: 'owner/project', default_branch: 'main', pushed_at: '2026-07-10T00:00:00Z' });
    }
    if (url.includes('/git/trees/main?recursive=1')) {
      return response({
        tree: [
          { path: 'README.md', type: 'blob' },
          { path: '.github/workflows/ci.yml', type: 'blob' },
          { path: 'src/index.js', type: 'blob' },
          { path: 'src', type: 'tree' }
        ]
      });
    }
    if (url.includes('/issues?')) {
      return response([
        { number: 1, title: 'Bug: broken', pull_request: undefined, labels: [] },
        { number: 2, title: 'PR issue object', pull_request: { url: 'x' }, labels: [] }
      ]);
    }
    if (url.includes('/pulls?state=open')) {
      return response([{ number: 3, title: 'feat: add thing', labels: [], draft: false }]);
    }
    if (url.includes('/pulls?state=closed')) {
      return response([{ number: 4, title: 'fix: merged', merged_at: '2026-07-12T00:00:00Z', labels: [] }]);
    }
    if (url.includes('/pulls/3/files')) {
      return response([{ filename: 'src/index.js' }]);
    }
    throw new Error(`Unexpected URL ${url}`);
  };

  const snapshot = await fetchRepositorySnapshot({
    repo: 'owner/project',
    token: 'ghs_test',
    fetchImpl
  });

  assert.equal(snapshot.repository.full_name, 'owner/project');
  assert.deepEqual(snapshot.files, ['README.md', '.github/workflows/ci.yml', 'src/index.js']);
  assert.equal(snapshot.issues.length, 1);
  assert.equal(snapshot.pulls[0].files[0].filename, 'src/index.js');
  assert.equal(snapshot.mergedPulls.length, 1);
  assert.equal(calls[0].options.headers.Authorization, 'Bearer ghs_test');
});

test('throws a useful error when GitHub returns a non-ok response', async () => {
  await assert.rejects(
    fetchRepositorySnapshot({
      repo: 'owner/missing',
      fetchImpl: async () => ({
        ok: false,
        status: 404,
        async text() {
          return 'Not Found';
        }
      })
    }),
    /GitHub request failed 404/
  );
});
