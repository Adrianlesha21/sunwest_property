import { Unit, Tenant, Bill, Rates } from '../types';

export const initialRates: Rates = {
  rentRate: 1200,
  waterRate: 50,
  electricityRate: 150,
};

// Generate real units: Ground Floor (floor 0) has 18 units (G01 to G18)
// Floor 1 to 4 have 10 units each (X01 to X10)
const generateUnits = (): Unit[] => {
  const unitsList: Unit[] = [];

  // Ground Floor (floor 0): 18 units
  for (let i = 1; i <= 18; i++) {
    const numStr = i < 10 ? `0${i}` : `${i}`;
    const unitNumber = `G${numStr}`;
    const id = `uG${numStr}`;
    unitsList.push({
      id,
      unitNumber,
      floor: 0,
      status: id === 'uG01' ? 'occupied' : 'vacant',
      tenantId: id === 'uG01' ? 't4' : null,
    });
  }

  // Floors 1 to 4: 10 units each
  for (let floor = 1; floor <= 4; floor++) {
    for (let i = 1; i <= 10; i++) {
      const numStr = i < 10 ? `0${i}` : `${i}`;
      const unitNumber = `${floor}${numStr}`;
      const id = `u${floor}${numStr}`;
      
      let status: 'occupied' | 'vacant' = 'vacant';
      let tenantId: string | null = null;

      if (id === 'u102') {
        status = 'occupied';
        tenantId = 't2';
      } else if (id === 'u201') {
        status = 'occupied';
        tenantId = 't3';
      } else if (id === 'u204') {
        status = 'occupied';
        tenantId = 't1';
      }

      unitsList.push({
        id,
        unitNumber,
        floor,
        status,
        tenantId,
      });
    }
  }

  return unitsList;
};

export const initialUnits: Unit[] = generateUnits();

export const initialTenants: Tenant[] = [
  { id: 't1', name: 'Sarah Jenkins', email: 'sarah.j@example.com', phone: '+255 712 345 678', currentUnitId: 'u204' },
  { id: 't2', name: 'Marcus Thorne', email: 'marcus.t@example.com', phone: '+255 784 999 888', currentUnitId: 'u102' },
  { id: 't3', name: 'John Doe', email: 'john.d@example.com', phone: '+255 655 123 456', currentUnitId: 'u201' },
  { id: 't4', name: 'Commercial Corp', email: 'finance@commcorp.com', phone: '+255 777 123 456', currentUnitId: 'uG01' },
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

  // Commercial Corp (uG01) - Paid large rent lease (To sum up to exact $14,500 total revenue)
  { id: 'b7', unitId: 'uG01', type: 'rent', amount: 12100, rate: 12100, billingPeriod: 'May 2026', status: 'paid', dueDate: '2026-05-01', paidDate: '2026-05-01' },
];
