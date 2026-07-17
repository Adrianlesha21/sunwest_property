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

describe('Units Management E2E Tests (F3)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F3_01_units_list_view
  it('T1_F3_01_units_list_view: lists all 24 units grouped floor-by-floor', async () => {
    const mockState = generateMockState({ numUnits: 24, numOccupied: 20 });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const unitsPage = await screen.findByTestId('units-page');
    expect(unitsPage).toBeInTheDocument();

    // Verify some rooms exist on different floors
    expect(screen.getByText('Room 101')).toBeInTheDocument();
    expect(screen.getByText('Room 404')).toBeInTheDocument();
  });

  // T1_F3_02_add_unit_form_submission
  it('T1_F3_02_add_unit_form_submission: opens modal and adds a new unit successfully', async () => {
    const mockState = generateMockState({ numUnits: 5, numOccupied: 3 });
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const addBtn = await screen.findByTestId('add-unit-button');
    fireEvent.click(addBtn);

    const modal = screen.getByTestId('add-unit-modal');
    expect(modal).toBeInTheDocument();

    const unitNoInput = screen.getByTestId('unit-number-input');
    const floorInput = screen.getByTestId('unit-floor-input');
    const statusSelect = screen.getByTestId('unit-status-select');
    const submitBtn = screen.getByTestId('add-unit-submit');

    fireEvent.change(unitNoInput, { target: { value: '405' } });
    fireEvent.change(floorInput, { target: { value: '4' } });
    fireEvent.change(statusSelect, { target: { value: 'vacant' } });
    fireEvent.click(submitBtn);

    // Verify unit 405 is rendered in the list
    expect(screen.getByText('Room 405')).toBeInTheDocument();
    
    // Check localStorage updates
    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const addedUnit = savedData.units.find((u: any) => u.number === '405');
    expect(addedUnit).toBeDefined();
    expect(addedUnit.floor).toBe(4);
    expect(addedUnit.status).toBe('vacant');
  });

  // T1_F3_03_toggle_unit_occupancy
  it('T1_F3_03_toggle_unit_occupancy: toggles vacant unit status to occupied instantly', async () => {
    // Inject custom unit that is vacant
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'unit-vacant-1', number: '202', floor: 2, status: 'vacant' as const }],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const toggleBtn = await screen.findByTestId('toggle-occupancy-unit-vacant-1');
    fireEvent.click(toggleBtn);

    // Should transition to occupied
    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    expect(savedData.units[0].status).toBe('occupied');
  });

  // T1_F3_04_filter_units_segmented
  it('T1_F3_04_filter_units_segmented: filters list items based on occupancy status segments', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [
        { id: 'u1', number: '101', floor: 1, status: 'occupied' as const },
        { id: 'u2', number: '102', floor: 1, status: 'vacant' as const }
      ],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const filterVacant = await screen.findByTestId('filter-vacant');
    fireEvent.click(filterVacant);

    // 102 should be visible, 101 should be hidden or removed
    expect(screen.getByText('Room 102')).toBeInTheDocument();
    expect(screen.queryByText('Room 101')).not.toBeInTheDocument();

    const filterOccupied = screen.getByTestId('filter-occupied');
    fireEvent.click(filterOccupied);

    expect(screen.queryByText('Room 102')).not.toBeInTheDocument();
    expect(screen.getByText('Room 101')).toBeInTheDocument();
  });

  // T1_F3_05_unit_details_modal
  it('T1_F3_05_unit_details_modal: opens unit details popup when clicking a unit item', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '302', floor: 3, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123456', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const unitItem = await screen.findByText('Room 302');
    fireEvent.click(unitItem);

    const detailsModal = await screen.findByTestId('unit-details-modal');
    expect(detailsModal).toBeInTheDocument();
    expect(detailsModal.textContent).toContain('John Doe');
  });

  // T2_F3_01_duplicate_unit_number
  it('T2_F3_01_duplicate_unit_number: blocks duplicate unit number validation', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'vacant' as const }],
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

    fireEvent.change(unitNoInput, { target: { value: '101' } });
    fireEvent.change(floorInput, { target: { value: '1' } });
    fireEvent.click(submitBtn);

    const errorMsg = await screen.findByTestId('unit-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toContain('already exists');
  });

  // T2_F3_02_invalid_floor_index
  it('T2_F3_02_invalid_floor_index: validates floor boundaries in Add Unit form', async () => {
    window.history.pushState({}, '', '/units');
    render(<App />);

    const addBtn = await screen.findByTestId('add-unit-button');
    fireEvent.click(addBtn);

    const unitNoInput = screen.getByTestId('unit-number-input');
    const floorInput = screen.getByTestId('unit-floor-input');
    const submitBtn = screen.getByTestId('add-unit-submit');

    // Test negative floor
    fireEvent.change(unitNoInput, { target: { value: '99' } });
    fireEvent.change(floorInput, { target: { value: '-5' } });
    fireEvent.click(submitBtn);

    let errorMsg = await screen.findByTestId('unit-error');
    expect(errorMsg).toBeInTheDocument();

    // Test excessive floor
    fireEvent.change(floorInput, { target: { value: '100' } });
    fireEvent.click(submitBtn);
    expect(errorMsg).toBeInTheDocument();
  });

  // T2_F3_03_add_unit_empty_name
  it('T2_F3_03_add_unit_empty_name: flags empty unit number inputs', async () => {
    window.history.pushState({}, '', '/units');
    render(<App />);

    const addBtn = await screen.findByTestId('add-unit-button');
    fireEvent.click(addBtn);

    const floorInput = screen.getByTestId('unit-floor-input');
    const submitBtn = screen.getByTestId('add-unit-submit');

    fireEvent.change(floorInput, { target: { value: '2' } });
    fireEvent.click(submitBtn);

    const errorMsg = await screen.findByTestId('unit-error');
    expect(errorMsg).toBeInTheDocument();
  });

  // T2_F3_04_toggle_occupied_unit_warning
  it('T2_F3_04_toggle_occupied_unit_warning: triggers a warning modal if unit has tenant assigned', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'Tenant 1', email: 't1@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/units');
    render(<App />);

    const toggleBtn = await screen.findByTestId('toggle-occupancy-u1');
    fireEvent.click(toggleBtn);

    // A warning modal should display to tell user to unassign tenant first
    const warningModal = await screen.findByTestId('unit-warning-modal');
    expect(warningModal).toBeInTheDocument();
    expect(warningModal.textContent).toContain('unassigned');
  });

  // T2_F3_05_alphanumeric_unit_codes
  it('T2_F3_05_alphanumeric_unit_codes: allows creating units with alphanumeric code identifiers', async () => {
    window.history.pushState({}, '', '/units');
    render(<App />);

    const addBtn = await screen.findByTestId('add-unit-button');
    fireEvent.click(addBtn);

    const unitNoInput = screen.getByTestId('unit-number-input');
    const floorInput = screen.getByTestId('unit-floor-input');
    const submitBtn = screen.getByTestId('add-unit-submit');

    fireEvent.change(unitNoInput, { target: { value: 'PH-A' } });
    fireEvent.change(floorInput, { target: { value: '5' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText('Room PH-A')).toBeInTheDocument();
  });
});
