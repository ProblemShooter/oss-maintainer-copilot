const { appendFile, writeFile } = require('node:fs/promises');
const { analyzeSnapshot } = require('./analyzer');
const { fetchRepositorySnapshot } = require('./github');
const { renderJsonReport, renderMarkdownReport } = require('./report');

function input(name, fallback = '') {
  return process.env[`INPUT_${name.replace(/-/g, '_').toUpperCase()}`] || fallback;
}

function boolInput(name, fallback = false) {
  const value = input(name, fallback ? 'true' : 'false').toLowerCase();
  return ['1', 'true', 'yes', 'on'].includes(value);
}

async function main() {
  const repo = input('repo', process.env.GITHUB_REPOSITORY || '');
  const format = input('format', 'markdown');
  const output = input('output', 'maintainer-report.md');
  const token = input('token', process.env.GITHUB_TOKEN || '');
  const failOnUrgent = boolInput('fail-on-urgent');

  if (!repo) throw new Error('repo input is required when GITHUB_REPOSITORY is unavailable.');
  if (!['markdown', 'json'].includes(format)) throw new Error('format must be markdown or json.');

  const snapshot = await fetchRepositorySnapshot({ repo, token });
  const analysis = analyzeSnapshot(snapshot);
  const report = format === 'json' ? renderJsonReport(analysis) : renderMarkdownReport(analysis);
  await writeFile(output, report, 'utf8');

  if (process.env.GITHUB_STEP_SUMMARY && format === 'markdown') {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, report, 'utf8');
  }
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `readiness-score=${analysis.readiness.score}\n`);
    await appendFile(process.env.GITHUB_OUTPUT, `urgent-actions=${analysis.actionQueue.filter((item) => item.severity === 'urgent').length}\n`);
    await appendFile(process.env.GITHUB_OUTPUT, `high-risk-prs=${analysis.summary.highRiskPullRequests}\n`);
    await appendFile(process.env.GITHUB_OUTPUT, `report-path=${output}\n`);
  }

  if (failOnUrgent && analysis.actionQueue.some((item) => item.severity === 'urgent')) {
    throw new Error('Urgent maintainer actions were found.');
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
