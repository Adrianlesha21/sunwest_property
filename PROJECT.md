# Project: Sunwest Property Management System (SPMS)

## Architecture
The application is a client-side React/Vite/TypeScript application styled with Tailwind CSS. It uses client-side routing (React Router) with protected routes guarded by a mock authentication context.

State management is centralized in a React Context (`AppContext`) that manages units, tenants, bill records, rates, and the active session. This state is pre-populated with realistic mock data and is synchronized with `localStorage` to ensure persistence across page reloads.

### Data Flow
1. **State Store (`AppContext`)**: Maintains the in-memory state of:
   - `auth`: Active user session (`currentUser` or null).
   - `units`: List of units with ID, number, floor, status (occupied/vacant), tenantId.
   - `tenants`: List of tenants with ID, name, email, phone, currentUnitId.
   - `bills`: List of rent/utility payment records with ID, unitId, type (rent, water, electricity), amount, rate, billingPeriod, status (paid, overdue, pending), dueDate, paidDate.
   - `rates`: Standard rates for rent, water, and electricity.
2. **Persistence**: Every state modification triggers a sync to `localStorage` (key: `spms_data`). On boot, if `spms_data` exists, it loads from it; otherwise, it initializes with mock data.
3. **Views**: React page components consume state from `AppContext` and dispatch updates (e.g., `addUnit`, `toggleUnitStatus`, `addTenant`, `recordPayment`, `updateRates`).

## Code Layout
```
spms_app/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Layout.tsx         # ZipTravel-style fixed 260px sidebar and header layout
│   │   ├── Modal.tsx          # Reusable modal dialog
│   │   ├── StatCard.tsx       # Summary card for metrics
│   │   └── UI/                # Button, Input, Select, Badge components
│   ├── context/
│   │   └── AppContext.tsx     # Central State & Persistence (localStorage)
│   ├── pages/
│   │   ├── Dashboard.tsx      # Metrics, alerts, floor stack occupied/vacant map
│   │   ├── Units.tsx          # Floor-by-floor list, add unit, vacant/occupied toggle
│   │   ├── RentTracker.tsx    # Rent & Utility bills list, pay bills, edit rates
│   │   ├── Tenants.tsx        # Tenant list, search, detailed profile view with ledger
│   │   ├── Dues.tsx           # Outstanding dues management page with action buttons
│   │   ├── Revenue.tsx        # Revenue breakdown details, bento streams grid, charts
│   │   ├── Login.tsx          # Login page (mock auth)
│   │   └── SignUp.tsx         # Signup page (mock auth)
│   ├── routes/
│   │   ├── AppRoutes.tsx      # Route definitions
│   │   └── ProtectedRoute.tsx # Mock auth guard redirecting to /login
│   ├── types/
│   │   └── index.ts           # Shared TypeScript interfaces
│   ├── utils/
│   │   └── mockData.ts        # Pre-populated initial dataset
│   ├── App.tsx
│   ├── index.css              # Typography, tailwind imports, styles
│   └── main.tsx
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|---|---|---|---|
| M1 | Project Setup & Routing | Setup React/Vite/TS/Tailwind, routing with ProtectedRoute, Login & SignUp pages, Shell layout. | None | IN_PROGRESS (sub_orch_m1: 2b5d3121-5bf9-4064-b6b8-bbaee9e67e61) |
| M2 | State & Mock Data | Design types, mockData utility, AppContext for state management and localStorage sync. | M1 | PLANNED |
| M3 | Dashboard & Units Management | Dashboard metrics, quick alerts, floor stack visualization; Units list, vacant/occupied toggle, add unit. | M2 | PLANNED |
| M4 | Tenants & Profiles | Tenant list, search, ledger payment history logs, add tenant modal. | M2 | PLANNED |
| M5 | Bills & Dues Management | Rent & Utilities Tracker (rates, bills, record payment); Dues page (list outstanding dues, record payment/mark paid/send notice). | M2 | PLANNED |
| M6 | Revenue Breakdown | Financial report page, bento breakdown, streams representation, circular chart dashboard representation. | M2 | PLANNED |
| M7 | E2E Testing & Hardening | Opaque-box E2E validation against tests (Tiers 1-4), fixing issues, adversarial hardening (Tier 5), Victory Audit. | M3, M4, M5, M6 | PLANNED |

## Interface Contracts

### AppContext Actions
- `login(username, password) => Promise<boolean>`
- `signup(username, email, password) => Promise<boolean>`
- `logout() => void`
- `addUnit(unitNumber, floor, status) => void`
- `toggleUnitStatus(unitId) => void`
- `addTenant(name, email, phone, unitId) => void`
- `recordPayment(billId) => void`
- `updateRates(rentRate, waterRate, electricityRate) => void`
- `createBill(unitId, type, amount, dueDate) => void`
- `sendNotice(billId) => void` (mock action, logs/alerts notice sent)

### Theme Tokens (from DESIGN.md)
- Primary: `#00113a` (Deep Navy)
- Secondary: `#006c49` (Emerald)
- Background: `#f8f9ff`
- Rounded: `8px` (`rounded-xl` or configured standard Tailwind `rounded-lg: 0.5rem`)
- Typography: Headlines use `Plus Jakarta Sans`, body uses `Inter`.
