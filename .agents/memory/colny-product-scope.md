---
name: Colny product scope
description: Scope decisions for the first build of Colny, a gated-community management app, for consistency in future extensions.
---

Colny's full original spec (from the user) was an enterprise multi-tenant SaaS with 10+ role portals, native mobile apps, AI features, payments, IoT, etc. The user explicitly scoped the first build down to "a lighter slice of both": one shared dataset with two lenses — a Community Admin dashboard and a Resident-facing view — in a single React+Vite web app (artifact `colny`, mounted at `/`), backed by `api-server` + Postgres/Drizzle.

**Why:** the full spec was too large for one build; the user wanted the end-to-end loop (one admin action visible to a resident and vice versa) visible first, before investing in further phases (visitor QR/security guard flow, marketplace, facility/builder portals, AI assistant, real payments, native mobile).

**How to apply:** when asked to extend Colny, default to deepening this shared-dataset two-lens model rather than re-scoping to the original enterprise spec, unless the user explicitly asks to build out a new phase. There is intentionally no real authentication yet (no Clerk/Replit Auth) — `/residents/me` returns a fixed demo resident. Revisit auth before adding multi-resident login or role-gating.
