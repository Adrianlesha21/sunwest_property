import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export const Dues: React.FC = () => {
  const { bills, units, tenants, sendNotice, recordPayment, currency, toggleCurrency } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sendingNoticeIds, setSendingNoticeIds] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState<'all' | 'overdue' | 'pending'>('all');

  const outstandingBills = bills.filter(b => b.status === 'overdue' || b.status === 'pending');
  const totalDuesAmount = outstandingBills.reduce((sum, b) => sum + b.amount, 0);

  const filteredDues = outstandingBills.filter(bill => {
    if (statusFilter !== 'all' && bill.status !== statusFilter) return false;
    const unit = units.find(u => u.id === bill.unitId);
    const roomNo = unit ? (unit.unitNumber || (unit as any).number || '') : '';
    return roomNo.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const itemsPerPage = 10;
  const paginatedBills = filteredDues.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredDues.length / itemsPerPage);

  const handleSendNotice = (billId: string) => {
    setSendingNoticeIds(prev => ({ ...prev, [billId]: true }));
    sendNotice(billId);

    const bill = bills.find(b => b.id === billId);
    const unit = units.find(u => u.id === bill?.unitId);
    const tenant = tenants.find(t => t.id === unit?.tenantId || t.currentUnitId === unit?.id);

    setToastMessage(`Notice sent to ${tenant?.name || 'Tenant'}`);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const formattedBalance = currency === 'TZS'
    ? `${(totalDuesAmount * 2500).toLocaleString()} TZS`
    : `$${totalDuesAmount.toLocaleString()}`;

  return (
    <div data-testid="dues-page" className="space-y-6">
      <section className="mb-4">
        <div className="bg-primary-container rounded p-6 text-on-primary flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-8 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          <div>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg font-bold text-white mb-1">Outstanding Dues</h1>
            <p className="text-white/80 font-body-md">Collection and alert status for current cycle</p>
          </div>
          <div className="flex flex-col items-start md:items-end">
            <span data-testid="dues-balance-summary" className="text-[32px] font-extrabold leading-tight text-white">
              {formattedBalance}
            </span>
            <span className="bg-white/20 px-3 py-1 rounded text-[10px] font-semibold uppercase tracking-wider text-white mt-1">Total Balance Due</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col sm:flex-row flex-wrap justify-between items-stretch sm:items-center gap-3 sm:gap-4">
        <div className="relative w-full sm:flex-1">
          <input
            data-testid="dues-search-input"
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Filter by room number..."
            className="w-full pl-4 pr-4 py-2.5 bg-white border border-outline-variant rounded focus:outline-none focus:border-primary transition-all text-body-md text-on-surface"
          />
        </div>
        <div className="flex w-full sm:w-auto justify-center sm:justify-start gap-1.5 bg-surface-container-low p-1 rounded-full text-xs">
          <button
            data-testid="filter-dues-all"
            onClick={() => {
              setStatusFilter('all');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-full font-semibold transition-colors ${
              statusFilter === 'all' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            All
          </button>
          <button
            data-testid="filter-dues-overdue"
            onClick={() => {
              setStatusFilter('overdue');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-full font-semibold transition-colors ${
              statusFilter === 'overdue' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Overdue
          </button>
          <button
            data-testid="filter-dues-pending"
            onClick={() => {
              setStatusFilter('pending');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-full font-semibold transition-colors ${
              statusFilter === 'pending' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Pending
          </button>
        </div>
        <button
          data-testid="language-toggle"
          onClick={toggleCurrency}
          className="w-full sm:w-auto border border-primary text-primary px-4 py-2.5 rounded-full font-semibold hover:bg-surface-container-low transition-colors text-label-md"
        >
          {currency === 'TZS' ? 'Switch to USD' : 'Swahili (TZS)'}
        </button>
      </section>

      <section className="space-y-3">
        <h3 className="font-headline-sm text-on-surface font-bold">Overdue Rent & Utilities</h3>
        {/* Mobile card view */}
        <div className="sm:hidden space-y-3">
          {outstandingBills.length === 0 ? (
            <div className="p-6 text-center text-outline font-semibold">Congratulations! All dues are clear.</div>
          ) : filteredDues.length === 0 ? (
            <div className="p-6 text-center text-outline font-semibold">No matching dues found</div>
          ) : (
            paginatedBills.map(bill => {
              const unit = units.find(u => u.id === bill.unitId);
              const tenant = tenants.find(t => t.id === unit?.tenantId || t.currentUnitId === unit?.id);
              return (
                <div
                  key={bill.id}
                  className="bg-white border border-outline-variant rounded-lg p-4 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-primary text-sm">{tenant?.name || 'Unknown'}</p>
                      <p className="text-xs text-on-surface-variant">Room {unit ? (unit.unitNumber || (unit as any).number) : 'Unknown'}</p>
                    </div>
                    <span className="capitalize text-xs font-semibold px-2 py-0.5 rounded-full bg-error/10 text-error">{bill.status}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-on-surface-variant">{bill.type} • {bill.billingPeriod}</span>
                    <span className="font-bold text-primary">
                      {currency === 'TZS'
                        ? `${(bill.amount * 2500).toLocaleString()} TZS`
                        : `$${bill.amount}`}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSendNotice(bill.id)}
                      disabled={sendingNoticeIds[bill.id]}
                      className="flex-1 bg-primary text-on-primary py-2.5 rounded-lg text-xs font-semibold active:scale-95 transition-transform"
                    >
                      Send Notice
                    </button>
                    <button
                      onClick={() => recordPayment(bill.id)}
                      className="flex-1 bg-secondary text-on-secondary py-2.5 rounded-lg text-xs font-semibold active:scale-95 transition-transform"
                    >
                      Mark Paid
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop table view */}
        <div className="hidden sm:block bg-white border border-outline-variant rounded overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table data-testid="dues-table" className="w-full text-left border-collapse text-body-md">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-outline font-semibold">
                  <th className="p-3 pl-4">Tenant</th>
                  <th className="p-3">Room</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Period</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {outstandingBills.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-outline font-semibold">
                      Congratulations! All dues are clear.
                    </td>
                  </tr>
                ) : filteredDues.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-outline font-semibold">
                      No matching dues found
                    </td>
                  </tr>
                ) : (
                  paginatedBills.map(bill => {
                    const unit = units.find(u => u.id === bill.unitId);
                    const tenant = tenants.find(t => t.id === unit?.tenantId || t.currentUnitId === unit?.id);
                    return (
                      <tr
                        key={bill.id}
                        data-testid={`dues-row-${bill.id}`}
                        className="border-b border-outline-variant/40 hover:bg-surface-container-low/20 transition-colors"
                      >
                        <td className="p-3 pl-4 font-semibold text-primary">{tenant?.name || 'Unknown'}</td>
                        <td className="p-3">Room {unit ? (unit.unitNumber || (unit as any).number) : 'Unknown'}</td>
                        <td className="p-3 capitalize">{bill.type}</td>
                        <td className="p-3">{bill.billingPeriod}</td>
                        <td className="p-3 font-semibold">
                          {currency === 'TZS'
                            ? `${(bill.amount * 2500).toLocaleString()} TZS`
                            : `$${bill.amount}`}
                        </td>
                        <td className="p-3">{bill.dueDate}</td>
                        <td className="p-3 text-right pr-4 space-x-2">
                          <button
                            data-testid={`send-notice-btn-${bill.id}`}
                            onClick={() => handleSendNotice(bill.id)}
                            disabled={sendingNoticeIds[bill.id]}
                            className="bg-primary text-on-primary px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-primary-container disabled:opacity-50 disabled:bg-primary/50 transition-colors"
                          >
                            Send Notice
                          </button>
                          <button
                            data-testid={`mark-paid-btn-${bill.id}`}
                            onClick={() => recordPayment(bill.id)}
                            className="bg-secondary text-on-secondary px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-secondary/90 transition-colors"
                          >
                            Mark Paid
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

        {/* Pagination */}
        {filteredDues.length > itemsPerPage && (
          <div data-testid="dues-pagination" className="flex justify-between items-center mt-4">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-outline-variant rounded-full text-xs font-semibold hover:bg-surface-container-low disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-xs font-semibold text-outline">Page {currentPage} of {totalPages}</span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-outline-variant rounded-full text-xs font-semibold hover:bg-surface-container-low disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Alert toast */}
      {toastMessage && (
        <div
          data-testid="alert-toast"
          className="fixed bottom-20 sm:bottom-4 right-4 bg-secondary text-on-secondary px-4 py-3 rounded shadow-lg z-50 transition-all duration-300"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
