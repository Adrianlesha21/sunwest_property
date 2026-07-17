import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

const generateMockState = (options: {
  numUnits?: number;
  numOccupied?: number;
  bills?: any[];
  currentUser?: any;
}) => {
  const numUnits = options.numUnits ?? 24;
  const numOccupied = options.numOccupied ?? 20;
  
  const units = [];
  const tenants = [];
  
  for (let i = 1; i <= numUnits; i++) {
    const floor = Math.ceil(i / 6);
    // e.g. 101, 102, 103, 104, 105, 106, 201, ...
    const roomNumber = `${floor}0${i - (floor - 1) * 6}`;
    const status = i <= numOccupied ? 'occupied' : 'vacant';
    const unitId = `unit-${i}`;
    const tenantId = status === 'occupied' ? `tenant-${i}` : undefined;
    
    units.push({
      id: unitId,
      number: roomNumber,
      floor,
      status,
      tenantId
    });

    if (status === 'occupied') {
      tenants.push({
        id: tenantId!,
        name: `Tenant ${i}`,
        email: `tenant${i}@example.com`,
        phone: `+2550000000${i}`,
        currentUnitId: unitId
      });
    }
  }

  return {
    currentUser: options.currentUser ?? { username: 'admin', email: 'admin@example.com' },
    units,
    tenants,
    bills: options.bills ?? [],
    rates: { rent: 500, water: 20, electricity: 30 }
  };
};

describe('Dashboard E2E Tests (F2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F2_01_dashboard_metrics_calculation
  it('T1_F2_01_dashboard_metrics_calculation: calculates summary cards matching mock data', async () => {
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20 });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const totalUnitsCard = await screen.findByTestId('metric-total-units');
    const occupiedCard = screen.getByTestId('metric-occupied');
    const vacantCard = screen.getByTestId('metric-vacant');

    expect(totalUnitsCard.textContent).toContain('24');
    expect(occupiedCard.textContent).toContain('20');
    expect(vacantCard.textContent).toContain('4');
  });

  // T1_F2_02_recent_alerts_listing
  it('T1_F2_02_recent_alerts_listing: displays recent landlord alerts', async () => {
    // Generate overdue bills
    const bills = [
      { id: 'b1', unitId: 'unit-1', type: 'rent', amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue', dueDate: '2026-06-30' },
      { id: 'b2', unitId: 'unit-2', type: 'water', amount: 20, rate: 20, billingPeriod: '2026-06', status: 'pending', dueDate: '2026-07-20' }
    ];
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20, bills });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const alertsPanel = await screen.findByTestId('alerts-panel');
    expect(alertsPanel).toBeInTheDocument();
    expect(alertsPanel.textContent).toMatch(/overdue|pending|warning|alert/i);
  });

  // T1_F2_03_floor_stack_rendering
  it('T1_F2_03_floor_stack_rendering: renders 24 visual cells in the floor stack visualizer', async () => {
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20 });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const floorStack = await screen.findByTestId('floor-stack');
    expect(floorStack).toBeInTheDocument();

    // Verify cell 101 status occupied and cell 105 vacant (occupied is 1 to 20, vacant is 21 to 24)
    // 21 is room 403 (floor 4, cell index 3)
    const unit101Cell = screen.getByTestId('unit-cell-101');
    expect(unit101Cell).toBeInTheDocument();
    expect(unit101Cell.getAttribute('data-status')).toBe('occupied');

    const unit403Cell = screen.getByTestId('unit-cell-403');
    expect(unit403Cell).toBeInTheDocument();
    expect(unit403Cell.getAttribute('data-status')).toBe('vacant');
  });

  // T1_F2_04_navigation_sidebar_links
  it('T1_F2_04_navigation_sidebar_links: navigates using sidebar links', async () => {
    const mockState = generateMockState({ numUnits: 5, numOccupied: 3 });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    // Expect sidebar to exist and navigate
    const unitsLink = await screen.findByTestId('nav-link-units');
    expect(unitsLink).toBeInTheDocument();
    fireEvent.click(unitsLink);

    const unitsPage = await screen.findByTestId('units-page');
    expect(unitsPage).toBeInTheDocument();
  });

  // T1_F2_05_dashboard_metrics_dues_sync
  it('T1_F2_05_dashboard_metrics_dues_sync: total outstanding dues card sum matches overdue bills', async () => {
    const bills = [
      { id: 'b1', unitId: 'unit-1', type: 'rent', amount: 500, rate: 500, billingPeriod: '2026-06', status: 'overdue', dueDate: '2026-06-30' },
      { id: 'b2', unitId: 'unit-2', type: 'water', amount: 20, rate: 20, billingPeriod: '2026-06', status: 'overdue', dueDate: '2026-06-30' },
      { id: 'b3', unitId: 'unit-3', type: 'electricity', amount: 30, rate: 30, billingPeriod: '2026-06', status: 'paid', dueDate: '2026-06-30' }
    ];
    // Outstanding dues should be 500 + 20 = 520
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20, bills });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const duesMetric = await screen.findByTestId('metric-dues');
    expect(duesMetric.textContent).toContain('520');
  });

  // T2_F2_01_zero_units_dashboard
  it('T2_F2_01_zero_units_dashboard: handles 0 units state gracefully', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const totalUnits = await screen.findByTestId('metric-total-units');
    expect(totalUnits.textContent).toContain('0');

    const floorStack = screen.getByTestId('floor-stack');
    expect(floorStack.textContent).toContain('No units initialized');
  });

  // T2_F2_02_empty_alerts_state
  it('T2_F2_02_empty_alerts_state: handles empty alert lists', async () => {
    const mockState = generateMockState({ numUnits: 24, numOccupied: 24, bills: [] });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const alertsPanel = await screen.findByTestId('alerts-panel');
    expect(alertsPanel.textContent).toContain('All systems operational. No warnings.');
  });

  // T2_F2_03_maximum_occupancy_rendering
  it('T2_F2_03_maximum_occupancy_rendering: handles 100% occupancy UI state', async () => {
    const mockState = generateMockState({ numUnits: 24, numOccupied: 24 });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const occupiedCard = await screen.findByTestId('metric-occupied');
    const vacantCard = screen.getByTestId('metric-vacant');

    expect(occupiedCard.textContent).toContain('24');
    expect(vacantCard.textContent).toContain('0');
  });

  // T2_F2_04_negative_outstanding_dues_bound
  it('T2_F2_04_negative_outstanding_dues_bound: handles overpaid negative dues state', async () => {
    // Generate negative bill (representing a credit)
    const bills = [
      { id: 'b1', unitId: 'unit-1', type: 'rent', amount: -200, rate: 500, billingPeriod: '2026-06', status: 'overdue', dueDate: '2026-06-30' }
    ];
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20, bills });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const duesMetric = await screen.findByTestId('metric-dues');
    // It should display 0 or handle credit properly without crash
    expect(parseFloat(duesMetric.textContent || '')).toBeLessThanOrEqual(0);
  });

  // T2_F2_05_excessive_financial_values_wrap
  it('T2_F2_05_excessive_financial_values_wrap: scales and handles extreme financial dues values', async () => {
    const bills = [
      { id: 'b1', unitId: 'unit-1', type: 'rent', amount: 999999999, rate: 500, billingPeriod: '2026-06', status: 'overdue', dueDate: '2026-06-30' }
    ];
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20, bills });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const duesMetric = await screen.findByTestId('metric-dues');
    expect(duesMetric.textContent).toContain('999,999,999');
  });
});
