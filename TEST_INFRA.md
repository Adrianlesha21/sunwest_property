# Sunwest Property Management System (SPMS) - Test Infrastructure & Strategy

This document details the opaque-box E2E testing framework, selectors, test suite structure, and the full test plan consisting of 93 test cases across 4 tiers.

---

## 1. Framework & Environment

The E2E test suite for SPMS is built on:
- **Test Runner**: [Vitest](https://vitest.dev/) (v1.6.0+)
- **DOM Environment**: [jsdom](https://github.com/jsdom/jsdom) (v24.0.0+)
- **Testing Utilities**:
  - `@testing-library/react` (v15.0.7+)
  - `@testing-library/user-event` (v14.5.2+)
  - `@testing-library/jest-dom` (v6.4.5+)

### Why Vitest + jsdom?
1. **Lightweight & Headless**: Runs directly in Node.js without requiring full browser installation (like Playwright/Puppeteer), making it extremely fast for CI/CD environments.
2. **Native Vite Integration**: Vitest reads the configuration directly from `vite.config.ts`, avoiding duplicate configuration for TS compilation, aliases, and CSS modules.
3. **Full DOM Emulation**: jsdom simulates a complete browser tree, supporting event propagation, local storage (`localStorage`), routing history, and layout selectors.
4. **State-Level Opacity**: Because the application state resides in React's `AppContext` and persists to `localStorage`, jsdom can run E2E scenarios by simply mounting the top-level `<App />` component, which simulates real user interactions (typing, clicking, navigating) and saves states in a simulated `localStorage`.

---

## 2. Directory Structure

In compliance with the workspace layout rules, all testing files reside in the `spms_app` project folder:

```
spms_app/
├── package.json                 # Package definitions and test scripts
├── vite.config.ts               # Vitest environment configurations
└── src/
    ├── App.tsx                  # Application root
    ├── main.tsx                 # Entrypoint
    ├── tests/
    │   ├── setup.ts             # Global test environment setup (localStorage and DOM polyfills)
    │   ├── helpers/
    │   │   └── testUtils.tsx    # Helper functions (e.g. renderApp with initial state/routing)
    │   └── e2e/                 # Opaque-box E2E test suites
    │       ├── auth.e2e.test.tsx
    │       ├── dashboard.e2e.test.tsx
    │       ├── units.e2e.test.tsx
    │       ├── rent_utilities.e2e.test.tsx
    │       ├── tenants.e2e.test.tsx
    │       ├── profile_ledger.e2e.test.tsx
    │       ├── dues.e2e.test.tsx
    │       ├── revenue.e2e.test.tsx
    │       └── flows.e2e.test.tsx
```

---

## 3. Selector Conventions

To keep E2E tests opaque-box (meaning the tests do not mock components, but interact with elements like a user would), we design the test selectors using `data-testid` attributes and standard semantic ARIA roles (e.g. `role="textbox"`, `role="button"`).

| Core Feature | Target Objectives / Interactions | Key Selectors / `data-testid` Attributes |
|---|---|---|
| **F1: User Authentication** | Verify login, signup, protected route redirects, validation errors, and session logout. | - Login form: `data-testid="login-form"`<br>- Username field: `data-testid="username-input"`<br>- Password field: `data-testid="password-input"`<br>- Submit buttons: `data-testid="login-submit"`, `data-testid="signup-submit"`<br>- Error messages: `data-testid="auth-error"`<br>- Log out action: `data-testid="logout-button"` |
| **F2: Landlord Dashboard** | Validate metrics render correctly, overdue alerts display, floor stack map updates, and navigation sidebar works. | - Metric cards: `data-testid="metric-total-units"`, `data-testid="metric-occupied"`, `data-testid="metric-vacant"`, `data-testid="metric-dues"`, `data-testid="metric-revenue"`<br>- Alerts list: `data-testid="alerts-panel"`<br>- Floor stack container: `data-testid="floor-stack"`<br>- Unit cell element: `data-testid="unit-cell-[unitNo]"` (with attribute `data-status="occupied\|vacant"`) |
| **F3: Units Management** | Validate adding units, toggling occupancy manually, floor-by-floor list views, and segmented status filters. | - Page container: `data-testid="units-page"`<br>- Add button & Modal: `data-testid="add-unit-button"`, `data-testid="add-unit-modal"`<br>- Inputs: `data-testid="unit-number-input"`, `data-testid="unit-floor-input"`, `data-testid="unit-status-select"`<br>- Toggle button: `data-testid="toggle-occupancy-[unitId]"`<br>- Segmented controls: `data-testid="filter-all"`, `data-testid="filter-vacant"`, `data-testid="filter-occupied"` |
| **F4: Rent & Utilities Tracker** | Test standard rate configs, rate updating persistence, billing records table, and payment logging. | - Rates Form: `data-testid="rates-form"`<br>- Inputs: `data-testid="rent-rate-input"`, `data-testid="water-rate-input"`, `data-testid="electricity-rate-input"`<br>- Save rates: `data-testid="save-rates-button"`<br>- Bills Table: `data-testid="bills-table"`<br>- Bill Row: `data-testid="bill-row-[billId]"`<br>- Status badge: `data-testid="bill-status-[billId]"`<br>- Action: `data-testid="pay-bill-button-[billId]"` |
| **F5: Tenants List & Search** | Test tenant table rendering, search query filtering (name/unit), adding new tenants, and navigating to profiles. | - Search input: `data-testid="tenant-search-input"`<br>- Tenants Table: `data-testid="tenants-table"`<br>- Tenant Row: `data-testid="tenant-row-[tenantId]"`<br>- Link: `data-testid="view-profile-[tenantId]"`<br>- Add tenant modal: `data-testid="add-tenant-modal"`<br>- Form inputs: `data-testid="tenant-name-input"`, `data-testid="tenant-email-input"`, `data-testid="tenant-phone-input"`, `data-testid="tenant-unit-select"` |
| **F6: Tenant Profile & Ledger** | Validate tenant details display, unassigning unit, and the ledger table showing payment histories. | - Profile panel: `data-testid="tenant-profile"`<br>- Ledger details: `data-testid="ledger-table"`<br>- Ledger row: `data-testid="ledger-row-[billId]"`<br>- Action: `data-testid="unassign-unit-button"`<br>- In-ledger payment: `data-testid="ledger-pay-button-[billId]"` |
| **F7: Dues Management** | Verify outstanding balance calculation, list of unpaid bills, send notice log/toast, and recording partial payments. | - Dues Table: `data-testid="dues-table"`<br>- Outstanding banner: `data-testid="dues-balance-summary"`<br>- Action button: `data-testid="send-notice-btn-[billId]"`<br>- Action button: `data-testid="mark-paid-btn-[billId]"`<br>- Toast Alert: `data-testid="alert-toast"` |
| **F8: Revenue Breakdown** | Validate bento stream grid, USD/TZS conversion toggle, charts data attributes, and percentage contributions. | - Bento Grid: `data-testid="revenue-bento"`<br>- Stream Cards: `data-testid="stream-rent"`, `data-testid="stream-water"`, `data-testid="stream-electricity"`, `data-testid="stream-dues"`<br>- Currency Selector: `data-testid="currency-toggle"`<br>- Chart Canvas/SVG placeholder: `data-testid="revenue-chart"` (with `data-values` for data verification) |

---

## 4. E2E Test Cases Plan

### TIER 1: Feature Coverage (40 Tests Total, 5 per Feature)
*Happy path, operational, and core feature specifications validation.*

#### F1: User Authentication
1. **`T1_F1_01_successful_login`**: Submit valid credentials (`admin`/`password`), verify redirection to dashboard and active session token stored.
2. **`T1_F1_02_successful_signup`**: Fill registration form (username, email, password), submit, verify user is redirected to dashboard as authenticated.
3. **`T1_F1_03_logout_flow`**: Click logout button in header; verify navigation to `/login` and removal of session details from `localStorage`.
4. **`T1_F1_04_unauthorized_route_guard`**: Navigate directly to `/dashboard` while unauthenticated; verify automatic redirect to `/login`.
5. **`T1_F1_05_authenticated_login_bypass`**: Access `/login` while logged in; verify automatic redirection back to `/dashboard`.

#### F2: Landlord Dashboard
6. **`T1_F2_01_dashboard_metrics_calculation`**: Verify dashboard summary cards show correct total units (24), occupied (20), and vacant (4) based on pre-populated mock dataset.
7. **`T1_F2_02_recent_alerts_listing`**: Verify alerts section correctly lists overdue notices and vacant warnings.
8. **`T1_F2_03_floor_stack_rendering`**: Locate the floor stack visualizer; verify all 24 unit cells render in floor sections with matching occupation colors.
9. **`T1_F2_04_navigation_sidebar_links`**: Click each link in the Sidebar/Header navigation; verify route changes and highlight highlights active menu item.
10. **`T1_F2_05_dashboard_metrics_dues_sync`**: Verify "Outstanding Dues" metric displays sum matching mock overdue bills.

#### F3: Units Management
11. **`T1_F3_01_units_list_view`**: Navigate to Units; verify list contains 24 units grouped floor-by-floor.
12. **`T1_F3_02_add_unit_form_submission`**: Click "Add Unit", fill modal (Number: 405, Floor: 4, Vacant), click submit. Verify Room 405 appears in list.
13. **`T1_F3_03_toggle_unit_occupancy`**: Click the status toggle button on a vacant unit; verify status transitions to "Occupied" instantly.
14. **`T1_F3_04_filter_units_segmented`**: Click "Vacant" segment; verify only vacant units are rendered in the list.
15. **`T1_F3_05_unit_details_modal`**: Click a unit item; verify modal pops up showing details (tenant name, lease start, and utility history if occupied).

#### F4: Rent & Utilities Tracker
16. **`T1_F4_01_default_rates_rendering`**: Verify current default rates for Rent, Water, and Electricity render in the config panel.
17. **`T1_F4_02_rate_updating`**: Update utility rate inputs, click "Save Rates"; verify updated rates persist after reloading the page.
18. **`T1_F4_03_bills_list_rendering`**: Verify list details (tenant, unit, type, bill amount, due date, status badge).
19. **`T1_F4_04_bill_payment_action`**: Click "Record Payment" on a pending bill; verify badge changes from `pending` to `paid` and paid date is set.
20. **`T1_F4_05_filter_bills_by_status`**: Click "Overdue" status filter; check that all shown rows are overdue bills.

#### F5: Tenants List & Search
21. **`T1_F5_01_tenants_table_rendering`**: Navigate to Tenants; verify list renders all mock tenants with name, email, phone, and unit mapping.
22. **`T1_F5_02_search_tenant_by_name`**: Type "John Doe" in search bar; check that only rows containing "John Doe" are visible.
23. **`T1_F5_03_search_tenant_by_unit`**: Search for "202"; verify matching tenant assigned to unit 202 is returned.
24. **`T1_F5_04_add_tenant_happy_path`**: Open Add Tenant modal, input credentials, map to a vacant unit, submit. Verify tenant is added to list.
25. **`T1_F5_05_profile_redirection`**: Click "View Profile" on a tenant row; verify app navigates to `/tenants/[id]`.

#### F6: Tenant Profile & Ledger
26. **`T1_F6_01_profile_header_info`**: Verify tenant name, email, phone number, and unit number render correctly on the profile card.
27. **`T1_F6_02_ledger_records_rendering`**: Locate the Ledger table; verify it lists billing history, payment transactions, and invoice balances.
28. **`T1_F6_03_unassign_tenant_unit`**: Click "Unassign Unit" on tenant profile; verify unit mapping disappears and is set to "Unassigned".
29. **`T1_F6_04_ledger_badge_styling`**: Verify ledger status badges match DESIGN.md (emerald padding for paid, rose for overdue).
30. **`T1_F6_05_record_payment_within_ledger`**: Click "Pay" inside ledger rows; verify bill status changes to paid in-place.

#### F7: Dues Management
31. **`T1_F7_01_dues_list_rendering`**: Verify page lists outstanding dues only (bills with status `overdue` or `pending`).
32. **`T1_F7_02_dues_balance_summary`**: Verify total due sum banner updates correctly as payments are logged.
33. **`T1_F7_03_send_notice_alert`**: Click "Send Notice" on an overdue row; check that success toast "Notice sent to [Tenant]" displays.
34. **`T1_F7_04_search_dues_table`**: Input unit number in search field; verify only outstanding items for that unit display.
35. **`T1_F7_05_quick_pay_due`**: Click "Mark Paid" in the dues action column; check that the item is resolved and removed from the active dues list.

#### F8: Revenue Breakdown
36. **`T1_F8_01_financial_widgets_loading`**: Verify revenue page loads metric widgets displaying total rent revenue and utilities collections.
37. **`T1_F8_02_bento_grid_rendering`**: Verify Bento layout splits stream contributions (Rent, Water, Electricity, Penalties) into distinct cards.
38. **`T1_F8_03_currency_toggle`**: Click the currency toggle (e.g. TZS / USD); check that currency labels and figures switch (e.g., "$12.00" -> "1,200/=").
39. **`T1_F8_04_revenue_charts_presence`**: Verify SVG/Canvas chart elements for monthly trends are rendered.
40. **`T1_F8_05_percentage_contributions`**: Check that stream percentages add up exactly to 100% in UI summaries.

---

### TIER 2: Boundary & Corner Cases (40 Tests Total, 5 per Feature)
*Error conditions, empty states, boundary values, invalid entries, and formatting limits.*

#### F1: User Authentication
41. **`T2_F1_01_invalid_credentials`**: Input incorrect password; click login. Check that validation error message "Invalid credentials" renders below form.
42. **`T2_F1_02_login_blank_fields`**: Click login with empty fields; verify HTML5 validation or custom validation messages highlight required fields.
43. **`T2_F1_03_signup_username_collision`**: Attempt to register using an existing username; check that collision error displays.
44. **`T2_F1_04_password_complexity`**: Submit signup with a 3-character password; verify check blocks submit and reports length warning.
45. **`T2_F1_05_email_format_validation`**: Enter invalid email structure (e.g., `user@domain.`) in signup; verify submit is blocked.

#### F2: Landlord Dashboard
46. **`T2_F2_01_zero_units_dashboard`**: Set localStorage to empty list of units; check that metrics display 0 and floor stack renders empty placeholder "No units initialized".
47. **`T2_F2_02_empty_alerts_state`**: Clean all overdue dues; check that alerts panel reports "All systems operational. No warnings."
48. **`T2_F2_03_maximum_occupancy_rendering`**: Set all units to occupied; verify occupancy bar shows 100% and vacant count displays 0.
49. **`T2_F2_04_negative_outstanding_dues_bound`**: Input a credit transaction (overpayment); verify dues metric shows 0 or credit, but does not crash UI.
50. **`T2_F2_05_excessive_financial_values_wrap`**: Mock an astronomical dues balance (e.g., 999,999,999/=); check that UI cards do not overflow or wrap text awkwardly.

#### F3: Units Management
51. **`T2_F3_01_duplicate_unit_number`**: Attempt to add a unit with number "101" (already exists); verify check displays validation error.
52. **`T2_F3_02_invalid_floor_index`**: Enter floor "-5" or "100" in Add Unit form; verify range limit error prevents form submission.
53. **`T2_F3_03_add_unit_empty_name`**: Attempt to submit Add Unit with number field empty; check that field highlights in red.
54. **`T2_F3_04_toggle_occupied_unit_warning`**: Click toggle on a unit assigned to a tenant; check that modal warns that the tenant must be unassigned first.
55. **`T2_F3_05_alphanumeric_unit_codes`**: Add a unit labeled "PH-A" (Penthouse A) on Floor 5; verify UI maps alphanumeric codes successfully.

#### F4: Rent & Utilities Tracker
56. **`T2_F4_01_negative_rate_entry`**: Enter negative numbers in rates configurations; verify error "Rates cannot be negative" displays.
57. **`T2_F4_02_decimal_payment_entries`**: Enter a utility bill payment with decimals (e.g., 100.55); verify database stores and UI displays exact decimal value.
58. **`T2_F4_03_leap_year_billing_period`**: Mock bill generation on February 29th; check that billing period interval calculates correctly.
59. **`T2_F4_04_maximum_allowed_rates`**: Input rates at maximum allowed bounds (e.g., 999,999 per unit); verify input schema truncates or checks safely.
60. **`T2_F4_05_retroactive_due_dates`**: Set a bill due date in the past; verify bill is created and marked as overdue immediately.

#### F5: Tenants List & Search
61. **`T2_F5_01_search_no_results`**: Type search term "NonExistentTenant"; verify list displays table row placeholder "No matching tenants found".
62. **`T2_F5_02_duplicate_email_entry`**: Attempt to add a new tenant with an existing email address; check that error "Email already in use" displays.
63. **`T2_F5_03_invalid_phone_number`**: Submit tenant form with phone "ABC-123"; verify validation warning triggers.
64. **`T2_F5_04_assign_non_existent_unit`**: Set tenant unit option selection to a unit that was deleted or doesn't exist; verify unit options filter handles empty list.
65. **`T2_F5_05_long_name_line_clamp`**: Add a tenant with a name containing 150 characters; verify CSS handles text with ellipses without overflowing columns.

#### F6: Tenant Profile & Ledger
66. **`T2_F6_01_empty_ledger_state`**: Navigate to profile of a newly onboarded tenant with no bills; verify ledger displays "No transaction history".
67. **`T2_F6_02_unassigned_profile_warnings`**: View profile of a tenant who has no assigned unit; verify card displays warning banner "Lease Inactive - Assign Unit".
68. **`T2_F6_03_ledger_chronological_order`**: Generate 5 bills on different dates; verify profile ledger displays them sorted from newest to oldest.
69. **`T2_F6_04_disabled_repayment`**: Try to click "Pay" on an already paid ledger item; verify pay button is disabled or hidden.
70. **`T2_F6_05_profile_edit_errors`**: Clear phone field during tenant edit; verify edit is blocked and form throws error.

#### F7: Dues Management
71. **`T2_F7_01_zero_outstanding_dues_state`**: Mark all bills paid; navigate to Dues page. Verify empty state banner "Congratulations! All dues are clear." renders.
72. **`T2_F7_02_dues_search_not_found`**: Search dues list for non-existent unit "999"; verify table reports empty.
73. **`T2_F7_03_consecutive_notice_prevention`**: Click "Send Notice" and then immediately click again; verify button disables/loading state prevents double notifications.
74. **`T2_F7_04_swahili_locale_currency`**: Toggle language to Swahili ("SW"); verify due values append local Swahili symbols (e.g. `TZS` suffix or `/-`).
75. **`T2_F7_05_pagination_boundaries`**: Generate 100 outstanding bills; verify Dues list loads pagination or virtualizes list without page crash.

#### F8: Revenue Breakdown
76. **`T2_F8_01_zero_revenue_rendering`**: Clear all payments from store; verify revenue page shows $0.00 / 0/= across all streams and empty charts.
77. **`T2_F8_02_extreme_conversion_rates`**: Edit conversion utility settings to extreme value; verify UI conversions do not show `NaN` or `Infinity`.
78. **`T2_F8_03_one_sided_revenue_stream`**: Log payments only for Rent (utilities unpaid); verify Rent stream shows 100% contribution while water/electricity show 0% without divide-by-zero crashes.
79. **`T2_F8_04_future_billing_month_filter`**: Filter revenue charts by a future month; verify charts show blank placeholder state instead of broken lines.
80. **`T2_F8_05_bento_grid_extreme_dimensions`**: Test Bento responsive wrap under 320px mobile viewport width; check that text remains legible and spacing matches tokens.

---

### TIER 3: Cross-Feature Combinations (8 Tests Total)
*Integration and pairwise behavior where action in one feature triggers updates in another.*

81. **`T3_01_tenant_onboarding_unit_allocation`**: Add a tenant (F5) and assign them to a vacant unit (e.g., 104). Verify that in Units Management (F3), Unit 104 status updates to "Occupied" and the tenant's details link to the unit card.
82. **`T3_02_payment_propagation`**: Click "Mark Paid" on a bill in Dues Management (F7). Verify:
   - Bill state in Rent Tracker (F4) updates to `paid`.
   - The Tenant Profile Ledger (F6) reflects the transaction status update.
   - Dashboard "Outstanding Dues" metric decreases and "Monthly Revenue" increases (F2).
83. **`T3_03_tenant_eviction_unit_release`**: Click "Unassign Unit" on a tenant profile (F6). Verify that in Units Management (F3) the unit reverts to "Vacant" and the Tenant's profile displays "Unassigned" status.
84. **`T3_04_utility_rate_update_bill_impact`**: Update the Water rate in the config panel (F4). Generate a new bill for Unit 101. Verify that the new invoice reflects the new rate calculation, while old bills remain unchanged (F4).
85. **`T3_05_unit_addition_dashboard_sync`**: Add a new unit in Units (F3). Navigate to Dashboard (F2); check that "Total Units" incremented from 24 to 25 and the floor stack adds the new cell.
86. **`T3_06_send_notice_dashboard_alert`**: Click "Send Notice" on an overdue bill in Dues (F7). Verify that a critical notification/warning item corresponding to this event is appended to the Dashboard alerts list (F2).
87. **`T3_07_global_currency_switching`**: Click the currency switcher in the header nav. Navigate across Dashboard (F2), Rent Tracker (F4), Dues (F7), and Revenue (F8). Verify that all prices are updated to the target currency format (TZS vs USD) uniformly.
88. **`T3_08_tenant_deletion_cleanups`**: Delete a tenant in Tenants (F5). Verify that the unit previously occupied by them transitions to "Vacant" (F3) and any unpaid bills for that tenant are archived or handled safely.

---

### TIER 4: Real-World Application Scenarios (5 Tests Total)
*End-to-end multi-step flows simulating real landlord-tenant management operations.*

89. **`T4_01_tenant_lifecycle_flow`**:
   - **Step 1**: Go to Units Management and create a new unit `501` on Floor `5` (Vacant).
   - **Step 2**: Go to Tenants List and register tenant "Alice Miller" (alice@example.com), mapping her to Unit `501`.
   - **Step 3**: Verify on Dashboard that Occupied Units count increased and Floor 5 shows occupied cell.
   - **Step 4**: Go to Rent & Utilities Tracker and verify standard rates are: Rent = $400, Water = $20, Electricity = $30. Create a bill for Alice Miller.
   - **Step 5**: Navigate to Dues Management. Locate Alice's bill, click "Mark Paid".
   - **Step 6**: Go to Alice's profile; verify ledger shows a Transaction of $450 with status "Paid".
   - **Step 7**: Go to Revenue Breakdown; verify Total Revenue includes the $450 payment.

90. **`T4_02_billing_cycle_collection_run`**:
   - **Step 1**: Landlord updates utility rates (Rent: 600,000 TZS, Water: 25,000 TZS, Electricity: 40,000 TZS).
   - **Step 2**: Generates monthly invoices for all 20 occupied units in the system.
   - **Step 3**: Navigates to Dashboard; verifies that the "Outstanding Dues" metric has spiked by the total value of all generated bills.
   - **Step 4**: Navigates to Dues Management. Filters list by "Overdue" and clicks "Send Notice" for the 5 units with longest pending invoices.
   - **Step 5**: Marks 3 of those units as Paid.
   - **Step 6**: Checks that the Dashboard metrics for "Outstanding Dues" decreased accordingly, and the Alerts pane removes alerts for the resolved units while keeping alerts for the remaining 2 units.

91. **`T4_03_tax_compliance_currency_audit`**:
   - **Step 1**: Landlord configures the system in USD and records several monthly rent payments of $500 each.
   - **Step 2**: Checks Revenue Breakdown. Verifies that the Rent stream lists total revenue in USD (e.g. $10,000).
   - **Step 3**: Toggles the global currency switcher to TZS.
   - **Step 4**: Verifies that the Revenue page converted the total revenue using the preset conversion rate (e.g., $1 = 2,500 TZS, resulting in 25,000,000 TZS).
   - **Step 5**: Adds a new utility payment of 50,000 TZS directly in TZS.
   - **Step 6**: Toggles currency back to USD; check that the new payment shows up as $20.00 and is correctly added to total USD metrics.

92. **`T4_04_high_volume_tenant_turnover`**:
   - **Step 1**: Tenant Bob is moving out of Unit 102. Landlord goes to Bob's Profile and clicks "Unassign Unit".
   - **Step 2**: Landlord checks Units Management and confirms Unit 102 is now marked "Vacant".
   - **Step 3**: Landlord goes to Dues Management, notices Bob still has a pending utilities bill of $30. Clicks "Send Notice" to Bob's email.
   - **Step 4**: Marks the bill as Paid. Bob's ledger is now fully clear.
   - **Step 5**: Landlord registers a new tenant "Carol Smith" and assigns her to Unit 102.
   - **Step 6**: Landlord verifies that the Dashboard occupied/vacant metrics are identical to the starting state, but the tenant list reflects Carol as the occupant of 102.

93. **`T4_05_billing_error_reversal_scenario`**:
   - **Step 1**: Landlord mistakenly records an electricity bill of $500 instead of $50 for Unit 302.
   - **Step 2**: Tenant notices and reports the error. Landlord navigates to the Rent Tracker and locates the pending bill.
   - **Step 3**: Landlord deletes or edits the bill, correcting the amount to $50.
   - **Step 4**: Marks the corrected bill as Paid.
   - **Step 5**: Navigates to the Tenant's Profile Ledger; verifies only the $50 transaction is logged.
   - **Step 6**: Verifies that Revenue Breakdown and Dashboard metrics calculate the monthly revenue using the corrected $50 payment instead of $500.
