# DASHBOARD_PLAN.md

Plan for the dashboard routing, first-run onboarding, business selection, and
the post-signup Setup Checklist.

Decisions locked in:
1. Onboarding is **mandatory-only** (create business). Optional setup lives in a
   dashboard Setup Checklist. No multi-step wizard.
2. No plan selection in onboarding. Every new business gets the backend-created
   FREE plan; upgrades stay in Settings → Billing (future).
3. `/dashboard` shows a **business selection screen** on first entry. Once a
   business has been visited, redirect to the **last active** business.
4. Personal profile is **out of scope** (handled separately by the user).
5. Setup Checklist dismissal is stored in **localStorage**.
6. Onboarding is **full-screen** (no dashboard sidebar).

---

## 1. Goals

- Send a verified user with no business to `/onboarding` to create their first store.
- Send a user with businesses to their last active business (or a selector).
- Keep onboarding to one job: create a business.
- Give new sellers a persistent Setup Checklist for the optional steps
  (Facebook, Steadfast, first product, first form link).
- Route every business-scoped page under `/dashboard/[businessId]/...` so the
  axios interceptor can supply `x-business-id` automatically.

---

## 2. Final route tree (frontend)

```text
frontend/app/[locale]/
  (dashboard)/
    layout.tsx                    # unchanged: SidebarProvider + AppSidebar + header
    businesses/page.tsx           # unchanged (list/create sheet)
    dashboard/
      page.tsx                    # REPLACE: redirect or selection screen
      [businessId]/
        layout.tsx                # NEW: validate business, set last-active cookie, provider
        page.tsx                  # REPLACE: dashboard home + Setup Checklist
        settings/page.tsx         # NEW: moved current [businessId]/page.tsx content
    profile/page.tsx              # untouched (out of scope)
  (onboarding)/
    layout.tsx                    # NEW: full-screen minimal layout
    onboarding/page.tsx           # NEW: create first business
```

Notes:
- `(onboarding)` is a sibling route group under `[locale]`, so its URL is
  `/onboarding` and it inherits the root layout (providers) but **not** the
  dashboard shell.
- The current `[businessId]/page.tsx` (business settings + members) moves to
  `[businessId]/settings/page.tsx`. The new `[businessId]/page.tsx` becomes the
  analytics home with the Setup Checklist.

---

## 3. Behaviour spec

### 3.1 `/dashboard` resolution

Run once `useMyBusinessList()` resolves:

```ts
const list = businesses ?? []
if (list.length === 0)                       -> replace('/onboarding')
else if (lastActiveId && list.has(lastActiveId)) -> replace(`/dashboard/${lastActiveId}`)
else if (list.length === 1)                  -> replace(`/dashboard/${list[0].id}`)
else                                         -> render <BusinessSelection />
```

- `lastActiveId` is read from a non-sensitive cookie `ordexa.lastBusinessId`.
- While resolving, render skeletons.
- The selection screen lists the user's businesses (name, role, status) with an
  "Open" action linking to `/dashboard/<id>`.
- No business is deleted/changed here.

### 3.2 Last-active cookie

- Cookie name: `ordexa.lastBusinessId`
- Written by `[businessId]/layout.tsx` when a business is opened, and by
  `BussinessSwitcher` on select.
- `path=/; max-age=31536000; samesite=lax`
- Read defensively; if invalid/missing, fall back to single-business redirect or
  the selection screen.

### 3.3 `/onboarding`

Single page, full-screen:

- If the user already has ≥1 business → redirect to `/dashboard`.
- If unauthenticated → middleware already redirects to login.
- Form fields: Business name, Slug (auto-generated from name, editable), using
  `createBusinessSchema` and `useCreateBusiness`.
- Duplicate slug / API errors shown inline from the response message.
- On success:
  1. `sessionStorage.setItem('ordexa.pendingWelcome', '1')`
  2. `router.replace('/dashboard/<newBusinessId>')`
- The form side panel states: "Free plan included — upgrade anytime in Settings."
- No progress bar, no optional steps, no skip button in MVP.

### 3.4 Welcome toast

- On the business home (`[businessId]/page.tsx`), read and clear
  `ordexa.pendingWelcome` in a `useEffect`, then:
  `toast.success('🎉 Welcome to Ordexa! Your store is live.')`
- Guard against double fire (remove the key immediately).

