# Discovery and Positioning Notes

This document records how `oss-maintainer-copilot` is positioned for GitHub discovery and community usefulness.

## Search Phrases To Serve

The project should be discoverable for maintainers searching for:

- issue triage
- GitHub issue triage
- pull request review automation
- PR risk summary
- release notes generator
- changelog automation
- GitHub Action maintainer workflow
- maintainer tools
- repository hygiene
- open-source maintenance automation
- Codex maintainer automation
- AI-assisted maintainer workflows
- 开源维护工具
- GitHub issue 自动分类
- PR 风险评分
- 维护者周报
- release notes 自动生成

## Related Categories

The project borrows product shape from these categories without copying implementation:

- Release-note generators that turn merged PRs, issues, or tags into changelog text.
- Issue-triage actions that label or route incoming issues.
- Pull-request review bots that summarize risk for maintainers.
- Repository health checkers that verify README, license, security policy, CI, and templates.
- Agent workflow examples that make maintenance work repeatable in CI.

## Differentiation

`oss-maintainer-copilot` should not compete as a full AI code reviewer or a full changelog generator. The sharper positioning is:

> A lightweight weekly operating report for open-source maintainers.

That report combines:

- issue triage,
- pull request risk,
- draft release notes,
- repository readiness,
- recommended maintainer actions.

## README Rules

- Put the search phrase in the first sentence, but keep it readable.
- Explain that the tool runs without paid AI APIs.
- Show a quick demo before deep configuration.
- Keep the GitHub Action example visible because many maintainers search from the Actions workflow angle.
- Use "maintainer" repeatedly where it is natural; this is the audience and the search intent.

## Promotion Channels

Good next promotion steps:

- Add the repository to curated lists that accept maintainer tools, GitHub Actions, issue triage, or release automation submissions.
- Write a short post showing a real report generated from `lianxin-medicine-garden`.
- Open beginner-friendly issues for the roadmap so outside contributors can help.
- Publish an npm package after the first two roadmap issues are implemented.
- Add screenshots of the Markdown report to the README once the report format stabilizes.
