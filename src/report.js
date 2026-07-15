function mark(present) {
  return present ? 'pass' : 'missing';
}

function tableEscape(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
}

function renderReadiness(items) {
  const rows = Object.entries(items).map(([name, item]) => `| ${name} | ${mark(item.present)} |`);
  return ['| Check | Status |', '| --- | --- |', ...rows].join('\n');
}

function renderIssueTable(items) {
  if (!items.length) return 'No open issues in this snapshot.';
  return [
    '| Issue | Category | Priority | Title |',
    '| --- | --- | --- | --- |',
    ...items.map((item) => `| #${item.number} | ${item.category} | ${item.priority} | ${tableEscape(item.title)} |`)
  ].join('\n');
}

function renderPullRequestTable(items) {
  if (!items.length) return 'No open pull requests in this snapshot.';
  return [
    '| PR | Risk | Score | Title | Reasons |',
    '| --- | --- | ---: | --- | --- |',
    ...items.map((item) => `| #${item.number} | ${item.level} | ${item.score} | ${tableEscape(item.title)} | ${tableEscape(item.reasons.join(', '))} |`)
  ].join('\n');
}

function renderActionQueue(items) {
  if (!items.length) return 'No maintainer actions suggested in this snapshot.';
  return [
    '| Target | Severity | Next step | Suggested reply |',
    '| --- | --- | --- | --- |',
    ...items.map((item) => `| ${tableEscape(item.target)} | ${item.severity} | ${tableEscape(item.nextStep)} | ${tableEscape(item.replyTemplate)} |`)
  ].join('\n');
}

function renderReleaseSection(title, items) {
  const lines = [`### ${title}`];
  if (!items.length) {
    lines.push('- No entries.');
  } else {
    lines.push(...items.map((item) => `- ${item}`));
  }
  return lines.join('\n');
}

function renderMarkdownReport(analysis) {
  const releaseNotes = analysis.releaseNotes || {};
  return [
    `# Maintainer Report: ${analysis.repository.fullName}`,
    '',
    `Generated: ${analysis.generatedAt}`,
    '',
    '## Executive Summary',
    '',
    `- Stars: ${analysis.repository.stars}`,
    `- Forks: ${analysis.repository.forks}`,
    `- Open issues in snapshot: ${analysis.summary.issues}`,
    `- Open pull requests in snapshot: ${analysis.summary.pullRequests}`,
    `- High-risk pull requests: ${analysis.summary.highRiskPullRequests}`,
    `- Readiness score: ${analysis.readiness.score}/${analysis.readiness.maxScore}`,
    '',
    '## Repository Readiness',
    '',
    renderReadiness(analysis.readiness.items),
    '',
    '## Issue Triage',
    '',
    renderIssueTable(analysis.issueTriage || []),
    '',
    '## Pull Request Risk',
    '',
    renderPullRequestTable(analysis.pullRequestRisks || []),
    '',
    '## Maintainer Action Queue',
    '',
    renderActionQueue(analysis.actionQueue || []),
    '',
    '## Draft Release Notes',
    '',
    renderReleaseSection('Features', releaseNotes.features || []),
    '',
    renderReleaseSection('Fixes', releaseNotes.fixes || []),
    '',
    renderReleaseSection('Documentation', releaseNotes.docs || []),
    '',
    renderReleaseSection('Security', releaseNotes.security || []),
    '',
    renderReleaseSection('Maintenance', releaseNotes.maintenance || []),
    '',
    '## Recommended Maintainer Actions',
    '',
    ...(analysis.recommendations || []).map((item) => `- ${item}`),
    ''
  ].join('\n');
}

function renderJsonReport(analysis) {
  return `${JSON.stringify(analysis, null, 2)}\n`;
}

module.exports = {
  renderJsonReport,
  renderMarkdownReport
};
