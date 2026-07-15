# Promotion Post Drafts

## Short English Post

I built `oss-maintainer-copilot`, a dependency-light CLI and GitHub Actions workflow for open-source maintainers.

It generates a weekly maintainer report from GitHub issues, pull requests, merged PRs, and community files:

- issue triage,
- PR risk scoring,
- a maintainer action queue with suggested replies,
- draft release notes,
- repository readiness checks,
- recommended maintainer actions.

It runs without paid AI APIs by default, so teams can use it in CI without sending repository data to a model provider. The roadmap adds optional AI summaries, PR comment mode, and SARIF output.

GitHub: https://github.com/woshishadowhunter/oss-maintainer-copilot

## Short Chinese Post

我做了一个新的开源项目 `oss-maintainer-copilot`，目标是帮助中小开源项目维护者减少日常维护负担。

它可以从 GitHub issue、PR、已合并 PR 和社区文件中生成一份维护者周报：

- issue 自动分类
- PR 风险评分
- 可直接执行的维护者行动队列和回复模板
- release notes 草稿
- README / LICENSE / SECURITY / CI / 模板等仓库健康检查
- 下一步维护建议

第一版不依赖付费 AI API，可以直接在 CI 里跑。后续会加入可选的 AI 总结、PR 评论模式和 SARIF 输出。

GitHub: https://github.com/woshishadowhunter/oss-maintainer-copilot

## Codex For OSS Application Angle

`oss-maintainer-copilot` directly targets maintainer workflows: issue triage, pull request review, release notes, repository hygiene, action queues, suggested maintainer replies, and security-sensitive queue management. API credits would be used to add optional Codex/OpenAI-assisted summaries and PR review comments while preserving the deterministic local analyzer for maintainers who cannot send repository data to external services.
