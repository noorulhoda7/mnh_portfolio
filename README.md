# MNH — Beyond Conventional

Phase 1 of Mohammad Noorul Hoda’s personal digital headquarters. The repository contains the public shell, confirmed owner and project content, design primitives, a local PostgreSQL schema and a Cloudflare Worker build configuration.

## Run locally

Use Node 24 and npm. The public site starts with the default configuration and does not require a database.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To verify the production application locally, run `npm run build` followed by `npm start`.

## Verify

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run db:validate
npm run db:generate
npm run build
npx playwright install chromium
npm run test:e2e
npm run worker:build
npm run worker:preview
```

Playwright starts the previously built production application on port 3210. Worker commands build and preview locally. `DATABASE_URL` is reserved for future database use. Keep indexing disabled for development and previews. See [.env.example](.env.example).

## Project docs

- [Project vision](docs/PROJECT_VISION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [Security](docs/SECURITY.md)
- [Free infrastructure](docs/FREE_INFRASTRUCTURE.md)
- [Content inventory](docs/CONTENT_INVENTORY.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Phase 1 report](docs/PHASE_1_REPORT.md)
