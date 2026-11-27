# HashRoute Web: Build Rules

> Rules for any agent or person building the HashRoute web app. `CLAUDE.md` imports this file.
> Source: the "Web Frontend Rules" note in the project's Obsidian vault, adapted 2026-11-25 to a
> domain-driven architecture (§2). Backend contract: HashRoute `README.md` → API reference.

**What we're building.** A link shortener people _enjoy_ using. Paste a long link, get a short one,
copy it, see it, retire it. The product is small, so the craft has to be visible in every detail:
type, spacing, color, and the few moments that move.

**The standard.** It should look like a studio designed it for this product alone. If a screen
could be swapped into any other SaaS app without anyone noticing, it isn't done.

---

## 0. Non-negotiables (read these if nothing else)

1. **DDD layers, enforced by lint** (§2). Domain and application are plain TypeScript. HTTP lives in
   `packages/api`, used only by infrastructure adapters. React never calls `fetch` directly.
2. **Every color, size, radius and font comes from a token.** No hex codes or magic numbers in components.
3. **Nohemi is the typeface.** The font files are never committed (license: "Please Do Not Redistribute").
4. **Motion only when it explains something** (§7). No decorative animation, ever.
5. **Accent colors carry meaning:** violet = action/brand, teal = active, coral = destructive/expired,
   amber = attention. Teal, coral and amber are **never text on light backgrounds** (they fail contrast, §5.3).
6. **Check versions before you add anything** (`npm view <pkg> version`) and read current docs.
   Never write library code from memory for Tailwind 4, React 19, TanStack Router or Zod 4.
7. **Don't invent endpoints.** If the UI needs something the API lacks, stop and propose a backend change (§3.4).
8. **Done means:** typecheck, lint, unit tests and e2e pass; keyboard and screen reader paths work;
   light and dark both checked; 360px and 1440px widths both checked.

---

## 1. Stack (verified 2026-11-25)

The versions are a _floor_, not a pin. Before adding or upgrading, run `npm view <pkg> version` and use
the latest stable major. Use the Context7 MCP (or the official docs) for current APIs.

