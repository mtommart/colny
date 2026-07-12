---
name: Orval zod date handling
description: How orval-generated zod schemas represent OpenAPI date/date-time fields, and what that means for Drizzle inserts.
---

Orval's zod generator turns OpenAPI `format: date` and `format: date-time` string fields into `zod.coerce.date()`, i.e. parsing yields a JS `Date` object, not a string.

**Why:** Drizzle `date` (and `date` with `{ mode: "string" }`) columns expect a `"YYYY-MM-DD"` string, not a `Date`. Passing a `Date` straight into `.values()` fails TypeScript overload resolution with a confusing "no overload matches" error.

**How to apply:** After validating a request body with a generated zod schema, convert any date/date-time field back to the string shape the DB column expects (e.g. `value.toISOString().slice(0, 10)` for a plain date) before calling `.insert()`/`.update()`.
