# Free infrastructure

Reviewed 8 December 2026. The development workflow runs without service accounts.

- Workers Free publishes 100,000 requests per day and 10 ms CPU per invocation. OpenNext supports App Router and server components. The Worker size limit is 64 MiB uncompressed and the startup limit is one second. Measure bundle size, startup time and live CPU before launch. The reviewed self-serve terms prohibit collecting card data on properties using Free Services and permit Cloudflare to end Free Services at its discretion. The planned portfolio links and public pages require no payment processing. [Limits](https://developers.cloudflare.com/workers/platform/limits/) · [Pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Self-serve agreement](https://www.cloudflare.com/terms/)
- Neon advertises 100 CU-hours per project per month and 1 GB per project up to 20 GB aggregate across 100 projects. Free pricing advertises small-scale applications. Review the governing service terms and confirm the active quota on the intended account before storing production data. [Neon pricing](https://neon.com/pricing) · [Neon terms](https://neon.com/terms-of-service)
- Cloudinary's Programmable Media Free plan provides 25 shared monthly credits and explicitly permits production use within the allowance. Use local assets first. [Cloudinary billing](https://cloudinary.com/documentation/billing_and_plans) · [Cloudinary free plan](https://cloudinary.com/documentation/developer_onboarding_faq_free_plan)
- GitHub Actions usage depends on repository visibility and account allowances. Keep Chromium smoke tests on pull requests and use npm caching. [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

A low-traffic launch appears feasible within these allowances. Production quota enforcement, provider terms for the eventual account, live Worker performance and Neon connectivity remain launch gates. Phase 1 provisions no accounts or resources.

## Phase 5A review

The Phase 5F instructions document a separate staging project, current published budget limits and the external approval checkpoint. [Hosted staging setup](HOSTED_STAGING_SETUP.md)

Reviewed 10 December 2026. Neon currently lists 100 CU-hours, 1 GB storage and 5 GB egress per Free project each month. Review restore history for the chosen project and keep periodic encrypted PostgreSQL exports with a tested restore procedure. Provider retention alone is insufficient for recovery from an owner editing error or lost account access. [Neon pricing](https://neon.com/pricing) · [Neon terms](https://neon.com/terms-of-service)

Cloudinary's Free plan permits production use within its allowance. Private document delivery, backups and PDF delivery settings need account-level verification. A résumé should remain unavailable until explicit approval and a verified delivery policy are in place. [Cloudinary Free plan](https://cloudinary.com/documentation/developer_onboarding_faq_free_plan) · [Cloudinary access control](https://cloudinary.com/documentation/control_access_to_media)

The Phase 5A verification uses loopback PostgreSQL. It requires no hosted account and incurs no service charges.
