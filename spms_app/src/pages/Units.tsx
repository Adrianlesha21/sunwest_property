import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Shield, ShieldAlert } from 'lucide-react';
import { Unit } from '../types';

export const Units: React.FC = () => {
  const { units, tenants, addUnit, toggleUnitStatus } = useAppContext();
  const [showAddModal, setShowAddModal] = useState(false);
  const [unitNumber, setUnitNumber] = useState('');
  const [floor, setFloor] = useState(1);
  const [status, setStatus] = useState<'occupied' | 'vacant'>('vacant');
  const [unitError, setUnitError] = useState('');
  
  const [filter, setFilter] = useState<'all' | 'vacant' | 'occupied'>('all');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');

  const totalUnits = units.length;
  const occupiedUnits = units.filter(u => u.status === 'occupied').length;
  const vacantUnits = totalUnits - occupiedUnits;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUnitError('');

    if (!unitNumber.trim()) {
      setUnitError('Unit number is required');
      return;
    }

    if (floor < 0 || floor > 20) {
      setUnitError('Floor must be between 0 (Ground) and 20');
      return;
    }

    const roomNoNormalized = unitNumber.trim().toLowerCase();
    const exists = units.some(u => (u.unitNumber || (u as any).number || '').toLowerCase() === roomNoNormalized);
    if (exists) {
      setUnitError(`Unit number ${unitNumber} already exists`);
      return;
    }

    addUnit(unitNumber, floor, status);
    setUnitNumber('');
    setFloor(1);
    setStatus('vacant');
    setShowAddModal(false);
  };

  const handleToggleStatus = (unit: Unit) => {
    if (unit.status === 'occupied' && unit.tenantId) {
      setWarningMessage('The unit is occupied. The tenant must be unassigned first.');
      setShowWarningModal(true);
    } else {
      toggleUnitStatus(unit.id);
    }
  };

  const filteredUnits = units.filter(unit => {
    if (filter === 'all') return true;
    return unit.status === filter;
  });

  const floors = Array.from(new Set(filteredUnits.map(u => u.floor))).sort((a, b) => b - a);

  return (
    <div data-testid="units-page" className="space-y-6">
      <section className="flex justify-between items-center">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-primary font-bold">Units Overview</h1>
          <p className="text-on-surface-variant font-body-md mt-1">Manage and monitor all property assets from a single view.</p>
        </div>
        <button
          data-testid="add-unit-button"
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-on-primary px-4 py-2.5 rounded-full font-semibold flex items-center gap-1.5 hover:bg-primary-container shadow-sm transition-colors active:scale-95 text-label-md"
        >
          <Plus className="w-5 h-5" />
          <span>Add Unit</span>
        </button>
      </section>

      <section className="flex gap-2 bg-surface-container-low p-1 rounded-full w-fit overflow-x-auto scrollbar-none">
        <button
          data-testid="filter-all"
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full text-label-md font-semibold transition-colors active:scale-95 min-h-[40px] ${
            filter === 'all' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          All
        </button>
        <button
          data-testid="filter-vacant"
          onClick={() => setFilter('vacant')}
          className={`px-4 py-2 rounded-full text-label-md font-semibold transition-colors active:scale-95 min-h-[40px] ${
            filter === 'vacant' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          Vacant
        </button>
        <button
          data-testid="filter-occupied"
          onClick={() => setFilter('occupied')}
          className={`px-4 py-2 rounded-full text-label-md font-semibold transition-colors active:scale-95 min-h-[40px] ${
            filter === 'occupied' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          Occupied
        </button>
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-white border border-outline-variant p-3 sm:p-4 rounded shadow-sm active:scale-[0.98] transition-transform">
          <span className="text-on-surface-variant font-label-md uppercase tracking-wider block text-[10px] sm:text-label-md">Total</span>
          <span className="text-headline-md sm:text-headline-lg text-primary font-bold block mt-1 sm:mt-2">{totalUnits}</span>
        </div>
        <div className="bg-white border border-outline-variant p-3 sm:p-4 rounded shadow-sm active:scale-[0.98] transition-transform">
          <span className="text-on-surface-variant font-label-md uppercase tracking-wider block text-[10px] sm:text-label-md">Occupied</span>
          <span className="text-headline-md sm:text-headline-lg text-secondary font-bold block mt-1 sm:mt-2">{occupiedUnits}</span>
        </div>
        <div className="bg-white border border-outline-variant p-3 sm:p-4 rounded shadow-sm active:scale-[0.98] transition-transform">
          <span className="text-on-surface-variant font-label-md uppercase tracking-wider block text-[10px] sm:text-label-md">Vacant</span>
          <span className="text-headline-md sm:text-headline-lg text-on-tertiary-container font-bold block mt-1 sm:mt-2">{vacantUnits}</span>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-headline-sm text-on-surface font-bold">Property Grid Floor-by-Floor</h3>
        <div className="bg-white border border-outline-variant rounded p-6 shadow-sm space-y-6">
          {floors.length === 0 ? (
            <div className="text-center py-8 text-on-surface-variant font-body-md">
              No units to display.
            </div>
          ) : (
            floors.map(floorNum => {
              const floorUnits = filteredUnits.filter(u => u.floor === floorNum);
              return (
                <div key={floorNum} className="border-b border-outline-variant/50 pb-4 last:border-b-0 last:pb-0">
                  <h4 className="text-label-md font-semibold text-outline uppercase tracking-wider mb-3">
                    {floorNum === 0 ? 'Ground Floor' : `Floor ${floorNum}`}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {floorUnits.map(unit => {
                      const roomNo = unit.unitNumber || (unit as any).number || '';
                      return (
                        <div
                          key={unit.id}
                          onClick={() => setSelectedUnit(unit)}
                          className={`cursor-pointer p-4 border rounded transition-all active:scale-95 duration-100 flex flex-col justify-between h-28 ${
                            unit.status === 'occupied'
                              ? 'border-secondary-container bg-secondary-container/10 text-on-secondary-container hover:bg-secondary-container/20'
                              : 'border-outline-variant bg-surface hover:bg-surface-container-low'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-body-lg">Room {roomNo}</span>
                            {unit.status === 'occupied' ? (
                              <Shield className="w-4 h-4 text-secondary" />
                            ) : (
                              <ShieldAlert className="w-4 h-4 text-outline" />
                            )}
                          </div>
                          <span className="text-xs font-semibold uppercase tracking-wide">
                            {unit.status}
                          </span>
                          <button
                            data-testid={`toggle-occupancy-${unit.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStatus(unit);
                            }}
                            className="mt-2 text-[10px] sm:text-[11px] bg-primary text-on-primary px-2.5 py-1 rounded font-semibold text-center hover:bg-primary-container active:scale-95 transition-transform capitalize min-h-[28px]"
                          >
                            {unit.status}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div data-testid="add-unit-modal" className="bg-white rounded-t-xl sm:rounded-lg p-6 w-full sm:max-w-md border border-outline-variant shadow-lg space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-headline-sm text-primary font-bold">Add New Unit</h3>
            {unitError && (
              <div data-testid="unit-error" className="p-2.5 bg-error-container/20 border border-error/20 text-error rounded text-body-md">
                {unitError}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-label-md font-label-md uppercase tracking-wider text-on-surface-variant mb-2">Unit Number</label>
                <input
                  data-testid="unit-number-input"
                  type="text"
                  value={unitNumber}
                  onChange={e => setUnitNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  placeholder="e.g. 304"
                />
              </div>
              <div>
                <label className="block text-label-md font-label-md uppercase tracking-wider text-on-surface-variant mb-2">Floor</label>
                <input
                  data-testid="unit-floor-input"
                  type="number"
                  value={floor}
                  onChange={e => setFloor(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                />
              </div>
              <div>
                <label className="block text-label-md font-label-md uppercase tracking-wider text-on-surface-variant mb-2">Status</label>
                <select
                  data-testid="unit-status-select"
                  value={status}
                  onChange={e => setStatus(e.target.value as 'occupied' | 'vacant')}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                >
                  <option value="vacant">Vacant</option>
                  <option value="occupied">Occupied</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-outline-variant rounded-full text-label-md text-on-surface-variant hover:bg-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  data-testid="add-unit-submit"
                  type="submit"
                  className="px-4 py-2 bg-primary text-on-primary rounded-full text-label-md font-semibold hover:bg-primary-container"
                >
                  Save Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedUnit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center sm:p-4" onClick={() => setSelectedUnit(null)}>
          <div
            data-testid="unit-details-modal"
            className="bg-white rounded-t-xl sm:rounded-lg p-6 w-full sm:max-w-md border border-outline-variant shadow-lg max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-headline-sm text-primary font-bold mb-4">Unit Details</h3>
            <div className="space-y-2 text-body-md text-on-surface">
              <p><strong>Unit Number:</strong> {selectedUnit.unitNumber || (selectedUnit as any).number}</p>
              <p><strong>Floor:</strong> {selectedUnit.floor}</p>
              <p><strong>Status:</strong> {selectedUnit.status}</p>
              {selectedUnit.status === 'occupied' && selectedUnit.tenantId && (() => {
                const tenant = tenants.find(t => t.id === selectedUnit.tenantId);
                return (
                  <>
                    <p><strong>Tenant:</strong> {tenant?.name || 'Unknown'}</p>
                    <p><strong>Email:</strong> {tenant?.email || 'N/A'}</p>
                    <p><strong>Phone:</strong> {tenant?.phone || 'N/A'}</p>
                  </>
                );
              })()}
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setSelectedUnit(null)}
                className="px-4 py-2 bg-primary text-on-primary rounded-full text-label-md font-semibold hover:bg-primary-container"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showWarningModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div
            data-testid="unit-warning-modal"
            className="bg-white rounded-t-xl sm:rounded-lg p-6 w-full sm:max-w-md border border-outline-variant shadow-lg"
          >
            <h3 className="font-headline-sm text-error font-bold mb-4">Warning</h3>
            <p className="text-body-md text-on-surface mb-6">{warningMessage}</p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowWarningModal(false)}
                className="px-4 py-2 bg-primary text-on-primary rounded-full text-label-md font-semibold hover:bg-primary-container"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
