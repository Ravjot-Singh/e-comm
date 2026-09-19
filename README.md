# COMMN

**COMMN Supply** — a full-stack ecommerce monolith with integrated support chat, video calls, and admin product management.

Built with a Node.js/TypeScript/Express backend, a React/Vite frontend, PostgreSQL via Drizzle ORM, Clerk authentication, Polar payments, and Stream Chat/Video — all served from a single container.

Deployed at :- https://e-comm-p75n.onrender.com

---

## Table of Contents

- [Project Overview](#project-overview)
- [Runtime Architecture](#runtime-architecture)
- [Authentication & Authorization](#authentication--authorization)
- [Database Schema](#database-schema)
- [Main Business Flows](#main-business-flows)
  - [Catalog Flow](#catalog-flow)
  - [Checkout Flow](#checkout-flow)
  - [Order Flow](#order-flow)
  - [Support Chat Flow](#support-chat-flow)
  - [Video Support Flow](#video-support-flow)
  - [Admin Product Flow](#admin-product-flow)
- [Observability](#observability)
- [Environment Variables](#environment-variables)
- [Engineering Requirements](#engineering-requirements)
- [Known Risks to Review](#known-risks-to-review)

---

## Project Overview

### Backend

**Location:** `backend/`

**Technology:**
- Node.js 22
- TypeScript
- Express 5
- PostgreSQL
- Drizzle ORM
- Clerk authentication
- Polar payments
- Stream Chat
- Stream Video
- ImageKit
- Sentry
- Zod validation
- Cron health checks

**Entry point:** `backend/src/index.ts`

**Structure:**

| Path | Responsibility |
|---|---|
| `src/index.ts` | Express application startup and middleware registration |
| `src/instrument.ts` | Sentry initialization |
| `src/routes/` | API route definitions |
| `src/controllers/` | Request handling and business logic |
| `src/db/index.ts` | PostgreSQL and Drizzle connection |
| `src/db/schema.ts` | Database tables and relationships |
| `src/lib/` | Integrations and shared helpers |
| `src/middlewares/` | Request middleware |
| `src/webhooks/` | Clerk and Polar webhook handlers |
| `scripts/seed.ts` | Initial product catalog seed |

### Frontend

**Location:** `frontend/`

**Technology:**
- React 19
- Vite
- React Router
- TanStack React Query
- Zustand
- Clerk React
- Tailwind CSS v4
- DaisyUI
- Lucide React
- Stream Chat React
- Stream Video React SDK
- Sentry React

**Structure:**

| Path | Responsibility |
|---|---|
| `src/main.jsx` | Application providers and React bootstrap |
| `src/router.jsx` | Route tree |
| `src/App.jsx` | Layout shell |
| `src/ProtectedRoute.jsx` | Authentication guard |
| `src/pages/` | Route-level screens |
| `src/components/` | Reusable UI components |
| `src/hooks/` | Page-level data and behavior hooks |
| `src/lib/api.js` | API client |
| `src/lib/imagekitUpload.js` | Direct ImageKit upload flow |
| `src/lib/imageKitUrl.js` | ImageKit transformations |
| `src/store/cart.js` | Persisted Zustand cart |
| `src/utils/format.js` | Formatting utilities |

---

## Runtime Architecture

The `Dockerfile` builds and runs the entire application as a **single container**:

1. Build the Vite frontend.
2. Compile the TypeScript backend.
3. Copy frontend assets into `/app/public`.
4. Copy backend output into `/app/dist`.
5. Express serves the API and frontend from **port 3001**.

Express provides:

| Route | Purpose |
|---|---|
| `GET /health` | Health check |
| `/api/me` | Current user info |
| `/api/products` | Product catalog |
| `/api/checkout` | Checkout session creation |
| `/api/orders` | Order management |
| `/api/stream` | Stream Chat/Video token issuance |
| `/api/admin` | Admin product management |
| `/webhooks/clerk` | Clerk user sync webhook |
| `/webhooks/polar` | Polar payment webhook |

All unmatched browser routes fall back to `public/index.html` so React Router can handle SPA navigation.

---

## Authentication & Authorization

**Clerk** is the authentication provider.

### Frontend
- `ClerkProvider`
- `useAuth`
- `SignInButton`
- `UserButton`
- `ProtectedRoute`

### Backend
- `clerkMiddleware()`
- `getAuth(req)`
- Clerk webhook signature verification

Clerk users are synchronized into the local `users` table via the Clerk webhook.

### Roles

| Role | Description |
|---|---|
| `customer` | Default role; can access their own orders |
| `support` | Can access all orders and send video invites |
| `admin` | Can access all orders and manage products |

Roles are read from **Clerk public metadata** and normalized by `backend/src/lib/roles.ts`.

### Authorization Rules
- Customers can access their own orders only.
- Support users can access all orders and send video invites.
- Admin users can access all orders and manage products.
- **Product administration must be enforced server-side**, not only hidden in the UI.
- Support chat and video support unlock only for **paid** orders.

---

## Database Schema

Defined in `backend/src/db/schema.ts` (PostgreSQL via Drizzle ORM).

### `users`
| Field | Notes |
|---|---|
| `id` | Primary key |
| `clerkUserId` | Synced from Clerk |
| `email` | |
| `displayName` | |
| `role` | `customer` \| `support` \| `admin` |
| `createdAt` / `updatedAt` | Timestamps |

### `products`
| Field | Notes |
|---|---|
| `id` | Primary key |
| `slug` | URL-friendly identifier |
| `name` | |
| `category` | |
| `description` | |
| `priceCents` | Price stored as integer cents |
| `currency` | |
| `imageUrl` | |
| `imageKitFileId` | Used for asset cleanup on deletion |
| `active` | Controls storefront visibility |
| `createdAt` | |

### `checkout_sessions`
| Field | Notes |
|---|---|
| `id` | Primary key |
| `userId` | |
| `polarCheckoutId` | |
| `lines` | JSON price snapshot (see below) |
| `totalCents` | |
| `currency` | |
| `createdAt` | |

`lines` JSON shape:

```ts
{
  productId: string;
  quantity: number;
  unitPriceCents: number;
}
```

### `orders`
| Field | Notes |
|---|---|
| `id` | Primary key |
| `userId` | |
| `status` | `pending` \| `paid` \| `failed` |
| `polarCheckoutId` | |
| `polarOrderId` | |
| `totalCents` | |
| `createdAt` / `updatedAt` | |

### `order_items`
| Field | Notes |
|---|---|
| `id` | Primary key |
| `orderId` | |
| `productId` | |
| `quantity` | |
| `unitPriceCents` | **Historical snapshot** — must not depend on current product prices |

---

## Main Business Flows

### Catalog Flow

1. Frontend requests product categories.
2. Frontend requests active products.
3. User optionally filters by category.
4. User opens a product by slug.
5. Product data comes from PostgreSQL.
6. Product images are optimized through ImageKit URL transformations.
7. User adds a product ID and quantity to the persisted Zustand cart.

**Relevant files:**
- `frontend/src/pages/HomePage.jsx`
- `frontend/src/pages/ProductPage.jsx`
- `frontend/src/hooks/useHomeCatalog.js`
- `frontend/src/hooks/useProductPage.js`
- `backend/src/routes/productRouter.ts`
- `backend/src/controllers/productController.ts`
- `frontend/src/store/cart.js`

### Checkout Flow

1. User adds products to the local cart.
2. Cart page reloads active product data from the backend.
3. User clicks checkout.
4. Frontend posts product IDs and quantities to `/api/checkout`.
5. Backend verifies Clerk authentication.
6. Backend validates the cart with Zod.
7. Backend loads active products from PostgreSQL.
8. Backend **recalculates totals using database prices** (never trusts frontend-supplied prices).
9. Backend stores a `checkout_sessions` price snapshot.
10. Backend creates a Polar checkout.
11. Browser redirects to Polar.
12. Polar redirects the browser to `/checkout/return`.
13. Polar separately sends a signed `order.paid` webhook.
14. Backend verifies the webhook signature.
15. Backend creates the `order` and `order_items` **transactionally**.
16. The checkout session is deleted after fulfillment.

> ⚠️ **Never trust frontend prices or payment completion state.** Fulfillment is driven exclusively by the verified Polar webhook, not the browser redirect.

**Relevant files:**
- `frontend/src/pages/CartPage.jsx`
- `frontend/src/hooks/useCartPage.js`
- `frontend/src/pages/CheckoutReturnPage.jsx`
- `backend/src/controllers/checkoutController.ts`
- `backend/src/webhooks/polar.ts`
- `backend/src/lib/polar.ts`

### Order Flow

Customers can view their own orders. Support and admins can view all orders.

**Endpoints:**
- `GET /api/orders`
- `GET /api/orders/:id`

**Order details include:**
- Order status
- Total
- Creation date
- Product line items
- Historical unit prices
- Product previews

**Relevant files:**
- `frontend/src/pages/OrdersPage.jsx`
- `frontend/src/pages/OrderDetailsPage.jsx`
- `frontend/src/pages/OrderSummaryPage.jsx`
- `frontend/src/hooks/useOrdersPage.js`
- `frontend/src/hooks/useOrderDetailsPage.js`
- `backend/src/routes/orderRouter.ts`
- `backend/src/controllers/orderController.ts`

### Support Chat Flow

Support chat is available **only when the order is paid**.

1. Frontend opens a paid order's chat page.
2. Frontend calls `POST /api/orders/:id/stream-channel`.
3. Backend validates ownership or staff access.
4. Backend verifies the order is paid.
5. Backend creates or configures a Stream channel named `order-{orderId}`.
6. Frontend requests `POST /api/stream/token`.
7. Backend creates or updates the Stream user.
8. Backend returns a Stream token.
9. Frontend connects to Stream Chat.
10. Frontend watches the order channel.

**Relevant files:**
- `frontend/src/pages/OrderChatPage.jsx`
- `frontend/src/hooks/useOrderChatPage.js`
- `backend/src/controllers/orderController.ts`
- `backend/src/controllers/streamController.ts`
- `backend/src/lib/stream.ts`

### Video Support Flow

Only **support** or **admin** users can send video invitations.

1. Staff clicks "Send video call invite."
2. Frontend calls `POST /api/orders/:id/video-invite`.
3. Backend verifies staff role and paid order status.
4. Backend adds customer and staff to the Stream channel.
5. Backend sends a chat message containing a call URL.
6. User opens `/orders/:id/call`.
7. Frontend requests a Stream token.
8. Frontend creates a Stream Video client.
9. Frontend joins the call named `order-{orderId}`.
10. Call controls allow users to leave and return to chat.

**Relevant files:**
- `frontend/src/pages/OrderVideoPage.jsx`
- `frontend/src/hooks/useOrderVideoPage.js`
- `backend/src/controllers/orderController.ts`

### Admin Product Flow

All admin routes use server-side `requireAdmin` middleware.

**Endpoints:**
- `GET /api/admin/imagekit/auth`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `PATCH /api/admin/products/:id`
- `DELETE /api/admin/products/:id`

**Admin behavior:**
- List all products, including inactive products.
- Create products.
- Update product fields.
- Toggle active state.
- Upload product images directly to ImageKit.
- Delete products **only when not referenced by `order_items`**.
- Delete associated ImageKit assets when products are deleted.

**Relevant files:**
- `frontend/src/pages/AdminProductsPage.jsx`
- `frontend/src/hooks/useAdminProductsPage.js`
- `frontend/src/components/AdminProductForm.jsx`
- `frontend/src/lib/imagekitUpload.js`
- `backend/src/routes/adminRouter.ts`
- `backend/src/controllers/adminController.ts`
- `backend/src/lib/imagekit.ts`

---

## Observability

**Sentry** is used on both frontend and backend.

**Frontend captures:**
- Network failures
- API errors
- React errors
- User identity
- Browser traces
- Session replay

**Backend captures:**
- Express errors
- Request user identity
- Traces
- Profiling information

> ⚠️ Review whether PII capture, replay masking, and trace sample rates are appropriate for production before shipping.

---

## Environment Variables

Backend validation lives in `backend/src/lib/env.ts`.

### Backend

```env
NODE_ENV=
PORT=

DATABASE_URL=

CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

FRONTEND_URL=

POLAR_ACCESS_TOKEN=
POLAR_WEBHOOK_SECRET=
POLAR_API_BASE=
POLAR_CHECKOUT_PRODUCT_ID=

STREAM_API_KEY=
STREAM_API_SECRET=

IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

SENTRY_DSN=
```

### Frontend (build-time)

```env
VITE_API_URL=
VITE_CLERK_PUBLISHABLE_KEY=
VITE_SENTRY_DSN=
VITE_IMAGEKIT_URL_ENDPOINT=
```

---

## Engineering Requirements

When analyzing or modifying this project:

1. Read the relevant existing files first.
2. Preserve current architecture and naming conventions.
3. Fix root causes instead of applying superficial patches.
4. Keep changes narrowly scoped.
5. Do not alter unrelated user changes.
6. Use existing libraries and helper functions.
7. Preserve server-side authorization.
8. Never trust client-side prices, roles, order status, or payment state.
9. Maintain transactional payment fulfillment.
10. Keep historical order prices immutable.
11. Add focused tests or validation for behavior that changes.
12. Validate the touched code after editing.
13. Do not commit or create branches unless explicitly requested.
14. Use `apply_patch` for code edits.
15. Report changed files, validation performed, and any remaining risks.

---

## Known Risks to Review

The following issues may arise and will be fixed in the nfuture:

- **CORS configuration** is currently broad and should be tightened.
- **Unsynchronized Clerk users** can cause backend errors if the webhook sync is missed or delayed.
- **Missing automated tests** across backend and frontend.
- **Checkout sessions being deleted after fulfillment** — confirm this doesn't break retries or auditability.
- **Currency handling** currently defaults to USD in several frontend paths.
- **Database connection pool configuration and shutdown** behavior.
- **Product deletion and ImageKit cleanup consistency** — ensure orphaned assets aren't left behind on partial failures.
- **Duplicate Stream channel creation** behavior when a chat is opened multiple times.
- **Race conditions between the Polar redirect and webhook fulfillment** — the redirect must never be treated as proof of payment.
