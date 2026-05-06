---
name: lint-fix
description: Run linting and type checking, then automatically fix all reported errors.
user-invocable: true
---

# Lint & Fix

Run the project's full lint pipeline and fix all reported errors.

## Steps

1. Run `pnpm run lint` (which executes `biome check` and `tsc --noEmit`)
2. Analyze all reported errors and warnings
3. Fix each issue in the source code
4. Re-run `pnpm run lint` to verify all issues are resolved
5. Repeat until the output is clean

## Rules

- Never suppress or ignore errors with comments (e.g. `// biome-ignore`, `// @ts-ignore`) unless there is no other way to fix the issue
- Always fix the root cause of the error
- If a fix requires changes in multiple files, apply all changes before re-running lint
- Run `pnpm run check:write` first to auto-fix formatting and safe lint fixes, then run `pnpm run lint` for remaining issues
