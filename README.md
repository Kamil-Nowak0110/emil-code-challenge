# EMIL Claims Platform

A full-stack insurance claims solution consisting of three cohesive parts:

1. **Claim Service** — NestJS backend with REST + gRPC APIs, PostgreSQL persistence, and claim lifecycle management
2. **Claim Widget** — Embeddable React 18 wizard (Shadow DOM) that fetches funnel config at runtime
3. **Funnel Designer** — Low-code CMS with drag-and-drop, versioning, and a claims inbox

## Architecture

```
┌─────────────────────┐     ┌─────────────────────┐
│  Funnel Designer    │     │   Host Website       │
│  :5174              │     │   + Claim Widget     │
└─────────┬───────────┘     └─────────┬───────────┘
          │  REST (+ API key)         │  REST
          ▼                           ▼
┌─────────────────────────────────────────────────┐
│              Claim Service (NestJS)              │
│         REST :3000  │  gRPC :50051              │
└─────────────────────┬───────────────────────────┘
                      ▼
              ┌───────────────┐
              │  PostgreSQL   │
              └───────────────┘
```

## Quick start

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)

### Setup

```bash
npm install
docker compose up -d postgres
cp services/claim-service/.env.example services/claim-service/.env
cp apps/funnel-designer/.env.example apps/funnel-designer/.env
```

Ensure `FUNNEL_ADMIN_API_KEY` matches in both `.env` files (default: `dev-admin-key-change-in-production`).

### Run everything

**Option A — three terminals:**

```bash
npm run dev:api        # http://localhost:3000  (→ redirects to /api/docs)
npm run dev:designer   # http://127.0.0.1:5174
npm run dev:widget     # http://127.0.0.1:5173
```

**Option B — one command:**

```bash
npm run dev:all
```

### Reset database (fresh funnel + demo claims)

```bash
npm run db:reset
```

Wipes claims and funnel data, then re-seeds the default funnel (teal theme) and two sample claims for `demo-user-123`.

### Tests & build

```bash
npm test
npm run build
npm run build:widget   # → apps/claim-widget/dist/emil-claim-widget.js
```

Open `demo/embed-demo.html` for the host-site embed example.

## URLs cheat sheet

| URL                                         | Purpose                                                  |
| ------------------------------------------- | -------------------------------------------------------- |
| http://localhost:3000                       | Redirects to Swagger                                     |
| http://localhost:3000/api/docs              | Swagger UI (Authorize with `X-API-Key` for admin routes) |
| http://localhost:3000/api/docs/openapi.json | OpenAPI 3 JSON export                                    |
| http://localhost:3000/health                | Health check                                             |
| http://127.0.0.1:5174                       | Funnel designer                                          |
| http://127.0.0.1:5173                       | Claim widget (dev)                                       |
| localhost:50051                             | gRPC only (not a browser URL)                            |

## Widget embedding

```html
<div id="claim-widget"></div>
<script src="https://cdn.example.com/emil-claim-widget.js"></script>
<script>
  EmilClaimWidget.init({
    apiUrl: "https://api.example.com",
    userId: "authenticated-user-id",
    funnelSlug: "default",
    container: "#claim-widget",
    onSuccess: (claimId) => console.log("Created:", claimId),
  });
</script>
```

Styles are injected into **Shadow DOM** so host CSS does not break the wizard.

## Security model

| Endpoint                                                        | Auth                                         |
| --------------------------------------------------------------- | -------------------------------------------- |
| `GET /api/v1/funnel/configs/:slug`                              | Public (widget)                              |
| `POST /api/v1/claims`                                           | Public (demo; production: host-minted token) |
| `PUT /api/v1/funnel/configs/*`, rollback, `POST .../transition` | `X-API-Key` header                           |

Set `FUNNEL_ADMIN_API_KEY` in the API `.env`. Designer sends it via `VITE_ADMIN_API_KEY`.

## Scope & trade-offs

### In scope (MVP)

- Claim CRUD + lifecycle state machine
- REST + gRPC
- Runtime funnel config with versioning & rollback
- Embeddable widget + designer CMS
- Admin API key for write operations
- Unit tests for core business rules
- CI pipeline

### Stretch delivered

- Drag-and-drop step reordering
- A/B variant field on configs
- Claims inbox in designer
- Shadow DOM embed isolation

### Consciously deferred

| Item                   | Why deferred                     | Planned approach                      |
| ---------------------- | -------------------------------- | ------------------------------------- |
| JWT for widget         | Spec: host provides `userId`     | Short-lived claim token from host BFF |
| E2E tests              | Time; unit tests cover rules     | Playwright on embed demo              |
| TypeORM migrations     | MVP uses `DB_SYNCHRONIZE` in dev | Migration CLI in prod                 |
| Rate limiting          | Out of scope                     | API gateway / Nest throttler          |
| CDN widget deploy      | Local `dist/` sufficient         | S3 + CloudFront + SRI                 |
| Real A/B traffic split | Storage only                     | Edge assignment service               |

## gRPC quick test

```bash
# Windows
.\scripts\grpc-create-claim.ps1

# macOS/Linux
./scripts/grpc-create-claim.sh
```

## Project structure

```
├── services/claim-service/   NestJS API (REST + gRPC)
├── apps/claim-widget/        Embeddable React wizard
├── apps/funnel-designer/     Low-code CMS + claims inbox
├── demo/embed-demo.html      Host-site integration example
├── scripts/                  gRPC demo helpers
├── proto/claim.proto
└── .github/workflows/ci.yml
```

## AI-assisted development

Developed with Cursor AI assistance. Autogenerated portions include NestJS scaffolding, default funnel JSON, and Tailwind markup.
Architecture, API design, lifecycle rules, and security model were created manually.

## Author

Kamil Nowak — EMIL Group take-home assignment
