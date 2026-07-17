import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { TrendingUp, Activity, Percent, Settings } from 'lucide-react';

export const Revenue: React.FC = () => {
  const { bills, currency, toggleCurrency } = useAppContext();
  const [showSettings, setShowSettings] = useState(false);
  const [conversionRateInputVal, setConversionRateInputVal] = useState('2500');
  const [conversionRate, setConversionRate] = useState(2500);
  const [selectedMonth, setSelectedMonth] = useState('all');

  const getBillingPeriod = (bill: any) => {
    if (bill.billingPeriod) return bill.billingPeriod;
    if (bill.paidDate) return bill.paidDate.substring(0, 7);
    if (bill.dueDate) return bill.dueDate.substring(0, 7);
    return new Date().toISOString().substring(0, 7);
  };

  const paidBills = bills.filter(b => b.status === 'paid');
  const normalizedPaidBills = paidBills.map(b => ({
    ...b,
    billingPeriod: getBillingPeriod(b)
  }));

  const totalOutstanding = bills.filter(b => b.status === 'overdue' || b.status === 'pending').reduce((sum, b) => sum + b.amount, 0);

  // Filter bills based on selected month
  const filteredPaidBills = normalizedPaidBills.filter(b => {
    if (selectedMonth === 'all') return true;
    return b.billingPeriod === selectedMonth;
  });

  const totalRevenue = filteredPaidBills.reduce((sum, b) => sum + b.amount, 0);
  const rentRev = filteredPaidBills.filter(b => b.type === 'rent').reduce((sum, b) => sum + b.amount, 0);
  const waterRev = filteredPaidBills.filter(b => b.type === 'water').reduce((sum, b) => sum + b.amount, 0);
  const electricRev = filteredPaidBills.filter(b => b.type === 'electricity').reduce((sum, b) => sum + b.amount, 0);

  const rentPercentage = totalRevenue > 0 ? Math.round((rentRev / totalRevenue) * 100) : 0;
  const waterPercentage = totalRevenue > 0 ? Math.round((waterRev / totalRevenue) * 100) : 0;
  const electricityPercentage = totalRevenue > 0 ? Math.round((electricRev / totalRevenue) * 100) : 0;

  const collectionRate = totalRevenue + totalOutstanding > 0
    ? ((totalRevenue / (totalRevenue + totalOutstanding)) * 100).toFixed(1)
    : '100';

  // Format currency
  const formatVal = (usdVal: number) => {
    if (currency === 'TZS') {
      const converted = usdVal * conversionRate;
      return `${converted.toLocaleString()} TZS`;
    }
    return `$${usdVal.toLocaleString()}`;
  };

  const handleConversionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(conversionRateInputVal);
    if (!isNaN(parsed) && parsed > 0) {
      setConversionRate(parsed);
    }
    setShowSettings(false);
  };

  // Monthly totals for charts — broken down by type
  const monthlyByType: Record<string, { rent: number; water: number; electricity: number }> = {};
  filteredPaidBills.forEach(bill => {
    const period = bill.billingPeriod;
    if (period) {
      if (!monthlyByType[period]) monthlyByType[period] = { rent: 0, water: 0, electricity: 0 };
      if (bill.type === 'rent') monthlyByType[period].rent += bill.amount;
      else if (bill.type === 'water') monthlyByType[period].water += bill.amount;
      else if (bill.type === 'electricity') monthlyByType[period].electricity += bill.amount;
    }
  });

  const sortedMonths = Object.keys(monthlyByType).sort();
  const maxMonthlyTotal = sortedMonths.length > 0
    ? Math.max(...sortedMonths.map(m => monthlyByType[m].rent + monthlyByType[m].water + monthlyByType[m].electricity))
    : 0;

  // Extract unique periods from bills
  const periods = Array.from(new Set(bills.map(b => b.billingPeriod))).sort();

  // Donut chart data
  const donutSegments = [
    { label: 'Rent', value: rentRev, color: '#00113a' },
    { label: 'Water', value: waterRev, color: '#006c49' },
    { label: 'Electricity', value: electricRev, color: '#7c5cfc' },
  ].filter(s => s.value > 0);

  const donutTotal = donutSegments.reduce((s, seg) => s + seg.value, 0);
  let donutOffset = 0;
  const donutArcs = donutSegments.map(seg => {
    const pct = donutTotal > 0 ? (seg.value / donutTotal) * 100 : 0;
    const arc = { ...seg, pct, offset: donutOffset };
    donutOffset += pct;
    return arc;
  });

  return (
    <div data-testid="revenue-page" className="space-y-6">
      <section className="flex justify-between items-center">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-primary font-bold">Financial Analysis</h1>
          <p className="text-on-surface-variant font-body-md mt-1">Detailed performance metrics and revenue breakdowns.</p>
        </div>
        <div className="flex gap-2">
          <button
            data-testid="conversion-settings-btn"
            onClick={() => setShowSettings(!showSettings)}
            className="border border-primary text-primary p-2.5 rounded-full hover:bg-surface-container-low transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={toggleCurrency}
            className="bg-primary text-on-primary px-4 py-2 rounded-full font-semibold hover:bg-primary-container transition-colors text-label-md"
          >
            {currency === 'USD' ? 'USD ($)' : 'TZS (Sh)'}
          </button>
        </div>
      </section>

      {/* Settings Form */}
      {showSettings && (
        <section className="bg-white border border-outline-variant p-4 rounded shadow-sm">
          <form data-testid="conversion-settings-form" onSubmit={handleConversionSubmit} className="flex gap-4 items-end">
            <div className="flex-1 max-w-xs">
              <label className="block text-xs uppercase tracking-wider text-outline mb-1 font-semibold">USD to TZS Rate</label>
              <input
                data-testid="conversion-rate-input"
                type="number"
                value={conversionRateInputVal}
                onChange={e => setConversionRateInputVal(e.target.value)}
                className="w-full px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
              />
            </div>
            <button
              data-testid="conversion-settings-submit"
              type="submit"
              className="bg-primary text-on-primary px-4 py-2 rounded font-semibold hover:bg-primary-container text-label-md"
            >
              Apply
            </button>
          </form>
        </section>
      )}

      {/* Filter and Overview */}
      <section className="flex justify-between items-center bg-white border border-outline-variant p-4 rounded shadow-sm">
        <span className="font-semibold text-primary text-body-lg">Filter Period</span>
        <select
          data-testid="revenue-month-select"
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
          className="px-3 py-2 border border-outline-variant rounded focus:outline-none focus:border-primary text-body-md"
        >
          <option value="all">All Time</option>
          {periods.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
          <option value="2030-12">2030-12 (Future)</option>
        </select>
      </section>

      {/* Overview Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-outline-variant p-4 rounded shadow-sm">
          <div className="flex justify-between items-center text-on-surface-variant">
            <span className="text-xs uppercase font-label-md tracking-wider">Total Collection</span>
            <TrendingUp className="w-5 h-5 text-secondary" />
          </div>
          <span className="text-headline-lg font-bold block mt-2 text-primary" data-testid="total-rent-revenue">
            {formatVal(rentRev)}
          </span>
          <span className="text-[11px] text-outline">Rent revenue collected</span>
        </div>

        <div className="bg-white border border-outline-variant p-4 rounded shadow-sm">
          <div className="flex justify-between items-center text-on-surface-variant">
            <span className="text-xs uppercase font-label-md tracking-wider">Utilities collected</span>
            <Activity className="w-5 h-5 text-secondary" />
          </div>
          <span className="text-headline-lg font-bold block mt-2 text-primary" data-testid="total-utilities-revenue">
            {formatVal(waterRev + electricRev)}
          </span>
          <span className="text-[11px] text-outline">Water & Electricity collections</span>
        </div>

        <div className="bg-white border border-outline-variant p-4 rounded shadow-sm">
          <div className="flex justify-between items-center text-on-surface-variant">
            <span className="text-xs uppercase font-label-md tracking-wider">Collection Rate</span>
            <Percent className="w-5 h-5 text-secondary" />
          </div>
          <span className="text-headline-lg font-bold block mt-2 text-secondary">{collectionRate}%</span>
          <span className="text-[11px] text-outline">Paid vs Total Invoiced</span>
        </div>
      </section>

      {/* Bento Grid Contributions */}
      <section className="space-y-3">
        <h3 className="font-headline-sm text-on-surface font-bold">Income Streams</h3>
        <div data-testid="revenue-bento" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div data-testid="stream-rent" className="bg-surface-container-low border border-outline-variant p-5 rounded flex flex-col justify-between h-48">
            <div>
              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded block w-max uppercase mb-3">Rent Income</span>
              <h4 className="font-headline-md text-primary font-bold">{formatVal(rentRev)}</h4>
              <p className="text-xs text-on-surface-variant mt-1">Rent Contribution: {rentPercentage}%</p>
            </div>
            <div className="w-full bg-outline-variant/30 h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full transition-all duration-500" style={{ width: `${rentPercentage}%` }}></div>
            </div>
          </div>

          <div data-testid="stream-water" className="bg-surface-container-low border border-outline-variant p-5 rounded flex flex-col justify-between h-48">
            <div>
              <span className="bg-secondary/10 text-secondary text-[10px] font-bold px-2 py-0.5 rounded block w-max uppercase mb-3">Water Utilities</span>
              <h4 className="font-headline-md text-primary font-bold">{formatVal(waterRev)}</h4>
              <p className="text-xs text-on-surface-variant mt-1">Water Contribution: {waterPercentage}%</p>
            </div>
            <div className="w-full bg-outline-variant/30 h-1.5 rounded-full overflow-hidden">
              <div className="bg-secondary h-full transition-all duration-500" style={{ width: `${waterPercentage}%` }}></div>
            </div>
          </div>

          <div data-testid="stream-electricity" className="bg-surface-container-low border border-outline-variant p-5 rounded flex flex-col justify-between h-48">
            <div>
              <span className="bg-on-tertiary-container/10 text-on-tertiary-container text-[10px] font-bold px-2 py-0.5 rounded block w-max uppercase mb-3">Electricity</span>
              <h4 className="font-headline-md text-primary font-bold">{formatVal(electricRev)}</h4>
              <p className="text-xs text-on-surface-variant mt-1">Power Contribution: {electricityPercentage}%</p>
            </div>
            <div className="w-full bg-outline-variant/30 h-1.5 rounded-full overflow-hidden">
              <div className="bg-on-tertiary-container h-full transition-all duration-500" style={{ width: `${electricityPercentage}%` }}></div>
            </div>
          </div>

          <div data-testid="stream-dues" className="bg-surface-container-low border border-outline-variant p-5 rounded flex flex-col justify-between h-48 md:col-span-3">
            <div>
              <span className="bg-error/10 text-error text-[10px] font-bold px-2 py-0.5 rounded block w-max uppercase mb-3">Receivables Balance</span>
              <h4 className="font-headline-md text-error font-bold">{formatVal(totalOutstanding)}</h4>
              <p className="text-xs text-on-surface-variant mt-1">Outstanding dues currently invoiced</p>
            </div>
          </div>
        </div>
      </section>

      {/* Revenue Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Bar Chart — Monthly Revenue Breakdown */}
        <div className="lg:col-span-3 bg-white border border-outline-variant rounded p-6 shadow-sm">
          <h3 className="font-headline-sm text-primary font-bold mb-4">Monthly Revenue Breakdown</h3>
          {sortedMonths.length > 0 ? (
            <div data-testid="revenue-chart" className="space-y-3">
              {sortedMonths.map(month => {
                const d = monthlyByType[month];
                const total = d.rent + d.water + d.electricity;
                const barScale = maxMonthlyTotal > 0 ? (total / maxMonthlyTotal) * 100 : 0;
                return (
                  <div key={month} className="group">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-on-surface-variant font-mono w-16 shrink-0">{month}</span>
                      <div className="flex-1 h-8 bg-surface-container-low rounded overflow-hidden flex" style={{ width: `${Math.max(barScale, 8)}%` }}>
                        {d.rent > 0 && (
                          <div
                            className="h-full transition-all duration-500 hover:opacity-80"
                            style={{ width: `${(d.rent / total) * 100}%`, backgroundColor: '#00113a' }}
                            title={`Rent: ${formatVal(d.rent)}`}
                          />
                        )}
                        {d.water > 0 && (
                          <div
                            className="h-full transition-all duration-500 hover:opacity-80"
                            style={{ width: `${(d.water / total) * 100}%`, backgroundColor: '#006c49' }}
                            title={`Water: ${formatVal(d.water)}`}
                          />
                        )}
                        {d.electricity > 0 && (
                          <div
                            className="h-full transition-all duration-500 hover:opacity-80"
                            style={{ width: `${(d.electricity / total) * 100}%`, backgroundColor: '#7c5cfc' }}
                            title={`Electricity: ${formatVal(d.electricity)}`}
                          />
                        )}
                      </div>
                      <span className="text-xs font-semibold text-primary w-24 text-right shrink-0">{formatVal(total)}</span>
                    </div>
                  </div>
                );
              })}
              {/* Legend */}
              <div className="flex gap-5 pt-3 border-t border-outline-variant/50 mt-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#00113a' }} />
                  <span className="text-[11px] text-on-surface-variant">Rent</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#006c49' }} />
                  <span className="text-[11px] text-on-surface-variant">Water</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#7c5cfc' }} />
                  <span className="text-[11px] text-on-surface-variant">Electricity</span>
                </div>
              </div>
            </div>
          ) : (
            <div
              data-testid="revenue-chart"
              className="flex items-center justify-center py-12 text-on-surface-variant font-body-md"
            >
              No data available for this period
            </div>
          )}
        </div>

        {/* Donut Chart — Revenue Split */}
        <div className="lg:col-span-2 bg-white border border-outline-variant rounded p-6 shadow-sm flex flex-col items-center">
          <h3 className="font-headline-sm text-primary font-bold mb-4 self-start">Revenue Split</h3>
          {donutTotal > 0 ? (
            <>
              <svg viewBox="0 0 42 42" className="w-44 h-44" data-testid="revenue-donut">
                <circle cx="21" cy="21" r="15.91549431" fill="transparent" stroke="#e8e8ee" strokeWidth="4" />
                {donutArcs.map((arc, i) => (
                  <circle
                    key={i}
                    cx="21" cy="21" r="15.91549431"
                    fill="transparent"
                    stroke={arc.color}
                    strokeWidth="4"
                    strokeDasharray={`${arc.pct} ${100 - arc.pct}`}
                    strokeDashoffset={`${25 - arc.offset}`}
                    className="transition-all duration-700"
                  />
                ))}
                <text x="21" y="20" textAnchor="middle" className="fill-current text-primary" style={{ fontSize: '3.5px', fontWeight: 700 }}>
                  {formatVal(donutTotal)}
                </text>
                <text x="21" y="24" textAnchor="middle" className="fill-current text-on-surface-variant" style={{ fontSize: '2px' }}>
                  Total Revenue
                </text>
              </svg>
              <div className="mt-4 space-y-2 w-full">
                {donutArcs.map((arc, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: arc.color }} />
                      <span className="text-on-surface-variant">{arc.label}</span>
                    </div>
                    <span className="font-semibold text-primary">{arc.pct.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center py-12 text-on-surface-variant font-body-md flex-1">
              No revenue data
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
