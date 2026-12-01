# Current development direction

This repository develops two related public resources: a small bilingual Astro research index (Astro 7 / Tailwind CSS 4; static output) and a field-neutral, executable CPU Reference Metrics standard. Development favors verifiable curation and metric behavior over rapid catalog growth. The [Wish](../wish/LATEST.md) defines the product aim; [`CONTRIBUTING.md`](../../CONTRIBUTING.md), [`src/papers.ts`](../../src/papers.ts), and the [reference specification](../../reference/metrics_v1/README.md) own their respective facts and semantics.

GitHub owns source, review, repository CI and scheduled candidate-review workflows. Repository CI checks the site build and the CPU reference independently. Vercel builds and serves Preview and Production for site-relevant changes. Candidate discovery and code-status monitoring create human review issues; they do not approve papers or metrics automatically. Cloudflare, GitHub Pages and CircleCI have no current delivery role.

CI mode: **SPECIALIZED_CI**. The repository validates both the website and scientific CPU Reference Metrics semantics; the CPU reference remains authoritative for metric behavior.

The [current CI operating contract](../plans/CI_DEPLOY_DEDUP_PLAN_20260921.md#current-operating-contract) names exact triggers, secret boundaries, cancellation and rollback. The workflows and live provider settings remain executable truth.

The site uses Tailwind 4 via the Astro Vite integration for shared layout utilities. The existing tokens.css remains the only semantic design owner; no Tailwind Preflight is used, to preserve the existing research and KaTeX layout. The existing acceptance suite checks all built routes in the [primary browser/device profiles](README.md#website-acceptance-map). This Dev view explains the direction and is updated when that contract materially changes.

Feature goals and current/better design: [Feature Design](../design/features/README.md). This is part of Design, not a separate governance owner.

## Recurring engineering and performance review

Every **30 calendar days**, review current reliability, duplicated work, loading and interaction performance, media transfer, and build/maintenance costs; every **90 days**, deepen the review with representative user journeys and comparable measurements. Investigate confirmed regressions promptly. Implement only evidence-backed improvements; preserve content accuracy, accessibility, privacy, existing tests and release gates. Record measured results (or a justified no-change outcome) and next review date separately from delivered changes. Do not force code changes, new dependencies, hosted builds or deployments merely to satisfy the cadence.
