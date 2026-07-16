const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, writeFile, rm } = require('node:fs/promises');
const { join } = require('node:path');
const { tmpdir } = require('node:os');

const { parseArgs, runCli } = require('../src/cli');

const snapshot = {
  repository: {
    full_name: 'owner/project',
    description: 'Useful OSS project',
    stargazers_count: 5,
    forks_count: 1,
    pushed_at: '2026-07-10T00:00:00Z'
  },
  files: ['README.md', 'LICENSE'],
  issues: [{ number: 1, title: 'Bug: audit crashes', body: '', labels: [] }],
  pulls: [],
  mergedPulls: []
};

async function withSnapshotFile(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'omc-'));
  const file = join(dir, 'snapshot.json');
  await writeFile(file, JSON.stringify(snapshot), 'utf8');
  try {
    await fn(file);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('parses audit arguments', () => {
  assert.deepEqual(parseArgs(['audit', '--input', 'snapshot.json', '--format', 'json']), {
    command: 'audit',
    input: 'snapshot.json',
    format: 'json',
    repo: undefined,
    token: undefined,
    output: undefined,
    githubSummary: false
  });
});

test('runs audit from input file and writes markdown', async () => {
  await withSnapshotFile(async (file) => {
    const output = [];
    const errors = [];
    const code = await runCli(['audit', '--input', file], {
      stdout: (text) => output.push(text),
      stderr: (text) => errors.push(text),
      now: new Date('2026-07-15T00:00:00Z')
    });

    assert.equal(code, 0);
    assert.equal(errors.length, 0);
    assert.match(output.join(''), /# Maintainer Report: owner\/project/);
    assert.match(output.join(''), /#1 \| bug/);
  });
});

test('runs audit from input file and writes json', async () => {
  await withSnapshotFile(async (file) => {
    const output = [];
    const code = await runCli(['audit', '--input', file, '--format', 'json'], {
      stdout: (text) => output.push(text),
      stderr: () => {},
      now: new Date('2026-07-15T00:00:00Z')
    });

    assert.equal(code, 0);
    assert.equal(JSON.parse(output.join('')).repository.fullName, 'owner/project');
  });
});

test('writes audit report to output file', async () => {
  await withSnapshotFile(async (file) => {
    const dir = await mkdtemp(join(tmpdir(), 'omc-output-'));
    const reportFile = join(dir, 'report.md');
    try {
      const output = [];
      const code = await runCli(['audit', '--input', file, '--output', reportFile], {
        stdout: (text) => output.push(text),
        stderr: () => {},
        now: new Date('2026-07-15T00:00:00Z')
      });

      assert.equal(code, 0);
      assert.equal(output.length, 0);
      assert.match(await require('node:fs/promises').readFile(reportFile, 'utf8'), /# Maintainer Report: owner\/project/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

test('returns usage error when audit has no input or repo', async () => {
  const errors = [];
  const code = await runCli(['audit'], {
    stdout: () => {},
    stderr: (text) => errors.push(text)
  });

  assert.equal(code, 2);
  assert.match(errors.join(''), /Usage:/);
});
