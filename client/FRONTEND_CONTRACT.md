# 🚚 Delivery Tracker — Frontend Master Contract

> **Source of Truth** for the `client/` Vite + React app.
> Every API endpoint, data shape, role rule, and UI page described here is derived directly from
> the `server/` codebase (routes, services, Prisma schema, lifecycle constants).
> **Do NOT deviate from this contract without first updating it.**

---

## Table of Contents

1. [Tech Stack & Tooling](#1-tech-stack--tooling)
2. [Project Structure](#2-project-structure)
3. [Design System](#3-design-system)
4. [Auth & Role Model](#4-auth--role-model)
5. [API Layer — Base Config](#5-api-layer--base-config)
6. [All API Endpoints](#6-all-api-endpoints)
   - [6.1 Identity / Auth](#61-identity--auth)
   - [6.2 Pricing — Quote](#62-pricing--quote)
   - [6.3 Orders](#63-orders)
   - [6.4 Assignment](#64-assignment)
   - [6.5 Billing — Invoices & Payments](#65-billing--invoices--payments)
   - [6.6 Configuration (Admin)](#66-configuration-admin)
   - [6.7 Notifications](#67-notifications)
   - [6.8 Webhooks (Admin)](#68-webhooks-admin)
7. [TypeScript Types — Derived from Prisma Schema](#7-typescript-types--derived-from-prisma-schema)
8. [Order Status Lifecycle](#8-order-status-lifecycle)
9. [Pricing Engine — What the UI Must Show](#9-pricing-engine--what-the-ui-must-show)
10. [Pages & Components Map](#10-pages--components-map)
    - [10.1 Customer Pages](#101-customer-pages)
    - [10.2 Agent Pages](#102-agent-pages)
    - [10.3 Admin Pages](#103-admin-pages)
    - [10.4 Public / Shared Pages](#104-public--shared-pages)
11. [State Management Strategy](#11-state-management-strategy)
12. [Form Validation Rules](#12-form-validation-rules)
13. [Error Handling Contract](#13-error-handling-contract)
14. [Key Business Rules the UI Must Enforce](#14-key-business-rules-the-ui-must-enforce)
15. [Framer Motion Presets](#15-framer-motion-presets)
16. [Status Badge Colour Helper](#16-status-badge-colour-helper)
17. [Environment Variables](#17-environment-variables-client)

---

## 1. Tech Stack & Tooling

| Layer | Library | Version | Notes |
|---|---|---|---|
| Framework | **React** | ^19 | Already scaffolded |
| Language | **TypeScript** | ~6 | Strict mode |
| Build Tool | **Vite** | ^8 | `npm run dev` → `http://localhost:5173` |
| UI Components | **Chakra UI** | v3 (`@chakra-ui/react`) | Primary design system |
| Animation | **Framer Motion** | v11 | Page transitions + micro-animations |
| Routing | **React Router** | v7 (`react-router-dom`) | File-based page routing |
| Data Fetching | **TanStack Query** | v5 (`@tanstack/react-query`) | All server state |
| HTTP Client | **Axios** | latest | Centralised instance + interceptors |
| Forms | **React Hook Form** | v7 + **Zod** | Mirror server Zod schemas exactly |
| Date Handling | **date-fns** | v4 | Format timestamps |
| Icons | **react-icons** | latest | Use Lucide set (`react-icons/lu`) |
| Charts | **Recharts** | latest | Admin KPI charts |
| Backend Base URL | `http://localhost:4000/api/v1` | — | Overridable via `VITE_API_URL` |

### Install Command (run once in `client/`)

```bash
npm install @chakra-ui/react framer-motion react-router-dom \
  @tanstack/react-query axios react-hook-form zod @hookform/resolvers \
  date-fns react-icons recharts uuid
npm install -D @types/uuid
```

---

## 2. Project Structure

```
client/src/
├── api/                        # Axios instance + per-domain API functions
│   ├── client.ts               # Base Axios instance, interceptors, token refresh
│   ├── auth.api.ts
│   ├── orders.api.ts
│   ├── pricing.api.ts
│   ├── assignment.api.ts
│   ├── billing.api.ts
│   ├── config.api.ts
│   ├── notifications.api.ts
│   └── webhooks.api.ts
├── components/                 # Reusable, domain-agnostic UI components
│   ├── layout/                 # AppShell, Sidebar, Navbar, MobileDrawer
│   ├── orders/                 # OrderCard, TrackingTimeline, StatusBadge
│   ├── pricing/                # PricingBreakdownCard, QuoteForm
│   ├── forms/                  # Shared form primitives (PincodeInput, DimensionInput)
│   └── ui/                     # LoadingSpinner, EmptyState, ErrorBoundary, PageHeading
├── features/                   # Feature modules (collocated hooks + page logic)
│   ├── auth/
│   ├── orders/
│   ├── pricing/
│   ├── assignment/
│   ├── billing/
│   ├── configuration/
│   └── notifications/
├── hooks/                      # Global custom hooks
│   ├── useAuth.ts              # Auth context consumer
│   └── useRole.ts              # Role guard helper
├── pages/                      # Route-level page components
│   ├── public/                 # LandingPage, LoginPage, RegisterPage, TrackPage
│   ├── customer/               # Dashboard, NewOrder, OrderDetail, ReschedulePage
│   ├── agent/                  # AgentDashboard, AgentOrderList, AgentOrderDetail
│   └── admin/                  # AdminDashboard, AdminOrders, ZoneManager, etc.
├── providers/                  # ChakraProvider, QueryClientProvider, AuthProvider
├── router/                     # React Router config, ProtectedRoute, RoleRoute
├── store/                      # Auth store (Zustand or React Context)
│   └── auth.store.ts
├── types/                      # All shared TypeScript interfaces (see §7)
│   └── index.ts
├── utils/
│   ├── formatDate.ts
│   ├── formatCurrency.ts
│   ├── statusColor.ts          # getStatusColor(), isTerminalStatus(), canReschedule()
│   └── motion.ts               # Framer Motion presets
├── main.tsx
└── App.tsx
```

---

## 3. Design System

### 3.1 Color Palette (Chakra theme tokens)

```ts
// src/theme.ts
const colors = {
  brand: {
    50:  '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    400: '#60a5fa',
    500: '#3b82f6',  // primary — buttons, links, focus rings
    600: '#2563eb',
    700: '#1d4ed8',
    900: '#1e3a8a',
  },
  // Per-status palette — used by StatusBadge, TrackingTimeline nodes
  status: {
    CREATED:          '#a78bfa',  // violet
    ASSIGNED:         '#60a5fa',  // blue
    PICKED_UP:        '#34d399',  // emerald
    IN_TRANSIT:       '#fbbf24',  // amber
    OUT_FOR_DELIVERY: '#fb923c',  // orange
    DELIVERED:        '#22c55e',  // green
    FAILED:           '#f87171',  // red
    RESCHEDULED:      '#818cf8',  // indigo
    CANCELLED:        '#9ca3af',  // gray
  },
};
```

### 3.2 Typography

```ts
fonts: {
  heading: `'Inter', sans-serif`,
  body:    `'Inter', sans-serif`,
}
// Google Fonts: Inter — weights 400, 500, 600, 700
```

### 3.3 Global Conventions

| Property | Value |
|---|---|
| Background (dark) | `gray.950` |
| Background (light) | `white` |
| Card style | Glassmorphism: `bg=whiteAlpha.50 backdropFilter=blur(12px) border=1px solid whiteAlpha.200` |
| Card radius | `xl` (12 px) |
| Button / input radius | `md` (6 px) |
| Spacing base unit | 4 px (Chakra default) |
| Color mode | Support both; default to dark |
| Page transitions | `AnimatePresence` + `fadeInUp` preset (see §15) |
| Status badges | Pill shape (`borderRadius="full"`), colour from status palette |
| Decimal values | All Prisma `Decimal` fields arrive as strings — always `parseFloat()` before display |

---

## 4. Auth & Role Model

### 4.1 Roles (from Prisma `Role` enum)

| Role | Description | Can Register Publicly |
|---|---|---|
| `CUSTOMER` | Places & tracks own orders | ✅ |
| `AGENT` | Picks up & delivers assigned orders | ✅ |
| `ADMIN` | Full access; MFA mandatory for sensitive endpoints | ❌ (seeded / created by Admin) |

### 4.2 Token Flow

```
POST /auth/register           → { user }
POST /auth/login              → LoginResult
  ↳ if !requiresMfa           → { accessToken, refreshToken, user }
  ↳ if requiresMfa            → { requiresMfa: true, challengeToken }
    POST /auth/mfa/challenge   → { accessToken, refreshToken, user }
    POST /auth/mfa/backup-code → { accessToken, refreshToken, user }

POST /auth/refresh            → { accessToken, refreshToken }
POST /auth/logout             → 204
POST /auth/google             → LoginResult
```

- **Access Token**: 15-min expiry. Sent as `Authorization: Bearer <token>` on every request.
- **Refresh Token**: 7-day expiry. Stored in `localStorage`. Used by Axios interceptor for silent refresh.
- **MFA requirement**: Admins must have MFA enabled (`user.mfaEnabled === true`) **before** any admin-only endpoint will respond with 200. Redirect to `/admin/mfa-setup` if not enabled.

### 4.3 localStorage Keys

```ts
const ACCESS_TOKEN_KEY  = 'dt_access_token';
const REFRESH_TOKEN_KEY = 'dt_refresh_token';
const USER_KEY          = 'dt_user';
```

### 4.4 Auth Context Shape

```ts
interface AuthContextValue {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAgent: boolean;
  isCustomer: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}
```

---

## 5. API Layer — Base Config

```ts
// src/api/client.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// ── Attach access token ────────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dt_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Silent refresh on 401 ──────────────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem('dt_refresh_token');
      if (!refresh) { window.location.href = '/auth/login'; return Promise.reject(error); }
      const { data } = await api.post('/auth/refresh', { refreshToken: refresh });
      localStorage.setItem('dt_access_token', data.accessToken);
      localStorage.setItem('dt_refresh_token', data.refreshToken);
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    }
    return Promise.reject(error);
  }
);
```

### Idempotency Key Header

Required for `POST /orders` and `POST /orders/:id/payments/collect`.
Generate a UUID v4 client-side per attempt:

```ts
import { v4 as uuid } from 'uuid';

api.post('/orders', body, {
  headers: { 'Idempotency-Key': uuid() },
});
```

---

## 6. All API Endpoints

Base: `{VITE_API_URL}/...`  (e.g. `http://localhost:4000/api/v1`)

---

### 6.1 Identity / Auth

| Method | Path | Auth Required | Body / Query | Notes |
|---|---|---|---|---|
| `POST` | `/auth/register` | ❌ | `RegisterBody` | Role: CUSTOMER or AGENT only |
| `POST` | `/auth/login` | ❌ (rate-limited) | `LoginBody` | Returns tokens OR MFA challenge |
| `GET`  | `/auth/me` | ✅ Bearer | — | Returns current `UserProfile` |
| `POST` | `/auth/refresh` | ❌ | `{ refreshToken }` | Returns new `TokenPair` |
| `POST` | `/auth/logout` | ❌ | `{ refreshToken }` | 204 |
| `POST` | `/auth/google` | ❌ | `{ idToken: string }` | Google SSO — returns `LoginResult` |
| `POST` | `/auth/mfa/setup` | ✅ Bearer | — | Returns `{ qrUri, secret }` |
| `POST` | `/auth/mfa/confirm` | ✅ Bearer | `{ code: string }` | Returns `{ backupCodes: string[] }` |
| `POST` | `/auth/mfa/challenge` | ❌ (rate-limited) | `{ challengeToken, code }` | Returns `LoginResult` |
| `POST` | `/auth/mfa/backup-code` | ❌ (rate-limited) | `{ challengeToken, backupCode }` | Returns `LoginResult` |
| `POST` | `/auth/mfa/disable` | ✅ Bearer | `{ code: string }` | 200 |

**Body Types:**

```ts
interface RegisterBody {
  name: string;        // 2–120 chars
  email: string;       // valid email
  password: string;    // 8–128 chars
  role: 'CUSTOMER' | 'AGENT';
}

interface LoginBody {
  email: string;
  password: string;    // min 1 char
}

interface LoginResult {
  accessToken?: string;
  refreshToken?: string;
  user?: UserProfile;
  requiresMfa?: boolean;
  challengeToken?: string;  // present when requiresMfa === true
}
```

---

### 6.2 Pricing — Quote

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| `POST` | `/pricing/quote` | ✅ Bearer (any role) | `QuoteBody` | `PricingSnapshot` |

```ts
interface QuoteBody {
  pickupPincode: string;   // exactly 6 digits
  dropPincode: string;     // exactly 6 digits
  lengthCm: number;        // positive
  breadthCm: number;       // positive
  heightCm: number;        // positive
  weightKg: number;        // positive
  orderType: 'B2B' | 'B2C';
  paymentType: 'PREPAID' | 'COD';
}

interface PricingSnapshot {
  inputs: QuoteBody;
  pickupZoneId: string;
  pickupZoneName: string;
  dropZoneId: string;
  dropZoneName: string;
  shipmentType: 'INTRA' | 'INTER';
  volumetricWeight: number;         // L×B×H ÷ volumetricDivisor (default 5000)
  billableWeight: number;           // max(actualWeight, volumetricWeight)
  appliedRateCardId: string;
  appliedRateCardVersion: number;
  breakdown: {
    base: number;
    weight: number;
    cod: number;
    fuel: number;
    tax: number;
    discount: number;
    total: number;
  };
  configVersion: {
    volumetricDivisor: number;
    codCharge: number;
    fuelPercentage: number;
  };
}
```

> **Critical UI rule**: Always call `/pricing/quote` first and show `breakdown` to the customer **before** they can confirm the order. The server re-runs the same pipeline on `POST /orders` and freezes the snapshot — but the customer must see the quote first (BR-001).

---

### 6.3 Orders

All routes require `Bearer` token. Access is role-scoped server-side.

| Method | Path | Auth | Special Header | Notes |
|---|---|---|---|---|
| `POST`  | `/orders` | ✅ | `Idempotency-Key` | Create order |
| `GET`   | `/orders` | ✅ | — | List (role-filtered: Customer=own, Agent=assigned, Admin=all) |
| `GET`   | `/orders/:id` | ✅ | — | Single order detail |
| `GET`   | `/orders/:id/tracking` | ✅ | — | Immutable tracking timeline |
| `PATCH` | `/orders/:id/status` | ✅ | — | Agent or Admin only |
| `POST`  | `/orders/:id/reschedule` | ✅ | — | Customer or Admin; order must be FAILED |

**Create Order Body:**

```ts
interface CreateOrderBody {
  pickupPincode: string;   // 6-digit
  dropPincode: string;     // 6-digit
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  weightKg: number;
  orderType: 'B2B' | 'B2C';
  paymentType: 'PREPAID' | 'COD';
  buyerGstin?: string;     // REQUIRED when orderType === 'B2B', exactly 15 chars
  pickupAddress: { line1: string; line2?: string };
  dropAddress:   { line1: string; line2?: string };
  customerId?: string;     // Admin only — create on behalf of a customer (UUID)
}
```

**List Orders Query Params:**

```ts
interface ListOrdersQuery {
  status?: OrderStatus;    // filter by enum value
  zone?: string;           // UUID — filter by pickupZoneId
  agentId?: string;        // UUID — filter by active assignment
}
```

**Update Status Body:**

```ts
interface UpdateStatusBody {
  newStatus: OrderStatus;
  remarks?: string;                    // REQUIRED when override === true
  metadata?: Record<string, unknown>;
  collectionAmount?: number;           // REQUIRED for COD orders when newStatus === 'DELIVERED'
  override?: boolean;                  // Admin only — bypasses FSM guard
}
```

**Reschedule Body:**

```ts
interface RescheduleBody {
  newDate: string;   // ISO 8601 datetime — must be in the future
}
```

**Order Response Shape:**

```ts
interface Order {
  id: string;
  trackingNumber: string;
  customerId: string;
  pickupAddressId: string;
  dropAddressId: string;
  pickupZoneId: string;
  dropZoneId: string;
  orderType: OrderType;
  paymentType: PaymentMethod;
  buyerGstin: string | null;
  lengthCm: string;           // Prisma Decimal → string; use parseFloat()
  breadthCm: string;
  heightCm: string;
  actualWeightKg: string;
  pricingSnapshot: PricingSnapshot;
  status: OrderStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
```

**Tracking Event Shape:**

```ts
interface TrackingEvent {
  id: string;
  orderId: string;
  status: string;
  actorId: string;
  remarks: string | null;
  metadata: Record<string, unknown> | null;
  timestamp: string;
}
```

---

### 6.4 Assignment

| Method | Path | Auth | Role | MFA? | Notes |
|---|---|---|---|---|---|
| `GET`   | `/agents` | ✅ | Admin | ✅ | List agents; supports zone+availability filters |
| `PATCH` | `/agents/me/availability` | ✅ | Agent | ❌ | Toggle AVAILABLE / OFFLINE |
| `GET`   | `/agents/me/orders` | ✅ | Agent | ❌ | My active assigned orders |
| `POST`  | `/orders/:id/assign` | ✅ | Admin | ✅ | Manual assign — specify agentId |
| `POST`  | `/orders/:id/auto-assign` | ✅ | Admin | ✅ | Auto-assign (fewest-active-orders in pickup zone) |
| `POST`  | `/orders/:id/reassign` | ✅ | Admin | ✅ | Reassign; pass agentId or omit for auto |

**List Agents Query:**

```ts
interface ListAgentsQuery {
  zone?: string;                        // UUID
  availability?: 'AVAILABLE' | 'OFFLINE';
}
```

**Toggle Availability Body:**

```ts
interface ToggleAvailabilityBody {
  status: 'AVAILABLE' | 'OFFLINE';
}
```

**Manual Assign Body:**

```ts
interface ManualAssignBody {
  agentId: string;   // UUID
}
```

**Reassign Body:**

```ts
interface ReassignBody {
  agentId?: string;  // UUID — omit to trigger auto-assign logic
}
```

**Agent Response Shape:**

```ts
interface Agent {
  id: string;
  userId: string;
  zoneId: string;
  availabilityStatus: AvailabilityStatus;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string; email: string };
  zone: Zone;
}
```

---

### 6.5 Billing — Invoices & Payments

| Method | Path | Auth | Role | MFA? | Special Header |
|---|---|---|---|---|---|
| `GET`  | `/invoices` | ✅ | Admin | ✅ | — |
| `GET`  | `/orders/:id/invoice` | ✅ | Any | ❌ | — |
| `POST` | `/orders/:id/payments/collect` | ✅ | Agent | ❌ | `Idempotency-Key` |
| `GET`  | `/orders/:id/payments` | ✅ | Any | ❌ | — |

**List Invoices Query:**

```ts
interface ListInvoicesQuery {
  zone?: string;       // UUID
  agentId?: string;    // UUID
  dateFrom?: string;   // ISO datetime
  dateTo?: string;     // ISO datetime
}
```

**Invoice Shape:**

```ts
interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;           // format: INV-{year}-{trackingNumber}
  invoiceDate: string;
  sellerGstin: string;
  buyerGstin: string | null;
  pickupState: string;
  dropState: string;
  taxableValue: string;            // Decimal string
  cgst: string;                    // intra-state half
  sgst: string;                    // intra-state half
  igst: string;                    // inter-state full
  total: string;
  status: 'ISSUED' | 'CANCELLED';
  createdAt: string;
}
```

**Collect Payment Body:**

```ts
interface CollectPaymentBody {
  amount: number;   // positive
}
```

**Payment Shape:**

```ts
interface Payment {
  id: string;
  orderId: string;
  invoiceId: string | null;
  amount: string;                   // Decimal string
  method: PaymentMethod;
  status: PaymentStatus;
  collectedBy: string | null;
  collectedAt: string | null;
  createdAt: string;
}
```

---

### 6.6 Configuration (Admin)

> All routes require `Bearer + MFA`. Admin-only.

**Zones:**

| Method | Path | Body |
|---|---|---|
| `GET`    | `/zones` | — |
| `POST`   | `/zones` | `{ name: string }` (2–100 chars) |
| `PUT`    | `/zones/:id` | `{ name: string }` |
| `DELETE` | `/zones/:id` | — |

**Pincodes:**

| Method | Path | Body |
|---|---|---|
| `GET`    | `/zones/:id/pincodes` | — |
| `POST`   | `/zones/:id/pincodes` | `{ pincode: string }` (6-digit, globally unique) |
| `DELETE` | `/pincodes/:id` | — |

**Rate Cards:**

| Method | Path | Body |
|---|---|---|
| `GET`  | `/rate-cards` | — |
| `POST` | `/rate-cards` | `CreateRateCardBody` |
| `PUT`  | `/rate-cards/:id` | `UpdateRateCardBody` |

```ts
interface CreateRateCardBody {
  shipmentType: 'INTRA' | 'INTER';
  orderType: 'B2B' | 'B2C';
  baseCharge: number;         // ≥ 0
  perKgRate: number;          // ≥ 0
  effectiveFrom?: string;     // ISO datetime; defaults to now()
}

interface UpdateRateCardBody {
  baseCharge: number;
  perKgRate: number;
  effectiveFrom?: string;
}
```

**Rate Card Shape:**

```ts
interface RateCard {
  id: string;
  shipmentType: ShipmentType;
  orderType: OrderType;
  baseCharge: string;         // Decimal string
  perKgRate: string;
  version: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  status: RateCardStatus;
}
```

**System Config:**

| Method | Path | Body |
|---|---|---|
| `GET` | `/config` | — |
| `PUT` | `/config/:key` | `{ value: string }` |

**Known Config Keys:**

| Key | Description | Example |
|---|---|---|
| `volumetric_divisor` | L×B×H ÷ this = volumetric kg | `"5000"` |
| `cod_charge` | Flat COD surcharge per order (INR) | `"50"` |
| `fuel_percentage` | % surcharge on (base+weight+cod) | `"5"` |
| `tax_rate` | % tax on (base+weight+cod+fuel) | `"18"` |

---

### 6.7 Notifications

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/orders/:id/notifications` | ✅ Bearer | List notifications for order |

**Notification Shape:**

```ts
interface Notification {
  id: string;
  orderId: string;
  channel: 'EMAIL' | 'SMS';
  payload: {
    event: 'ORDER_STATUS_CHANGED';
    status: OrderStatus;
    trackingNumber: string;
  };
  status: 'PENDING' | 'SENT' | 'FAILED';
  sentAt: string | null;
}
```

---

### 6.8 Webhooks (Admin)

> All require `Bearer + MFA`. Admin-only.

| Method | Path | Body |
|---|---|---|
| `POST`   | `/webhooks` | `CreateWebhookBody` |
| `GET`    | `/webhooks` | — |
| `DELETE` | `/webhooks/:id` | — |
| `GET`    | `/webhooks/:id/deliveries` | — |

```ts
interface CreateWebhookBody {
  url: string;
  eventTypes: Array<'ORDER_STATUS_CHANGED' | 'INVOICE_ISSUED'>;  // min 1
}

interface WebhookSubscription {
  id: string;
  ownerId: string;
  url: string;
  eventTypes: WebhookEventType[];
  status: 'ACTIVE' | 'DISABLED';
  createdAt: string;
}

interface WebhookDelivery {
  id: string;
  subscriptionId: string;
  orderId: string | null;
  eventType: WebhookEventType;
  payload: Record<string, unknown>;
  attempt: number;
  status: 'PENDING' | 'SENT' | 'FAILED';
  deliveredAt: string | null;
  createdAt: string;
}
```

---

## 7. TypeScript Types — Derived from Prisma Schema

Place all of the following in `src/types/index.ts`:

```ts
// ─── Enums ────────────────────────────────────────────────────────────────────

export type Role               = 'ADMIN' | 'CUSTOMER' | 'AGENT';
export type AuthProvider       = 'LOCAL' | 'GOOGLE';
export type UserStatus         = 'ACTIVE' | 'INACTIVE';
export type AvailabilityStatus = 'AVAILABLE' | 'OFFLINE';
export type ShipmentType       = 'INTRA' | 'INTER';
export type OrderType          = 'B2B' | 'B2C';
export type PaymentMethod      = 'PREPAID' | 'COD';
export type RateCardStatus     = 'ACTIVE' | 'INACTIVE';
export type InvoiceStatus      = 'ISSUED' | 'CANCELLED';
export type PaymentStatus      = 'PENDING' | 'COMPLETED' | 'REFUNDED';
export type NotificationChannel = 'EMAIL' | 'SMS';
export type NotificationStatus  = 'PENDING' | 'SENT' | 'FAILED';
export type WebhookEventType   = 'ORDER_STATUS_CHANGED' | 'INVOICE_ISSUED';
export type WebhookSubscriptionStatus = 'ACTIVE' | 'DISABLED';
export type WebhookDeliveryStatus     = 'PENDING' | 'SENT' | 'FAILED';

export type OrderStatus =
  | 'CREATED'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED'
  | 'RESCHEDULED'
  | 'CANCELLED';

// ─── Core Entities ────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  authProvider: AuthProvider;
  mfaEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResult extends Partial<TokenPair> {
  user?: UserProfile;
  requiresMfa?: boolean;
  challengeToken?: string;
}

export interface Zone {
  id: string;
  name: string;
}

export interface ZonePincode {
  id: string;
  zoneId: string;
  pincode: string;
}

export interface RateCard {
  id: string;
  shipmentType: ShipmentType;
  orderType: OrderType;
  baseCharge: string;
  perKgRate: string;
  version: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  status: RateCardStatus;
}

export interface ConfigEntry {
  key: string;
  value: string;
}

export interface PricingBreakdown {
  base: number;
  weight: number;
  cod: number;
  fuel: number;
  tax: number;
  discount: number;
  total: number;
}

export interface PricingSnapshot {
  inputs: QuoteBody;
  pickupZoneId: string;
  pickupZoneName: string;
  dropZoneId: string;
  dropZoneName: string;
  shipmentType: ShipmentType;
  volumetricWeight: number;
  billableWeight: number;
  appliedRateCardId: string;
  appliedRateCardVersion: number;
  breakdown: PricingBreakdown;
  configVersion: {
    volumetricDivisor: number;
    codCharge: number;
    fuelPercentage: number;
  };
}

export interface Order {
  id: string;
  trackingNumber: string;
  customerId: string;
  pickupAddressId: string;
  dropAddressId: string;
  pickupZoneId: string;
  dropZoneId: string;
  orderType: OrderType;
  paymentType: PaymentMethod;
  buyerGstin: string | null;
  lengthCm: string;
  breadthCm: string;
  heightCm: string;
  actualWeightKg: string;
  pricingSnapshot: PricingSnapshot;
  status: OrderStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingEvent {
  id: string;
  orderId: string;
  status: string;
  actorId: string;
  remarks: string | null;
  metadata: Record<string, unknown> | null;
  timestamp: string;
}

export interface Agent {
  id: string;
  userId: string;
  zoneId: string;
  availabilityStatus: AvailabilityStatus;
  createdAt: string;
  updatedAt: string;
  user: Pick<UserProfile, 'id' | 'name' | 'email'>;
  zone: Zone;
}

export interface Assignment {
  id: string;
  orderId: string;
  agentId: string;
  assignedAt: string;
  assignedBy: string | null;
  reason: string;
  isActive: boolean;
}

export interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;
  invoiceDate: string;
  sellerGstin: string;
  buyerGstin: string | null;
  pickupState: string;
  dropState: string;
  taxableValue: string;
  cgst: string;
  sgst: string;
  igst: string;
  total: string;
  status: InvoiceStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  invoiceId: string | null;
  amount: string;
  method: PaymentMethod;
  status: PaymentStatus;
  collectedBy: string | null;
  collectedAt: string | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  orderId: string;
  channel: NotificationChannel;
  payload: Record<string, unknown>;
  status: NotificationStatus;
  sentAt: string | null;
}

export interface WebhookSubscription {
  id: string;
  ownerId: string;
  url: string;
  eventTypes: WebhookEventType[];
  status: WebhookSubscriptionStatus;
  createdAt: string;
}

export interface WebhookDelivery {
  id: string;
  subscriptionId: string;
  orderId: string | null;
  eventType: WebhookEventType;
  payload: Record<string, unknown>;
  attempt: number;
  status: WebhookDeliveryStatus;
  deliveredAt: string | null;
  createdAt: string;
}

// ─── Form Body Types ───────────────────────────────────────────────────────────

export interface QuoteBody {
  pickupPincode: string;
  dropPincode: string;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  weightKg: number;
  orderType: OrderType;
  paymentType: PaymentMethod;
}

export interface CreateOrderBody extends QuoteBody {
  buyerGstin?: string;
  pickupAddress: { line1: string; line2?: string };
  dropAddress:   { line1: string; line2?: string };
  customerId?: string;   // Admin-only
}
```

---

## 8. Order Status Lifecycle

Exact FSM from `server/src/domains/lifecycle/lifecycle.constants.ts`:

```
CREATED ──────────────────────────────────────────► CANCELLED (terminal)
   │
   ▼
ASSIGNED ─────────────────────────────────────────► CANCELLED (terminal)
   │
   ▼
PICKED_UP
   │
   ▼
IN_TRANSIT
   │
   ▼
OUT_FOR_DELIVERY ──────► FAILED ──► RESCHEDULED ──► ASSIGNED  (loop back)
   │
   ▼
DELIVERED  ◄── TERMINAL — no further transitions allowed
```

### Actor-Allowed Transitions

| Actor | Can Trigger |
|---|---|
| **Agent** | ASSIGNED→PICKED_UP, PICKED_UP→IN_TRANSIT, IN_TRANSIT→OUT_FOR_DELIVERY, OUT_FOR_DELIVERY→DELIVERED, OUT_FOR_DELIVERY→FAILED |
| **Admin** | Any transition with `override: true` + mandatory `remarks` |
| **Customer** | Cannot change status directly. Can only POST to `/orders/:id/reschedule` when status is FAILED |

### COD Delivery Rule (BR-014)

When an Agent marks `DELIVERED` on a COD order, the UI **must** present a `collectionAmount` input field. The server returns `400` if it is absent.

### Reschedule Auto-flow

When Customer POSTs `/orders/:id/reschedule`:
1. Server transitions: FAILED → RESCHEDULED (tracking event logged)
2. Server auto-assigns a new agent (RESCHEDULED → ASSIGNED, tracking event logged)

The UI only needs to send `{ newDate: "<ISO string>" }` and then refresh the order detail.

---

## 9. Pricing Engine — What the UI Must Show

Display the full `PricingSnapshot` before order confirmation (BR-001):

```
┌─────────────────────────────────────────────┐
│  📦  Pricing Breakdown                       │
├─────────────────────────────────────────────┤
│  Pickup Zone:          {pickupZoneName}      │
│  Drop Zone:            {dropZoneName}        │
│  Shipment Type:        INTRA / INTER         │
├─────────────────────────────────────────────┤
│  Actual Weight:        {inputs.weightKg} kg  │
│  Volumetric Weight:    {volumetricWeight} kg │
│    (L×B×H ÷ {configVersion.volumetricDivisor})
│  ► Billable Weight:   {billableWeight} kg    │  ← highlight (it's the max)
├─────────────────────────────────────────────┤
│  Base Charge:          ₹{breakdown.base}     │
│  Weight Charge:        ₹{breakdown.weight}   │
│  COD Surcharge:        ₹{breakdown.cod}      │  ← 0 when PREPAID
│  Fuel Surcharge:       ₹{breakdown.fuel}     │
│  Tax:                  ₹{breakdown.tax}      │
│  Discount:            -₹{breakdown.discount} │
├─────────────────────────────────────────────┤
│  ► TOTAL:              ₹{breakdown.total}    │  ← bold + large
├─────────────────────────────────────────────┤
│  Rate Card v{appliedRateCardVersion}         │
└─────────────────────────────────────────────┘
```

Once the order is confirmed, always display `order.pricingSnapshot.breakdown.total` (the frozen snapshot) — **never** recompute it on the frontend.

---

## 10. Pages & Components Map

### 10.1 Customer Pages

| Route | Component | Key Features |
|---|---|---|
| `/` | `<LandingPage />` | Hero, tracking CTA, feature highlights |
| `/track/:trackingNumber` | `<PublicTrackPage />` | Live status + timeline, no auth needed |
| `/auth/login` | `<LoginPage />` | Email+password, Google SSO, link to register |
| `/auth/register` | `<RegisterPage />` | Role selector: CUSTOMER or AGENT |
| `/auth/mfa-challenge` | `<MfaChallengePage />` | 6-digit OTP input OR backup code tab |
| `/dashboard` | `<CustomerDashboard />` | Order list, quick "Place Order" button |
| `/orders/new` | `<NewOrderPage />` | Multi-step wizard (see below) |
| `/orders/:id` | `<OrderDetailPage />` | Status badge, tracking timeline, invoice tab, reschedule CTA |
| `/orders/:id/reschedule` | `<ReschedulePage />` | Date picker — shown only when status === FAILED |
| `/profile` | `<ProfilePage />` | Account info, MFA setup/disable |

**New Order — 3-Step Wizard:**

```
Step 1 — Package & Shipping Details
  Fields: pickupPincode, dropPincode, L, B, H, weightKg, orderType, paymentType
  Action: POST /pricing/quote → render PricingBreakdownCard → "Continue"

Step 2 — Address Details
  Fields: pickupAddress.line1, pickupAddress.line2?, dropAddress.line1, dropAddress.line2?
  Conditional: buyerGstin field shown only when orderType === 'B2B'

Step 3 — Review & Confirm
  Display: Full order summary + frozen PricingBreakdownCard
  Action: POST /orders (Idempotency-Key header required)
  On success: navigate to /orders/:newOrderId
```

---

### 10.2 Agent Pages

| Route | Component | Key Features |
|---|---|---|
| `/auth/register` | `<RegisterPage />` | Role: AGENT |
| `/agent/dashboard` | `<AgentDashboard />` | Availability toggle, assigned order count |
| `/agent/orders` | `<AgentOrderList />` | Active orders from `GET /agents/me/orders` |
| `/agent/orders/:id` | `<AgentOrderDetail />` | Status update buttons (context-aware) |

**Status Update Button Logic per current status:**

```
ASSIGNED          → [Mark Picked Up]
PICKED_UP         → [Mark In Transit]
IN_TRANSIT        → [Mark Out for Delivery]
OUT_FOR_DELIVERY  → [Mark Delivered]  [Mark Failed]
                      ↳ if COD: show collectionAmount input before confirming DELIVERED
DELIVERED         → [View Invoice]  (no status buttons)
FAILED            → (No agent action — customer must reschedule)
```

---

### 10.3 Admin Pages

| Route | Component | Key Features |
|---|---|---|
| `/admin/mfa-setup` | `<AdminMfaSetup />` | QR code display, confirm code, show backup codes |
| `/admin/dashboard` | `<AdminDashboard />` | KPI cards (total orders, by-status counts), Recharts pie/bar |
| `/admin/orders` | `<AdminOrderList />` | All orders; filter by status, zone, agent |
| `/admin/orders/:id` | `<AdminOrderDetail />` | Override status (requires remarks), assign/reassign panel |
| `/admin/agents` | `<AdminAgentList />` | Filter by zone/availability; assign to order from here |
| `/admin/zones` | `<ZoneManager />` | CRUD zones; nested: list/add/delete pincodes per zone |
| `/admin/rate-cards` | `<RateCardManager />` | CRUD rate cards per shipment×order type combination |
| `/admin/config` | `<SystemConfig />` | Editable config keys: volumetric_divisor, cod_charge, fuel_percentage, tax_rate |
| `/admin/invoices` | `<InvoiceList />` | Filter by date range, zone, agent |
| `/admin/webhooks` | `<WebhookManager />` | Create/delete subscriptions; delivery log per subscription |

**Admin Order Detail — Extra Controls vs Customer View:**
- Override Status panel (any→any; remarks mandatory)
- Agent Assignment panel — Manual assign (dropdown) + Auto-assign button + Reassign button
- Full payments list

---

### 10.4 Public / Shared Pages

| Route | Component |
|---|---|
| `/` | `<LandingPage />` |
| `/track` | `<TrackingLookupPage />` — search by tracking number |
| `*` | `<NotFoundPage />` |

---

## 11. State Management Strategy

### Server State — TanStack Query

```ts
// src/hooks/queryKeys.ts
export const queryKeys = {
  orders: {
    all:           ['orders'] as const,
    list:          (f: ListOrdersQuery)    => ['orders', 'list', f]            as const,
    detail:        (id: string)            => ['orders', id]                   as const,
    tracking:      (id: string)            => ['orders', id, 'tracking']       as const,
    invoice:       (id: string)            => ['orders', id, 'invoice']        as const,
    payments:      (id: string)            => ['orders', id, 'payments']       as const,
    notifications: (id: string)            => ['orders', id, 'notifications']  as const,
  },
  pricing: {
    quote:         (body: QuoteBody)       => ['pricing', 'quote', body]       as const,
  },
  agents: {
    list:          (f: ListAgentsQuery)    => ['agents', 'list', f]            as const,
    myOrders:                                 ['agents', 'me', 'orders']       as const,
  },
  zones: {
    all:                                      ['zones']                        as const,
    pincodes:      (zoneId: string)        => ['zones', zoneId, 'pincodes']    as const,
  },
  rateCards:                                  ['rate-cards']                   as const,
  config:                                     ['config']                       as const,
  invoices: {
    list:          (f: ListInvoicesQuery)  => ['invoices', f]                  as const,
  },
  webhooks: {
    all:                                      ['webhooks']                     as const,
    deliveries:    (id: string)            => ['webhooks', id, 'deliveries']   as const,
  },
};
```

### Client / Auth State

```ts
// src/store/auth.store.ts  (Zustand)
interface AuthStore {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  setTokens: (pair: TokenPair) => void;
  setUser:   (user: UserProfile) => void;
  clear:     () => void;
}
```

---

## 12. Form Validation Rules

Mirror the server-side Zod schemas exactly. Use `@hookform/resolvers/zod`:

| Field | Zod Rule |
|---|---|
| `name` | `z.string().min(2).max(120)` |
| `email` | `z.string().email()` |
| `password` | `z.string().min(8).max(128)` |
| `role` (register) | `z.enum(['CUSTOMER', 'AGENT'])` |
| `pickupPincode` / `dropPincode` | `z.string().regex(/^\d{6}$/)` |
| `lengthCm`, `breadthCm`, `heightCm`, `weightKg` | `z.number().positive()` |
| `orderType` | `z.enum(['B2B', 'B2C'])` |
| `paymentType` | `z.enum(['PREPAID', 'COD'])` |
| `buyerGstin` | `z.string().length(15)` — shown+required only when `orderType === 'B2B'` |
| `code` (MFA) | `z.string().length(6)` |
| `newDate` (reschedule) | `z.string().datetime()` — validate future date client-side |
| `collectionAmount` | `z.number().positive()` — required when COD + DELIVERED |
| `baseCharge`, `perKgRate` | `z.number().nonnegative()` |
| `pincode` (config) | `z.string().regex(/^\d{6}$/)` |
| `agentId` | `z.string().uuid()` |

---

## 13. Error Handling Contract

The server returns errors in this consistent shape:

```ts
interface ApiError {
  error: {
    message: string;
    details?: unknown;  // Zod validation errors array
  };
}
```

**HTTP Status → UI Behaviour:**

| Status | UI Action |
|---|---|
| `400` | Parse `error.details` for field-level errors; show inline or toast |
| `401` | Axios interceptor attempts silent refresh; on fail → redirect `/auth/login` |
| `403` | Toast: "You don't have permission to do this" |
| `404` | Render `<EmptyState />` or `<NotFoundPage />` |
| `409` | Toast the `error.message` (e.g., illegal status transition) |
| `422` | Toast the business rule violation (e.g., "No zone for pincode 560001") |
| `429` | Toast: "Too many attempts — please wait" + show retry countdown |
| `500` | Toast: "Something went wrong on our end" |

---

## 14. Key Business Rules the UI Must Enforce

| ID | Rule | UI Enforcement |
|---|---|---|
| BR-001 | Show price quote **before** order confirmation | Never allow form Step 3 without a successful `/pricing/quote` response |
| BR-002 | `buyerGstin` required for B2B | Show field conditionally; apply `z.string().length(15)` validation |
| BR-003 | Billable weight = max(actual, volumetric) | Display both in `PricingBreakdownCard`; highlight the higher one |
| BR-004 | Pricing snapshot frozen at creation | Always read `order.pricingSnapshot` — never recompute |
| BR-005 | Agent can only update status if they have the active assignment | Server enforces — show 403 message gracefully |
| BR-006 | Auto-assign picks AVAILABLE agent in pickup zone with fewest active orders | Admin UI shows the resulting agent after auto-assign; no manual input needed |
| BR-007 | DELIVERED is terminal | Disable all status controls; show read-only badge |
| BR-008 | CANCELLED is terminal | Same as above |
| BR-009 | Every status change = one immutable tracking event | Show full timeline; never allow deleting events |
| BR-010 | Reschedule only when `status === 'FAILED'` | Show "Reschedule" CTA only in FAILED state |
| BR-011 | Invoice auto-generated on DELIVERED | Refresh invoice tab after status transitions to DELIVERED |
| BR-012 | Admin MFA required for: assignment, config, invoice list, webhooks | Redirect Admin to `/admin/mfa-setup` if `user.mfaEnabled === false` |
| BR-013 | COD collection is idempotent | If `payment.status === 'COMPLETED'`, show collected state; don't re-submit |
| BR-014 | `collectionAmount` mandatory when Agent marks COD order DELIVERED | Show inline amount input before submitting; validate `> 0` |
| BR-015 | Admin is not a self-registerable role | Only `CUSTOMER` and `AGENT` are options in the register form |

---

## 15. Framer Motion Presets

```ts
// src/utils/motion.ts

export const fadeInUp = {
  initial:    { opacity: 0, y: 20 },
  animate:    { opacity: 1, y: 0  },
  exit:       { opacity: 0, y: -10 },
  transition: { duration: 0.25, ease: 'easeOut' },
};

export const staggerContainer = {
  animate: { transition: { staggerChildren: 0.07 } },
};

export const scaleIn = {
  initial:    { opacity: 0, scale: 0.95 },
  animate:    { opacity: 1, scale: 1    },
  transition: { duration: 0.2 },
};

export const slideInRight = {
  initial:    { x: 40,  opacity: 0 },
  animate:    { x: 0,   opacity: 1 },
  exit:       { x: -40, opacity: 0 },
  transition: { duration: 0.25 },
};

export const glassCard = {
  whileHover: { scale: 1.015, boxShadow: '0 8px 32px rgba(0,0,0,0.25)' },
  transition: { duration: 0.2 },
};
```

---

## 16. Status Badge Colour Helper

```ts
// src/utils/statusColor.ts
import type { OrderStatus } from '../types';

const STATUS_COLOR_MAP: Record<OrderStatus, string> = {
  CREATED:          'purple',
  ASSIGNED:         'blue',
  PICKED_UP:        'teal',
  IN_TRANSIT:       'yellow',
  OUT_FOR_DELIVERY: 'orange',
  DELIVERED:        'green',
  FAILED:           'red',
  RESCHEDULED:      'indigo',
  CANCELLED:        'gray',
};

export const getStatusColor = (status: OrderStatus): string =>
  STATUS_COLOR_MAP[status] ?? 'gray';

export const isTerminalStatus = (status: OrderStatus): boolean =>
  status === 'DELIVERED' || status === 'CANCELLED';

export const canReschedule = (status: OrderStatus): boolean =>
  status === 'FAILED';

export const canAgentUpdateStatus = (status: OrderStatus): boolean =>
  ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(status);
```

---

## 17. Environment Variables (client)

```env
# client/.env.local
VITE_API_URL=http://localhost:4000/api/v1
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

---

*Last updated: 2026-07-02*
*Derived from: `server/prisma/schema.prisma` · `server/src/domains/*/` (all routes, services, schemas) · `server/src/domains/lifecycle/lifecycle.constants.ts`*
