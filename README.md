# Agentic Starter

Full-stack starter template for building modern web applications with Next.js, tRPC, Prisma, and Better Auth.

## Tech Stack

### Framework & Runtime

| Technology | Description | Documentation |
|------------|-------------|---------------|
| [Next.js 16](https://nextjs.org) | React framework with App Router & Turbopack | [Docs](https://nextjs.org/docs) |
| [React 19](https://react.dev) | UI library with Server Components | [Docs](https://react.dev/reference/react) |
| [TypeScript](https://www.typescriptlang.org) | Type-safe JavaScript | [Docs](https://www.typescriptlang.org/docs) |

### Backend & Data

| Technology | Description | Documentation |
|------------|-------------|---------------|
| [tRPC 11](https://trpc.io) | End-to-end typesafe APIs | [Docs](https://trpc.io/docs) |
| [Prisma 7](https://www.prisma.io) | Type-safe ORM for PostgreSQL | [Docs](https://www.prisma.io/docs) |
| [PostgreSQL](https://www.postgresql.org) | Relational database | [Docs](https://www.postgresql.org/docs) |
| [Zod](https://zod.dev) | Schema validation | [Docs](https://zod.dev) |

### Authentication

| Technology | Description | Documentation |
|------------|-------------|---------------|
| [Better Auth](https://better-auth.com) | Authentication with email/password, magic link, SSO | [Docs](https://better-auth.com/docs) |

### Styling & UI

| Technology | Description | Documentation |
|------------|-------------|---------------|
| [Tailwind CSS 4](https://tailwindcss.com) | Utility-first CSS framework | [Docs](https://tailwindcss.com/docs) |
| [shadcn/ui](https://ui.shadcn.com) | Radix UI + Tailwind components | [Docs](https://ui.shadcn.com/docs) |
| [Framer Motion](https://www.framer.com/motion) | Animation library | [Docs](https://www.framer.com/motion) |

### Data Fetching

| Technology | Description | Documentation |
|------------|-------------|---------------|
| [TanStack Query](https://tanstack.com/query) | Async state management | [Docs](https://tanstack.com/query/latest/docs) |
| [nuqs](https://nuqs.47ng.com) | Type-safe URL search params | [Docs](https://nuqs.47ng.com) |

### Development Tools

| Technology | Description | Documentation |
|------------|-------------|---------------|
| [Biome](https://biomejs.dev) | Fast linter & formatter | [Docs](https://biomejs.dev/docs) |
| [Vitest](https://vitest.dev) | Unit testing framework | [Docs](https://vitest.dev/guide) |

## Getting Started

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env

# Push database schema and seed
pnpm db:setup

# Start development server
pnpm dev
```

The dev server runs at [http://localhost:3003](http://localhost:3003) with Turbopack.

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start development server with Turbopack |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm preview` | Build + start production server |
| `pnpm test` | Run tests in watch mode |
| `pnpm test:run` | Run tests once |
| `pnpm typecheck` | Type check with TypeScript |
| `pnpm check` | Lint & format check with Biome |
| `pnpm check:write` | Auto-fix linting issues |
| `pnpm db:push` | Push schema to database |
| `pnpm db:seed` | Seed database |
| `pnpm db:setup` | Generate + push + seed (full reset) |
| `pnpm db:studio` | Open Prisma Studio |

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/auth/        # Auth routes (login, magic link)
│   ├── (app)/              # Protected app routes
│   │   ├── dashboard/      # Dashboard page
│   │   └── users/          # User management
│   ├── _components/        # Shared page components
│   ├── api/                # API routes (auth, tRPC)
│   └── layout.tsx          # Root layout
├── components/ui/          # shadcn/ui components
├── lib/                    # Auth, email, utilities
├── server/                 # tRPC routers, database
├── trpc/                   # tRPC client & server helpers
├── hooks/                  # Custom React hooks
├── test/                   # Test setup and mocks
└── styles/                 # Global styles
```

## License

MIT
