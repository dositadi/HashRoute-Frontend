# HashRoute Frontend

Web app for HashRoute, a URL shortener. React 19 + TypeScript + Vite,
organised with domain-driven design (layers and import rules: [`apps/web/src/modules/README.md`](apps/web/src/modules/README.md)).

## Setup

```sh
nvm use                      # Node 26 (.nvmrc)
npm install
cp apps/web/.env.example apps/web/.env   # point VITE_API_URL at your HashRoute API
npm run dev                  # http://localhost:5173
```

The API must allow this origin: add `http://localhost:5173` to HashRoute's `ALLOW_ORIGINS` and restart it.

**Font.** Nohemi's license says "Please Do Not Redistribute", so it isn't in the repo. Download it from
Gumroad (`rajputrajesh-448.gumroad.com/l/NOHEMI9`) and put `Nohemi-VF.woff2` in `apps/web/public/fonts/`.
Without it the app falls back to the system sans.

## Scripts

| Command             | What it does                                                                     |
| ------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`       | Vite dev server                                                                  |
| `npm run build`     | Production build of the web app                                                  |
| `npm run typecheck` | `tsc` in every workspace                                                         |
| `npm run lint`      | Biome: lint, format check, and DDD layer boundaries                              |
| `npm run format`    | Biome: apply fixes                                                               |
| `npm test`          | Vitest across all workspaces                                                     |
| `npm run e2e`       | Playwright (first run: `npx playwright install chromium`; needs the API running) |

## Layout

```
packages/api     @hashroute/api: framework-free HTTP SDK
apps/web/src
  app/           composition root (wiring)
  routes/        TanStack Router file routes
  modules/       bounded contexts: auth, links (domain / application / infrastructure / presentation)
  shared/        kernel, design system (ui), helpers (lib), styles (tokens)
```
