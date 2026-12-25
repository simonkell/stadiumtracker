# AGENTS.md

## Project overview

**Stadiumtracker** is a Next.js 16 (App Router) application built with TypeScript, Prisma/SQLite for data persistence, and Tailwind CSS for styling. The project includes Docker support for deployment and uses GitHub Actions for CI/CD. The default branch is `main`.

## Commands

### Development

```bash
# Start the dev server
npm run dev

# Build for production
npm run build

# Start the production server
npm run start
```

### Linting

```bash
# Run ESLint
npm run lint
```

### Testing

```bash
# Run unit tests with Vitest
npm test
```

The project uses Vitest as the unit test runner. Test files are located in `src/lib/` with the `.test.ts` suffix.

### Database (Prisma)

```bash
# Push schema changes to the dev database (dangerous - see Guardrails)
npm run db:push

# Initialize/reset the dev database (destructive)
npm run db:init

# Create and apply new migrations
npm run db:migrate

# Seed the database with initial data
npm run db:seed

# Setup: init + seed (for fresh dev environment)
npm run db:setup
```

**Important:** `npm run db:init` recreates the database from scratch. Never run this against anything other than a local development environment.

### Build

```bash
# Build the Next.js application (production)
npm run build

# Build and run via Docker
# See docker-compose.yml for deployment configuration
```

## Project structure

```
.
├── src/
│   ├── lib/              # Utility modules
│   │   ├── auth.ts       # Authentication helpers
│   │   ├── dashboard.ts  # Dashboard data fetching
│   │   ├── geocoding.ts  # Geocoding utilities
│   │   ├── prisma.ts     # Prisma client setup
│   │   ├── utils.ts      # General utilities
│   │   ├── visits.ts     # Visit tracking logic
│   │   └── wikipedia-import.ts  # Wikipedia data import
│   ├── __mocks__/        # Vitest mocks (e.g., prisma)
│   └── app/              # Next.js App Router files
│       ├── actions.ts    # Server actions
│       ├── api/          # API route handlers
│       ├── layout.tsx    # Root layout
│       ├── page.tsx      # Home page
│       └── globals.css   # Global styles
├── scripts/              # Database scripts
│   ├── init-db.sh        # Database init script
│   ├── init-db.sql       # Database schema
│   ├── seed-db.sh        # Seed script
│   ├── seed-db.sql       # Seed data
│   └── postinstall-prisma.mjs  # Postinstall hook
├── .github/
│   └── workflows/        # CI/CD workflows
├── .env.example          # Example environment variables (copy to .env for local dev)
├── vitest.config.ts      # Vitest configuration
├── vitest.setup.ts       # Vitest setup file
├── Dockerfile            # Multi-stage Docker build
├── docker-compose.yml    # Docker Compose configuration
├── package.json          # Dependencies and scripts
└── tsconfig.json         # TypeScript configuration
```

## Coding standards

- **Language**: All code, commits, pull requests, and technical notes must be in English. Status summaries and decision cards to the user are in German.
- **Branching**: Never commit directly to `main`. Always create a `feat/...` or `fix/...` branch for changes.
- **Changes**: Keep changes minimal and focused. Ensure linting, type checking, and tests pass before finalizing changes.
- **Imports**: Place all imports at the top of the file unless there's a specific technical reason (circular imports, conditional imports).
- **Comments**: Add comments only for non-obvious invariants, workarounds, or subtle ordering/locking requirements. Avoid stating the obvious.
- **Style**: Follow the existing code style. The project uses ESLint (flat config) and TypeScript strict mode.

## Testing

The project uses Vitest as the unit test runner. Test files are located in `src/lib/` with the `.test.ts` suffix.

The automated checks are:
- `npm run lint` (ESLint)
- `npx tsc --noEmit` (TypeScript type checking)
- `npm test` (Vitest unit tests)

Before marking a task complete, verify all checks pass. If you encounter test failures after 3 fix attempts, stop and provide a summary of the root cause, failing checks, and what was tried.

## Guardrails

**Mandatory project rules:**

- **Before creating a new feat/fix branch**, sync local main: `git checkout main && git pull --ff-only`.
- **Never commit directly to `main`** — always create a `feat/...` or `fix/...` branch.
- **Keep changes minimal and covered by automated tests** — tests must be introduced first.
- **Lint, typecheck, and any test suite must pass** before a task is finished. After 3 failed fix attempts, stop and summarise root cause, failing checks, and what was tried.
- **When all checks pass**, push the branch and open a Pull Request via `gh pr create` (never merge into main directly).
- **Code, commits, PRs, and technical notes in English**; status summaries to the user in German.
- **Destructive command**: `npm run db:init` recreates the database — never run it against anything but local dev.

**Environment variables:**
- See `.env.example` for all required environment variables.
- Never commit `.env` files or actual secrets.
- Use `DATABASE_URL` for Prisma (SQLite: `file:./dev.db` for local dev).

**Code-specific guardrails (verified by file review):**

- `scripts/init-db.sh`: Uses `SQLITE_DB_PATH` environment variable, defaulting to `prisma/dev.db`. Confirmed destructive: replaces the database file.
- `scripts/seed-db.sh`: Seeds data into the database. No destructive behavior beyond data modification.
- No other functions in the codebase require explicit guardrails beyond the project-wide rules above.

**What to avoid:**
- Adding documentation files explaining changes to version control unless explicitly requested.
- Creating multiple versions of the same file with different suffixes.
- Committing `node_modules/`, `.env` files, build directories, or cache files.
- Creating a pull request or pushing without an approved user change.

## CI/CD

The project has two CI workflows:

1. **`.github/workflows/ci.yml`** - Runs on `push` to `main` and `pull_request`:
   - `lint`: ESLint for code quality checks
   - `typecheck`: TypeScript type checking with `tsc --noEmit`
   - `test`: Vitest unit tests
   - `build`: Next.js production build
   - Node.js version matches the Dockerfile (Node 22)
   - Uses npm caching for faster runs

2. **`.github/workflows/publish-ghcr.yml`** - Publishes Docker images to GitHub Container Registry on pushes to `main`.

Before merging, ensure all local checks pass: `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build`.

## Docker

The project uses a multi-stage Docker build (`Dockerfile`) and `docker-compose.yml` for local development. Key environment variables:

- `DATABASE_URL`: `file:/app/data/stadiumtracker.db`
- `SQLITE_DB_PATH`: `/app/data/stadiumtracker.db`

Volumes persist data in the `stadiumtracker_data` volume.
