import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Rent & Utilities Tracker E2E Tests (F4)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F4_01_default_rates_rendering
  it('T1_F4_01_default_rates_rendering: renders default rates in config panel', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    const form = await screen.findByTestId('rates-form');
    expect(form).toBeInTheDocument();

    const rentInput = screen.getByTestId('rent-rate-input') as HTMLInputElement;
    const waterInput = screen.getByTestId('water-rate-input') as HTMLInputElement;
    const electricityInput = screen.getByTestId('electricity-rate-input') as HTMLInputElement;

    expect(Number(rentInput.value)).toBe(500);
    expect(Number(waterInput.value)).toBe(20);
    expect(Number(electricityInput.value)).toBe(30);
  });

  // T1_F4_02_rate_updating
  it('T1_F4_02_rate_updating: persists updated utility rates across page reload', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    const { unmount } = render(<App />);

    const form = await screen.findByTestId('rates-form');
    const rentInput = screen.getByTestId('rent-rate-input');
    const waterInput = screen.getByTestId('water-rate-input');
    const electricityInput = screen.getByTestId('electricity-rate-input');
    const saveBtn = screen.getByTestId('save-rates-button');

    fireEvent.change(rentInput, { target: { value: '600' } });
    fireEvent.change(waterInput, { target: { value: '25' } });
    fireEvent.change(electricityInput, { target: { value: '35' } });
    fireEvent.submit(form);

    // Unmount and reload App
    unmount();
    render(<App />);

    const rentInputReload = screen.getByTestId('rent-rate-input') as HTMLInputElement;
    expect(Number(rentInputReload.value)).toBe(600);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.rates).toEqual({ rent: 600, water: 25, electricity: 35 });
  });

  // T1_F4_03_bills_list_rendering
  it('T1_F4_03_bills_list_rendering: renders outstanding utility and rent bills list', async () => {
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
        billingPeriod: '2026-07',
        status: 'pending' as const,
        dueDate: '2026-07-25'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    const billsTable = await screen.findByTestId('bills-table');
    expect(billsTable).toBeInTheDocument();

    const row = screen.getByTestId('bill-row-bill-1');
    expect(row).toBeInTheDocument();
    expect(row.textContent).toContain('John Doe');
    expect(row.textContent).toContain('Room 101');
    expect(row.textContent).toContain('rent');
    expect(row.textContent).toContain('500');

    const statusBadge = screen.getByTestId('bill-status-bill-1');
    expect(statusBadge.textContent).toBe('pending');
  });

  // T1_F4_04_bill_payment_action
  it('T1_F4_04_bill_payment_action: updates bill status to paid when recording payment', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [{
        id: 'bill-1',
        unitId: 'u1',
        type: 'water' as const,
        amount: 20,
        rate: 20,
        billingPeriod: '2026-07',
        status: 'pending' as const,
        dueDate: '2026-07-25'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    const payBtn = await screen.findByTestId('pay-bill-button-bill-1');
    fireEvent.click(payBtn);

    const statusBadge = screen.getByTestId('bill-status-bill-1');
    expect(statusBadge.textContent).toBe('paid');

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.bills[0].status).toBe('paid');
    expect(savedData.bills[0].paidDate).toBeDefined();
  });

  // T1_F4_05_filter_bills_by_status
  it('T1_F4_05_filter_bills_by_status: filters bill records by status segments', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b-overdue', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue' as const, dueDate: '2026-06-30' },
        { id: 'b-paid', unitId: 'u1', type: 'water' as const, amount: 20, rate: 20, billingPeriod: '2026-07', status: 'paid' as const, dueDate: '2026-07-25' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    const filterOverdue = await screen.findByTestId('filter-bills-overdue');
    fireEvent.click(filterOverdue);

    expect(screen.getByTestId('bill-row-b-overdue')).toBeInTheDocument();
    expect(screen.queryByTestId('bill-row-b-paid')).not.toBeInTheDocument();
  });

  // T2_F4_01_negative_rate_entry
  it('T2_F4_01_negative_rate_entry: prevents saving negative rates in config panel', async () => {
    window.history.pushState({}, '', '/rent');
    render(<App />);

    const form = await screen.findByTestId('rates-form');
    const rentInput = screen.getByTestId('rent-rate-input');
    const saveBtn = screen.getByTestId('save-rates-button');

    fireEvent.change(rentInput, { target: { value: '-100' } });
    fireEvent.submit(form);

    const errorMsg = await screen.findByTestId('rates-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toContain('cannot be negative');
  });

  // T2_F4_02_decimal_payment_entries
  it('T2_F4_02_decimal_payment_entries: allows and displays decimal values in billing payment amounts', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{
        id: 'bill-dec',
        unitId: 'u1',
        type: 'electricity' as const,
        amount: 100.55,
        rate: 30,
        billingPeriod: '2026-07',
        status: 'pending' as const,
        dueDate: '2026-07-25'
      }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    const row = await screen.findByTestId('bill-row-bill-dec');
    expect(row.textContent).toContain('100.55');
  });

  // T2_F4_03_leap_year_billing_period
  it('T2_F4_03_leap_year_billing_period: calculates correct intervals during leap year dates', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    // Generate bill with leap year date: 2028-02-29
    // Triggering manual generation if form is visible
    const billForm = await screen.findByTestId('create-bill-form');
    const unitSelect = screen.getByTestId('bill-unit-select');
    const billTypeSelect = screen.getByTestId('bill-type-select');
    const billAmountInput = screen.getByTestId('bill-amount-input');
    const dueDateInput = screen.getByTestId('bill-due-date-input');
    const submitBill = screen.getByTestId('create-bill-submit');

    fireEvent.change(unitSelect, { target: { value: 'u1' } });
    fireEvent.change(billTypeSelect, { target: { value: 'rent' } });
    fireEvent.change(billAmountInput, { target: { value: '500' } });
    fireEvent.change(dueDateInput, { target: { value: '2028-02-29' } });
    fireEvent.submit(billForm);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const createdBill = savedData.bills.find((b: any) => b.dueDate === '2028-02-29');
    expect(createdBill).toBeDefined();
    expect(createdBill.billingPeriod).toBe('2028-02');
  });

  // T2_F4_04_maximum_allowed_rates
  it('T2_F4_04_maximum_allowed_rates: handles extreme upper bounds on rate configurations', async () => {
    window.history.pushState({}, '', '/rent');
    render(<App />);

    const form = await screen.findByTestId('rates-form');
    const rentInput = screen.getByTestId('rent-rate-input');

    fireEvent.change(rentInput, { target: { value: '999999999' } });
    fireEvent.submit(form);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.rates.rent).toBeLessThanOrEqual(999999999);
  });

  // T2_F4_05_retroactive_due_dates
  it('T2_F4_05_retroactive_due_dates: automatically marks bills overdue if due date is in the past', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/rent');
    render(<App />);

    // Create a retroactive bill (Due: 2020-01-01)
    const billForm = await screen.findByTestId('create-bill-form');
    const unitSelect = screen.getByTestId('bill-unit-select');
    const billTypeSelect = screen.getByTestId('bill-type-select');
    const billAmountInput = screen.getByTestId('bill-amount-input');
    const dueDateInput = screen.getByTestId('bill-due-date-input');

    fireEvent.change(unitSelect, { target: { value: 'u1' } });
    fireEvent.change(billTypeSelect, { target: { value: 'water' } });
    fireEvent.change(billAmountInput, { target: { value: '20' } });
    fireEvent.change(dueDateInput, { target: { value: '2020-01-01' } });
    fireEvent.submit(billForm);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const createdBill = savedData.bills.find((b: any) => b.dueDate === '2020-01-01');
    expect(createdBill.status).toBe('overdue');
  });
});
