import { Unit, Tenant, Bill, Rates } from '../types';

export const initialRates: Rates = {
  rentRate: 1200,
  waterRate: 50,
  electricityRate: 150,
};

export const initialUnits: Unit[] = [
  { id: 'u101', unitNumber: '101', floor: 1, status: 'vacant', tenantId: null },
  { id: 'u102', unitNumber: '102', floor: 1, status: 'occupied', tenantId: 't2' },
  { id: 'u103', unitNumber: '102-C', floor: 1, status: 'occupied', tenantId: 't4' },
  { id: 'u201', unitNumber: '201', floor: 2, status: 'occupied', tenantId: 't3' },
  { id: 'u202', unitNumber: '202', floor: 2, status: 'vacant', tenantId: null },
  { id: 'u203', unitNumber: '203', floor: 2, status: 'vacant', tenantId: null },
  { id: 'u204', unitNumber: '204', floor: 2, status: 'occupied', tenantId: 't1' },
];

export const initialTenants: Tenant[] = [
  { id: 't1', name: 'Sarah Jenkins', email: 'sarah.j@example.com', phone: '+255 712 345 678', currentUnitId: 'u204' },
  { id: 't2', name: 'Marcus Thorne', email: 'marcus.t@example.com', phone: '+255 784 999 888', currentUnitId: 'u102' },
  { id: 't3', name: 'John Doe', email: 'john.d@example.com', phone: '+255 655 123 456', currentUnitId: 'u201' },
  { id: 't4', name: 'Commercial Corp', email: 'finance@commcorp.com', phone: '+255 777 123 456', currentUnitId: 'u103' },
];

export const initialBills: Bill[] = [
  // Sarah Jenkins (u204) - Overdue rent and pending water
  { id: 'b1', unitId: 'u204', type: 'rent', amount: 800, rate: 1200, billingPeriod: 'May 2026', status: 'overdue', dueDate: '2026-05-05' },
  { id: 'b2', unitId: 'u204', type: 'water', amount: 50, rate: 50, billingPeriod: 'May 2026', status: 'pending', dueDate: '2026-05-20' },
  
  // Marcus Thorne (u102) - Paid Rent, Overdue water
  { id: 'b3', unitId: 'u102', type: 'rent', amount: 1200, rate: 1200, billingPeriod: 'May 2026', status: 'paid', dueDate: '2026-05-01', paidDate: '2026-05-01' },
  { id: 'b6', unitId: 'u102', type: 'water', amount: 50, rate: 50, billingPeriod: 'May 2026', status: 'overdue', dueDate: '2026-05-12' },

  // John Doe (u201) - Paid rent, Overdue electricity
  { id: 'b4', unitId: 'u201', type: 'rent', amount: 1200, rate: 1200, billingPeriod: 'May 2026', status: 'paid', dueDate: '2026-05-01', paidDate: '2026-05-02' },
  { id: 'b5', unitId: 'u201', type: 'electricity', amount: 350, rate: 150, billingPeriod: 'May 2026', status: 'overdue', dueDate: '2026-05-10' },

  // Commercial Corp (u103) - Paid large rent lease (To sum up to exact $14,500 total revenue)
  { id: 'b7', unitId: 'u103', type: 'rent', amount: 12100, rate: 12100, billingPeriod: 'May 2026', status: 'paid', dueDate: '2026-05-01', paidDate: '2026-05-01' },
];
