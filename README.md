# OSS Maintainer Copilot

Dependency-light maintainer automation reports for GitHub repositories.

`oss-maintainer-copilot` helps open-source maintainers turn repository activity into a weekly review report: issue triage, pull request risk, draft release notes, repository readiness, and recommended maintainer actions.

It is intentionally useful without paid services. The MVP uses deterministic rules and GitHub data only. Optional AI-assisted summaries can be added later without replacing the local analyzer.

## Why It Exists

Small maintainers still carry serious responsibilities: issue triage, pull request review, release notes, contributor guidance, and security hygiene. This tool makes those workflows visible and repeatable.

It is also designed around maintainer workflows that programs like Codex for Open Source care about: PR review, issue triage, release workflows, security/code-quality checks, and evidence of active maintenance.

## Features

- Classifies open issues into bug, feature, docs, question, maintenance, and possible-security categories.
- Scores open PRs as low, medium, or high risk.
- Flags large churn, draft PRs, sensitive paths, CI failure/pending state, and missing tests.
- Drafts release-note sections from recently merged PRs.
- Checks repository readiness: README, license, contributing guide, security policy, CI, issue templates, PR template, and recent activity.
- Outputs Markdown for maintainers and JSON for automation.
- Runs from a local JSON snapshot or directly from GitHub REST API.
- Ships with a GitHub Actions workflow example.

## Install

For local development:

```bash
npm install
npm test
```

Run the CLI from this checkout:

```bash
node bin/oss-maintainer-copilot.js audit --input examples/snapshot.json
```

After publishing to npm, the expected usage is:

```bash
npx oss-maintainer-copilot audit --repo owner/project
```

## CLI Usage

Use an offline snapshot:

```bash
oss-maintainer-copilot audit --input examples/snapshot.json
```

Fetch from GitHub:

```bash
oss-maintainer-copilot audit --repo owner/project --token "$GITHUB_TOKEN"
```

Emit JSON:

```bash
oss-maintainer-copilot audit --input examples/snapshot.json --format json
```

## Snapshot Format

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

Issue and PR objects follow common GitHub REST fields. Pull request objects may include `files`, `changed_files`, `additions`, `deletions`, `draft`, `labels`, and `check_state`.

## GitHub Actions

The repository includes `.github/workflows/maintainer-copilot.yml` as a starting point. It runs the audit weekly and uploads the Markdown report as an artifact.

```yaml
name: Maintainer Copilot

on:
  workflow_dispatch:
  schedule:
    - cron: "0 8 * * 1"

jobs:
  report:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      issues: read
      pull-requests: read
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: node bin/oss-maintainer-copilot.js audit --repo "$GITHUB_REPOSITORY" > maintainer-report.md
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - uses: actions/upload-artifact@v4
        with:
          name: maintainer-report
          path: maintainer-report.md
```

## Roadmap

- Optional OpenAI-powered natural-language summaries behind `OPENAI_API_KEY`.
- PR comment mode for maintainers who want a bot-authored risk summary.
- SARIF or Code Scanning output for security-sensitive repository hygiene checks.
- Multi-repository dashboard snapshots for maintainers who own several projects.
- Label sync suggestions with a dry-run mode.

## Development

```bash
npm test
npm run check
npm pack --dry-run
```

## Contributing

Contributions are welcome when they improve maintainer workflows without making the MVP harder to run. Start with `CONTRIBUTING.md`.

## Security

Please do not open public issues for sensitive vulnerabilities. See `SECURITY.md`.

## License

MIT

