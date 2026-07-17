import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Plus, Search, ArrowLeft, Edit2, ShieldAlert } from 'lucide-react';

export const Tenants: React.FC = () => {
  const { tenants, units, bills, addTenant, unassignTenant, updateTenant, recordPayment, deleteTenant, currency } = useAppContext();
  const { id: routeId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Search & Modal States
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [tenantError, setTenantError] = useState('');

  // Profile Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editError, setEditError] = useState('');

  // ----------------------------------------------------
  // LIST DIRECTORY HANDLERS
  // ----------------------------------------------------
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTenantError('');

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setTenantError('Please fill in all fields');
      return;
    }

    // Validate email duplication
    const emailExists = tenants.some(t => t.email.toLowerCase() === email.trim().toLowerCase());
    if (emailExists) {
      setTenantError('Email already in use');
      return;
    }

    // Validate phone number format (must not contain letters)
    const isPhoneValid = /^\+?[0-9\s\-()]{6,20}$/.test(phone.trim());
    if (!isPhoneValid) {
      setTenantError('Phone number is invalid');
      return;
    }

    addTenant(name.trim(), email.trim(), phone.trim(), selectedUnit);
    setName('');
    setEmail('');
    setPhone('');
    setSelectedUnit('');
    setShowAddModal(false);
  };

  // Filter tenants based on search term (name, email, or unit number)
  const filteredTenants = tenants.filter(t => {
    const term = searchTerm.toLowerCase();
    const matchesName = t.name.toLowerCase().includes(term);
    const matchesEmail = t.email.toLowerCase().includes(term);
    const unit = units.find(u => u.id === t.currentUnitId);
    const roomNo = unit ? (unit.unitNumber || (unit as any).number || '') : '';
    const matchesUnit = roomNo.toLowerCase().includes(term);
    return matchesName || matchesEmail || matchesUnit;
  });

  // ----------------------------------------------------
  // RENDER TENANT PROFILE DETAILS
  // ----------------------------------------------------
  if (routeId) {
    const tenant = tenants.find(t => t.id === routeId);
    if (!tenant) {
      return (
        <div className="space-y-4">
          <button onClick={() => navigate('/tenants')} className="flex items-center gap-1.5 text-primary hover:underline font-semibold">
            <ArrowLeft className="w-4 h-4" /> Back to Tenants
          </button>
          <div className="bg-white border border-outline-variant p-6 rounded text-center text-outline">
            Tenant profile not found.
          </div>
        </div>
      );
    }

    const assignedUnit = units.find(u => u.id === tenant.currentUnitId || u.tenantId === tenant.id);
    const roomNo = assignedUnit ? (assignedUnit.unitNumber || (assignedUnit as any).number) : '';
    
    // Get bills for this tenant
    const tenantBills = bills
      .filter(b => b.unitId === tenant.currentUnitId || (assignedUnit && b.unitId === assignedUnit.id))
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate)); // newest first

    const handleEditClick = () => {
      setEditName(tenant.name);
      setEditEmail(tenant.email);
      setEditPhone(tenant.phone || '');
      setEditError('');
      setIsEditing(true);
    };

    const handleEditSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setEditError('');

      if (!editPhone.trim()) {
        setEditError('Phone number is required');
        return;
      }

      const isPhoneValid = /^\+?[0-9\s\-()]{6,20}$/.test(editPhone.trim());
      if (!isPhoneValid) {
        setEditError('Phone number format is invalid');
        return;
      }

      updateTenant(tenant.id, editName.trim() || tenant.name, editEmail.trim() || tenant.email, editPhone.trim());
      setIsEditing(false);
    };

    return (
      <div data-testid="tenant-profile" className="space-y-6">
        <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <button onClick={() => navigate('/tenants')} className="flex items-center gap-1.5 text-primary hover:underline font-semibold active:scale-95 transition-transform">
            <ArrowLeft className="w-4 h-4" /> Back to Directory
          </button>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              data-testid="edit-profile-button"
              onClick={handleEditClick}
              className="flex-1 sm:flex-none border border-primary text-primary px-4 py-2.5 sm:py-2 rounded-full font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-container-low active:scale-95 transition-all text-label-md"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit</span>
            </button>
            {assignedUnit && (
              <button
                data-testid="unassign-unit-button"
                onClick={() => unassignTenant(tenant.id)}
                className="flex-1 sm:flex-none bg-error text-on-error px-4 py-2.5 sm:py-2 rounded-full font-semibold flex items-center justify-center gap-1.5 hover:bg-error/90 active:scale-95 transition-all text-label-md"
              >
                Unassign
              </button>
            )}
          </div>
        </section>

        {/* Lease status banner */}
        {!assignedUnit && (
          <div data-testid="lease-inactive-warning" className="bg-error-container/20 border border-error/20 p-4 rounded text-error flex items-center gap-2 font-medium">
            <ShieldAlert className="w-5 h-5" />
            <span>Lease Inactive - Assign Unit</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile card */}
          <div className="bg-white border border-outline-variant p-6 rounded shadow-sm space-y-4 h-fit">
            <div className="flex items-center gap-4 border-b border-outline-variant/40 pb-4">
              <div className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-headline-md">
                {tenant.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="font-headline-sm text-primary font-bold text-ellipsis overflow-hidden max-w-[200px]" title={tenant.name}>
                  {tenant.name}
                </h2>
                <span className="text-xs font-semibold uppercase text-outline">
                  {assignedUnit ? `Room ${roomNo}` : 'Unassigned'}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-body-md text-on-surface-variant">
              <div>
                <span className="block text-xs uppercase tracking-wider text-outline font-semibold">Email</span>
                <span className="font-medium text-on-surface">{tenant.email}</span>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-wider text-outline font-semibold">Phone</span>
                <span className="font-medium text-on-surface">{tenant.phone}</span>
              </div>
            </div>
          </div>

          {/* Ledger log */}
          <div className="bg-white border border-outline-variant p-4 sm:p-6 rounded shadow-sm md:col-span-2 space-y-4">
            <h3 className="font-headline-sm text-primary font-bold">Billing Ledger History</h3>
            {/* Mobile card view */}
            <div className="sm:hidden space-y-3">
              {tenantBills.length === 0 ? (
                <div className="p-6 text-center text-outline">No transaction history</div>
              ) : (
                tenantBills.map(bill => (
                  <div
                    key={bill.id}
                    className="bg-surface-container-low/50 border border-outline-variant/50 rounded-lg p-3 space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-primary text-sm capitalize">{bill.type}</p>
                        <p className="text-xs text-on-surface-variant">{bill.billingPeriod} • Due {bill.dueDate}</p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          bill.status === 'paid'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {bill.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary text-sm">
                        {currency === 'TZS' ? `${(bill.amount * 2500).toLocaleString()} TZS` : `$${bill.amount.toLocaleString()}`}
                      </span>
                      {bill.status !== 'paid' ? (
                        <button
                          onClick={() => recordPayment(bill.id)}
                          className="bg-secondary text-on-secondary px-4 py-2 rounded-full text-xs font-semibold active:scale-95 transition-transform"
                        >
                          Pay
                        </button>
                      ) : (
                        <span className="text-xs text-outline font-semibold">Settled</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            {/* Desktop table view */}
            <div className="hidden sm:block border border-outline-variant/40 rounded overflow-hidden">
              <table data-testid="ledger-table" className="w-full text-left border-collapse text-body-md">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant text-outline font-semibold">
                    <th className="p-3 pl-4">Type</th>
                    <th className="p-3">Period</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right pr-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tenantBills.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-outline">No transaction history</td>
                    </tr>
                  ) : (
                    tenantBills.map(bill => (
                      <tr
                        key={bill.id}
                        data-testid={`ledger-row-${bill.id}`}
                        className="border-b border-outline-variant/30 hover:bg-surface-container-low/20 transition-colors"
                      >
                        <td className="p-3 pl-4 capitalize font-semibold text-primary">{bill.type}</td>
                        <td className="p-3">{bill.billingPeriod}</td>
                        <td className="p-3 font-semibold">{currency === 'TZS' ? `${(bill.amount * 2500).toLocaleString()} TZS` : `$${bill.amount.toLocaleString()}`}</td>
                        <td className="p-3">{bill.dueDate}</td>
                        <td className="p-3">
                          <span
                            data-testid={`ledger-status-${bill.id}`}
                            className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                              bill.status === 'paid'
                                ? 'bg-emerald-500 text-white success'
                                : 'bg-rose-500 text-white error danger'
                            }`}
                          >
                            {bill.status}
                          </span>
                        </td>
                        <td className="p-3 text-right pr-4">
                          {bill.status !== 'paid' ? (
                            <button
                              data-testid={`ledger-pay-button-${bill.id}`}
                              onClick={() => recordPayment(bill.id)}
                              className="bg-secondary text-on-secondary px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-secondary/90 active:scale-95 transition-all"
                            >
                              Pay
                            </button>
                          ) : (
                            <span className="text-xs text-outline font-semibold">Settled</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {isEditing && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <div className="bg-white rounded-t-xl sm:rounded-lg p-6 w-full sm:max-w-md border border-outline-variant shadow-lg space-y-4 max-h-[90vh] overflow-y-auto">
              <h3 className="font-headline-sm text-primary font-bold">Edit Tenant Profile</h3>
              {editError && (
                <div data-testid="edit-profile-error" className="p-2.5 bg-error-container/20 border border-error/20 text-error rounded text-body-md">
                  {editError}
                </div>
              )}
              <form data-testid="edit-profile-form" onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  />
                </div>
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={e => setEditEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  />
                </div>
                <div>
                  <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Phone Number</label>
                  <input
                    data-testid="edit-tenant-phone-input"
                    type="text"
                    value={editPhone}
                    onChange={e => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  />
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-outline-variant rounded-full text-label-md text-on-surface-variant hover:bg-surface-container-low"
                  >
                    Cancel
                  </button>
                  <button
                    data-testid="edit-profile-submit"
                    type="submit"
                    className="px-4 py-2 bg-primary text-on-primary rounded-full text-label-md font-semibold hover:bg-primary-container"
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
  }

  // ----------------------------------------------------
  // RENDER DIRECTORY LIST VIEW
  // ----------------------------------------------------
  return (
    <div data-testid="tenants-page" className="space-y-6">
      <section className="flex justify-between items-center">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-primary font-bold">Tenants Directory</h1>
          <p className="text-on-surface-variant font-body-md mt-1">View profiles, contact information, and billing ledgers.</p>
        </div>
        <button
          data-testid="add-tenant-button"
          onClick={() => {
            setTenantError('');
            setShowAddModal(true);
          }}
          className="bg-primary text-on-primary px-4 py-2.5 rounded-full font-semibold flex items-center gap-1.5 hover:bg-primary-container shadow-sm transition-colors text-label-md active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Add Tenant</span>
        </button>
      </section>

      {/* Search Input */}
      <section className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline">
          <Search className="w-5 h-5" />
        </span>
        <input
          data-testid="tenant-search-input"
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search by name, email, or unit..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-outline-variant rounded focus:outline-none focus:border-primary transition-all text-body-md text-on-surface"
        />
      </section>

      {/* Tenants Table */}
      <section className="space-y-3">
        {/* Mobile card view */}
        <div className="sm:hidden space-y-3">
          {filteredTenants.length === 0 ? (
            <div className="bg-white border border-outline-variant rounded-lg p-6 text-center text-outline font-semibold">
              No matching tenants found
            </div>
          ) : (
            filteredTenants.map(tenant => {
              const unit = units.find(u => u.id === tenant.currentUnitId || u.tenantId === tenant.id);
              return (
                <div
                  key={tenant.id}
                  className="bg-white border border-outline-variant rounded-lg p-4 active:scale-[0.98] transition-transform"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {tenant.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-primary text-sm truncate">{tenant.name}</p>
                        <p className="text-xs text-on-surface-variant truncate">{tenant.email}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-secondary shrink-0">
                      {unit ? `Rm ${unit.unitNumber || (unit as any).number}` : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-outline-variant/30">
                    <span className="text-xs text-on-surface-variant">{tenant.phone}</span>
                    <div className="flex gap-2">
                      <Link
                        to={`/tenants/${tenant.id}`}
                        className="bg-primary text-on-primary px-3.5 py-1.5 rounded-full text-xs font-semibold active:scale-95 transition-transform"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => deleteTenant(tenant.id)}
                        className="bg-error text-on-error px-3.5 py-1.5 rounded-full text-xs font-semibold active:scale-95 transition-transform"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {/* Desktop table view */}
        <div className="hidden sm:block bg-white border border-outline-variant rounded overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table data-testid="tenants-table" className="w-full text-left border-collapse text-body-md">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-outline font-semibold">
                  <th className="p-3 pl-4">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Unit</th>
                  <th className="p-3 text-right pr-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-outline font-semibold">
                      No matching tenants found
                    </td>
                  </tr>
                ) : (
                  filteredTenants.map(tenant => {
                    const unit = units.find(u => u.id === tenant.currentUnitId || u.tenantId === tenant.id);
                    return (
                      <tr
                        key={tenant.id}
                        data-testid={`tenant-row-${tenant.id}`}
                        className="border-b border-outline-variant/40 hover:bg-surface-container-low/20 transition-colors"
                      >
                        <td className="p-3 pl-4 font-semibold text-primary break-all max-w-[200px]" title={tenant.name}>
                          {tenant.name}
                        </td>
                        <td className="p-3">{tenant.email}</td>
                        <td className="p-3">{tenant.phone}</td>
                        <td className="p-3 font-semibold text-secondary">
                          {unit ? `Room ${unit.unitNumber || (unit as any).number}` : 'Unassigned'}
                        </td>
                        <td className="p-3 text-right pr-4">
                          <Link
                            data-testid={`view-profile-${tenant.id}`}
                            to={`/tenants/${tenant.id}`}
                            className="bg-primary text-on-primary px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-primary-container active:scale-95 transition-all inline-block"
                          >
                            View Profile
                          </Link>
                          <button
                            data-testid={`delete-tenant-btn-${tenant.id}`}
                            onClick={() => deleteTenant(tenant.id)}
                            className="bg-error text-on-error px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-error/90 active:scale-95 transition-all ml-2 inline-block"
                          >
                            Delete
                          </button>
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

      {/* Add Tenant Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div data-testid="add-tenant-modal" className="bg-white rounded-t-xl sm:rounded-lg p-6 w-full sm:max-w-md border border-outline-variant shadow-lg space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-headline-sm text-primary font-bold">Register New Tenant</h3>
            {tenantError && (
              <div data-testid="tenant-form-error" className="p-2.5 bg-error-container/20 border border-error/20 text-error rounded text-body-md">
                {tenantError}
              </div>
            )}
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Full Name</label>
                <input
                  data-testid="tenant-name-input"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  placeholder="e.g. Sarah Jenkins"
                />
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Email</label>
                <input
                  data-testid="tenant-email-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  placeholder="e.g. sarah@gmail.com"
                />
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Phone Number</label>
                <input
                  data-testid="tenant-phone-input"
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                  placeholder="e.g. +2557123456"
                />
              </div>
              <div>
                <label className="block text-label-md font-semibold text-on-surface-variant mb-1">Assign Vacant Unit</label>
                <select
                  data-testid="tenant-unit-select"
                  value={selectedUnit}
                  onChange={e => setSelectedUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
                >
                  <option value="">Select a vacant unit</option>
                  {units.filter(u => u.status === 'vacant').map(unit => (
                    <option key={unit.id} value={unit.id}>
                      Room {unit.unitNumber || (unit as any).number} (Floor {unit.floor})
                    </option>
                  ))}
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
                  data-testid="add-tenant-submit"
                  type="submit"
                  className="px-4 py-2 bg-primary text-on-primary rounded-full text-label-md font-semibold hover:bg-primary-container"
                >
                  Save Tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
