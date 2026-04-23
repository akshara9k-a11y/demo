# Assan

AI-powered scheme finder web app that helps users discover government schemes, grants, scholarships, subsidies, and benefit programs they qualify for based on a short profile (country, age, occupation, income, education, situation).

## Architecture

pnpm monorepo with:
- **artifacts/assan** — React + Vite frontend (wouter, React Query, Tailwind, shadcn/ui). Served at `/`.
- **artifacts/api-server** — Express + Drizzle backend at `/api/*`.
- **lib/api-spec** — OpenAPI source of truth (`openapi.yaml`) → orval codegen.
- **lib/api-client-react**, **lib/api-zod** — generated typed client + zod schemas.
- **lib/db** — Drizzle Postgres schema; `searchesTable` and `schemesTable` (cascade delete).
- **lib/integrations-anthropic-ai** — Anthropic SDK via Replit AI proxy (no user API key needed). Uses `claude-sonnet-4-6`.

## Endpoints

- `POST /api/searches` — create profile → AI returns matched schemes
- `GET /api/searches` — list past searches
- `GET /api/searches/:id` — full search with schemes
- `DELETE /api/searches/:id` — remove search
- `GET /api/stats` — totals for landing page
- `GET /api/popular-categories` — aggregated category counts

## Frontend routes

- `/` — landing with hero, stats, popular categories, recent searches
- `/find` — multi-step profile form (react-hook-form + zod)
- `/searches` — history with delete confirmation
- `/searches/:id` — AI summary + accordion of matched schemes (score, eligibility, benefits, how to apply)

## Conventions / gotchas

- OpenAPI body schema names must NOT collide with operation-derived names (orval generates `<Operation>Body`). Used `CreateSearchRequest` instead of `CreateSearchBody`.
- All YAML descriptions starting with quotes must be single-quoted strings.
- After modifying openapi.yaml or lib code, run `pnpm run typecheck:libs` to emit composite `.d.ts` files before typechecking artifacts.
