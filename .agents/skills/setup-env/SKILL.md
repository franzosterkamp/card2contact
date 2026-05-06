---
name: setup-env
description: Push environment variables from .env.preview, .env.production, .env.github to Vercel and GitHub Actions.
user-invocable: true
---

# Setup Environment Variables

Read values from the env template files and push them to Vercel and GitHub.

## Prerequisites

- `vercel` CLI installed and linked (`vercel link`)
- `gh` CLI installed and authenticated (`gh auth status`)
- Env files filled with actual values: `.env.preview`, `.env.production`, `.env.github`

## Steps

### 1. Verify CLI Access

Run these checks first — abort if either fails:

```bash
vercel whoami
gh auth status
```

### 2. Check Env Files Have Values

Read `.env.production`, `.env.preview`, and `.env.github`. Parse each file for `KEY="value"` pairs (ignore comments and blank lines).

If any variable has an empty value (`""`), stop and tell the user which file and variable needs to be filled in first. Do NOT proceed with empty values.

### 3. Set Vercel Environment Variables

Parse `.env.production` and `.env.preview` and push each variable:

```bash
# Production — for each KEY=VALUE in .env.production
echo "value" | vercel env add VAR_NAME production

# Preview — for each KEY=VALUE in .env.preview
echo "value" | vercel env add VAR_NAME preview
```

- If a variable already exists, use `vercel env rm VAR_NAME production -y` first, then re-add
- `BETTER_AUTH_URL` is NOT set on Vercel — it auto-derives from `VERCEL_URL`. Skip it.
- Use `--sensitive` flag for: `BETTER_AUTH_SECRET`, `DATABASE_POSTGRES_PRISMA_URL`, `RESEND_API_KEY`

### 4. Set GitHub Repository Secrets

Parse `.env.github` and push each variable as a repository secret:

```bash
gh secret set VAR_NAME --body "value"
```

### 5. Verify

After setting all variables, run:

```bash
vercel env ls
gh secret list
```

Present the results to the user for confirmation.

## Rules

- Never log or display secret values in output — only show variable names and status (set/skipped/error)
- Read values directly from the env files — do not ask the user for values
- If a value is empty, abort and tell the user to fill it in the env file first
- Skip `BETTER_AUTH_URL` for Vercel (auto-derived from `VERCEL_URL`)
