import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Dues Management E2E Tests (F7)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F7_01_dues_list_rendering
  it('T1_F7_01_dues_list_rendering: displays only pending and overdue bills in dues view', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b-overdue', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' },
        { id: 'b-pending', unitId: 'u1', type: 'water' as const, amount: 20, rate: 20, billingPeriod: '2026-07', status: 'pending' as const, dueDate: '2026-07-25' },
        { id: 'b-paid', unitId: 'u1', type: 'electricity' as const, amount: 30, rate: 30, billingPeriod: '2026-07', status: 'paid' as const, dueDate: '2026-07-25' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const duesTable = await screen.findByTestId('dues-table');
    expect(duesTable).toBeInTheDocument();

    expect(screen.getByTestId('dues-row-b-overdue')).toBeInTheDocument();
    expect(screen.getByTestId('dues-row-b-pending')).toBeInTheDocument();
    expect(screen.queryByTestId('dues-row-b-paid')).not.toBeInTheDocument();
  });

  // T1_F7_02_dues_balance_summary
  it('T1_F7_02_dues_balance_summary: sum banner shows sum of all outstanding dues', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b-overdue', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' },
        { id: 'b-pending', unitId: 'u1', type: 'water' as const, amount: 20, rate: 20, billingPeriod: '2026-07', status: 'pending' as const, dueDate: '2026-07-25' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const duesBanner = await screen.findByTestId('dues-balance-summary');
    expect(duesBanner.textContent).toContain('520');
  });

  // T1_F7_03_send_notice_alert
  it('T1_F7_03_send_notice_alert: triggers notice toast and logs action', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{
        id: 'bill-1',
        unitId: 'u1',
        type: 'rent' as const,
        amount: 500,
        rate: 500,
        billingPeriod: '2026-06',
        status: 'overdue' as const,
        dueDate: '2026-06-30'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const sendBtn = await screen.findByTestId('send-notice-btn-bill-1');
    fireEvent.click(sendBtn);

    const toast = await screen.findByTestId('alert-toast');
    expect(toast).toBeInTheDocument();
    expect(toast.textContent).toContain('Notice sent to John Doe');
  });

  // T1_F7_04_search_dues_table
  it('T1_F7_04_search_dues_table: filters dues table by unit query', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [
        { id: 'u1', number: '101', floor: 1, status: 'occupied' as const },
        { id: 'u2', number: '202', floor: 2, status: 'occupied' as const }
      ],
      tenants: [],
      bills: [
        { id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' },
        { id: 'b2', unitId: 'u2', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const searchInput = await screen.findByTestId('dues-search-input');
    fireEvent.change(searchInput, { target: { value: '101' } });

    expect(screen.getByTestId('dues-row-b1')).toBeInTheDocument();
    expect(screen.queryByTestId('dues-row-b2')).not.toBeInTheDocument();
  });

  // T1_F7_05_quick_pay_due
  it('T1_F7_05_quick_pay_due: clicking Mark Paid resolves item and removes it from active list', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{
        id: 'bill-1',
        unitId: 'u1',
        type: 'rent' as const,
        amount: 500,
        rate: 500,
        billingPeriod: '2026-06',
        status: 'overdue' as const,
        dueDate: '2026-06-30'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const markPaidBtn = await screen.findByTestId('mark-paid-btn-bill-1');
    fireEvent.click(markPaidBtn);

    // It should be removed from outstanding dues list
    expect(screen.queryByTestId('dues-row-bill-1')).not.toBeInTheDocument();

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.bills[0].status).toBe('paid');
  });

  // T2_F7_01_zero_outstanding_dues_state
  it('T2_F7_01_zero_outstanding_dues_state: displays congratulatory clear banner when dues list is empty', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [{
        id: 'bill-1',
        unitId: 'u1',
        type: 'rent' as const,
        amount: 500,
        rate: 500,
        billingPeriod: '2026-06',
        status: 'paid' as const,
        dueDate: '2026-06-30'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const duesTable = await screen.findByTestId('dues-table');
    expect(duesTable.textContent).toContain('Congratulations! All dues are clear.');
  });

  // T2_F7_02_dues_search_not_found
  it('T2_F7_02_dues_search_not_found: reports empty state for non-matching search term', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{
        id: 'bill-1',
        unitId: 'u1',
        type: 'rent' as const,
        amount: 500,
        rate: 500,
        billingPeriod: '2026-06',
        status: 'overdue' as const,
        dueDate: '2026-06-30'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const searchInput = await screen.findByTestId('dues-search-input');
    fireEvent.change(searchInput, { target: { value: '999' } });

    expect(screen.queryByTestId('dues-row-bill-1')).not.toBeInTheDocument();
    expect(screen.getByTestId('dues-table').textContent).toContain('No matching dues found');
  });

  // T2_F7_03_consecutive_notice_prevention
  it('T2_F7_03_consecutive_notice_prevention: disables notice button during active loading/notice state', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123' }],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'overdue' as const, dueDate: '2026-06-30' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const sendBtn = await screen.findByTestId('send-notice-btn-b1');
    fireEvent.click(sendBtn);

    // Button should be disabled to prevent multiple consecutive requests
    expect(sendBtn).toBeDisabled();
  });

  // T2_F7_04_swahili_locale_currency
  it('T2_F7_04_swahili_locale_currency: appends local Swahili currency symbol when language toggled', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'overdue' as const, dueDate: '2026-06-30' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    const langToggle = await screen.findByTestId('language-toggle');
    fireEvent.click(langToggle); // toggle to Swahili

    const summary = screen.getByTestId('dues-balance-summary');
    expect(summary.textContent).toMatch(/TZS|TSh|\/=/);
  });

  // T2_F7_05_pagination_boundaries
  it('T2_F7_05_pagination_boundaries: supports pagination or virtualization list on high outstanding values', async () => {
    // Inject 100 bills
    const bills = Array.from({ length: 100 }, (_, i) => ({
      id: `bill-${i}`,
      unitId: 'u1',
      type: 'rent' as const,
      amount: 100,
      rate: 100,
      billingPeriod: '2026-07',
      status: 'pending' as const,
      dueDate: '2026-07-25'
    }));
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills,
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dues');
    render(<App />);

    // Verify pagination controls render
    const pagination = await screen.findByTestId('dues-pagination');
    expect(pagination).toBeInTheDocument();
  });
});
