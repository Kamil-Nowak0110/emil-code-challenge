# Design & architecture decisions

## Problem statement

Insurance customers file claims through a host website. Product teams need to change the filing funnel (copy, fields, step order) without redeploying code. Operations need a claim lifecycle (`open` → `in_review` → `closed`).

## Solution overview

Three deployable surfaces share one **Claim Service**:

| Component | Role | Protocol |
|-----------|------|----------|
| Claim Service | Source of truth for claims + funnel JSON | REST (browser), gRPC (internal) |
| Claim Widget | Embeddable 4-step wizard | REST read funnel + create claim |
| Funnel Designer | Low-code CMS + claims inbox | REST (mutations require API key) |

## Key decisions

### JSON funnel config in PostgreSQL

**Why:** Atomic versioning with claims, simple queries, no extra object-store dependency for MVP.

**Trade-off:** Large media uploads are out of scope; `metadata` JSON on claims covers structured extras.

**v2:** Schema registry for funnel JSON (`configSchemaVersion`), S3 for attachments.

### IIFE embed + Shadow DOM

**Why:** Host sites add one `<script>` tag—no npm dependency. Shadow DOM isolates Tailwind/preflight from the host CSS.

**Trade-off:** Separate CSS file still needed for hosts that don't use Shadow DOM-capable init (we inline styles in shadow).

**v2:** Optional iframe fallback for strict CSP environments.

### REST for browser, gRPC for services

**Why:** Browsers and the widget use REST. gRPC fits service-to-service (claims intake worker, policy service).

### Lifecycle state machine (server-enforced)

Transitions are validated in `ClaimsService`—not only in the UI. Invalid transitions return `400`.

### Funnel versioning

Every publish creates a `funnel_versions` row. Rollback copies a historical snapshot forward as a new version (audit trail preserved).

### Security model

| Actor | Trust | Access |
|-------|-------|--------|
| Host site | Authenticates end user | Passes `userId` to widget |
| Widget | Untrusted client | Public read funnel by slug; `POST /claims` |
| Designer / ops | Trusted internal tool | `X-API-Key` on funnel mutations + claim transitions |

**Why not JWT in widget:** Assignment assumes host provides valid `userId`. Production would use short-lived claim-scoped tokens minted by the host backend.

## Production notes

- `DB_SYNCHRONIZE=false` in production; use TypeORM migrations (not included in MVP).
- `FUNNEL_ADMIN_API_KEY` required in production for write endpoints.
- Widget bundle served from CDN with SRI hashes.

## Conscious scope cuts

See README **Scope & trade-offs** table.

## What I'd add with more time

1. Playwright E2E: designer publish → widget reflects change → claim in inbox
2. OpenTelemetry traces across widget → API → DB
3. Funnel JSON schema validation (AJV) on publish
4. Real A/B assignment service (not just variant storage)
