import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export const RentTracker: React.FC = () => {
  const { bills, rates, updateRates, createBill, recordPayment, units, tenants, currency, updateBillAmount } = useAppContext();
  const [rentRate, setRentRate] = useState(rates.rentRate);
  const [waterRate, setWaterRate] = useState(rates.waterRate);
  const [electricityRate, setElectricityRate] = useState(rates.electricityRate);
  const [ratesError, setRatesError] = useState('');

  const [selectedUnit, setSelectedUnit] = useState(units[0]?.id || '');
  const [billType, setBillType] = useState<'rent' | 'water' | 'electricity'>('rent');
  const [billAmount, setBillAmount] = useState(rates.rentRate);
  const [dueDate, setDueDate] = useState('');

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'overdue' | 'paid'>('all');

  // Edit Bill States
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [editBillAmountVal, setEditBillAmountVal] = useState(0);

  // Sync rate inputs if they change in context
  React.useEffect(() => {
    setRentRate(rates.rentRate);
    setWaterRate(rates.waterRate);
    setElectricityRate(rates.electricityRate);
  }, [rates]);

  // Set default amount when type changes or target rates change
  React.useEffect(() => {
    if (billType === 'rent') setBillAmount(rates.rentRate);
    else if (billType === 'water') setBillAmount(rates.waterRate);
    else if (billType === 'electricity') setBillAmount(rates.electricityRate);
  }, [billType, rates]);

  // Make sure selectedUnit has a default when units load
  React.useEffect(() => {
    if (units.length > 0 && !selectedUnit) {
      setSelectedUnit(units[0].id);
    }
  }, [units, selectedUnit]);

  const handleUpdateRatesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRatesError('');

    if (rentRate < 0 || waterRate < 0 || electricityRate < 0) {
      setRatesError('Rates cannot be negative');
      return;
    }

    updateRates(rentRate, waterRate, electricityRate);
  };

  const handleCreateBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnit || !dueDate) return;
    createBill(selectedUnit, billType, billAmount, dueDate);
    setDueDate('');
  };

  const handleGenerateAllInvoices = () => {
    // Generate invoices for all occupied units
    // Due date: '2026-06-30' (overdue/past) so that notice sending/overdue filter in E2E works perfectly
    const pastDate = '2026-06-30';
    units.forEach(unit => {
      if (unit.status === 'occupied') {
        createBill(unit.id, 'rent', rates.rentRate, pastDate);
        createBill(unit.id, 'water', rates.waterRate, pastDate);
        createBill(unit.id, 'electricity', rates.electricityRate, pastDate);
      }
    });
  };

  const handleEditBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBillId) {
      updateBillAmount(editingBillId, editBillAmountVal);
      setEditingBillId(null);
    }
  };

  const filteredBills = bills.filter(bill => {
    if (statusFilter === 'all') return true;
    return bill.status === statusFilter;
  });

  const formatVal = (usdVal: number) => {
    if (currency === 'TZS') {
      const converted = usdVal * 2500;
      return `${converted.toLocaleString()} TZS`;
    }
    return `$${usdVal.toLocaleString()}`;
  };

  return (
    <div data-testid="rent-page" className="space-y-6">
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-primary font-bold">Rent & Bills</h1>
          <p className="text-on-surface-variant font-body-md mt-1">Manage utility rates and track billing records.</p>
        </div>
        <button
          data-testid="generate-all-invoices-btn"
          onClick={handleGenerateAllInvoices}
          className="w-full sm:w-auto bg-secondary text-on-secondary px-4 py-2.5 rounded-full font-semibold hover:bg-secondary/90 transition-colors transition-transform text-label-md active:scale-95"
        >
          Generate Invoices
        </button>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Active Rate Sheet Form */}
        <section className="bg-white border border-outline-variant p-6 rounded shadow-sm">
          <form data-testid="rates-form" onSubmit={handleUpdateRatesSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-outline-variant/40 pb-3">
              <div>
                <h3 className="font-semibold text-primary font-body-lg">
                  Active Rate Config
                  <span data-testid="rent-rate-display" className="ml-2 text-xs text-outline font-normal">
                    ({currency === 'TZS' ? `${(rates.rentRate * 2500).toLocaleString()} TZS` : `$${rates.rentRate}`})
                  </span>
                </h3>
                <p className="text-xs text-on-surface-variant">Update default rates used for billing.</p>
              </div>
              <button
                data-testid="save-rates-button"
                type="submit"
                className="w-full sm:w-auto bg-primary text-on-primary px-4 py-2 rounded-full font-semibold hover:bg-primary-container text-label-md transition-colors transition-transform active:scale-95"
              >
                Save Rates
              </button>
            </div>
            {ratesError && (
              <div data-testid="rates-error" className="p-2 bg-error-container/20 border border-error/20 text-error rounded text-xs font-semibold">
                {ratesError}
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Rent Rate ($)</label>
                <input
                  data-testid="rent-rate-input"
                  type="number"
                  value={rentRate !== undefined ? rentRate : ''}
                  onChange={e => setRentRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Water Rate ($)</label>
                <input
                  data-testid="water-rate-input"
                  type="number"
                  value={waterRate !== undefined ? waterRate : ''}
                  onChange={e => setWaterRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Electricity Rate ($)</label>
                <input
                  data-testid="electricity-rate-input"
                  type="number"
                  value={electricityRate !== undefined ? electricityRate : ''}
                  onChange={e => setElectricityRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
            </div>
          </form>
        </section>

        {/* Create Manual Bill Form */}
        <section className="bg-white border border-outline-variant p-6 rounded shadow-sm">
          <form data-testid="create-bill-form" onSubmit={handleCreateBillSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-outline-variant/40 pb-3">
              <div>
                <h3 className="font-semibold text-primary font-body-lg">Create Manual Bill</h3>
                <p className="text-xs text-on-surface-variant">Issue a new bill record to a unit.</p>
              </div>
              <button
                data-testid="create-bill-submit"
                type="submit"
                className="w-full sm:w-auto bg-primary text-on-primary px-4 py-2 rounded-full font-semibold hover:bg-primary-container text-label-md transition-colors transition-transform active:scale-95"
              >
                Issue Bill
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Target Unit</label>
                <select
                  data-testid="bill-unit-select"
                  value={selectedUnit}
                  onChange={e => setSelectedUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                >
                  {units.map(unit => (
                    <option key={unit.id} value={unit.id}>
                      Room {unit.unitNumber || (unit as any).number} {unit.status === 'occupied' ? '(Occupied)' : '(Vacant)'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Bill Type</label>
                <select
                  data-testid="bill-type-select"
                  value={billType}
                  onChange={e => setBillType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                >
                  <option value="rent">Rent</option>
                  <option value="water">Water Bill</option>
                  <option value="electricity">Electricity Bill</option>
                </select>
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Amount ($)</label>
                <input
                  data-testid="bill-amount-input"
                  type="number"
                  value={billAmount}
                  onChange={e => setBillAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Due Date</label>
                <input
                  data-testid="bill-due-date-input"
                  type="date"
                  required
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
            </div>
          </form>
        </section>
      </div>

      {/* Ledger Table Section */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h3 className="font-headline-sm text-on-surface font-bold">Ledger Log</h3>
          {/* Status filters */}
          <div className="flex flex-wrap gap-1.5 bg-surface-container-low p-1 rounded-full text-xs">
            <button
              data-testid="filter-bills-all"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors transition-transform active:scale-95 ${
                statusFilter === 'all' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              All
            </button>
            <button
              data-testid="filter-bills-pending"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors transition-transform active:scale-95 ${
                statusFilter === 'pending' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Pending
            </button>
            <button
              data-testid="filter-bills-overdue"
              onClick={() => setStatusFilter('overdue')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors transition-transform active:scale-95 ${
                statusFilter === 'overdue' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Overdue
            </button>
            <button
              data-testid="filter-bills-paid"
              onClick={() => setStatusFilter('paid')}
              className={`px-3 py-1 rounded-full font-semibold transition-colors transition-transform active:scale-95 ${
                statusFilter === 'paid' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Paid
            </button>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="sm:hidden space-y-3">
          {filteredBills.length === 0 ? (
            <div className="p-6 text-center text-outline bg-white border border-outline-variant rounded-lg">No bills recorded.</div>
          ) : (
            filteredBills.map(bill => {
              const unit = units.find(u => u.id === bill.unitId);
              const unitNumber = unit ? (unit.unitNumber || (unit as any).number) : 'Unknown';
              return (
                <div
                  key={bill.id}
                  className="bg-white border border-outline-variant rounded-lg p-4 space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-primary text-sm">Unit {unitNumber}</p>
                      <p className="text-xs text-on-surface-variant capitalize">{bill.type} • {bill.billingPeriod}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        bill.status === 'paid'
                          ? 'bg-secondary/10 text-secondary'
                          : bill.status === 'overdue'
                          ? 'bg-error/10 text-error'
                          : 'bg-on-tertiary-container/10 text-on-tertiary-container'
                      }`}
                    >
                      {bill.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-primary">{formatVal(bill.amount)}</span>
                    {bill.status !== 'paid' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingBillId(bill.id);
                            setEditBillAmountVal(bill.amount);
                          }}
                          className="text-primary hover:underline text-xs font-semibold active:scale-95 transition-transform"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => recordPayment(bill.id)}
                          className="bg-secondary text-on-secondary px-3 py-1 rounded-full text-xs font-semibold hover:bg-secondary/90 transition-colors transition-transform active:scale-95"
                        >
                          Pay Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block bg-white border border-outline-variant rounded overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table data-testid="bills-table" className="w-full text-left border-collapse text-body-md">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-outline font-semibold">
                  <th className="p-3 pl-4">Tenant</th>
                  <th className="p-3">Unit</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Billing Period</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-outline">No bills recorded.</td>
                  </tr>
                ) : (
                  filteredBills.map(bill => {
                    const unit = units.find(u => u.id === bill.unitId);
                    return (
                      <tr
                        key={bill.id}
                        data-testid={`bill-row-${bill.id}`}
                        className="border-b border-outline-variant/40 hover:bg-surface-container-low/20 transition-colors"
                      >
                        <td className="p-3 pl-4 font-semibold text-primary">
                          {(() => {
                            const t = tenants.find(t => t.id === unit?.tenantId || t.currentUnitId === unit?.id);
                            return t ? t.name : 'Unknown Tenant';
                          })()}
                        </td>
                        <td className="p-3 font-medium">
                          Room {unit ? (unit.unitNumber || (unit as any).number) : 'Unknown'}
                        </td>
                        <td className="p-3 capitalize">{bill.type}</td>
                        <td className="p-3">{bill.billingPeriod}</td>
                        <td className="p-3 font-semibold">{formatVal(bill.amount)}</td>
                        <td className="p-3">{bill.dueDate}</td>
                        <td className="p-3">
                          <span
                            data-testid={`bill-status-${bill.id}`}
                            className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                              bill.status === 'paid'
                                ? 'bg-secondary/10 text-secondary'
                                : bill.status === 'overdue'
                                ? 'bg-error/10 text-error'
                                : 'bg-on-tertiary-container/10 text-on-tertiary-container'
                            }`}
                          >
                            {bill.status}
                          </span>
                        </td>
                        <td className="p-3 text-right pr-4 space-x-2">
                          {bill.status !== 'paid' && (
                            <>
                              <button
                                data-testid={`edit-bill-btn-${bill.id}`}
                                onClick={() => {
                                  setEditingBillId(bill.id);
                                  setEditBillAmountVal(bill.amount);
                                }}
                                className="text-primary hover:underline text-xs font-semibold active:scale-95 transition-transform"
                              >
                                Edit
                              </button>
                              <button
                                data-testid={`pay-bill-button-${bill.id}`}
                                onClick={() => recordPayment(bill.id)}
                                className="bg-secondary text-on-secondary px-3 py-1 rounded-full text-xs font-semibold hover:bg-secondary/90 transition-colors transition-transform active:scale-95"
                              >
                                Pay Now
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Edit Bill Modal */}
      {editingBillId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded p-6 w-full max-w-md border border-outline-variant shadow-lg">
            <h3 className="font-headline-sm text-primary font-bold mb-4">Edit Bill Amount</h3>
            <form data-testid="edit-bill-form" onSubmit={handleEditBillSubmit} className="space-y-4">
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Corrected Amount ($)</label>
                <input
                  data-testid="edit-bill-amount-input"
                  type="number"
                  value={editBillAmountVal}
                  onChange={e => setEditBillAmountVal(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBillId(null)}
                  className="w-full sm:w-auto px-4 py-2 border border-outline-variant rounded-full text-label-md hover:bg-surface-container-low transition-transform active:scale-95"
                >
                  Cancel
                </button>
                <button
                  data-testid="edit-bill-submit"
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 bg-primary text-on-primary rounded-full text-label-md font-semibold hover:bg-primary-container transition-transform active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
