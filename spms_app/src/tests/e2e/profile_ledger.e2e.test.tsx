import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Tenant Profile & Ledger E2E Tests (F6)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F6_01_profile_header_info
  it('T1_F6_01_profile_header_info: renders tenant core contact and unit details', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '+255111222333', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const profilePanel = await screen.findByTestId('tenant-profile');
    expect(profilePanel).toBeInTheDocument();
    expect(profilePanel.textContent).toContain('John Doe');
    expect(profilePanel.textContent).toContain('john@example.com');
    expect(profilePanel.textContent).toContain('+255111222333');
    expect(profilePanel.textContent).toContain('101');
  });

  // T1_F6_02_ledger_records_rendering
  it('T1_F6_02_ledger_records_rendering: lists billing ledger rows on profile page', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{
        id: 'bill-l1',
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

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const ledgerTable = await screen.findByTestId('ledger-table');
    expect(ledgerTable).toBeInTheDocument();

    const row = screen.getByTestId('ledger-row-bill-l1');
    expect(row).toBeInTheDocument();
    expect(row.textContent).toContain('rent');
    expect(row.textContent).toContain('500');
    expect(row.textContent).toContain('pending');
  });

  // T1_F6_03_unassign_tenant_unit
  it('T1_F6_03_unassign_tenant_unit: unassigns unit and updates occupant details and status', async () => {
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

    const profilePanel = screen.getByTestId('tenant-profile');
    expect(profilePanel.textContent).toContain('Unassigned');

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const tenant = savedData.tenants.find((t: any) => t.id === 't1');
    expect(tenant.currentUnitId).toBeUndefined();

    const unit = savedData.units.find((u: any) => u.id === 'u1');
    expect(unit.status).toBe('vacant');
    expect(unit.tenantId).toBeUndefined();
  });

  // T1_F6_04_ledger_badge_styling
  it('T1_F6_04_ledger_badge_styling: renders emerald background for paid and rose for overdue', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [
        { id: 'b-paid', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-07', status: 'paid' as const, dueDate: '2026-07-25' },
        { id: 'b-overdue', unitId: 'u1', type: 'water' as const, amount: 20, rate: 20, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const badgePaid = await screen.findByTestId('ledger-status-b-paid');
    const badgeOverdue = screen.getByTestId('ledger-status-b-overdue');

    // Asserts class content or design styling tokens are present
    expect(badgePaid.className).toMatch(/emerald|green|bg-emerald|success/i);
    expect(badgeOverdue.className).toMatch(/rose|red|bg-rose|danger|error/i);
  });

  // T1_F6_05_record_payment_within_ledger
  it('T1_F6_05_record_payment_within_ledger: records payment within ledger rows in-place', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{
        id: 'bill-l2',
        unitId: 'u1',
        type: 'electricity' as const,
        amount: 30,
        rate: 30,
        billingPeriod: '2026-07',
        status: 'pending' as const,
        dueDate: '2026-07-25'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const payBtn = await screen.findByTestId('ledger-pay-button-bill-l2');
    fireEvent.click(payBtn);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.bills[0].status).toBe('paid');

    const statusBadge = screen.getByTestId('ledger-status-bill-l2');
    expect(statusBadge.textContent).toBe('paid');
  });

  // T2_F6_01_empty_ledger_state
  it('T2_F6_01_empty_ledger_state: displays empty state messaging for new profiles', async () => {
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

    const ledgerTable = await screen.findByTestId('ledger-table');
    expect(ledgerTable.textContent).toContain('No transaction history');
  });

  // T2_F6_02_unassigned_profile_warnings
  it('T2_F6_02_unassigned_profile_warnings: shows lease inactive warning on unassigned tenant page', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const warning = await screen.findByTestId('lease-inactive-warning');
    expect(warning).toBeInTheDocument();
    expect(warning.textContent).toContain('Lease Inactive - Assign Unit');
  });

  // T2_F6_03_ledger_chronological_order
  it('T2_F6_03_ledger_chronological_order: sorts transaction records chronologically (newest first)', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [
        { id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-05', status: 'paid' as const, dueDate: '2026-05-25' },
        { id: 'b2', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-06', status: 'paid' as const, dueDate: '2026-06-25' },
        { id: 'b3', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-07', status: 'paid' as const, dueDate: '2026-07-25' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    const rows = await screen.findAllByTestId(/ledger-row-b/);
    expect(rows.length).toBe(3);
    // Verification logic checks sorting order by text / values. Rows[0] is b3 (2026-07), Rows[2] is b1 (2026-05).
    expect(rows[0].textContent).toContain('2026-07');
    expect(rows[2].textContent).toContain('2026-05');
  });

  // T2_F6_04_disabled_repayment
  it('T2_F6_04_disabled_repayment: hides or disables pay button for already paid ledger rows', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{
        id: 'bill-paid',
        unitId: 'u1',
        type: 'rent' as const,
        amount: 500,
        rate: 500,
        billingPeriod: '2026-07',
        status: 'paid' as const,
        dueDate: '2026-07-25',
        paidDate: '2026-07-20'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants/t1');
    render(<App />);

    // The Pay button should either not exist or be disabled
    const payBtn = screen.queryByTestId('ledger-pay-button-bill-paid');
    if (payBtn) {
      expect(payBtn).toBeDisabled();
    } else {
      expect(payBtn).toBeNull();
    }
  });

  // T2_F6_05_profile_edit_errors
  it('T2_F6_05_profile_edit_errors: blocks submission of edit profile if phone format is invalid', async () => {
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

    const editBtn = await screen.findByTestId('edit-profile-button');
    fireEvent.click(editBtn);

    const editForm = screen.getByTestId('edit-profile-form');
    const phoneInput = screen.getByTestId('edit-tenant-phone-input');
    const submitBtn = screen.getByTestId('edit-profile-submit');

    // Blank or invalid entry
    fireEvent.change(phoneInput, { target: { value: '' } });
    fireEvent.submit(editForm);

    const errorMsg = await screen.findByTestId('edit-profile-error');
    expect(errorMsg).toBeInTheDocument();
  });
});
