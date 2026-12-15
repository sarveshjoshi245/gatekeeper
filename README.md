<div align="center">

# Gatekeeper

**A multi-tenant API management control plane: tenants, routes, versioned config, audit trails and config events.**

Built with Java 21 and Spring Boot 4. JWT auth, role-based access control, immutable route versions, an append-only audit log, and Kafka-compatible config events with a zero-broker in-memory fallback.

[Live Demo](https://gatekeeper-gamma-seven.vercel.app/) · [Source Code](https://github.com/sarveshjoshi245/gatekeeper)

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4-6DB33F?logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring%20Security-JWT-6DB33F?logo=springsecurity&logoColor=white)
![Kafka](https://img.shields.io/badge/Kafka-config%20events-231F20?logo=apachekafka&logoColor=white)
![H2](https://img.shields.io/badge/H2-in--memory-09476B)

</div>

---

## The problem

When a company exposes APIs to many customers, someone has to own *who* can call *what*, at *which* rate, and *who changed it last*. In an early-stage team that usually starts as a spreadsheet and a few hand-edited YAML files. It works until the first incident: a rate limit is raised for one customer, a route is pointed at the wrong upstream, and nobody can say who did it or what the previous value was.

Gatekeeper is the control plane for that problem. It models tenants and API routes, makes every configuration change a new immutable version, records every mutation in an audit log, and publishes a configuration event so other services can react.

## The idea

Treat API configuration as versioned, attributed, observable data:

- **Authenticated and role-scoped.** A stateless JWT identifies the caller; the route rules decide what they can do.
- **Versioned, never overwritten.** Updating a route writes a new `RouteVersion` snapshot and bumps the route's version. History is queryable.
- **Attributed.** Every create, update and delete writes an audit entry with the actor, entity and a human-readable summary.
- **Broadcast, don't poll.** Configuration changes emit events. When a Kafka broker is configured, they go onto the `gatekeeper.config-events` topic; with no broker they are still captured in memory so the system works out of the box.

## How it works

```mermaid
flowchart LR
    U[Browser dashboard<br/>vanilla HTML / CSS / JS] -->|Bearer JWT| S[Spring Security<br/>stateless filter chain]

    S -->|/api/auth/login & /register| A[AuthService]
    S -->|read: any role<br/>write: ADMIN or OPERATOR<br/>delete: ADMIN| C[Controllers]

    C --> T[TenantService]
    C --> R[RouteService]
    C --> Au[AuditController / EventController]

    T --> DB[(H2<br/>tenants, routes, versions,<br/>audit_logs, app_users)]
    R --> DB
    R -->|snapshot per change| DB
    T --> AS[AuditService]
    R --> AS
    AS --> DB
    T --> EP[ConfigEventPublisher]
    R --> EP
    EP -->|memory always| Q[[Recent events]]
    EP -->|KAFKA_ENABLED=true| K[(Kafka topic<br/>gatekeeper.config-events)]

    A -->|HS256 token, 1h| U
```

At startup a seeder creates three roles, three users, and a small demo estate (three tenants, eight routes, with one route already at version 2) so the dashboard is populated immediately. All state is in memory: restarting resets the demo to its seed.

## Features

- **JWT authentication** - HS256 tokens issued by `/api/auth/login`, validated on every request via Spring's OAuth2 resource server; stateless sessions; JSON 401/403 responses.
- **Role-based access control** - `ROLE_VIEWER`, `ROLE_OPERATOR`, `ROLE_ADMIN`. Reads are open to any authenticated user; writes need admin or operator; deletes are admin-only. Enforced at the URL layer, not just hidden in the UI.
- **Tenant management** - create, read, update, delete tenants with plan tiers, status, normalized slugs (duplicate slug returns 409) and an owner email.
- **API route management** - routes belong to a tenant with a path, HTTP method, upstream URL, rate limit and enabled flag. Validation rejects malformed paths, methods, upstreams and out-of-range limits.
- **Immutable version history** - every route create and update writes a `RouteVersion` snapshot of the full configuration, the change summary and who changed it. `GET /api/routes/{id}/versions` returns the timeline.
- **Audit log** - every mutation appends an entry (actor, action, entity type, entity id, summary, timestamp). Recent entries are queryable.
- **Config events** - every tenant/route change emits a `ConfigEvent`. Published to Kafka when enabled, always kept in a bounded in-memory buffer for the event stream view.
- **Console UI** - a light single-page control plane served by the app: overview dashboard, tenant and route tables with search and filters, slide-over detail drawers, route version history with per-field diffs, audit log, event stream with a JSON payload inspector, a `Ctrl/⌘ K` command palette, JSON-backed modals with validation, role-aware controls, and one-click demo role sign-in.
- **Dashboard API** - `GET /api/dashboard` returns tenant, route, audit and event counts plus whether Kafka publishing is on.

## Roles

| Capability | `ROLE_VIEWER` | `ROLE_OPERATOR` | `ROLE_ADMIN` |
| --- | :---: | :---: | :---: |
| Sign in, view everything (`GET /api/**`) | Yes | Yes | Yes |
| Create / update tenants and routes | No | Yes | Yes |
| Delete tenants and routes | No | No | Yes |
| Register (creates a viewer) | public | public | public |

Seeded demo accounts (in-memory demo only, never use these passwords for anything real):

| Username | Password | Role |
| --- | --- | --- |
| `admin` | `admin123` | `ROLE_ADMIN` |
| `operator` | `operator123` | `ROLE_OPERATOR` |
| `viewer` | `viewer123` | `ROLE_VIEWER` |

## Tech stack

| Layer | Choice |
| --- | --- |
| Language / runtime | Java 21 (built locally with JDK 26, targets 21) |
| Framework | Spring Boot 4 (Web MVC, Data JPA, Security, OAuth2 Resource Server, Kafka) |
| Auth | JWT (Nimbus JOSE, HS256), `CustomUserDetailsService` |
| Persistence | H2 in-memory for a self-contained demo (JPA entities; swap the datasource for Postgres/MySQL) |
| Messaging | Spring for Apache Kafka; off by default so the demo needs no broker |
| Build | Maven |
| Front end | Vanilla HTML / CSS / JS, no framework or build step |
| Deployment | Container image on Vercel (`Dockerfile.vercel`) — [live demo](https://gatekeeper-gamma-seven.vercel.app/) |

## API

All `/api/**` endpoints except `POST /api/auth/login` and `POST /api/auth/register` require `Authorization: Bearer <token>`.

### Auth

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Exchange username/password for a JWT and roles |
| `POST` | `/api/auth/register` | Register a new user with the viewer role |
| `GET` | `/api/auth/me` | Current user and roles |

### Tenants

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/tenants` | List tenants with route counts |
| `GET` | `/api/tenants/{id}` | Fetch one tenant |
| `POST` | `/api/tenants` | Create a tenant (admin/operator) |
| `PUT` | `/api/tenants/{id}` | Update a tenant (admin/operator) |
| `DELETE` | `/api/tenants/{id}` | Delete a tenant and its routes (admin) |

### Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/routes` | List all routes |
| `GET` | `/api/tenants/{tenantId}/routes` | List a tenant's routes |
| `GET` | `/api/routes/{id}` | Fetch one route |
| `POST` | `/api/tenants/{tenantId}/routes` | Create a route at version 1 (admin/operator) |
| `PUT` | `/api/routes/{id}` | Update a route, snapshotting a new version (admin/operator) |
| `DELETE` | `/api/routes/{id}` | Delete a route and its versions (admin) |
| `GET` | `/api/routes/{id}/versions` | Full version history, newest first |

### Observability

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/audit?limit=100` | Most recent audit entries |
| `GET` | `/api/events` | Recent configuration events (newest first) |
| `GET` | `/api/dashboard` | Counts, Kafka status |

Errors use one JSON shape: `{ timestamp, status, error, message, path }`, with `400` for validation, `401` for authentication, `403` for authorization, `404` for missing records and `409` for duplicates.

## Quick start with curl

```powershell
$token = (Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/auth/login `
  -ContentType "application/json" `
  -Body '{"username":"admin","password":"admin123"}').accessToken

$headers = @{ Authorization = "Bearer $token" }

# Create a tenant
$tenant = Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/tenants -Headers $headers `
  -ContentType "application/json" `
  -Body '{"name":"Cobalt Freight","slug":"cobalt-freight","ownerEmail":"ops@cobalt.example","plan":"GROWTH","status":"ACTIVE"}'

# Create a route under it
$route = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/tenants/$($tenant.id)/routes" -Headers $headers `
  -ContentType "application/json" `
  -Body '{"name":"Shipments API","path":"/shipments","method":"GET","upstreamUrl":"https://shipments.cobalt.example","rateLimitPerMinute":120,"enabled":true,"changeSummary":"Initial route"}'

# Update it -> version 2 snapshot
Invoke-RestMethod -Method Put -Uri "http://localhost:8080/api/routes/$($route.id)" -Headers $headers `
  -ContentType "application/json" `
  -Body '{"name":"Shipments API","path":"/shipments","method":"GET","upstreamUrl":"https://shipments.cobalt.example","rateLimitPerMinute":300,"enabled":true,"changeSummary":"Raised limit for launch week"}' | Out-Null

# Read the history
Invoke-RestMethod -Uri "http://localhost:8080/api/routes/$($route.id)/versions" -Headers $headers | Format-Table versionNumber, rateLimitPerMinute, changeSummary, changedBy
```

## Project structure

```
gatekeeper/
├─ src/main/java/com/sarvesh/gatekeeper/
│  ├─ GatekeeperApplication.java
│  ├─ config/            # SecurityConfig (JWT beans, RBAC rules, JSON 401/403), DataSeeder
│  ├─ controller/        # Auth, Tenant, Route, Audit, Event, Dashboard
│  ├─ dto/               # Request/response records, ConfigEvent, ApiError, DashboardStats
│  ├─ entity/            # User, Role, CustomUserDetails, Tenant, TenantStatus, ApiRoute,
│  │                     # RouteVersion, AuditLog
│  ├─ exception/         # NotFound, Conflict, BadRequest, GlobalExceptionHandler
│  ├─ repository/        # Spring Data JPA repositories
│  ├─ security/          # JwtService, CustomUserDetailsService
│  └─ service/           # AuthService, TenantService, RouteService, AuditService,
│                        # ConfigEventPublisher
├─ src/main/resources/
│  ├─ application.properties   # H2, port from ${PORT}, JWT/Kafka env toggles
│  └─ static/                  # index.html (shell), app.css (design system),
│                              # app.js (routing, rendering, REST client), favicon.svg
├─ Dockerfile.vercel           # Multi-stage image for Vercel's container runtime
└─ pom.xml
```

## Run locally

Requires Java 21+ and Maven.

```powershell
mvn spring-boot:run
```

Open http://localhost:8080 and sign in with one of the demo accounts, or click a demo role row on the login screen to fill the form. Once inside, press `Ctrl+K` (`⌘K` on macOS) to open the command palette. No broker or external service is required.

Configuration is environment-driven:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | HTTP port (set by the host in production) |
| `JWT_SECRET` | dev-only Base64 key | HMAC signing key - **override in production** |
| `JWT_EXPIRY_SECONDS` | `3600` | Token lifetime |
| `KAFKA_ENABLED` | `false` | Publish config events to Kafka when `true` |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | Kafka broker |
| `KAFKA_TOPIC` | `gatekeeper.config-events` | Topic for config events |

## Deploy

The app ships as a container (`Dockerfile.vercel`) and reads its port from `$PORT`. On Vercel: import the repo, let it detect the **Container** preset, and deploy. No secret is required for the demo; optionally set `KAFKA_ENABLED=true`, `KAFKA_BOOTSTRAP_SERVERS` and a strong `JWT_SECRET`.

Because the demo uses H2 in memory, every cold start reseeds the sample estate. That is intentional for a portfolio demo; the production path is a managed Postgres/MySQL datasource and a persisted Kafka broker.

## Design decisions and trade-offs

- **Version rows over an update trigger.** Writing a full `RouteVersion` snapshot on each change makes history trivial to query and replay, and keeps the current row fast to read. The cost is extra rows; for configuration data the volume is negligible.
- **URL-level RBAC, not method-level annotations.** Centralizing the rules in `SecurityConfig` makes the access policy auditable in one place and guarantees new endpoints inherit a safe default (authenticated) rather than accidentally opening up.
- **Kafka off by default, pluggable on.** A portfolio demo that requires a broker is a demo nobody runs. Events always go to an in-memory buffer and the publisher is a thin abstraction over `KafkaTemplate`; flip one env var for real publishing. Production would favour the outbox pattern so a DB commit and an event never diverge.
- **In-memory H2.** Zero setup locally and on a free host, with real JPA entities and transactions underneath. Swapping the datasource is a properties change, not a rewrite.
- **Stateless JWT.** No server session store, horizontal scaling is trivial. Tokens live one hour; rotating the signing key invalidates all sessions. The trade-off (no immediate revocation list) is acceptable at this scope and noted for production.
- **Vanilla JS front end.** No framework or build step, just static files, and the UI consumes the same public API a third-party client would - so the API contract stays honest.
- **Validation in the service layer.** Paths must start with `/`, methods come from a fixed set, upstream URLs must be http(s), rate limits are bounded, slugs are normalized and conflicts return `409`. Errors surface as a consistent JSON body.

## Verification

A 26-check API script (`gatekeeper_test.ps1`, run against a live instance) exercises authentication failures, all three roles, tenant/route CRUD, version snapshots, audit and event population, duplicate-slug conflicts, validation errors, registration and `/api/auth/me`. All 26 checks pass.

The console was also driven end to end in headless Chrome (25 checks, zero console errors): sign-in, every view, drawers and version diffs, `Ctrl+K` palette filtering, creating and editing a route through the UI, delete confirmation, mobile layout at 390px, and viewer-role restrictions.

## Roadmap

- Persist to PostgreSQL with Flyway migrations and keep H2 for tests
- Outbox table for exactly-once config events; add a real Kafka consumer example
- Pagination, search and filtering on audit and route lists
- Refresh tokens and token revocation (key rotation + denylist)
- Request-level tests with `MockMvc` / Testcontainers and CI on GitHub Actions
- Route-level usage metrics and rate-limit enforcement in a gateway runtime
