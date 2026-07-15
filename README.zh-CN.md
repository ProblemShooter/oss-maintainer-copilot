# OSS Maintainer Copilot

[English](README.md) | [简体中文](README.zh-CN.md)

面向开源维护者的轻量级维护助手：自动整理 issue、PR 风险、release notes、仓库健康状态，并生成可执行的维护者行动队列。

`oss-maintainer-copilot` 是一个无运行时依赖的 CLI 和 GitHub Actions 工作流。它帮助中小开源项目维护者把 GitHub issue、pull request、已合并 PR 和社区文件转化成一份可读、可执行的维护报告。

第一版不依赖付费 AI API，也不会把仓库数据发送给模型服务。它先用确定性规则解决最实际的问题：让维护者快速知道哪里需要处理、为什么需要处理、下一步该做什么、可以怎么回复贡献者。

## 它解决什么问题

很多开源项目并不是没有代码，而是维护者没有足够时间处理这些事情：

- issue 堆积后，不知道哪些是 bug、哪些是需求、哪些可能涉及安全问题。
- PR 看起来很多，但很难快速判断哪个风险更高。
- 发版前需要整理 release notes，但手动归类很费时间。
- 仓库缺少 README、LICENSE、SECURITY、CI、issue 模板或 PR 模板，外部贡献者不知道怎么参与。
- 维护者知道要回复贡献者，但每次组织措辞都要消耗精力。

这个项目的目标不是替代维护者，而是给维护者一份“第一轮判断和回复草稿”。

## 核心能力

- 自动分类 open issues：bug、feature、docs、question、maintenance、possible-security。
- 对 open PR 进行风险评分：low、medium、high。
- 标记大改动、draft PR、敏感路径、CI 失败或缺少测试等风险。
- 从已合并 PR 生成 release notes 草稿。
- 检查仓库准备度：README、LICENSE、CONTRIBUTING、SECURITY、CI、issue 模板、PR 模板、近期活跃度。
- 生成维护者行动队列：目标、优先级、原因、下一步动作、可复制的回复模板。
- 输出 Markdown，方便贴到 issue、PR 或周报里。
- 输出 JSON，方便后续接入机器人、仪表盘或 AI 总结。
- 支持离线 JSON 快照，也支持直接读取 GitHub REST API。

## 维护者行动队列

这是项目最重要的功能之一。

传统工具通常只给标签或分数，但维护者真正需要的是“我现在该怎么处理”。行动队列会给出：

- `target`：要处理的对象，例如 `issue #13`、`pr #21`、`repository`。
- `severity`：紧急程度，例如 urgent、high、medium、normal、low。
- `reason`：为什么需要关注。
- `nextStep`：维护者下一步该做什么。
- `replyTemplate`：可以复制、修改后直接回复贡献者的模板。

例如，可能涉及 token 泄漏的 issue 会被标成 urgent，并建议转入私有安全渠道；高风险 PR 会提示先要求通过 CI、补测试或拆小改动。

## 快速体验

```bash
git clone https://github.com/woshishadowhunter/oss-maintainer-copilot.git
cd oss-maintainer-copilot
npm install
node bin/oss-maintainer-copilot.js audit --input examples/snapshot.json
```

示例命令会输出一份 Markdown 维护报告，包括仓库健康检查、issue 分类、PR 风险、维护者行动队列、release notes 草稿和维护建议。

![OSS Maintainer Copilot 报告预览](docs/assets/demo-report.png)

完整示例报告：[docs/demo-report.md](docs/demo-report.md)

本项目已经用于生成真实开源仓库维护报告：

- [`lianxin-medicine-garden`](docs/maintainer-reports/lianxin-medicine-garden.md)
- [`alaya-protocol`](docs/maintainer-reports/alaya-protocol.md)

## CLI 用法

使用离线快照：

```bash
oss-maintainer-copilot audit --input examples/snapshot.json
```

直接读取 GitHub 仓库：

```bash
oss-maintainer-copilot audit --repo owner/project --token "$GITHUB_TOKEN"
```

输出 JSON：

```bash
oss-maintainer-copilot audit --input examples/snapshot.json --format json
```

## GitHub Actions

仓库内置了 `.github/workflows/maintainer-copilot.yml` 示例。你可以让它每周自动生成一次维护者报告，并上传为 artifact。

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

## 与 Codex for OSS 的关系

这个项目本身就围绕开源维护者工作流设计：

- issue triage
- pull request review
- release notes
- repository hygiene
- security-sensitive queue management
- maintainer action queue
- suggested maintainer replies

如果后续接入 OpenAI/Codex API credits，最适合增强的方向是：

- 对行动队列生成更自然的维护者总结。
- 给 PR 生成更具体的 review comment 草稿。
- 把 release notes 草稿润色成正式发布说明。
- 在不替代确定性分析器的前提下，增加可选 AI 辅助层。

## 路线图

- 可选 OpenAI 总结层，使用 `OPENAI_API_KEY` 显式启用。
- PR comment mode：把维护者行动队列写入或更新到 PR 评论。
- SARIF / GitHub Code Scanning 输出，用于仓库安全和健康检查。
- 多仓库维护者仪表盘。
- label sync dry-run：根据分析结果建议标签变更，但默认不直接修改。

## 开发

```bash
npm test
npm run check
npm pack --dry-run
```

重新生成示例报告和预览图：

```bash
npm run demo:assets
```

## 贡献

欢迎贡献，但请保持这个项目的核心原则：

- 默认不依赖付费 AI API。
- 默认不把仓库数据发送到第三方模型服务。
- 规则要可解释。
- 输出要适合维护者直接使用。
- 新行为需要测试覆盖。

更多说明见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 安全

如果你发现敏感安全问题，请不要直接开公开 issue。请参考 [SECURITY.md](SECURITY.md)。

## License

MIT
