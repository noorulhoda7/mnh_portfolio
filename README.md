# MNH — Beyond Conventional

Mohammad Noorul Hoda’s personal digital headquarters. The repository contains the editorial homepage, public navigation, confirmed owner and project content, design primitives, a local PostgreSQL schema and a Cloudflare Worker build configuration.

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

Playwright starts the previously built production application on port 3210. Worker commands build and preview locally. A separate local PostgreSQL database is optional for the public site and required for the local owner sign-in. Keep indexing disabled for development and previews. See [.env.example](.env.example), the [database setup](docs/DATABASE_SCHEMA.md) and [local owner provisioning](docs/AUTHENTICATION.md).

To preview published database content, seed an isolated database and set `CMS_PUBLISHED_CONTENT=true` for the build, then start the preview with the database URL in its process environment. The [admin guide](docs/ADMIN_USER_GUIDE.md) covers editing and publication.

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
- [Phase 2 report](docs/PHASE_2_REPORT.md)
- [Homepage design](docs/HOMEPAGE_DESIGN.md)
- [Media asset requirements](docs/MEDIA_ASSET_REQUIREMENTS.md)
- [Project website research](docs/PROJECT_RESEARCH.md)
- [Phase 3 report](docs/PHASE_3_REPORT.md)
- [Personal content inventory](docs/PERSONAL_CONTENT_INVENTORY.md)
- [Roots to Horizons design](docs/JOURNEY_DESIGN.md)
- [Phase 4 report](docs/PHASE_4_REPORT.md)
- [Project Universe design](docs/PROJECT_UNIVERSE_DESIGN.md)
- [Case-study inventory](docs/PROJECT_CASE_STUDIES.md)
- [Professional content inventory](docs/PROFESSIONAL_CONTENT_INVENTORY.md)
- [Recruiter Mode](docs/RECRUITER_MODE.md)
