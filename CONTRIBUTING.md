# Contributing

Thanks for helping improve OSS Maintainer Copilot.

## Development Setup

```bash
npm install
npm test
npm run check
```

## Contribution Guidelines

- Keep the CLI useful without paid APIs or hosted services.
- Add tests before changing analyzer, renderer, GitHub client, or CLI behavior.
- Keep rules explainable. A maintainer should understand why a PR or issue was flagged.
- Prefer deterministic output so reports can be compared in CI.
- Avoid adding runtime dependencies unless the benefit is clear and documented.

## Pull Request Checklist

- Tests cover the behavior change.
- `npm test` passes.
- `npm run check` passes.
- README or examples are updated when CLI behavior changes.

