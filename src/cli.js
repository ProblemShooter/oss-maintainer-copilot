const { readFile } = require('node:fs/promises');
const { analyzeSnapshot } = require('./analyzer');
const { renderJsonReport, renderMarkdownReport } = require('./report');

const USAGE = `Usage:
  oss-maintainer-copilot audit --input snapshot.json [--format markdown|json]
  oss-maintainer-copilot audit --repo owner/name [--token GITHUB_TOKEN] [--format markdown|json]
`;

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const options = {
    command,
    input: undefined,
    format: 'markdown',
    repo: undefined,
    token: undefined
  };

  for (let index = 0; index < rest.length; index += 1) {
    const arg = rest[index];
    const next = rest[index + 1];
    if (arg === '--input') {
      options.input = next;
      index += 1;
    } else if (arg === '--format') {
      options.format = next;
      index += 1;
    } else if (arg === '--repo') {
      options.repo = next;
      index += 1;
    } else if (arg === '--token') {
      options.token = next;
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

async function loadSnapshot(options) {
  if (options.input) {
    return JSON.parse(await readFile(options.input, 'utf8'));
  }

  if (options.repo) {
    const { fetchRepositorySnapshot } = require('./github');
    return fetchRepositorySnapshot({
      repo: options.repo,
      token: options.token || process.env.GITHUB_TOKEN
    });
  }

  throw new Error('Audit requires --input or --repo.');
}

async function runCli(argv, io = {}) {
  const stdout = io.stdout || ((text) => process.stdout.write(text));
  const stderr = io.stderr || ((text) => process.stderr.write(text));

  try {
    const options = parseArgs(argv);
    if (options.command !== 'audit') {
      stderr(USAGE);
      return 2;
    }
    if (!['markdown', 'json'].includes(options.format)) {
      stderr('Format must be markdown or json.\n');
      return 2;
    }
    if (!options.input && !options.repo) {
      stderr(USAGE);
      return 2;
    }

    const snapshot = await loadSnapshot(options);
    const analysis = analyzeSnapshot(snapshot, { now: io.now });
    const report = options.format === 'json'
      ? renderJsonReport(analysis)
      : renderMarkdownReport(analysis);
    stdout(report);
    return 0;
  } catch (error) {
    stderr(`${error.message}\n`);
    return 1;
  }
}

module.exports = {
  parseArgs,
  runCli,
  USAGE
};
