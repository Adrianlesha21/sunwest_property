# Original User Request

## Initial Request — 2026-07-17T09:35:13+03:00

The objective is to build an interactive Property Management System (SPMS) React/Vite application. The application will implement the screens of SPMS, using the SPMS color palette (Deep Navy #00113a, Emerald #006c49, backgrounds #f8f9ff), typography (Plus Jakarta Sans and Inter), and rounded shapes (8px radius). It will adopt ZipTravel's layout structure: a pinned 260px navigation sidebar, sticky top header (with search, profile, and notifications), metrics grids, and dense data tables.

Working directory: `/Users/adrian/Documents/sunwest_property_management_system/spms_app`
Integrity mode: development

## Requirements

### R1. Framework & Setup
- React with Vite, TypeScript, and Tailwind CSS.
- Client-side routing (e.g. React Router) with protected routes.
- Initialized with dev server scripts (`npm run dev`) and standard build scripts (`npm run build`).
- Build must succeed without any TypeScript or compile errors.

### R2. User Authentication
- Login and Sign Up screens designed matching the corporate aesthetic of SPMS.
- Mock authentication (persisted via localStorage) that guards application routes from unauthenticated access.
- Unauthorized users must be redirected to the Login page.

### R3. Visual Theme & Layout
- Theme: SPMS Palette (Primary Deep Navy `#00113a`, Secondary Emerald `#006c49`, Background `#f8f9ff`, Text Slate 900/600/400).
- Typography: Plus Jakarta Sans (Headlines), Inter (Body).
- Layout: ZipTravel-style fixed 260px left sidebar navigation, top header, and fluid dashboard workspace.
- Responsive design supporting Desktop (with sidebar), Tablet (collapsed sidebar), and Mobile (hamburger menu drawer / bottom navigation).

### R4. Core Property Management Features
- **Dashboard**: High-level summary metric cards (Total Revenue, Outstanding Dues), quick scrollable alerts, and visual floor stack breakdown of occupied vs vacant units.
- **Units Management**: List of all units by floor. Ability to add a new unit or mark a unit as vacant/occupied.
- **Rent & Utilities Tracker**: View rent and utility records (water, electricity). Record new payments and edit rates.
- **Tenants List & Profile**: List of tenants with search. Viewing a tenant's profile shows their contact info, current unit, and a ledger/log of their payment history.
- **Dues Management**: Dedicated page to list outstanding dues. Include action buttons for "Record Payment", "Mark Paid", or "Send Notice" (mock action).
- **Revenue Breakdown**: Page presenting financial reports and split statistics (similar to ZipTravel's circular chart or bento breakdown of income streams).

### R5. Interactive State & Persistence
- State management must be interactive (e.g., adding a tenant, recording rent, or marking dues as paid must immediately update state, dashboard metrics, and list displays).
- Data must persist across page reloads using localStorage.
- Initialized with mock data matching the SPMS screens (Floors 1-4, Unit 204 Overdue, water bills, etc.).

## Acceptance Criteria

### Technical Build & Quality
- [ ] React application compiles and builds successfully without TypeScript errors.
- [ ] Tailwind CSS styles are properly built and applied across all pages.
- [ ] No hardcoded console errors or broken navigation links are present.

### UI & Aesthetics
- [ ] The app is visually polished and fully responsive, using SPMS branding and colors with ZipTravel sidebar layout.
- [ ] Standard Material Symbols icons are loaded and used.

### Feature Completeness
- [ ] User authentication is working: user can register, log in, view pages, log out, and is blocked from viewing dashboard pages when logged out.
- [ ] All pages (Dashboard, Units, Rent Tracker, Tenants List, Dues, Revenue Breakdown) are fully rendered and functional.
- [ ] State updates (e.g. adding a unit, tenant, or payment) are reflected in metrics and list screens.
- [ ] Data persists when refreshing the page.
