export interface User {
  id?: string;
  username: string;
  email: string;
  phone?: string;
  password?: string;
}

export interface Unit {
  id: string;
  number?: string;
  unitNumber: string;
  floor: number;
  status: 'occupied' | 'vacant';
  tenantId: string | null;
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  currentUnitId: string | null;
}

export interface Bill {
  id: string;
  unitId: string;
  type: 'rent' | 'water' | 'electricity';
  amount: number;
  rate: number;
  billingPeriod: string;
  status: 'paid' | 'overdue' | 'pending';
  dueDate: string;
  paidDate?: string;
}

export interface Rates {
  rentRate: number;
  waterRate: number;
  electricityRate: number;
}
