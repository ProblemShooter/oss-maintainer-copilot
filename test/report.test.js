const test = require('node:test');
const assert = require('node:assert/strict');

const { renderJsonReport, renderMarkdownReport } = require('../src/report');

const analysis = {
  generatedAt: '2026-07-15T00:00:00.000Z',
  repository: {
    fullName: 'owner/project',
    description: 'Useful OSS project',
    stars: 42,
    forks: 4,
    openIssues: 3
  },
  summary: {
    issues: 2,
    pullRequests: 1,
    highRiskPullRequests: 1,
    readinessScore: 6
  },
  readiness: {
    score: 6,
    maxScore: 8,
    items: {
      readme: { present: true },
      license: { present: true },
      contributing: { present: false },
      securityPolicy: { present: true }
    }
  },
  issueTriage: [
    { number: 7, title: 'Bug: audit crashes', category: 'bug', priority: 'normal' }
  ],
  pullRequestRisks: [
    { number: 9, title: 'feat: rewrite analyzer', level: 'high', score: 6, reasons: ['Large change size'] }
  ],
  actionQueue: [
    {
      target: 'pr #9',
      severity: 'high',
      reason: 'Large change size',
      nextStep: 'Review risk before merge.',
      replyTemplate: 'Please add focused tests before merge.'
    }
  ],
  releaseNotes: {
    features: ['#3 feat: add JSON output'],
    fixes: [],
    docs: ['#4 docs: add action usage'],
    security: [],
    maintenance: []
  },
  recommendations: ['Review PR #9 before merge: Large change size.']
};

test('renders stable markdown maintainer report sections', () => {
  const markdown = renderMarkdownReport(analysis);

  assert.match(markdown, /^# Maintainer Report: owner\/project/m);
  assert.match(markdown, /## Executive Summary/);
  assert.match(markdown, /## Repository Readiness/);
  assert.match(markdown, /## Issue Triage/);
  assert.match(markdown, /\| #7 \| bug \| normal \| Bug: audit crashes \|/);
  assert.match(markdown, /## Pull Request Risk/);
  assert.match(markdown, /\| #9 \| high \| 6 \| feat: rewrite analyzer \| Large change size \|/);
  assert.match(markdown, /## Maintainer Action Queue/);
  assert.match(markdown, /\| pr #9 \| high \| Review risk before merge\. \| Please add focused tests before merge\. \|/);
  assert.match(markdown, /## Draft Release Notes/);
  assert.match(markdown, /### Features/);
  assert.match(markdown, /- #3 feat: add JSON output/);
  assert.match(markdown, /## Recommended Maintainer Actions/);
});

test('renders JSON report with two-space formatting', () => {
  const json = renderJsonReport(analysis);
  const parsed = JSON.parse(json);

  assert.equal(parsed.repository.fullName, 'owner/project');
  assert.equal(parsed.actionQueue[0].replyTemplate, 'Please add focused tests before merge.');
  assert.match(json, /\n  "generatedAt"/);
});
