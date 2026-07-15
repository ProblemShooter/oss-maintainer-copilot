# OSS Maintainer Copilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a dependency-light Node.js CLI that generates maintainer automation reports for public GitHub repositories.

**Architecture:** Keep all core behavior in pure analyzer and renderer modules, with a thin GitHub API client and CLI shell around them. The analyzer works from a JSON snapshot so tests are deterministic and the GitHub Action can run without external services beyond GitHub.

**Tech Stack:** Node.js 18+, CommonJS, built-in `node:test`, built-in `fetch`, GitHub REST API.

## Global Constraints

- No runtime dependencies for the MVP.
- No OpenAI API calls in the MVP.
- Deterministic output from JSON snapshots.
- Markdown is the default output; JSON output must contain the same analysis object.
- Every new production function needs a failing test first.

---

### Task 1: Project Scaffold and Analyzer Contract

**Files:**
- Create: `package.json`
- Create: `bin/oss-maintainer-copilot.js`
- Create: `src/analyzer.js`
- Create: `test/analyzer.test.js`

**Interfaces:**
- Produces: `analyzeSnapshot(snapshot, options): Analysis`
- Produces: `classifyIssue(issue): IssueTriage`
- Produces: `scorePullRequest(pr): PullRisk`

- [ ] Write tests for issue classification and PR risk.
- [ ] Run `npm test` and confirm failure because modules do not exist.
- [ ] Implement minimal analyzer functions.
- [ ] Run `npm test` and confirm pass.

### Task 2: Release Notes and Readiness Checks

**Files:**
- Modify: `src/analyzer.js`
- Modify: `test/analyzer.test.js`

**Interfaces:**
- Produces: `buildReleaseNotes(mergedPulls): ReleaseNotes`
- Produces: `checkReadiness(snapshot): Readiness`

- [ ] Write tests for release-note sections and community-file checklist.
- [ ] Run `npm test` and confirm failure.
- [ ] Implement release-note and readiness logic.
- [ ] Run `npm test` and confirm pass.

### Task 3: Report Renderer

**Files:**
- Create: `src/report.js`
- Create: `test/report.test.js`

**Interfaces:**
- Consumes: `Analysis` from `src/analyzer.js`
- Produces: `renderMarkdownReport(analysis): string`
- Produces: `renderJsonReport(analysis): string`

- [ ] Write renderer tests for stable Markdown headings and JSON output.
- [ ] Run `npm test` and confirm failure.
- [ ] Implement renderer.
- [ ] Run `npm test` and confirm pass.

### Task 4: CLI and Input Loading

**Files:**
- Create: `src/cli.js`
- Create: `test/cli.test.js`
- Modify: `bin/oss-maintainer-copilot.js`

**Interfaces:**
- Produces: `parseArgs(argv): CliOptions`
- Produces: `runCli(argv, io): Promise<number>`

- [ ] Write CLI tests for `--input`, Markdown output, JSON output, and usage errors.
- [ ] Run `npm test` and confirm failure.
- [ ] Implement CLI parsing and input loading.
- [ ] Run `npm test` and confirm pass.

### Task 5: GitHub API Client

**Files:**
- Create: `src/github.js`
- Create: `test/github.test.js`
- Modify: `src/cli.js`

**Interfaces:**
- Produces: `fetchRepositorySnapshot({ repo, token, fetchImpl }): Promise<Snapshot>`

- [ ] Write tests with injected `fetchImpl` for API endpoints and auth headers.
- [ ] Run `npm test` and confirm failure.
- [ ] Implement GitHub API client.
- [ ] Run `npm test` and confirm pass.

### Task 6: Documentation and Automation

**Files:**
- Create: `README.md`
- Create: `LICENSE`
- Create: `CONTRIBUTING.md`
- Create: `SECURITY.md`
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/maintainer-copilot.yml`
- Create: `.github/ISSUE_TEMPLATE/bug_report.md`
- Create: `.github/ISSUE_TEMPLATE/feature_request.md`
- Create: `.github/pull_request_template.md`
- Create: `examples/snapshot.json`

**Interfaces:**
- Consumes: CLI from earlier tasks.

- [ ] Add example snapshot and run the CLI against it.
- [ ] Add README with install, usage, GitHub Action, snapshot, roadmap, and Codex for OSS relevance.
- [ ] Add community and security files.
- [ ] Run full verification: `npm test`, `node --check`, `npm pack --dry-run`.