### 3.5 Setup Checklist widget

Placed in the right rail of the business home.

Items and derivation:

| Item              | Complete when                        | Link target (future page)                              |
|-------------------|--------------------------------------|--------------------------------------------------------|
| Create business   | always true                          | `/dashboard/<id>/settings`                             |
| Facebook Page     | `metaConnection.connected`           | `/dashboard/<id>/settings/integrations`                |
| Steadfast courier | `couriers.length > 0`                | `/dashboard/<id>/settings/integrations`                |
| First product     | `products.length > 0`                | `/dashboard/<id>/products`                             |
| First form link   | `forms.length > 0`                   | `/dashboard/<id>/forms`                                |

- Header shows `completed / 5`.
- `localStorage` key: `ordexa:setup-checklist-dismissed:<businessId>`.
- Hide when dismissed OR when 5/5 complete.
- Dismiss writes the key; no server persistence.
- Until the target pages exist, render items as non-clickable with a
  "Coming soon" hint (avoid 404 links). Enable links per page as it ships.

---

## 4. Data and API

### 4.1 Existing endpoints used

- `GET /api/businesses` — list (no tenant header needed)
- `POST /api/businesses` — create (returns the business object)
- `GET /api/businesses/current` — current business (`x-business-id`)
- `GET /api/couriers` — connections (header required)
- `GET /api/products` — full array (header required)
- `GET /api/order-forms` — forms with tokens (header required)
- `GET /api/billing` — subscription (header required)

### 4.2 New backend endpoint

`GET /api/integrations/meta/connection`

- Auth: `protect`, `resolveBusiness`
- Response:
  ```json
  { "connected": true, "pageId": "...", "pageName": "...", "connectedAt": "..." }
  ```
  or `{ "connected": false }`.
- Implementation: `prisma.socialConnection.findUnique({ where: { businessId } })`
  selecting `pageId`, `pageName`, `createdAt`.
- Add to `backend/app/src/modules/integrations/meta/meta.controller.ts` and
  `.routes.ts`.

### 4.3 Backend redirect fixes (required to avoid 404s)

- `metaCallback` currently redirects to `/dashboard/integrations` (top-level).
  Change to `/dashboard/<businessId>/settings/integrations?status=...`
  (businessId is available from the Redis OAuth state) — or temporarily
  `/dashboard/<businessId>?integration=<status>` until the settings page ships.
- Billing success/fail/cancel currently redirect to `/dashboard/billing`.
  Defer to the Billing page work; not required for this plan.

### 4.4 Frontend hooks

Extract the header helper and add resource queries.

- Move `businessHeader()` from `hooks/useBusinessMutations.ts` into
  `lib/api-headers.ts` and reuse.
- New `hooks/useBusinessResourceQueries.ts`:
  ```ts
  useMetaConnection(businessId)        // GET /integrations/meta/connection
  useCourierConnections(businessId)    // GET /couriers
  useProducts(businessId)              // GET /products
  useOrderForms(businessId)            // GET /order-forms
  useSubscription(businessId)          // GET /billing
  ```
  Each: `queryKey: [<name>, businessId]`, `enabled: !!businessId`, explicit
  `businessHeader(businessId)` so it works from `/onboarding` and any unscoped
  route.

### 4.5 Types

Add minimal interfaces in `types/dashboard.ts`:
`Product`, `OrderForm`, `CourierConnection`, `MetaConnection`, `Subscription`.

---

## 5. Files to create / modify

### Frontend — create

- `app/[locale]/(onboarding)/layout.tsx`
- `app/[locale]/(onboarding)/onboarding/page.tsx`
- `app/[locale]/(dashboard)/dashboard/[businessId]/layout.tsx`
- `app/[locale]/(dashboard)/dashboard/[businessId]/settings/page.tsx`
- `components/dashboard/BusinessSelection.tsx`
- `components/dashboard/SetupChecklist.tsx`
- `components/onboarding/BusinessSetupForm.tsx`
- `hooks/useBusinessResourceQueries.ts`
- `lib/api-headers.ts`
- `lib/last-business.ts` (cookie read/write helpers)
- `types/dashboard.ts`

### Frontend — modify

