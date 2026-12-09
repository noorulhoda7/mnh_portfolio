# Architecture

## Decisions

- Use Next.js App Router and strict TypeScript in one modular monolith. Server components render public content from typed fixtures. Client islands handle navigation, local theme preference and interactive primitives.
- Next 16.5.1 fits the OpenNext 1.20.20 peer range. Keep OpenNext as the concrete Next.js adapter and qualify it locally. Cloudflare now recommends vinext for new apps, so revisit adapter choice before launch. Avoid Node middleware and cache bindings in Phase 1. [Cloudflare adapter guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [OpenNext compatibility](https://opennext.js.org/cloudflare)
- Use stable Prisma 7.10.1. The registry also lists Prisma 8 RC. Keep Prisma tooling out of the public request path. Prototype a matching Prisma Neon adapter in the Worker before enabling data-backed features. [Prisma Worker deployment](https://www.prisma.io/docs/guides/deployment/cloudflare-workers)
- Reserve admin routes with fail-closed 404s. Auth.js v4 lists Next 16 as a peer and the v5 tag is still beta. Evaluate server-side OAuth with a stable provider or Cloudflare Access plus origin-verified JWTs before building CMS access. No auth dependency is needed today. [Auth.js integration guide](https://authjs.dev/getting-started/installation)
- TypeScript 6.0.3 and ESLint 9.39.5 stay within the compatible tooling generation. All direct packages are pinned and the npm lockfile is authoritative.

## Boundaries

`app` holds route composition, `config` holds deployment and routing policy, `content` holds confirmed owner data, `features` holds domain logic, `components` holds brand and interaction primitives, and `prisma` holds persistence definitions. Feature folders are added as code arrives. The public section registry supplies simple routes through a shared statically generated segment. Project and journal detail routes own their own slug handling. The admin group is an explicit deny-only route tree. API routes await a real validated use case.

The reserved journal detail route sits outside the public loading boundary so unpublished entries return HTTP 404 before any response streaming. It inherits the same root shell.

Phase 3 uses dedicated static routes in `app/(identity)`. The navigation and sitemap registry includes these pages, while the generic section route skips them. Personal facts and editorial passages live in `src/content/personal.ts`, and native anchor links keep the journey readable before its chapter indicator hydrates.

Phase 4 groups the project and professional pages under `app/(professional)`. Case studies use static slug parameters and the project index renders browser-native filters and disclosures. Professional content and résumé approval live in `src/content/professional.ts`. Review questions remain in the case-study and professional inventories.

Future domains should isolate public reads from privileged writes, publish immutable public projections and keep external systems behind feature interfaces. Projects, recruiter, journey, networking, lab and card can grow independently. Booking, newsletters, feedback, GitHub activity and analytics receive distinct integration boundaries. Locale routing, command palette, PWA, availability and AI each require their own acceptance criteria and privacy review.
