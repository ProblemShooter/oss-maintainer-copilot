# OSS Maintainer Copilot Design

## Goal

Build an open-source maintainer automation toolkit that helps small and mid-sized public repositories triage issues, assess pull request risk, draft release notes, and check repository readiness from a local CLI or GitHub Actions.

## Why This Project

Codex for Open Source prioritizes active maintainers, real maintenance workflows, pull request review, issue triage, release management, and security/code-quality responsibility. This project is designed to demonstrate those exact workflows in a reusable tool rather than another single-purpose demo application.

## MVP Scope

The first release is a dependency-light Node.js CLI named `oss-maintainer-copilot`.

It supports:

- Reading a repository snapshot from GitHub REST API or a local JSON file.
- Classifying open issues into bug, feature, docs, question, maintenance, and possible-security categories.
- Scoring open PRs as low, medium, or high risk from changed files, line churn, labels, draft state, CI state, and sensitive path changes.
- Grouping merged PRs into release-note sections.
- Checking repository readiness signals: README, license, contributing guide, security policy, CI workflow, issue templates, PR template, and recent activity.
- Printing a Markdown report for humans and JSON output for automation.
- Providing a reusable GitHub Actions workflow example.

The MVP does not call OpenAI APIs. A later release can add optional API-assisted summaries behind an explicit `OPENAI_API_KEY`, but the deterministic analyzer must remain useful without paid services.

## Users

- Primary: maintainers of small and mid-sized open-source projects who need a fast weekly review report.
- Secondary: applicants to maintainer support programs who need evidence of active maintenance and responsible release workflows.
- Tertiary: contributors who want clearer issue labels, PR expectations, and release context.

## Architecture

The project uses focused CommonJS modules to keep the CLI simple and compatible with Node.js 18+.

- `src/analyzer.js`: pure deterministic classification, risk scoring, release-note grouping, and readiness checks.
- `src/report.js`: Markdown and JSON report rendering from analyzer output.
- `src/github.js`: thin GitHub REST API client using built-in `fetch`.
- `src/cli.js`: argument parsing, input loading, analysis orchestration, and output.
- `bin/oss-maintainer-copilot.js`: executable entrypoint.

Tests use Node's built-in `node:test` and `assert/strict`, with no external test runner.

## CLI

Commands:

- `oss-maintainer-copilot audit --input examples/snapshot.json`
- `oss-maintainer-copilot audit --repo owner/name --token $GITHUB_TOKEN`
- `oss-maintainer-copilot audit --repo owner/name --format json`

Output defaults to Markdown. JSON output returns the same structured analysis used to render Markdown.

## Snapshot Shape

```json
{
  "repository": {
    "full_name": "owner/project",
    "description": "Project description",
    "stargazers_count": 12,
    "forks_count": 3,
    "open_issues_count": 8,
    "pushed_at": "2026-07-15T00:00:00Z"
  },
  "files": ["README.md", "LICENSE", "CONTRIBUTING.md", "SECURITY.md", ".github/workflows/ci.yml"],
  "issues": [],
  "pulls": [],
  "mergedPulls": []
}
```

Issue and PR objects intentionally follow common GitHub REST fields so API snapshots can be reused directly.

## Report Sections

The Markdown report contains:

1. Header with repository name and generated timestamp.
2. Executive summary with counts and top risks.
3. Repository readiness checklist.
4. Issue triage table.
5. PR risk table.
6. Draft release notes from merged PRs.
7. Recommended maintainer actions.

## Testing

The first release must cover:

- Issue classification from title, body, and labels.
- PR risk scoring for churn, sensitive paths, draft state, failed CI, and missing tests.
- Release-note grouping by label and conventional title prefixes.
- Repository readiness checks for required community files.
- Markdown rendering with stable report sections.
- CLI behavior for `--input`, `--format markdown`, and `--format json`.

## Release Quality Bar

- `npm test` passes.
- `node --check` passes for all JavaScript files.
- `npm pack --dry-run` succeeds.
- README includes install, CLI usage, GitHub Action example, snapshot format, roadmap, contributing, and security notes.
- The project has MIT license, contribution guide, security policy, issue templates, PR template, and CI workflow.

