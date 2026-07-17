import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Revenue Breakdown E2E Tests (F8)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F8_01_financial_widgets_loading
  it('T1_F8_01_financial_widgets_loading: verifies total collected rent and utilities collections', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, rate: 500, billingPeriod: '2026-07', status: 'paid' as const, dueDate: '2026-07-25', paidDate: '2026-07-20' },
        { id: 'b2', unitId: 'u1', type: 'water' as const, amount: 20, rate: 20, billingPeriod: '2026-07', status: 'paid' as const, dueDate: '2026-07-25', paidDate: '2026-07-20' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const rentRevenue = await screen.findByTestId('total-rent-revenue');
    const utilitiesRevenue = screen.getByTestId('total-utilities-revenue');

    expect(rentRevenue.textContent).toContain('500');
    expect(utilitiesRevenue.textContent).toContain('20');
  });

  // T1_F8_02_bento_grid_rendering
  it('T1_F8_02_bento_grid_rendering: displays bento layout and splits stream contributions', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const bento = await screen.findByTestId('revenue-bento');
    expect(bento).toBeInTheDocument();

    expect(screen.getByTestId('stream-rent')).toBeInTheDocument();
    expect(screen.getByTestId('stream-water')).toBeInTheDocument();
    expect(screen.getByTestId('stream-electricity')).toBeInTheDocument();
    expect(screen.getByTestId('stream-dues')).toBeInTheDocument();
  });

  // T1_F8_03_currency_toggle
  it('T1_F8_03_currency_toggle: toggles currency format correctly between USD and TZS', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'paid' as const, paidDate: '2026-07-20' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const rentRevenue = await screen.findByTestId('total-rent-revenue');
    const currencyToggle = screen.getByTestId('currency-toggle');

    // Assume default format is USD (e.g. $500.00)
    expect(rentRevenue.textContent).toContain('$500');

    // Toggle currency
    fireEvent.click(currencyToggle);

    // Assert converted value (e.g. 500 * 2500 = 1,250,000/= or 1,250,000 TZS)
    expect(rentRevenue.textContent).toMatch(/1,250,000|TZS/);
  });

  // T1_F8_04_revenue_charts_presence
  it('T1_F8_04_revenue_charts_presence: renders canvas or SVG chart element with matching data values', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'paid' as const, paidDate: '2026-07-10' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const chart = await screen.findByTestId('revenue-chart');
    expect(chart).toBeInTheDocument();

    // The bar chart should contain the month label from the paid bill
    expect(chart.textContent).toContain('2026-07');
  });

  // T1_F8_05_percentage_contributions
  it('T1_F8_05_percentage_contributions: stream contributions sum up to 100% in UI summary details', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [
        { id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 800, status: 'paid' as const, paidDate: '2026-07-10' },
        { id: 'b2', unitId: 'u1', type: 'water' as const, amount: 200, status: 'paid' as const, paidDate: '2026-07-10' }
      ],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    // Rent = 80%, Water = 20%
    const rentStream = await screen.findByTestId('stream-rent');
    const waterStream = screen.getByTestId('stream-water');

    expect(rentStream.textContent).toContain('80%');
    expect(waterStream.textContent).toContain('20%');
  });

  // T2_F8_01_zero_revenue_rendering
  it('T2_F8_01_zero_revenue_rendering: handles zero financial transaction state gracefully', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const rentRevenue = await screen.findByTestId('total-rent-revenue');
    expect(rentRevenue.textContent).toContain('0');

    const chart = screen.getByTestId('revenue-chart');
    expect(chart.getAttribute('data-values')).toBeNull();
  });

  // T2_F8_02_extreme_conversion_rates
  it('T2_F8_02_extreme_conversion_rates: updates display layout safely without crash under custom high conversion rate config', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'paid' as const, paidDate: '2026-07-10' }],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    // Trigger conversion rate settings change to astronomical values
    const settingsBtn = await screen.findByTestId('conversion-settings-btn');
    fireEvent.click(settingsBtn);

    const conversionRateInput = screen.getByTestId('conversion-rate-input');
    const submitBtn = screen.getByTestId('conversion-settings-submit');

    fireEvent.change(conversionRateInput, { target: { value: '999999' } });
    fireEvent.click(submitBtn);

    // Toggle currency and verify no NaN is displayed
    const currencyToggle = screen.getByTestId('currency-toggle');
    fireEvent.click(currencyToggle);

    const rentRevenue = screen.getByTestId('total-rent-revenue');
    expect(rentRevenue.textContent).not.toContain('NaN');
    expect(rentRevenue.textContent).not.toContain('Infinity');
  });

  // T2_F8_03_one_sided_revenue_stream
  it('T2_F8_03_one_sided_revenue_stream: handles single revenue stream contribution without divide-by-zero crashes', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const }],
      tenants: [],
      bills: [{ id: 'b1', unitId: 'u1', type: 'rent' as const, amount: 500, status: 'paid' as const, paidDate: '2026-07-10' }], // only Rent is paid
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const rentStream = await screen.findByTestId('stream-rent');
    const waterStream = screen.getByTestId('stream-water');

    expect(rentStream.textContent).toContain('100%');
    expect(waterStream.textContent).toContain('0%');
  });

  // T2_F8_04_future_billing_month_filter
  it('T2_F8_04_future_billing_month_filter: shows empty chart indicator when filtering by future month', async () => {
    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const select = await screen.findByTestId('revenue-month-select');
    fireEvent.change(select, { target: { value: '2030-12' } }); // Future month

    const chart = screen.getByTestId('revenue-chart');
    expect(chart.getAttribute('data-values')).toBeNull();
    expect(screen.getByText('No data available for this period')).toBeInTheDocument();
  });

  // T2_F8_05_bento_grid_extreme_dimensions
  it('T2_F8_05_bento_grid_extreme_dimensions: maintains legibility and layout in mobile view width', async () => {
    window.history.pushState({}, '', '/revenue');
    render(<App />);

    const bento = await screen.findByTestId('revenue-bento');
    expect(bento).toBeInTheDocument();

    // Verify standard CSS styles or responsive classes are applied
    expect(bento.className).toMatch(/grid-cols-1|md:grid-cols|flex-col/i);
  });
});
