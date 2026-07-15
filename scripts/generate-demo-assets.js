const { mkdir, readFile, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { analyzeSnapshot } = require('../src/analyzer');
const { renderMarkdownReport } = require('../src/report');

const ROOT = join(__dirname, '..');
const SNAPSHOT_PATH = join(ROOT, 'examples', 'snapshot.json');
const DOCS_DIR = join(ROOT, 'docs');
const ASSETS_DIR = join(DOCS_DIR, 'assets');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statusClass(value) {
  return value ? 'pass' : 'missing';
}

function renderList(items) {
  if (!items.length) return '<li>No entries.</li>';
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n');
}

function renderPreviewHtml(analysis) {
  const readiness = Object.entries(analysis.readiness.items)
    .map(([key, item]) => `<span class="pill ${statusClass(item.present)}">${escapeHtml(key)}: ${item.present ? 'pass' : 'missing'}</span>`)
    .join('\n');

  const issues = analysis.issueTriage
    .map((issue) => `
      <tr>
        <td>#${issue.number}</td>
        <td><span class="tag ${issue.category === 'possible-security' ? 'danger' : ''}">${escapeHtml(issue.category)}</span></td>
        <td>${escapeHtml(issue.priority)}</td>
        <td>${escapeHtml(issue.title)}</td>
      </tr>`)
    .join('\n');

  const pulls = analysis.pullRequestRisks
    .map((pr) => `
      <tr>
        <td>#${pr.number}</td>
        <td><span class="tag ${pr.level}">${escapeHtml(pr.level)}</span></td>
        <td>${pr.score}</td>
        <td>${escapeHtml(pr.title)}</td>
        <td>${escapeHtml(pr.reasons.join(', '))}</td>
      </tr>`)
    .join('\n');

  const actionQueue = analysis.actionQueue
    .map((item) => `
      <tr>
        <td>${escapeHtml(item.target)}</td>
        <td><span class="tag ${item.severity}">${escapeHtml(item.severity)}</span></td>
        <td>${escapeHtml(item.nextStep)}</td>
        <td>${escapeHtml(item.replyTemplate)}</td>
      </tr>`)
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>OSS Maintainer Copilot Demo Report</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #eef2f7;
      color: #172033;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .page {
      width: 1360px;
      padding: 48px;
      margin: 0 auto;
    }
    .report {
      background: #ffffff;
      border: 1px solid #d8e0ec;
      border-radius: 18px;
      box-shadow: 0 24px 70px rgba(23, 32, 51, 0.16);
      overflow: hidden;
    }
    .hero {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 32px;
      padding: 42px 46px;
      background: linear-gradient(135deg, #10233f 0%, #14565f 52%, #1d7b63 100%);
      color: #ffffff;
    }
    .eyebrow {
      margin: 0 0 12px;
      color: #a7f3d0;
      font-size: 20px;
      font-weight: 750;
      letter-spacing: 0;
      text-transform: uppercase;
    }
    h1 {
      margin: 0;
      font-size: 54px;
      line-height: 1.04;
      letter-spacing: 0;
    }
    .subtitle {
      max-width: 760px;
      margin: 18px 0 0;
      color: #dbeafe;
      font-size: 25px;
      line-height: 1.45;
    }
    .scorecard {
      align-self: stretch;
      min-width: 360px;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .metric {
      padding: 20px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.12);
    }
    .metric strong {
      display: block;
      font-size: 36px;
      line-height: 1;
    }
    .metric span {
      display: block;
      margin-top: 8px;
      color: #dbeafe;
      font-size: 16px;
    }
    .content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 26px;
      padding: 34px;
    }
    .section {
      border: 1px solid #d8e0ec;
      border-radius: 14px;
      padding: 24px;
      background: #fbfdff;
    }
    .section.wide { grid-column: 1 / -1; }
    h2 {
      margin: 0 0 18px;
      font-size: 26px;
      letter-spacing: 0;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .pill, .tag {
      display: inline-flex;
      align-items: center;
      min-height: 30px;
      padding: 5px 10px;
      border-radius: 8px;
      font-weight: 750;
      font-size: 14px;
      white-space: nowrap;
    }
    .pill.pass { background: #dcfce7; color: #166534; }
    .pill.missing { background: #fee2e2; color: #991b1b; }
    .tag { background: #e0f2fe; color: #075985; }
    .tag.danger, .tag.high { background: #fee2e2; color: #991b1b; }
    .tag.medium { background: #fef3c7; color: #92400e; }
    .tag.low { background: #dcfce7; color: #166534; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 17px;
    }
    th {
      color: #475569;
      font-size: 14px;
      text-align: left;
      text-transform: uppercase;
    }
    th, td {
      padding: 13px 10px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
    }
    td:first-child {
      font-weight: 750;
      color: #334155;
      white-space: nowrap;
    }
    ul {
      margin: 0;
      padding-left: 22px;
      font-size: 19px;
      line-height: 1.5;
    }
    .actions li + li { margin-top: 10px; }
    .notes {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }
    .note-box {
      padding: 18px;
      border-radius: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }
    .note-box h3 {
      margin: 0 0 12px;
      font-size: 20px;
    }
  </style>
</head>
<body>
  <main class="page">
    <article class="report">
      <section class="hero">
        <div>
          <p class="eyebrow">OSS Maintainer Copilot</p>
          <h1>Weekly maintainer report for ${escapeHtml(analysis.repository.fullName)}</h1>
          <p class="subtitle">Issue triage, PR risk, draft release notes, repository readiness, and recommended maintainer actions from one CLI command.</p>
        </div>
        <div class="scorecard">
          <div class="metric"><strong>${analysis.summary.issues}</strong><span>issues triaged</span></div>
          <div class="metric"><strong>${analysis.summary.pullRequests}</strong><span>PRs reviewed</span></div>
          <div class="metric"><strong>${analysis.summary.highRiskPullRequests}</strong><span>high-risk PRs</span></div>
          <div class="metric"><strong>${analysis.readiness.score}/${analysis.readiness.maxScore}</strong><span>readiness score</span></div>
        </div>
      </section>
      <section class="content">
        <div class="section">
          <h2>Repository Readiness</h2>
          <div class="pills">${readiness}</div>
        </div>
        <div class="section">
          <h2>Recommended Actions</h2>
          <ul class="actions">${renderList(analysis.recommendations)}</ul>
        </div>
        <div class="section wide">
          <h2>Issue Triage</h2>
          <table>
            <thead><tr><th>Issue</th><th>Category</th><th>Priority</th><th>Title</th></tr></thead>
            <tbody>${issues}</tbody>
          </table>
        </div>
        <div class="section wide">
          <h2>Maintainer Action Queue</h2>
          <table>
            <thead><tr><th>Target</th><th>Severity</th><th>Next Step</th><th>Suggested Reply</th></tr></thead>
            <tbody>${actionQueue}</tbody>
          </table>
        </div>
        <div class="section wide">
          <h2>Pull Request Risk</h2>
          <table>
            <thead><tr><th>PR</th><th>Risk</th><th>Score</th><th>Title</th><th>Reasons</th></tr></thead>
            <tbody>${pulls}</tbody>
          </table>
        </div>
        <div class="section wide">
          <h2>Draft Release Notes</h2>
          <div class="notes">
            <div class="note-box"><h3>Features</h3><ul>${renderList(analysis.releaseNotes.features)}</ul></div>
            <div class="note-box"><h3>Fixes</h3><ul>${renderList(analysis.releaseNotes.fixes)}</ul></div>
            <div class="note-box"><h3>Docs</h3><ul>${renderList(analysis.releaseNotes.docs)}</ul></div>
          </div>
        </div>
      </section>
    </article>
  </main>
</body>
</html>`;
}

async function main() {
  const snapshot = JSON.parse(await readFile(SNAPSHOT_PATH, 'utf8'));
  const analysis = analyzeSnapshot(snapshot, { now: new Date('2026-07-15T00:00:00Z') });
  const markdown = renderMarkdownReport(analysis);

  await mkdir(ASSETS_DIR, { recursive: true });
  await writeFile(join(DOCS_DIR, 'demo-report.md'), markdown, 'utf8');
  await writeFile(join(ASSETS_DIR, 'demo-report.html'), renderPreviewHtml(analysis), 'utf8');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