| Concern                | Choice                                                                                                                              | Version    | Why this, not the alternative                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------- |
| Runtime                | Node (nvm)                                                                                                                          | 26.13      | Already installed; Vite 8 needs ≥ 20.19                                                            |
| Build / dev server     | Vite                                                                                                                                | 8.3        | Rolldown-based, fastest feedback loop                                                              |
| UI library             | React                                                                                                                               | 19.3       | Actions, `use`, ref as a prop. **Don't write `forwardRef`.**                                       |
| Compiler               | React Compiler (`babel-plugin-react-compiler`) via `reactCompilerPreset()` from `@vitejs/plugin-react` 6 + `@rolldown/plugin-babel` | 1.0        | Automatic memoization: **don't hand-write `useMemo`/`useCallback`** unless profiling proves a need |
| Language               | TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`)                             | 7.0        | The native compiler; typecheck is fast enough to run on every save                                 |
| Routing                | TanStack Router (file-based, `@tanstack/router-plugin`)                                                                             | 1.170      | Fully typed params and search params; loaders integrate with Query                                 |
| Server state           | TanStack Query                                                                                                                      | 5.108      | Caching, retries, optimistic updates. **No server data in component state or stores.**             |
| Client state           | React state + context; Zustand 5 only if truly global UI state appears                                                              | 5.1        | Most "global state" is server state, and that lives in Query                                       |
| Forms                  | React Hook Form + Zod 4 (`@hookform/resolvers`)                                                                                     | 7.92 / 4.6 | Schemas mirror the backend rules (§3.3)                                                            |
| Styling                | Tailwind CSS 4 (`@tailwindcss/vite`), CSS-first `@theme`                                                                            | 4.3        | Tokens live in CSS. **There is no `tailwind.config.js` in v4.**                                    |
| Class utilities        | `clsx` + `tailwind-merge`, `class-variance-authority` for variants                                                                  | —          | Variants are declared once per component                                                           |
| Accessible primitives  | `radix-ui` (unstyled)                                                                                                               | 1.8        | Dialog, Popover, Tabs, Tooltip, DropdownMenu. **Styled by us**, never a pre-styled kit             |
| Icons                  | Phosphor (`@phosphor-icons/react`), weight `regular`/`bold`                                                                         | 2.1        | Warmer geometry than Lucide, and avoids the default shadcn look                                    |
| Motion                 | `motion` (Motion for React)                                                                                                         | 14.14      | Only the moments in §7. CSS transitions for hover/focus                                            |
| Toasts                 | `sonner`, restyled with our tokens                                                                                                  | 2.0        | Only for confirmations that leave the screen (§6.8)                                                |
| Short-code font        | JetBrains Mono Variable (`@fontsource-variable/jetbrains-mono`)                                                                     | 5.3        | Codes are case-sensitive base62: `l`/`I`/`1` and `O`/`0` must be distinguishable                   |
| Lint + format          | Biome                                                                                                                               | 2.6        | One fast tool; also enforces import boundaries (§2.3)                                              |
| Unit / component tests | Vitest + Testing Library                                                                                                            | 5.1 / 16.3 | —                                                                                                  |
| API mocking            | MSW                                                                                                                                 | 3.0        | One set of handlers shared by tests, dev and Storybook-style previews                              |
| End-to-end             | Playwright                                                                                                                          | 1.65       | Runs against the real backend in Docker                                                            |
| Package manager        | npm workspaces                                                                                                                      | 11.20      | Already installed                                                                                  |

**Don't use:** axios (native `fetch` is enough), Redux, styled-components or CSS-in-JS, Material UI,
Chakra, the stock shadcn/ui look, Inter, Lucide, Framer-era `framer-motion` imports (use `motion/react`),
`moment`, `lodash` (write the 3 lines), `useEffect` to fetch data.

---

## 2. Architecture: domain-driven design

The frontend mirrors the backend's bounded contexts (`auth`, `routehasher` → here `auth`, `links`).
Each context is a **module** with four layers. Dependencies point **inward only**: presentation and
infrastructure depend on application, application depends on domain, domain depends on nothing.

### 2.1 Repository layout

```
HashRoute-Frontend/
├─ package.json                 # npm workspaces: ["packages/*", "apps/*"]
├─ biome.json                   # lint + format + the layer rules below (generated per folder)
├─ tsconfig.base.json           # strict TS shared by every workspace
├─ vitest.config.ts             # one `npm test` runs every workspace (projects)
├─ packages/
│  └─ api/                      # @hashroute/api: framework-free HTTP SDK (transport only, no domain logic)
│     ├─ src/ client.ts errors.ts types.ts token-store.ts index.ts
│     └─ test/
└─ apps/
   └─ web/
      ├─ public/fonts/          # Nohemi: GITIGNORED (§4.1)
      ├─ e2e/                   # Playwright
      └─ src/
         ├─ main.tsx
         ├─ app/                # COMPOSITION ROOT: env, QueryClient, router, wiring adapters into modules
         ├─ routes/             # TanStack file routes. Thin: URL → module screen, loaders, guards
         ├─ routeTree.gen.ts    # generated by the router plugin (committed, never edited)
         ├─ modules/            # BOUNDED CONTEXTS
         │  ├─ auth/            # identity: session, credentials, profile
         │  │  ├─ domain/       # entities, value objects, rules (Email, Password policy, Session)
         │  │  ├─ application/  # use cases + ports (AuthGateway, TokenVault interfaces)
         │  │  ├─ infrastructure/ # adapters: HttpAuthGateway (@hashroute/api), BrowserTokenVault (storage)
         │  │  ├─ presentation/ # React: screens, components, hooks (TanStack Query, forms)
         │  │  └─ index.ts      # the module's PUBLIC surface; the only path other code may import
         │  ├─ links/           # short links: Link, ShortCode, LongUrl, LinkStatus
         │  │  └─ (same four layers + index.ts)
         │  └─ home/            # the landing page (presentation only; uses links' public LongUrl rule + LinkTicket)
         └─ shared/
            ├─ kernel/          # shared kernel: Result, Brand. Plain TS, imported by any domain
            ├─ ui/              # design system: primitives + patterns. Knows nothing about links or users
            ├─ lib/             # tiny pure helpers (cn, formatDate, middleTruncate)
            ├─ styles/          # tokens.css (only place colors exist), theme.css (Tailwind @theme), base.css
            └─ test/            # (src/test) Vitest setup