- `app/[locale]/(dashboard)/dashboard/page.tsx` — redirect + selection
- `app/[locale]/(dashboard)/dashboard/[businessId]/page.tsx` — home + checklist
- `components/dashboard/BussinessSwitcher.tsx` — write last-active cookie on select
- `hooks/useBusinessMutations.ts` — use shared `businessHeader`
- `messages/en.json`, `messages/bn.json` — `Onboarding`, `DashboardHome`,
  `SetupChecklist`, `BusinessSelection` keys

### Backend — modify

- `app/src/modules/integrations/meta/meta.controller.ts` — add `getConnection`
- `app/src/modules/integrations/meta/meta.routes.ts` — add `GET /connection`
- `app/src/modules/integrations/meta/meta.controller.ts` — callback redirect
  (to scoped URL)

---

## 6. Implementation phases

### Phase 1 — Backend + shared data layer
1. Add `GET /api/integrations/meta/connection`.
2. Fix meta callback redirect to the scoped business URL.
3. Extract `businessHeader`, add `useBusinessResourceQueries`, add types.

### Phase 2 — Routing
1. Add `(onboarding)` layout + page.
2. Replace `/dashboard/page.tsx` with the resolution logic + `BusinessSelection`.
3. Add `[businessId]/layout.tsx`: `useCurrentBusiness(businessId)`, set
   last-active cookie, redirect to `/dashboard` on 403/404, provide
   `BusinessContext`.
4. Move current `[businessId]/page.tsx` content to `settings/page.tsx`.

### Phase 3 — Onboarding flow
1. Build `BusinessSetupForm` (name + auto-slug, schema validation, inline API
   errors, Free-plan note).
2. Redirect to `/dashboard/<id>` on success; set `ordexa.pendingWelcome`.
3. Guard `/onboarding` against users who already have a business.

### Phase 4 — Dashboard home + checklist
1. Replace `[businessId]/page.tsx` with the analytics placeholder + welcome toast.
2. Build `SetupChecklist` (queries, progress, links, localStorage dismissal).
3. Add switcher cookie write.

### Phase 5 — Polish + i18n
1. EN/BN strings for all new UI.
2. Skeletons for `/dashboard` resolution and business layout.
3. Disabled/"Coming soon" checklist links until target pages exist.

### Phase 6 — Verification
- `tsc --noEmit` (frontend + backend).
- Manual:
  - 0 businesses → `/onboarding`; create → welcome toast → dashboard.
  - 1 business → direct redirect.
  - Multiple, no cookie → selection screen; choose → cookie set.
  - Multiple, valid cookie → last-active redirect.
  - Stale cookie → selection screen.
  - Delete only business → `/dashboard` → onboarding.
  - Visiting `/onboarding` with a business → redirect to dashboard.
  - Duplicate slug → inline error.
  - Network tab: business-scoped calls send `x-business-id`.
  - Checklist: incomplete → visible; skip all → 4 open; dismiss persists on
    reload; 5/5 auto-hides.

---

## 7. Edge cases

| Scenario | Expected |
|---|---|
| Token expires mid-onboarding | Middleware sends to login; return to `/onboarding`. |
| OAuth Meta denied | Callback redirects with `status=denied`; toast on integrations. |
| Duplicate slug | Inline form error, user edits slug. |
| 403 on `/dashboard/<foreignId>` | Redirect to `/dashboard` (resolver picks valid route). |
| Multiple tabs | Shared last-active cookie; last opened wins. |
| Business deleted while active | Next `/dashboard` resolution routes to onboarding/selection. |

---

## 8. Out of scope (this plan)

- Personal profile changes (owned by the user).
- The 6-step optional onboarding wizard and progress bar.
- Plan selection / SSLCommerz payment inside onboarding.
- Building the actual Products, Orders, Forms, Shipments, Integrations,
  Billing, or Analytics pages (checklist links are placeholders for now).
- Billing callback redirect changes.

---

## 9. Open risks

- **Checklist links** point at routes that do not exist yet. Render them as
  "Coming soon" until each page ships, otherwise they 404.
- **Meta OAuth** will still land on a stale URL if the callback redirect is not
  updated alongside the routing change.
- **Cookie vs localStorage** for last-active: cookie is shared across tabs and
  survives restarts; it is non-sensitive.
- **`/dashboard` flash**: the resolution page lives inside the dashboard shell,
  so the sidebar may render briefly before redirect. Acceptable; can be moved to
  a minimal layout later if it bothers us.
