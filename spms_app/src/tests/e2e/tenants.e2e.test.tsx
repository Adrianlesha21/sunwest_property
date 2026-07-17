import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../App';

describe('Tenants Management E2E Tests (F5)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // T1_F5_01_tenants_table_rendering
  it('T1_F5_01_tenants_table_rendering: renders tenants table with records', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '+255111222333', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const table = await screen.findByTestId('tenants-table');
    expect(table).toBeInTheDocument();

    const row = screen.getByTestId('tenant-row-t1');
    expect(row).toBeInTheDocument();
    expect(row.textContent).toContain('John Doe');
    expect(row.textContent).toContain('john@example.com');
    expect(row.textContent).toContain('+255111222333');
    expect(row.textContent).toContain('101');
  });

  // T1_F5_02_search_tenant_by_name
  it('T1_F5_02_search_tenant_by_name: filters tenants table by tenant name search query', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [
        { id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' },
        { id: 'u2', number: '102', floor: 1, status: 'occupied' as const, tenantId: 't2' }
      ],
      tenants: [
        { id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' },
        { id: 't2', name: 'Alice Miller', email: 'alice@example.com', phone: '456', currentUnitId: 'u2' }
      ],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const searchInput = await screen.findByTestId('tenant-search-input');
    fireEvent.change(searchInput, { target: { value: 'John' } });

    expect(screen.getByTestId('tenant-row-t1')).toBeInTheDocument();
    expect(screen.queryByTestId('tenant-row-t2')).not.toBeInTheDocument();
  });

  // T1_F5_03_search_tenant_by_unit
  it('T1_F5_03_search_tenant_by_unit: filters tenants table by unit number search query', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [
        { id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' },
        { id: 'u2', number: '202', floor: 2, status: 'occupied' as const, tenantId: 't2' }
      ],
      tenants: [
        { id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' },
        { id: 't2', name: 'Alice Miller', email: 'alice@example.com', phone: '456', currentUnitId: 'u2' }
      ],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const searchInput = await screen.findByTestId('tenant-search-input');
    fireEvent.change(searchInput, { target: { value: '202' } });

    expect(screen.getByTestId('tenant-row-t2')).toBeInTheDocument();
    expect(screen.queryByTestId('tenant-row-t1')).not.toBeInTheDocument();
  });

  // T1_F5_04_add_tenant_happy_path
  it('T1_F5_04_add_tenant_happy_path: registers and maps tenant to vacant unit successfully', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u-vacant', number: '303', floor: 3, status: 'vacant' as const }],
      tenants: [],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const addBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addBtn);

    const modal = screen.getByTestId('add-tenant-modal');
    expect(modal).toBeInTheDocument();

    const nameInput = screen.getByTestId('tenant-name-input');
    const emailInput = screen.getByTestId('tenant-email-input');
    const phoneInput = screen.getByTestId('tenant-phone-input');
    const unitSelect = screen.getByTestId('tenant-unit-select');
    const submitBtn = screen.getByTestId('add-tenant-submit');

    fireEvent.change(nameInput, { target: { value: 'Carol Smith' } });
    fireEvent.change(emailInput, { target: { value: 'carol@example.com' } });
    fireEvent.change(phoneInput, { target: { value: '+255999888777' } });
    fireEvent.change(unitSelect, { target: { value: 'u-vacant' } });
    fireEvent.click(submitBtn);

    // Carol should now be in the list
    expect(screen.getAllByText('Carol Smith').length).toBeGreaterThanOrEqual(1);

    const savedData = JSON.parse(window.localStorage.getItem('spms_data') || '{}');
    const tenant = savedData.tenants.find((t: any) => t.name === 'Carol Smith');
    expect(tenant).toBeDefined();
    expect(tenant.currentUnitId).toBe('u-vacant');

    // Unit status should update to occupied and map to tenant
    const unit = savedData.units.find((u: any) => u.id === 'u-vacant');
    expect(unit.status).toBe('occupied');
    expect(unit.tenantId).toBe(tenant.id);
  });

  // T1_F5_05_profile_redirection
  it('T1_F5_05_profile_redirection: view profile link redirects to specific tenant page', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const profileLink = await screen.findByTestId('view-profile-t1');
    fireEvent.click(profileLink);

    // Verify redirected page displays tenant profile details container
    const profilePanel = await screen.findByTestId('tenant-profile');
    expect(profilePanel).toBeInTheDocument();
  });

  // T2_F5_01_search_no_results
  it('T2_F5_01_search_no_results: shows placeholder row when search term matches nothing', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const searchInput = await screen.findByTestId('tenant-search-input');
    fireEvent.change(searchInput, { target: { value: 'NonExistentTenant' } });

    expect(screen.queryByTestId('tenant-row-t1')).not.toBeInTheDocument();
    expect(screen.getAllByText('No matching tenants found').length).toBeGreaterThanOrEqual(1);
  });

  // T2_F5_02_duplicate_email_entry
  it('T2_F5_02_duplicate_email_entry: blocks tenant creation on duplicate email address', async () => {
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [
        { id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' },
        { id: 'u2', number: '102', floor: 1, status: 'vacant' as const }
      ],
      tenants: [{ id: 't1', name: 'John Doe', email: 'john@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const addBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addBtn);

    const nameInput = screen.getByTestId('tenant-name-input');
    const emailInput = screen.getByTestId('tenant-email-input');
    const phoneInput = screen.getByTestId('tenant-phone-input');
    const unitSelect = screen.getByTestId('tenant-unit-select');
    const submitBtn = screen.getByTestId('add-tenant-submit');

    fireEvent.change(nameInput, { target: { value: 'Johnny Clone' } });
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } }); // duplicate email
    fireEvent.change(phoneInput, { target: { value: '999888' } });
    fireEvent.change(unitSelect, { target: { value: 'u2' } });
    fireEvent.click(submitBtn);

    const errorMsg = await screen.findByTestId('tenant-form-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toContain('Email already in use');
  });

  // T2_F5_03_invalid_phone_number
  it('T2_F5_03_invalid_phone_number: validates tenant phone numbers to prevent malformed text', async () => {
    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const addBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addBtn);

    const nameInput = screen.getByTestId('tenant-name-input');
    const emailInput = screen.getByTestId('tenant-email-input');
    const phoneInput = screen.getByTestId('tenant-phone-input');
    const submitBtn = screen.getByTestId('add-tenant-submit');

    fireEvent.change(nameInput, { target: { value: 'Bob Ross' } });
    fireEvent.change(emailInput, { target: { value: 'bob@example.com' } });
    fireEvent.change(phoneInput, { target: { value: 'ABC-123' } }); // invalid phone
    fireEvent.click(submitBtn);

    const errorMsg = await screen.findByTestId('tenant-form-error');
    expect(errorMsg).toBeInTheDocument();
    expect(errorMsg.textContent).toMatch(/phone|number/i);
  });

  // T2_F5_04_assign_non_existent_unit
  it('T2_F5_04_assign_non_existent_unit: handles empty option fields safely if unit option is invalid', async () => {
    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const addBtn = await screen.findByTestId('add-tenant-button');
    fireEvent.click(addBtn);

    const unitSelect = screen.getByTestId('tenant-unit-select') as HTMLSelectElement;
    
    // Attempting to select a value not present in options or empty list checks
    expect(unitSelect.options.length).toBeGreaterThanOrEqual(1); // includes default blank/placeholder option
  });

  // T2_F5_05_long_name_line_clamp
  it('T2_F5_05_long_name_line_clamp: handles long character names gracefully in list view', async () => {
    const longName = 'A'.repeat(150);
    const mockState = {
      currentUser: { username: 'admin', email: 'admin@example.com' },
      units: [{ id: 'u1', number: '101', floor: 1, status: 'occupied' as const, tenantId: 't1' }],
      tenants: [{ id: 't1', name: longName, email: 'long@example.com', phone: '123', currentUnitId: 'u1' }],
      bills: [],
      rates: { rent: 500, water: 20, electricity: 30 }
    };
    window.localStorage.setItem('spms_data', JSON.stringify(mockState));

    window.history.pushState({}, '', '/tenants');
    render(<App />);

    const rows = await screen.findAllByTestId('tenant-row-t1');
    expect(rows.length).toBeGreaterThanOrEqual(1);
    expect(rows[0].textContent).toContain(longName);
  });
});