```

### 2.2 The layers

| Layer                     | Owns                                                                                                                                                                                            | May import                                                                  | Must never                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `domain`                  | Entities (`Link`), value objects (`ShortCode`, `LongUrl`, `Email`), invariants, pure rules (e.g. "a URL must be http/https with a host"). Returns `Result`, doesn't throw for expected failures | `@/shared/kernel`, `zod`                                                    | React, any UI or data library, `@hashroute/api`, `fetch`, storage, `window`/`document`, other layers |
| `application`             | Use cases (`shortenLink`, `listLinks`, `deactivateLink`, `signIn`), **ports** (interfaces such as `LinkRepository`, `AuthGateway`, `TokenVault`)                                                | its own `domain`, `@/shared/kernel`                                         | React, `@hashroute/api`, `fetch`, storage, infrastructure, presentation                              |
| `infrastructure`          | **Adapters** that implement ports: HTTP via `@hashroute/api`, browser storage. Maps wire DTOs (`snake_case`, strings) → domain objects and `ApiError` → domain errors                           | `domain`, `application`, `@hashroute/api` (public entry only), browser APIs | React, presentation, raw `fetch`                                                                     |
| `presentation`            | Screens, components, hooks. TanStack Query wraps **use cases** (query keys, `queryOptions`, mutations live here in `presentation/queries.ts`). Forms (RHF + Zod) reuse domain rules             | `application`, `domain`, `@/shared/ui`, `@/shared/lib`, React libs          | `@hashroute/api`, infrastructure, `fetch`, storage                                                   |
| `app/` (composition root) | Builds the API client and adapters and hands them to each module (via the module's provider/factory)                                                                                            | everything, through module public `index.ts`                                | business logic                                                                                       |
| `routes/`                 | URL → screen, loaders (`ensureQueryData`), auth guards                                                                                                                                          | module public `index.ts`, `app/`                                            | `@hashroute/api`, markup beyond layout                                                               |
| `shared/ui`, `shared/lib` | How things look                                                                                                                                                                                 | `shared/lib`, `shared/styles`                                               | modules, `app/`, routes, the SDK, TanStack Query                                                     |

**Cross-module rule:** code outside a module imports it only through `@/modules/<name>` (its `index.ts`).
Deep imports such as `@/modules/auth/domain/session` fail lint. Inside a module, use relative imports.

**Why ports?** Presentation calls `deactivateLink(id)`, never "POST /links/{id}/deactivate". Swapping
HTTP for MSW in tests, or the token storage strategy (§3.4), changes one adapter and nothing else.

**Mapping is the infrastructure's job.** The wire `Link` from `@hashroute/api` (snake_case, RFC 3339
strings) is not the domain `Link` (camelCase, `Date`, value objects). The adapter converts both ways.
Domain code never sees a DTO.

### 2.3 Enforced, not hoped for

`biome.json` has one override per layer (`noRestrictedImports` + `noRestrictedGlobals`). Verified
2026-11-25 with probe files: React/SDK/infrastructure imports from `domain`, SDK/infrastructure/deep
imports from `presentation`, module/Query imports from `shared/ui`, React from `packages/api`, and
`fetch`/`localStorage` in pure layers all fail lint. Application importing its own domain passes.

When you add a layer folder or a module, check that `biome.json` globs (`modules/*/<layer>/**`) still
cover it. Overrides **replace** each other's options for the same rule, so each folder must match exactly one override.

---

## 3. The API package (`@hashroute/api`)

### 3.1 Contract

HashRoute answers with one envelope:

```ts
// success                          // error
{ "data": T }                       { "error": { "code": ErrorCode, "message": string,
                                                 "details"?: Record<string, string[]> } }
```

`204 No Content` has **no body**: never call `res.json()` on it. Dates are RFC 3339 strings.

The client **unwraps** `data` and **throws** `ApiError` (with `status`, `code`, `message`, `details`).
Callers get plain values or a typed error, never a `Response`.

```ts
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details?: Record<string, string[]>,
  ) {
    super(message);
  }
}
```

A network failure (no response) becomes `ApiError(0, "network_error", ...)`. That's a client-only
code; add it to the union.

### 3.2 Endpoints: the complete list

Base URL from `import.meta.env.VITE_API_URL` (default `http://localhost:8080`). Validate it with Zod at startup.

| SDK function           | Method & path                         | Auth                                | Request                     | Returns                                                            |
| ---------------------- | ------------------------------------- | ----------------------------------- | --------------------------- | ------------------------------------------------------------------ |
| `health()`             | `GET /`                               | –                                   | –                           | `{ status: "ok" }`                                                 |
| `auth.register(p)`     | `POST /tiny/v1/auth/register`         | –                                   | `{ name, email, password }` | `{ id, created_at }` (201)                                         |
| `auth.login(p)`        | `POST /tiny/v1/auth/login`            | –                                   | `{ email, password }`       | `Token`                                                            |
| `auth.refresh(rt)`     | `POST /tiny/v1/auth/rotate-refresh`   | header `X-Refresh: <refresh_token>` | –                           | `Token`                                                            |
| `auth.me()`            | `GET /tiny/v1/auth/me`                | Bearer                              | –                           | `Profile`                                                          |
| `links.create(url)`    | `POST /tiny/v1/links`                 | Bearer                              | `{ url }`                   | `Link` (201)                                                       |
| `links.list()`         | `GET /tiny/v1/links`                  | Bearer                              | –                           | `Link[]`, newest first                                             |
| `links.get(id)`        | `GET /tiny/v1/links/{id}`             | Bearer                              | –                           | `Link`                                                             |
| `links.deactivate(id)` | `POST /tiny/v1/links/{id}/deactivate` | Bearer                              | –                           | `void` (204)                                                       |
| _(not called)_         | `GET /{code}`                         | –                                   | –                           | 307 redirect. The app only **displays and opens** `link.short_url` |

```ts
type Token = { access_token: string; refresh_token: string; expires_at: string };
type Profile = { id: string; name: string; email: string; created_at: string };
type Link = {
  id: string;
  short_code: string;
  short_url: string;
  original_url: string;
  status: "active" | "expired";
  created_at: string;
  expires_at: string | null;
};
type ErrorCode =
  | "validation_failed"
  | "invalid_body"
  | "unsupported_media_type"
  | "invalid_credentials"
  | "email_taken"
  | "missing_token"
  | "invalid_token"
  | "token_expired"
  | "invalid_url"
  | "invalid_id"
  | "invalid_status"
  | "not_found"
  | "method_not_allowed"
  | "timeout"
  | "service_unavailable"
  | "internal_error"
  | "network_error"; // client-only
```

Every POST with a body sends `Content-Type: application/json` (otherwise 415).

### 3.3 Mirror the backend's validation (Zod; rules live in each module's `domain/`, forms reuse them)

Client validation is for speed and kindness. The server is still the authority, so always render
server `details` too.

| Field               | Rule (same as the backend)                                | Message to show                                                          |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| name                | 3–20 characters                                           | "Use 3 to 20 characters."                                                |
| email               | valid email                                               | "That doesn't look like an email."                                       |
| password (register) | ≥ 8 chars, a lowercase, an uppercase, and one of `$ # &`  | Show the rules as a live checklist under the field, not as an error wall |
| password (login)    | non-empty                                                 | "Enter your password."                                                   |
| url                 | `http`/`https`, has a host, no `user:pass@`, ≤ 2048 chars | "Paste a full link starting with https://"                               |

On `422 validation_failed`, map `details[field][0]` onto that field with `setError`. On
`invalid_credentials`, show one message above the form ("Email or password is wrong"). Never say
which of the two was wrong.

### 3.4 Tokens and refresh

- `TokenStore` interface in the SDK: `get(): Token | null`, `set(t: Token)`, `clear()`. The **app**
  decides where tokens live (`modules/auth/infrastructure/browser-token-vault.ts`).
- **Storage decision (v1):** access token in memory only. The refresh token is persisted so a reload keeps
  you signed in: "Keep me signed in" on → `localStorage`; off (the default) → `sessionStorage`, gone when
  the tab closes. Implemented in `modules/auth/infrastructure/browser-session-store.ts`. Trade-off: any injected script can read it. That's why there's a strict CSP,
  no `dangerouslySetInnerHTML`, and no third-party scripts. **Before a public launch**, the backend
  should move the refresh token to an `HttpOnly; Secure; SameSite=Strict` cookie (open backend item).
- **Refresh flow, inside the client:**
  1. A request gets `401` with code `token_expired`, **or** `expires_at` is less than 30 s away before sending.
  2. Call `auth.refresh` once. **Single-flight:** concurrent requests await the same promise.
  3. On success, store the new tokens and replay the original request **once**.
  4. On any other 401, or if refresh fails: `tokens.clear()` and emit `onSessionExpired`. The app
     routes to `/login?next=<current path>` with the message "Your session ended. Sign in again."
- Logout is **client-only** (no endpoint): clear tokens, `queryClient.clear()`, go to `/`.

### 3.5 Gaps the UI must not paper over

These are not in the API today. Don't fake them in the client, and don't invent endpoints. Propose a backend change instead.

- **Deactivated links disappear.** `list` and `get` only return unexpired links, so there's no "Expired"
  tab and no undo. Treat deactivate as **permanent**, behind a confirm dialog.
- No server-side logout or token revocation, no click analytics, no edit or delete, no pagination, no
  custom aliases, no expiry date on create.
- If a design needs one of these, mark it in the design as "needs API", file it in the HashRoute open
  items, and build the rest.

### 3.6 Data layer (TanStack Query, in each module's `presentation/queries.ts`)

- Query hooks wrap **application use cases**, not SDK calls. The use cases receive their adapters from the composition root.
- Query keys: `['me']`, `['links']`, `['links', id]`. Export `queryOptions` objects and use them in
  route loaders (`ensureQueryData`) **and** components (`useSuspenseQuery`).
- `createLink`: on success, `setQueryData(['links'], old => [link, ...old])`. No optimistic insert,
  because the short code comes from the server.
- `deactivateLink`: optimistic removal from `['links']`, rollback on error, `invalidateQueries` on settle.
- Retries: never retry 4xx; retry `network_error`/`timeout`/`service_unavailable` twice with backoff.
- `staleTime`: links 30 s, me 5 min.

---

## 4. Typography

### 4.1 Nohemi: source and license

- **Designer:** Rajesh Rajput (New Delhi). Published 12 April 2023.
  Behance: `behance.net/gallery/168183377/NOHEMI-Typeface-Free-Variable-9-Styles`.
- **Download:** Gumroad `rajputrajesh-448.gumroad.com/l/NOHEMI9` (free, or pay what you want; please support the designer).
- **License as stated there:** "available for both commercial and personal projects" ·
  "**Please Do Not Redistribute**". Formats: TTF, OTF, WOFF, WOFF2 and Variable.
- **What that means for us:**
  - Serving the font on our own site is _use_.
  - Committing the files to a public GitHub repo is _redistribution_, and HashRoute's repo is public.
  - So `apps/web/public/fonts/` is in `.gitignore`.
  - The README says: "download Nohemi from Gumroad, put `Nohemi-VF.woff2` (+ static WOFF2s) in `apps/web/public/fonts/`".
  - CI gets the fonts from a private source (a secret URL or private bucket), never from the repo.
- **Weights:** nine styles. Confirm the exact names in the downloaded files. Expect Thin 100 → Black 900.

### 4.2 Loading

```css
/* shared/styles/fonts.css */
@font-face {
  font-family: "Nohemi";
  src: url("/fonts/Nohemi-VF.woff2") format("woff2-variations");
  font-weight: 100 900;
  font-display: swap;
}
```

Preload the variable WOFF2 in `index.html` (`<link rel="preload" as="font" type="font/woff2" crossorigin>`).
Fallback stack: `"Nohemi", ui-sans-serif, system-ui, sans-serif`. If the variable file misbehaves in a
browser, fall back to static WOFF2 files at 400/500/600.

### 4.3 Scale (fluid, 1rem = 16px)

| Token     | Size                                   | Weight | Line height | Tracking          | Use                                     |
| --------- | -------------------------------------- | ------ | ----------- | ----------------- | --------------------------------------- |
| `display` | `clamp(2.75rem, 1.9rem + 3.6vw, 5rem)` | 500    | 1.0         | -0.035em          | Landing hero only                       |
| `h1`      | `clamp(2rem, 1.6rem + 1.6vw, 2.75rem)` | 500    | 1.08        | -0.025em          | Page titles                             |
| `h2`      | 1.75rem                                | 500    | 1.15        | -0.02em           | Section titles                          |
| `h3`      | 1.25rem                                | 600    | 1.25        | -0.01em           | Card titles                             |
| `body-lg` | 1.125rem                               | 400    | 1.5         | 0                 | Lead text (Ecto's most used size: 18px) |
| `body`    | 1rem                                   | 400    | 1.55        | 0                 | Default                                 |
| `label`   | 0.9375rem                              | 500    | 1.3         | 0                 | Buttons, inputs, tabs                   |
| `small`   | 0.875rem                               | 400    | 1.45        | 0                 | Meta, helper text                       |
| `micro`   | 0.75rem                                | 600    | 1.3         | 0.06em, uppercase | Status tags, overlines. Use sparingly   |
| `code`    | 0.9375–1.5rem                          | 500    | 1.2         | 0                 | JetBrains Mono, **short codes only**    |
| `numeral` | `clamp(2.5rem, 2rem + 2vw, 3.5rem)`    | 400    | 1           | -0.03em           | Stats (§6.6)                            |

Rules:

- Headlines are short, left-aligned and sentence case.
- At most **two weights per screen** besides numerals.
- Measure 60–72ch for paragraphs.
- No all-caps headlines. No centered body text longer than two lines.

---

## 5. Color

### 5.1 Where it comes from

Extracted on 2026-11-25 from Ecto's production stylesheet (`ecto-jobs.webflow…min.css`). Ecto
defines named tokens: four product colors, each with light/semi/dark tints, on a near-white canvas.
Measured usage: violet 34× (+18× dark), ink 38×, description gray 16×, canvas 15×. Violet is the
brand; the others are supporting accents. We keep Ecto's exact values and give each accent **one
meaning** in HashRoute.

### 5.2 Light theme (default)

| Token        | Hex                    | Ecto source                      | Role                                                               |
| ------------ | ---------------------- | -------------------------------- | ------------------------------------------------------------------ |
| `canvas`     | `#FAFAFA`              | `--bg-1`                         | Page background                                                    |
| `sunken`     | `#EDEDED`              | `--bg-2`                         | Alternate sheet, input wells, segmented track                      |
| `surface`    | `#FFFFFF`              | `#fff`                           | Cards, dialogs, tickets                                            |
| `stroke`     | `#EAE7E7`              | `--stroke`                       | Dividers and card hairlines only (decorative, 1.18:1)              |
| `ink`        | `#0A0810`              | `#0a0810`                        | Text, 2px interactive outlines                                     |
| `ink-2`      | `#2A2A2F`              | `#2a2a2f`                        | Icon buttons, secondary strong text                                |
| `muted`      | `#4E4E4E`              | `--description`                  | Secondary text (7.97:1 on canvas)                                  |
| `violet-50`  | `#F2EDFA`              | `#f2edfa`                        | Soft panel tint                                                    |
| `violet-100` | `#ECE2FF`              | `--aqua-purple-light`            | Selected rows, chips, highlight wash                               |
| `violet-200` | `#E6DAFA`              | `#e6dafa`                        | Focus **halo** (never the only focus cue)                          |
| `violet-300` | `#B094FF`              | `--aqua-purple-semi-light`       | Decorative strokes, dark-mode text                                 |
| `violet-500` | `#6E56FF`              | `--aqua-purple`                  | **Primary**: buttons, links, active tab, focus ring                |
| `violet-600` | `#644AFF → #6952F3`    | `.btn` radial gradient           | Primary button fill (subtle radial, Ecto's exact gradient)         |
| `violet-700` | `#5028C0`              | `--aqua-purple-semi-dark`        | Hover/pressed primary; violet text on tints (7.02:1 on violet-100) |
| `violet-900` | `#4D3A70`              | `--aqua-purple-dark`             | Deep panel text                                                    |
| `teal-50`    | `#E0FAFA`              | `--poultry-green-light`          | Active status background                                           |
| `teal-200`   | `#BCF0F0`              | `--poultry-green-semi-dark`      | Teal panel highlight                                               |
| `teal-300`   | `#80E1D9`              | `--poultry-–-green-semi-light-2` | Dark-mode teal text                                                |
| `teal-500`   | `#06B1A0`              | `--poultry-green`                | **Active / success** fills and dots                                |
| `teal-800`   | `#43736B`              | `--poultry-green-dark`           | Teal text on teal-50 (4.93:1)                                      |
| `coral-50`   | `#FFE6DD`              | `--pork-red-light`               | Destructive background                                             |
| `coral-300`  | `#FFB0A3`              | `--pork-red-semi-light`          | Dark-mode coral text                                               |
| `coral-500`  | `#FF6E4F`              | `--pork-red`                     | **Destructive / expired** fills, ColorPanel                        |
| `coral-800`  | `#7A463B`              | `--pork-red-dark`                | Coral text on coral-50 (6.37:1)                                    |
| `amber-50`   | `#FEF0D7`              | `--feed-yellow-light`            | Attention background                                               |
| `amber-200`  | `#FEDE9B`              | `--feed-yellow-semi-dark`        | Highlight marker, dark-mode amber text                             |
| `amber-500`  | `#FCBB2F`              | `--feed-yellow`                  | **Attention / warning** fills                                      |
| `amber-800`  | `#7A4B3B`              | `--feed-yellow-dark`             | Amber text on amber-50 (6.44:1)                                    |
| `violet-tab` | `rgba(115,80,255,.10)` | `--aqua-–-tabs`                  | Segmented control track                                            |

### 5.3 Contrast rules (measured, WCAG 2.2)

| Pair                                                    | Ratio              | Verdict                                                                        |
| ------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------ |
| ink on canvas                                           | 19.07              | ✅                                                                             |
| muted on canvas / on sunken                             | 7.97 / 7.11        | ✅                                                                             |
| white on violet-500 / on gradient start / on violet-700 | 4.73 / 5.30 / 8.73 | ✅                                                                             |
| violet-500 text on canvas / on sunken                   | 4.53 / 4.04        | ✅ ≥ 16px on canvas and surface only; on sunken use violet-700                 |
| teal-500 / coral-500 / amber-500 **as text on white**   | 2.69 / 2.76 / 1.71 | ❌ **never**                                                                   |
| white on coral-500                                      | 2.76               | ❌ → **ink on coral-500** (7.20)                                               |
| ink on teal-500 / on amber-500                          | 7.40 / 11.65       | ✅                                                                             |
| Ecto's focus ring `#E6DAFA` against canvas              | ~1.2               | ❌ → we use a **2px violet-500 ring + violet-200 halo**                        |
| stroke on canvas                                        | 1.18               | decorative only; inputs and chips use **2px ink** borders (Ecto does this too) |

So for accents: **colored fill + ink text**, or **tint background + 800 text**. Never accent text on light.

### 5.4 Dark theme (derived, Ecto has none)

Built from Ecto's own ink `#0A0810` so it feels like the same family, not an inverted afterthought.
Respect `prefers-color-scheme`, with a manual toggle stored in `localStorage`.

| Token                                     | Hex                               | Notes                            |
| ----------------------------------------- | --------------------------------- | -------------------------------- |
| `canvas`                                  | `#0A0810`                         | Ecto ink                         |
| `sunken`                                  | `#07060B`                         |                                  |
| `surface`                                 | `#16131F`                         | Cards (muted text on it: 7.03:1) |
| `raised`                                  | `#1F1B2B`                         | Dialogs, popovers                |
| `stroke`                                  | `#2C2738`                         |                                  |
| `ink` (text)                              | `#F4F2F8`                         | 17.92:1                          |
| `muted`                                   | `#A19FAB`                         | 7.64:1                           |
| `violet-text`                             | `#B094FF`                         | 8.08:1                           |
| `teal-text` / `coral-text` / `amber-text` | `#80E1D9` / `#FFB0A3` / `#FEDE9B` | 12.97 / 11.36 / 15.29            |
| Primary button                            | `#6E56FF` + white                 | 4.73:1, same as light            |
| Interactive outline                       | `#F4F2F8` at 2px                  |                                  |
| `ink-2` (icon buttons)                    | `#D9D6E0`                         | 12.77 on surface                 |
| `selected` / `on-selected`                | `#231A45` / `#C9B8FF`             | 9.03                             |
| `focus-ring` / `focus-halo`               | `#B094FF` / `#3A2D6B`             | ring 7.43 on surface             |
| `active-bg` / `active-fg`                 | `#0D2A28` / `#80E1D9`             | 9.93                             |
| `danger-bg` / `danger-fg`                 | `#2E1610` / `#FFB0A3`             | 9.68                             |
| `attention-bg` / `attention-fg`           | `#2D2210` / `#FEDE9B`             | 11.97                            |

### 5.5 Implementation

`shared/styles/tokens.css` holds every raw value (light, `[data-theme="dark"]`, and a `prefers-color-scheme`
fallback). Illustration-only tokens (`art-violet`, `art-violet-deep`, `art-lavender`, `art-mist`, `art-ink`,
`art-paper`) exist for the EdgeCollage and follow the Cover's palette; never use them for UI meaning. `shared/styles/theme.css` maps them to Tailwind 4 utilities with `@theme inline` and removes
Tailwind's default palette (`--color-*: initial`), so `bg-blue-500` doesn't exist. Components use semantic
utilities (`bg-surface`, `text-muted`, `border-ink`), **never** raw palette steps for meaning
(`text-coral-800` only inside the `Status` component that owns that meaning).

---

## 6. Layout and signature patterns

### 6.1 Grid and spacing

- 4px base. Spacing tokens: 1, 2, 3, 4, 6, 8, 12, 16, 24, 32 (× 4px).
- Container max **1200px**. 12 columns on desktop, 4 on mobile. Gutters 24px desktop, 16px mobile.
- Breakpoints follow Ecto's: 480, 768, 992, 1280.
- Vertical rhythm: sections 96–128px apart on desktop, 64px on mobile. Generous space is part of the look.

### 6.2 Radius and borders

| Token               | Value                    | Use                              |
| ------------------- | ------------------------ | -------------------------------- |
| `r-control`         | 10px (≈ Ecto's `.625em`) | Buttons, inputs, chips           |
| `r-card`            | 16px                     | Cards, tickets                   |
| `r-panel`           | 24px                     | ColorPanels, dialogs             |
| `r-sheet`           | 40px                     | Page sheets (top corners only)   |
| `r-pill`            | 9999px                   | Status dots, toggles             |
| Border, interactive | 2px `ink`                | Secondary buttons, chips, inputs |
| Border, decorative  | 1px `stroke`             | Dividers, card hairlines         |

### 6.3 Elevation

Almost flat, like Ecto. `float: 0 4px 16px rgb(10 8 16 / .04)` is used only for cards floating over a
ColorPanel and for popovers. **One exception:** `shadow-card` (`0 12px 48px rgb(10 8 16 / .06)`, transparent in
dark mode) on the auth card, decided 2026-11-25. Depth otherwise comes from color steps
(canvas → surface → raised), never stacked shadows.

### 6.4 The patterns that make it ours

1. **Sheet stack.** Pages are vertical stacks of sheets (`canvas` → `sunken` → `canvas`), each with 40px
   top corners, overlapping the previous one by the radius. This is Ecto's strongest structural move.
   It replaces boxed sections and dividers.
2. **Highlight headline.** One or two words in a headline take a meaning color, e.g. "Long links.
   **Short** trips." Highlighted words use `violet-500` (large text only) or an `amber-200` marker
   underline behind ink text. Max one highlight per headline.
3. **ColorPanel with real UI.** Feature areas, empty states and auth screens show a big `r-panel` block
   in violet, coral or teal, with **real HashRoute components** floating on it: a LinkTicket, a status
   chip, a copy button. **No stock illustrations, no 3D blobs, no abstract gradients.** The product is the illustration.
4. **LinkTicket**, the hero object. Short code big in mono; `short_url` with a copy button; original URL
   middle-truncated (`example.com/very/…/page`) with its favicon (`https://icons.duckduckgo.com/ip3/<host>.ico`,
   lazy); created date; status chip. A 1px `stroke` hairline, and the status color appears only as a 3px
   left edge or a dot.
5. **Outlined chips.** 2px ink border, `r-control`, `label` type, optional Phosphor icon. Used for filters
   and quick actions (Ecto's "Pork / Poultry / Aqua" row).
6. **Segmented tabs.** Track `violet-tab`, active segment `surface` with violet-700 text. For views
   like "Newest / Oldest" on the dashboard.
7. **Stat numerals.** Large light-weight numbers with a small muted caption below ("12 / active links").
   Only with real numbers from the API; never placeholders.

### 6.5 Screens (v1)

| Route                 | Layout                                                                                                                                                                                 | Content                                                                                                                                                                                                                                                                                                |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/` | Sheet stack (built 2026-11-26, `modules/home`) | Header (Sign in + Create account; "Your links" when signed in). Hero 7/5: display headline with a violet highlight, a paste field checked with the links domain's `checkLongUrl` (logged out → `/register?url=`, the URL is carried through sign-in/register to `/app?url=`), and a violet ColorPanel with a live example LinkTicket (copy works). Then sheets: how it works (3 real steps), why it's safe (the real URL rule run on 4 samples: Accepted/Refused), call to action |
| `/register`, `/login` | **Centered card** (`max-w-auth`, `shadow-card`) on canvas with an **EdgeCollage** pinned to the page edges (decided 2026-11-25, inspiration: TidyCal login). Collage hidden below `lg` | Forms per §3.3; live password checklist; "Keep me signed in" (§3.4); "next" param honored through `safeRedirect` (same-origin paths only)                                                                                                                                                              |
| `/app`                | Top bar + sheet                                                                                                                                                                        | Stat numerals (total active); **CreateLinkBar** (big input + primary button, paste-detect); list of LinkTickets; EmptyState = ColorPanel with a sample ticket and one sentence                                                                                                                         |
| `/app/links/$id`      | Sheet                                                                                                                                                                                  | LinkTicket large; full original URL; "Open", "Copy", "Deactivate" (destructive, confirm dialog says it's permanent)                                                                                                                                                                                    |
| `/app/account`        | Sheet                                                                                                                                                                                  | Profile from `me`; theme toggle; sign out                                                                                                                                                                                                                                                              |
| `*`                   | Centered on a ColorPanel                                                                                                                                                               | Human 404 copy and one way back                                                                                                                                                                                                                                                                        |

### 6.6 Copy

Short, concrete and human. "Paste a long link" not "Enter URL". "Copied" not "Successfully copied
to clipboard!". Errors say what happened and what to do. No exclamation marks except real
celebrations (first link ever).

### 6.7 States are designed, not defaulted

Every data view ships **loading** (static placeholders in the real layout; **no shimmer**), **empty**,
**error** (message from `ApiError.message`, a retry button, and the `code` in small muted text for
support), and **success**.

### 6.8 Feedback placement

Inline first: field errors under fields, copy confirmation on the button itself. Toasts only for
events whose context is gone, such as "Link deactivated" after leaving the detail page, or "Session ended".

---

## 7. Motion: only when it means something

Easing: Ecto's `cubic-bezier(.445, .05, .55, .95)`. Durations: **100ms** (color), **200ms** (spatial),
**300ms** max. Everything below is disabled under `prefers-reduced-motion: reduce` (state changes still
happen, instantly).

| Moment             | Motion                                                                                        | What it tells the user        |
| ------------------ | --------------------------------------------------------------------------------------------- | ----------------------------- |
| Copy short URL     | Icon swaps copy → check, label "Copied", 1.5s, then back                                      | "It's on your clipboard"      |
| Link created       | New ticket enters at the top of the list (height + opacity, 200ms); list shifts with `layout` | "Here's where your link went" |
| Link deactivated   | Ticket collapses out (200ms) after the confirm                                                | "It's gone from your list"    |
| Form error appears | Message fades in (100ms) under the field. **No shake**                                        | Draws the eye without alarm   |
| Button hover/press | Background color 100ms (Ecto); no scale, no lift                                              | Affordance                    |
| Dialog open        | Fade + 4px rise, 200ms                                                                        | Layering                      |
| Theme switch       | None (instant)                                                                                | —                             |
| Route change       | None                                                                                          | —                             |

**Banned:** scroll-triggered reveals, parallax, floating blobs, marquee logos, typewriter text,
animated gradients, hover tilt, skeleton shimmer, confetti (one exception: the very first link
created, 600ms, reduced-motion aware, and only if it looks crafted).

---

## 8. "Never looks AI-generated": the checklist

A screen fails review if it has any of these:

- [ ] Purple-to-blue (or any) gradient backgrounds, glassmorphism, glowing orbs, noise blobs
- [ ] Emoji used as icons, or icons in pastel circles above three equal feature cards
- [ ] Everything centered; symmetric three-column "features" grid; hero with a gradient text headline
- [ ] Generic copy: "Supercharge", "Unlock", "Seamless", "Elevate", "Revolutionize", "Effortlessly"
- [ ] Default shadcn/ui look (zinc palette, `rounded-md`, `shadow-sm` on everything), Inter, Lucide
- [ ] Drop shadows on every card; borders _and_ shadows _and_ background on the same element
- [ ] Lorem ipsum, fake stats, fake testimonials, fake company logos
- [ ] More than one accent color fighting on a screen without meaning
- [ ] Dark mode that is just inverted grays with saturated accents

And it should have:

- [ ] A clear focal point per screen (usually the LinkTicket or the CreateLinkBar)
- [ ] Asymmetric composition (5/7, 4/8 splits), big type contrasts, real whitespace
- [ ] The product as illustration (ColorPanel + real components)
- [ ] At least one detail that rewards attention: the middle-truncated URL, the favicon, the mono code, the
      highlight marker

---

## 9. Accessibility (part of "beautiful")

- WCAG 2.2 AA. Contrast per §5.3.
- Focus: `:focus-visible` gets a 2px violet-500 outline, 2px offset, plus a violet-200 halo. Never removed.
- Full keyboard paths. Dialogs trap focus (Radix). Esc closes. Return focus to the trigger.
- Announce async results with `aria-live="polite"` (copied, created, deactivated).
- Hit targets ≥ 44×44 px on touch.
- `lang`, page titles per route, a skip link, and landmarks.
- Status is never color-only: a dot or edge **plus** the text "Active".

---

## 10. Quality gates and workflow

```sh
npm run typecheck   # tsc --noEmit -p apps/web && -p packages/api
npm run lint        # biome check .
npm test            # vitest (api SDK + components), MSW
npm run e2e         # playwright against docker HashRoute (just cmp-up)
npm run build
```

- **Tests that must exist:** the SDK envelope and errors; refresh single-flight (two concurrent 401s →
  one refresh); 204 handling; the form → server `details` mapping; the create, copy and deactivate flows
  (Playwright); keyboard-only create and copy.
- **Visual check before "done":** screenshots at 360, 768 and 1440 px, light and dark, with real data
  and the empty state.
- **Security:** CSP (`default-src 'self'; connect-src 'self' <API origin>; img-src 'self' https://icons.duckduckgo.com data:`),
  no `dangerouslySetInnerHTML`, and `rel="noopener noreferrer"` on links you open.
- **Backend config:** add the dev origin `http://localhost:5173` to HashRoute's `ALLOW_ORIGINS`.
- **Dependencies:** check the version (`npm view`), the last publish date, and weekly downloads. Prefer
  fewer, well-maintained packages. Write it yourself if it's under ~30 lines.
- **Docs-first coding:** for Tailwind 4, React 19, TanStack Router/Query, Zod 4, Motion and Biome, look up
  the current API (Context7 MCP) before writing code. These changed a lot in their latest majors.

---

## 11. Open decisions

- [x] Download Nohemi; confirm the 9 style names and whether it has tabular figures (if not, numerals use
      `font-variant-numeric` fallback or the mono)
- [x] Refresh token → HttpOnly cookie (backend change) before public launch
- [x] Backend: list deactivated links, pagination, click counts (would unlock the "Expired" tab and stats)
- [ ] Custom domain for short links (`PUBLIC_BASE_URL`), which changes what tickets display
