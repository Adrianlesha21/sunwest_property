import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Cross-Feature & Real-World Flows E2E Tests (T3/T4)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  /* ========================================================================
   * TIER 3: Cross-Feature Integration Tests (8 Tests)
   * ======================================================================== */

  // T3_01_tenant_onboarding_unit_allocation
  it('T3_01_tenant_onboarding_unit_allocation: adding tenant updates unit occupancy status', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'unit-104', number: '104', floor: 1, status: 'vacant' as const }],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    // Step 1: Open Add Tenant modal
    const addBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addBtn);

    const nameInput = screen.getByTestId('tenant-name-input');
    const emailInput = screen.getByTestId('tenant-email-input');
    const phoneInput = screen.getByTestId('tenant-phone-input');
    const unitSelect = screen.getByTestId('tenant-unit-select');
    const submitBtn = screen.getByTestId('add-tenant-submit');

    fireEvent.change(nameInput, { target: { value: 'John Tenant' } });
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
    fireEvent.change(phoneInput, { target: { value: '+255111222' } });
    fireEvent.change(unitSelect, { target: { value: 'unit-104' } });
    fireEvent.click(submitBtn);

    // Step 2: Navigate to Units Management Page
    window.history.pushState({}, '', '/units');
    render(<App />);

    // Verify Unit 104 status updates to occupied
    const toggleBtn = await screen.findByTestId('toggle-occupancy-unit-104');
    expect(toggleBtn.textContent).toMatch(/occupied/i);
  });

  // T3_02_payment_propagation
  it('T3_02_payment_propagation: paying a bill propagates status and metrics updates globally', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{
        id: 'bill-prop',
        unitId: 'u1',
        type: 'rent' as const,
        amount: 500,
        rate: 500,
        billingPeriod: '2026-07',
        status: 'pending' as const,
        dueDate: '2026-07-25'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Step 1: Go to Dues page and pay the bill
    window.history.pushState({}, '', '/dues');
    render(<App />);

    const payBtn = await screen.findByTestId('mark-paid-btn-bill-prop');
    fireEvent.click(payBtn);

    // Step 2: Verify in Rent Tracker
    window.history.pushState({}, '', '/rent');
    render(<App />);
    const rentBadge = await screen.findByTestId('bill-status-bill-prop');
    expect(rentBadge.textContent).toBe('paid');

    // Step 3: Verify in Tenant Profile Ledger
    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);
    const ledgerBadge = await screen.findByTestId('ledger-status-bill-prop');
    expect(ledgerBadge.textContent).toBe('paid');

    // Step 4: Verify Dashboard metrics
    window.history.pushState({}, '', '/dashboard');
    render(<App />);
    const duesMetric = await screen.findByTestId('metric-dues');
    const revenueMetric = screen.getByTestId('metric-revenue');
    expect(Number(duesMetric.textContent)).toBe(0);
    expect(Number(revenueMetric.textContent)).toBe(500);
  });

  // T3_03_tenant_eviction_unit_release
  it('T3_03_tenant_eviction_unit_release: unassigning a tenant releases their unit occupancy status', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const unassignBtn = await screen.findByTestId('unassign-unit-button');
    fireEvent.click(unassignBtn);

    // Go to Units page and verify it transitions to vacant
    window.history.pushState({}, '', '/units');
    render(<App />);

    const toggleBtn = await screen.findByTestId('toggle-occupancy-u1');
    expect(toggleBtn.textContent).toMatch(/vacant/i);
  });

  // T3_04_utility_rate_update_bill_impact
  it('T3_04_utility_rate_update_bill_impact: updates water rate and checks calculation on new bill', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{
        id: 'bill-old',
        unitId: 'u1',
        type: 'water' as const,
        amount: 20,
        rate: 20, // old water rate
        billingPeriod: '2026-06',
        status: 'pending' as const,
        dueDate: '2026-06-30'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    // Update water rate to 35 in config panel
    const form = await screen.findByTestId('rates-form');
    const waterInput = screen.getByTestId('water-rate-input');
    const saveBtn = screen.getByTestId('save-rates-button');

    fireEvent.change(waterInput, { target: { value: '35' } });
    fireEvent.submit(form);

    // Create a new water bill
    const billForm = screen.getByTestId('create-bill-form');
    const unitSelect = screen.getByTestId('bill-unit-select');
    const billTypeSelect = screen.getByTestId('bill-type-select');
    const billAmountInput = screen.getByTestId('bill-amount-input');
    const dueDateInput = screen.getByTestId('bill-due-date-input');

    fireEvent.change(unitSelect, { target: { value: 'u1' } });
    fireEvent.change(billTypeSelect, { target: { value: 'water' } });
    fireEvent.change(billAmountInput, { target: { value: '35' } });
    fireEvent.change(dueDateInput, { target: { value: '2026-07-25' } });
    fireEvent.submit(billForm);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const billNew = savedData.bills.find((b: any) => b.id !== 'bill-old');
    expect(billNew.rate).toBe(35); // Reflects the new water rate

    const billOld = savedData.bills.find((b: any) => b.id === 'bill-old');
    expect(billOld.rate).toBe(20); // Old bill remains unchanged
  });

  // T3_05_unit_addition_dashboard_sync
  it('T3_05_unit_addition_dashboard_sync: adding unit increments total units and floor stack count', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: Array.from({ length: 24 }, (_, i) => ({
        id: `u-${i}`,
        number: `Room ${i + 1}`,
        floor: Math.ceil((i + 1) / 6),
        status: 'vacant' as const
      })),
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const addBtn = await screen.findByTestId('add-unit-button');
    fireEvent.click(addBtn);

    const unitNoInput = screen.getByTestId('unit-number-input');
    const floorInput = screen.getByTestId('unit-floor-input');
    const submitBtn = screen.getByTestId('add-unit-submit');

    fireEvent.change(unitNoInput, { target: { value: '501' } });
    fireEvent.change(floorInput, { target: { value: '5' } });
    fireEvent.click(submitBtn);

    // Navigate to Dashboard
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const totalMetric = await screen.findByTestId('metric-total-units');
    expect(totalMetric.textContent).toContain('25');

    const cell = screen.getByTestId('unit-cell-501');
    expect(cell).toBeInTheDocument();
  });

  // T3_06_send_notice_dashboard_alert
  it('T3_06_send_notice_dashboard_alert: sending a notice creates critical warning item in dashboard', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123' }],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'overdue' as const, dueDate: '2026-06-30' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Send notice on Dues Page
    window.history.pushState({}, '', '/dues');
    render(<App />);

    const sendBtn = await screen.findByTestId('send-notice-btn-b1');
    fireEvent.click(sendBtn);

    // Go to Dashboard
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const alertsPanel = await screen.findByTestId('alerts-panel');
    expect(alertsPanel.textContent).toContain('Notice sent');
  });

  // T3_07_global_currency_switching
  it('T3_07_global_currency_switching: toggling currency switcher updates all pages uniformly', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'overdue' as const, dueDate: '2026-06-30' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    const { unmount } = render(<App />);

    const currencyToggle = await screen.findByTestId('currency-toggle');
    fireEvent.click(currencyToggle); // switch to TZS

    const duesMetric = screen.getByTestId('metric-dues');
    expect(duesMetric.textContent).toContain('TZS');

    // Go to Rent Tracker
    unmount();
    window.history.pushState({}, '', '/rent');
    render(<App />);
    const rentRate = await screen.findByTestId('rent-rate-display');
    expect(rentRate.textContent).toContain('TZS');
  });

  // T3_08_tenant_deletion_cleanups
  it('T3_08_tenant_deletion_cleanups: deleting a tenant releases unit and resolves active bills', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'overdue' as const, dueDate: '2026-06-30' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const deleteBtn = await screen.findByTestId('delete-tenant-btn-t1');
    fireEvent.click(deleteBtn);

    // Verify unit becomes vacant
    window.history.pushState({}, '', '/units');
    render(<App />);
    const toggleBtn = await screen.findByTestId('toggle-occupancy-u1');
    expect(toggleBtn.textContent).toMatch(/vacant/i);

    // Verify bill is handled/deleted
    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.bills.length).toBe(0);
  });


  /* ========================================================================
   * TIER 4: Real-World Scenarios (5 Tests)
   * ======================================================================== */

  // T4_01_tenant_lifecycle_flow
  it('T4_01_tenant_lifecycle_flow: runs full lifecycle (create unit, assign tenant, bill, pay, revenue sync)', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 400, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Step 1: Go to Units and create Room 501 on Floor 5
    window.history.pushState({}, '', '/units');
    const { unmount } = render(<App />);

    const addUnitBtn = await screen.findByTestId('add-unit-button');
    fireEvent.click(addUnitBtn);

    const unitNoInput = screen.getByTestId('unit-number-input');
    const floorInput = screen.getByTestId('unit-floor-input');
    const submitUnit = screen.getByTestId('add-unit-submit');

    fireEvent.change(unitNoInput, { target: { value: '501' } });
    fireEvent.change(floorInput, { target: { value: '5' } });
    fireEvent.click(submitUnit);

    const savedDataStep1 = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const createdUnitId = savedDataStep1.units[0].id;

    // Step 2: Go to Tenants and register "Alice Miller" assigned to Unit 501
    unmount();
    window.history.pushState({}, '', '/tenants');
    const { unmount: unmount2 } = render(<App />);

    const addTenantBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addTenantBtn);

    const nameInput = screen.getByTestId('tenant-name-input');
    const emailInput = screen.getByTestId('tenant-email-input');
    const phoneInput = screen.getByTestId('tenant-phone-input');
    const unitSelect = screen.getByTestId('tenant-unit-select');
    const submitTenant = screen.getByTestId('add-tenant-submit');

    fireEvent.change(nameInput, { target: { value: 'Alice Miller' } });
    fireEvent.change(emailInput, { target: { value: 'alice@example.com' } });
    fireEvent.change(phoneInput, { target: { value: '112233' } });
    fireEvent.change(unitSelect, { target: { value: createdUnitId } });
    fireEvent.click(submitTenant);

    const savedDataStep2 = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const createdTenantId = savedDataStep2.tenants[0].id;

    // Step 3: Verify Dashboard metrics
    unmount2();
    window.history.pushState({}, '', '/dashboard');
    const { unmount: unmount3 } = render(<App />);
    const occupiedMetric = await screen.findByTestId('metric-occupied');
    expect(occupiedMetric.textContent).toContain('1');

    // Step 4: Create a rent bill for Alice Miller
    unmount3();
    window.history.pushState({}, '', '/rent');
    const { unmount: unmount4 } = render(<App />);

    const billForm = await screen.findByTestId('create-bill-form');
    const billUnitSelect = screen.getByTestId('bill-unit-select');
    const billTypeSelect = screen.getByTestId('bill-type-select');
    const billAmountInput = screen.getByTestId('bill-amount-input');
    const dueDateInput = screen.getByTestId('bill-due-date-input');

    fireEvent.change(billUnitSelect, { target: { value: createdUnitId } });
    fireEvent.change(billTypeSelect, { target: { value: 'rent' } });
    fireEvent.change(billAmountInput, { target: { value: '450' } });
    fireEvent.change(dueDateInput, { target: { value: '2026-07-25' } });
    fireEvent.submit(billForm);

    const savedDataStep4 = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const createdBillId = savedDataStep4.bills[0].id;

    // Step 5: Go to Dues and click Mark Paid
    unmount4();
    window.history.pushState({}, '', '/dues');
    const { unmount: unmount5 } = render(<App />);

    const markPaidBtn = await screen.findByTestId(`mark-paid-btn-${createdBillId}`);
    fireEvent.click(markPaidBtn);

    // Step 6: Verify in Alice's ledger
    unmount5();
    window.history.pushState({}, '', `/tenants/${createdTenantId}`);
    const { unmount: unmount6 } = render(<App />);
    const ledgerBadge = await screen.findByTestId(`ledger-status-${createdBillId}`);
    expect(ledgerBadge.textContent).toBe('paid');

    // Step 7: Verify Revenue Breakdown
    unmount6();
    window.history.pushState({}, '', '/revenue');
    render(<App />);
    const rentRevenue = await screen.findByTestId('total-rent-revenue');
    expect(rentRevenue.textContent).toContain('450');
  });

  // T4_02_billing_cycle_collection_run
  it('T4_02_billing_cycle_collection_run: updates utility rates, generates multiple bills, handles overdue notices', async () => {
    // Generate 20 units and tenants
    const units = Array.from({ length: 20 }, (_, i) => ({
      id: `u-${i}`,
      number: `10${i}`,
      floor: 1,
      status: 'occupied' as const,
      tenantId: `t-${i}`
    }));
    const tenants = Array.from({ length: 20 }, (_, i) => ({
      id: `t-${i}`,
      name: `Tenant ${i}`,
      email: `t${i}@example.com`,
      phone: `123${i}`,
      currentUnitId: `u-${i}`
    }));
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units,
      tenants,
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Step 1: Update rates
    window.history.pushState({}, '', '/rent');
    const { unmount } = render(<App />);

    const form = await screen.findByTestId('rates-form');
    const rentInput = screen.getByTestId('rent-rate-input');
    const waterInput = screen.getByTestId('water-rate-input');
    const electricityInput = screen.getByTestId('electricity-rate-input');

    fireEvent.change(rentInput, { target: { value: '600000' } });
    fireEvent.change(waterInput, { target: { value: '25000' } });
    fireEvent.change(electricityInput, { target: { value: '40000' } });
    fireEvent.submit(form);

    // Step 2: Generates monthly invoices for all 20 occupied units
    // (In our placeholder context this might be triggered via a bulk invoice action button)
    const generateAllBtn = screen.getByTestId('generate-all-invoices-btn');
    fireEvent.click(generateAllBtn);

    // Step 3: Navigates to Dashboard to verify outstanding dues spike
    unmount();
    window.history.pushState({}, '', '/dashboard');
    const { unmount: unmount2 } = render(<App />);

    const duesMetric = await screen.findByTestId('metric-dues');
    // Total sum = 20 * (600,000 + 25,000 + 40,000) = 13,300,000
    expect(duesMetric.textContent).toContain('13,300,000');

    // Step 4: Navigates to Dues, filters Overdue, sends notice to 5 units
    unmount2();
    window.history.pushState({}, '', '/dues');
    const { unmount: unmount3 } = render(<App />);

    const filterOverdue = await screen.findByTestId('filter-dues-overdue');
    fireEvent.click(filterOverdue);

    // Send notice for 5 units
    for (let i = 0; i < 5; i++) {
      const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
      const overdueBill = savedData.bills.filter((b: any) => b.status === 'overdue')[i];
      const sendNoticeBtn = screen.getByTestId(`send-notice-btn-${overdueBill.id}`);
      fireEvent.click(sendNoticeBtn);
    }

    // Step 5: Marks 3 of those units as Paid
    for (let i = 0; i < 3; i++) {
      const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
      const overdueBill = savedData.bills.find((b: any) => b.status === 'overdue');
      const markPaidBtn = screen.getByTestId(`mark-paid-btn-${overdueBill.id}`);
      fireEvent.click(markPaidBtn);
    }

    // Step 6: Checks metrics decrease and alerts panel updates
    unmount3();
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const duesMetricFinal = await screen.findByTestId('metric-dues');
    expect(Number(duesMetricFinal.textContent?.replace(/,/g, ''))).toBeLessThan(13300000);
  });

  // T4_03_tax_compliance_currency_audit
  it('T4_03_tax_compliance_currency_audit: records payments in USD, converts to TZS, adds TZS billing, converts back', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'paid' as const, paidDate: '2026-07-01' },
        { id: 'b2', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'paid' as const, paidDate: '2026-07-02' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Step 2: Go to Revenue, Rent stream lists total revenue in USD ($1,000)
    window.history.pushState({}, '', '/revenue');
    const { unmount } = render(<App />);

    const rentRevUSD = await screen.findByTestId('total-rent-revenue');
    expect(rentRevUSD.textContent).toContain('$1,000');

    // Step 3: Toggles global currency switcher to TZS
    const currencyToggle = screen.getByTestId('currency-toggle');
    fireEvent.click(currencyToggle);

    // Step 4: Verify Rent revenue is converted (1,000 * 2500 = 2,500,000)
    expect(rentRevUSD.textContent).toContain('2,500,000');

    // Step 5: Adds a new utility payment of 50,000 TZS directly
    unmount();
    window.history.pushState({}, '', '/rent');
    const { unmount: unmount2 } = render(<App />);

    const billForm = await screen.findByTestId('create-bill-form');
    const billUnitSelect = screen.getByTestId('bill-unit-select');
    const billTypeSelect = screen.getByTestId('bill-type-select');
    const billAmountInput = screen.getByTestId('bill-amount-input');
    const dueDateInput = screen.getByTestId('bill-due-date-input');

    fireEvent.change(billUnitSelect, { target: { value: 'u1' } });
    fireEvent.change(billTypeSelect, { target: { value: 'water' } });
    fireEvent.change(billAmountInput, { target: { value: '50000' } }); // TZS input value
    fireEvent.change(dueDateInput, { target: { value: '2026-07-25' } });
    fireEvent.submit(billForm);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const newlyCreatedBillId = savedData.bills.find((b: any) => b.id !== 'b1' && b.id !== 'b2').id;

    // Mark as Paid
    const payBtn = screen.getByTestId(`pay-bill-button-${newlyCreatedBillId}`);
    fireEvent.click(payBtn);

    // Step 6: Toggles currency back to USD; checks if new payment is $20.00 (50000 / 2500) and added
    unmount2();
    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const currencyToggleBack = await screen.findByTestId('currency-toggle');
    fireEvent.click(currencyToggleBack); // toggle back to USD

    const totalUtilities = screen.getByTestId('total-utilities-revenue');
    expect(totalUtilities.textContent).toContain('$20');
  });

  // T4_04_high_volume_tenant_turnover
  it('T4_04_high_volume_tenant_turnover: runs move-out process, cleans arrears, onboard new occupant, asserts counts', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [
        { id: 'u-102', number: '102', floor: 1, status: 'occupied' as const, tenantId: 't-bob' }
      ],
      tenants: [
        { id: 't-bob', name: 'Bob', email: 'bob@example.com', phone: '123', currentUnitId: 'u-102' }
      ],
      bills: [
        { id: 'b-bob', unitId: 'u-102', type: 'water' as const, amount: 30, rate: 30, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Step 1: Unassign Bob from Unit 102
    window.history.pushState({}, '', '/tenants/t-bob');
    const { unmount } = render(<App />);

    const unassignBtn = await screen.findByTestId('unassign-unit-button');
    fireEvent.click(unassignBtn);

    // Step 2: Confirm Unit 102 is vacant
    unmount();
    window.history.pushState({}, '', '/units');
    const { unmount: unmount2 } = render(<App />);
    const toggleBtn = await screen.findByTestId('toggle-occupancy-u-102');
    expect(toggleBtn.textContent).toMatch(/vacant/i);

    // Step 3: Go to Dues, send notice to Bob for $30
    unmount2();
    window.history.pushState({}, '', '/dues');
    const { unmount: unmount3 } = render(<App />);
    const noticeBtn = await screen.findByTestId('send-notice-btn-b-bob');
    fireEvent.click(noticeBtn);

    // Step 4: Mark Bob's bill as paid
    const markPaidBtn = screen.getByTestId('mark-paid-btn-b-bob');
    fireEvent.click(markPaidBtn);

    // Step 5: Onboard Carol Smith to Unit 102
    unmount3();
    window.history.pushState({}, '', '/tenants');
    const { unmount: unmount4 } = render(<App />);

    const addTenantBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addTenantBtn);

    const nameInput = screen.getByTestId('tenant-name-input');
    const emailInput = screen.getByTestId('tenant-email-input');
    const phoneInput = screen.getByTestId('tenant-phone-input');
    const unitSelect = screen.getByTestId('tenant-unit-select');
    const submitBtn = screen.getByTestId('add-tenant-submit');

    fireEvent.change(nameInput, { target: { value: 'Carol Smith' } });
    fireEvent.change(emailInput, { target: { value: 'carol@example.com' } });
    fireEvent.change(phoneInput, { target: { value: '445566' } });
    fireEvent.change(unitSelect, { target: { value: 'u-102' } });
    fireEvent.click(submitBtn);

    // Step 6: Verify Dashboard metrics are identical to starting (Occupied: 1) but tenant is Carol
    unmount4();
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const occupiedMetric = await screen.findByTestId('metric-occupied');
    expect(occupiedMetric.textContent).toContain('1');
  });

  // T4_05_billing_error_reversal_scenario
  it('T4_05_billing_error_reversal_scenario: generates bill with error, edits/reverses, pays corrected amount, syncs metrics', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u-302', number: '302', floor: 3, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'Tenant 1', email: 't1@example.com', phone: '123', currentUnitId: 'u-302' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    // Step 1: Create wrong electricity bill of $500 instead of $50
    window.history.pushState({}, '', '/rent');
    const { unmount } = render(<App />);

    const billForm = await screen.findByTestId('create-bill-form');
    const billUnitSelect = screen.getByTestId('bill-unit-select');
    const billTypeSelect = screen.getByTestId('bill-type-select');
    const billAmountInput = screen.getByTestId('bill-amount-input');
    const dueDateInput = screen.getByTestId('bill-due-date-input');

    fireEvent.change(billUnitSelect, { target: { value: 'u-302' } });
    fireEvent.change(billTypeSelect, { target: { value: 'electricity' } });
    fireEvent.change(billAmountInput, { target: { value: '500' } });
    fireEvent.change(dueDateInput, { target: { value: '2026-07-25' } });
    fireEvent.submit(billForm);

    const savedDataStep1 = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const createdBillId = savedDataStep1.bills[0].id;

    // Step 3: Landlord edits the bill, correcting the amount to $50
    const editBtn = screen.getByTestId(`edit-bill-btn-${createdBillId}`);
    fireEvent.click(editBtn);

    const editForm = screen.getByTestId('edit-bill-form');
    const editAmountInput = screen.getByTestId('edit-bill-amount-input');
    const editSubmit = screen.getByTestId('edit-bill-submit');

    fireEvent.change(editAmountInput, { target: { value: '50' } });
    fireEvent.submit(editForm);

    // Step 4: Marks corrected bill as paid
    const payBtn = screen.getByTestId(`pay-bill-button-${createdBillId}`);
    fireEvent.click(payBtn);

    // Step 5: Verify tenant ledger only logs the $50 payment
    unmount();
    window.history.pushState({}, '', '/tenants/t1');
    const { unmount: unmount2 } = render(<App />);

    const row = await screen.findByTestId(`ledger-row-${createdBillId}`);
    expect(row.textContent).toContain('50');
    expect(row.textContent).not.toContain('500');

    // Step 6: Verify Dashboard and Revenue reflect $50
    unmount2();
    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const utilitiesRevenue = await screen.findByTestId('total-utilities-revenue');
    expect(utilitiesRevenue.textContent).toContain('50');
    expect(utilitiesRevenue.textContent).not.toContain('500');
  });
});
