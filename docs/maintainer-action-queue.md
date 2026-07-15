# Maintainer Action Queue

The maintainer action queue turns analysis into concrete next steps.

Many automation tools stop at labels or risk scores. That still leaves the maintainer with the hard work of deciding what to say, what to ask for, and what to handle first. The action queue is designed to reduce that decision load.

## What It Produces

Each queue item includes:

- `target`: repository, issue number, or pull request number.
- `severity`: urgent, high, medium, normal, or low.
- `reason`: why the item needs attention.
- `nextStep`: what the maintainer should do next.
- `replyTemplate`: a short response the maintainer can copy, edit, and post.

## Current Rules

- Possible security issues are urgent and suggest moving sensitive details to a private channel.
- Bug reports ask for reproduction steps, expected behavior, actual behavior, version, OS, and logs.
- Feature requests ask for maintainer workflow, user benefit, and contributor/testing support.
- Medium/high-risk pull requests ask for CI, tests, and review of risk reasons.
- Missing readiness files become repository-level actions.

## Why This Helps

The queue helps maintainers who are overloaded, new to open-source maintenance, or trying to keep a small project responsive. It provides a first draft for the next action without requiring an AI provider or external service.

Future versions can export queue items to PR comments, issue comments, GitHub Projects, SARIF, or AI-assisted summaries.

