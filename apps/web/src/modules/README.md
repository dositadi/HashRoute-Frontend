# Modules (bounded contexts)

One folder per bounded context, mirroring the backend (`auth`, `routehasher` → `links`).

```
<module>/
├─ domain/          plain TS: entities, value objects, rules. Imports only @/shared/kernel (and zod)
├─ application/     plain TS: use cases + ports (interfaces). Imports only its domain
├─ infrastructure/  adapters implementing the ports: @hashroute/api, browser storage
├─ presentation/    React: screens, components, TanStack Query hooks around use cases
└─ index.ts         public surface. Everything outside the module imports from here only
```

Dependencies point inward: presentation → application → domain ← infrastructure.
`biome.json` enforces this; `npm run lint` fails on a wrong import. Full rules: AGENTS.md §2.
