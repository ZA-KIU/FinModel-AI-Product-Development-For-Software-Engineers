
import React from 'react';
import { MonthlyData, FinancialAssumptions } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, LineChart, Line, ComposedChart } from 'recharts';

interface Props {
  data: MonthlyData[];
  assumptions: FinancialAssumptions;
}

const FinancialCharts: React.FC<Props> = ({ data, assumptions }) => {
  const lastMonth = data[data.length - 1];

  const StatCard = ({ label, value, subtext, color = "text-slate-900" }: { label: string, value: string, subtext?: string, color?: string }) => (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
      {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
    </div>
  );

  const formatCurrency = (val: number) => `$${(val / 1000).toFixed(1)}k`;

  return (
    <div className="space-y-6">
      {/* Key Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
            label={`Month ${lastMonth.month} MRR`} 
            value={`$${lastMonth.totalMrr.toLocaleString()}`} 
            color="text-green-600"
            subtext={`${lastMonth.totalActiveCustomers} Active Customers`} 
        />
        <StatCard 
            label="Runway" 
            value={lastMonth.runway === 999 ? "∞ Months" : `${lastMonth.runway.toFixed(1)} Months`} 
            color={lastMonth.runway < 6 ? "text-red-600" : "text-blue-600"}
            subtext={`End Cash: $${(lastMonth.cashEnd/1000).toFixed(1)}k`}
        />
        <StatCard 
            label="Burn Rate" 
            value={`$${lastMonth.burnRate.toLocaleString()}`} 
            color="text-orange-600"
            subtext="Monthly Net Cash Flow"
        />
        <StatCard 
            label="LTV / CAC" 
            value={`${lastMonth.ltvCacRatio.toFixed(1)}x`}
            subtext={`Realized CAC: $${Math.round(lastMonth.realizedCac)}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Growth */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-80">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Revenue Growth (MRR)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tickFormatter={(val) => `M${val}`} />
              <YAxis tickFormatter={formatCurrency} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <Tooltip formatter={(val: number) => [`$${val.toLocaleString()}`, "MRR"]} />
              <Area type="monotone" dataKey="totalMrr" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMrr)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Cash Flow */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-80">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Cash Position</h3>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <XAxis dataKey="month" tickFormatter={(val) => `M${val}`} />
              <YAxis tickFormatter={formatCurrency} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <Tooltip formatter={(val: number) => [`$${val.toLocaleString()}`, "Cash"]} />
              <Legend />
              <Bar dataKey="cashIn" name="Revenue" fill="#10b981" barSize={10} />
              <Bar dataKey="cashOut" name="Expenses" fill="#ef4444" barSize={10} />
              <Line type="monotone" dataKey="cashEnd" name="Cash Balance" stroke="#3b82f6" strokeWidth={3} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Unit Economics Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-80">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Unit Economics (LTV vs CAC)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <XAxis dataKey="month" tickFormatter={(val) => `M${val}`} />
              <YAxis tickFormatter={(val) => `$${val}`} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <Tooltip formatter={(val: number) => [`$${Math.round(val)}`, ""]} />
              <Legend />
              <Bar dataKey="realizedCac" name="Realized CAC" fill="#f59e0b" barSize={20} radius={[4, 4, 0, 0]} />
              <Bar dataKey="ltv" name="LTV" fill="#3b82f6" barSize={20} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

         {/* Customer Growth */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-80">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Customer Growth</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <XAxis dataKey="month" tickFormatter={(val) => `M${val}`} />
              <YAxis />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="totalActiveCustomers" name="Active Customers" stroke="#2563eb" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="newCustomers" name="New Acquired" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FinancialCharts;
