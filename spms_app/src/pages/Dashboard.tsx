import React from 'react';
import { useAppContext } from '../context/AppContext';
import { TrendingUp, AlertTriangle, AlertCircle } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { units, bills, currency, sentNoticeBillIds } = useAppContext();

  const totalUnits = units.length;
  const occupiedUnits = units.filter(u => u.status === 'occupied').length;

  const outstandingDues = bills
    .filter(b => b.status === 'overdue' || b.status === 'pending')
    .reduce((sum, b) => sum + b.amount, 0);

  const revenueThisMonth = bills
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0);

  const overdueBills = bills.filter(b => b.status === 'overdue' || b.status === 'pending');

  const formatMetricVal = (usdVal: number) => {
    if (currency === 'TZS') {
      const converted = usdVal * 2500;
      return `${converted.toLocaleString()} TZS`;
    }
    return usdVal.toLocaleString();
  };

  return (
    <div data-testid="dashboard-page" className="space-y-6">
      <section className="py-2">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-primary font-bold">Good Morning, Landlord</h2>
        <p className="text-on-surface-variant font-body-md mt-1">Here's your property portfolio performance for this month.</p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm flex flex-col justify-between h-40 active:scale-[0.98] transition-transform duration-200">
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant font-label-md text-label-md uppercase tracking-wider">Total Revenue Collected</span>
            <TrendingUp className="text-secondary w-5 h-5" />
          </div>
          <div>
            <h3 className="font-headline-lg text-headline-lg text-primary font-bold">
              {currency === 'USD' ? '$ ' : ''}
              <span data-testid="metric-revenue">{formatMetricVal(revenueThisMonth)}</span>
            </h3>
            <div className="flex items-center gap-1 mt-1 text-secondary font-label-md">
              <span>+12.5%</span>
              <span className="text-outline">vs last month</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm flex flex-col justify-between h-40 active:scale-[0.98] transition-transform duration-200">
          <div className="flex justify-between items-start">
            <span className="text-on-surface-variant font-label-md text-label-md uppercase tracking-wider">Outstanding Dues</span>
            <AlertTriangle className="text-error w-5 h-5" />
          </div>
          <div>
            <h3 className="font-headline-lg text-headline-lg text-primary font-bold">
              {currency === 'USD' ? '$ ' : ''}
              <span data-testid="metric-dues">{formatMetricVal(outstandingDues)}</span>
            </h3>
            <div className="flex items-center gap-1 mt-1 text-error font-label-md">
              <AlertCircle className="w-4 h-4" />
              <span>Action Required</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3" data-testid="alerts-panel">
        <h3 className="font-headline-sm text-on-surface font-bold">Quick Alerts</h3>
        <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-none">
          {overdueBills.length === 0 ? (
            <span className="text-on-surface-variant font-body-md">All systems operational. No warnings.</span>
          ) : (
            overdueBills.map(bill => {
              const unit = units.find(u => u.id === bill.unitId);
              const roomNo = unit ? (unit.unitNumber || (unit as any).number) : 'unknown';
              const hasNotice = sentNoticeBillIds?.includes(bill.id);
              return (
                <div key={bill.id} className="flex-shrink-0 flex items-center gap-2 bg-error-container/10 border border-error/20 px-4 py-2.5 rounded-full cursor-pointer hover:bg-error-container/20 transition-colors min-h-[44px]">
                  <div className="w-2 h-2 rounded-full bg-error animate-pulse"></div>
                  <span className="text-error font-label-md text-label-md">
                    Unit {roomNo} {bill.type} {bill.status}{hasNotice ? ' Notice sent' : ''}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-headline-sm text-on-surface font-bold">Floor Stack Map</h3>
        <div data-testid="floor-stack" className="bg-surface-container-lowest border border-outline-variant p-6 rounded shadow-sm">
          {units.length === 0 ? (
            <div className="text-center py-8 text-on-surface-variant font-body-md">
              No units initialized
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {units.map(unit => {
                const roomNo = unit.unitNumber || (unit as any).number || '';
                return (
                  <div
                    key={unit.id}
                    data-testid={`unit-cell-${roomNo}`}
                    data-status={unit.status}
                    className={`p-2 sm:p-3 rounded border text-center font-semibold text-body-md ${
                      unit.status === 'occupied'
                        ? 'bg-secondary/10 border-secondary text-secondary'
                        : 'bg-surface-container-low border-outline-variant text-outline'
                    }`}
                  >
                    {roomNo}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-outline-variant p-4 rounded text-center active:scale-[0.98] transition-transform">
          <span className="text-outline font-label-md block mb-1">Total Units</span>
          <span className="text-headline-md text-primary font-bold" data-testid="metric-total-units">{totalUnits}</span>
        </div>
        <div className="bg-white border border-outline-variant p-4 rounded text-center active:scale-[0.98] transition-transform">
          <span className="text-outline font-label-md block mb-1">Occupied</span>
          <span className="text-headline-md text-secondary font-bold" data-testid="metric-occupied">{occupiedUnits}</span>
        </div>
        <div className="bg-white border border-outline-variant p-4 rounded text-center active:scale-[0.98] transition-transform">
          <span className="text-outline font-label-md block mb-1">Vacant</span>
          <span className="text-headline-md text-on-tertiary-container font-bold" data-testid="metric-vacant">{totalUnits - occupiedUnits}</span>
        </div>
      </section>
    </div>
  );
};
