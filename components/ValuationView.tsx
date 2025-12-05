import React from 'react';
import { FinancialAssumptions, MonthlyData } from '../types';
import { InformationCircleIcon, ScaleIcon, PresentationChartLineIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

interface Props {
  data: MonthlyData[];
  assumptions: FinancialAssumptions;
}

const ValuationView: React.FC<Props> = ({ data, assumptions }) => {
  // Use Month 12 annualized revenue as Current ARR proxy
  const month12 = data[data.length - 1];
  const currentArr = month12.totalMrr * 12;

  // --- Method 1: Comps (Comparables) ---
  const compsValuation = currentArr * assumptions.valuationCompsMultiple;

  // --- Method 2: VC Method ---
  // Formula: Terminal Value = Exit Rev * Exit Multiple
  // Pre-Money Valuation = Terminal Value / Target ROI
  const terminalValue = assumptions.valuationExitRevenue * assumptions.valuationExitMultiple;
  const vcMethodValuation = terminalValue / assumptions.valuationTargetRoi;

  // --- Range Logic ---
  const lowerBound = Math.min(compsValuation, vcMethodValuation);
  const upperBound = Math.max(compsValuation, vcMethodValuation);
  const spread = upperBound - lowerBound;
  
  // Fair Value Estimate (Simple Average)
  const fairValue = (lowerBound + upperBound) / 2;

  // --- Equity / Dilution Logic ---
  // If we raise 'fundingAmount' at 'fairValue' pre-money
  const postMoney = fairValue + assumptions.fundingAmount;
  const dilutionPercent = postMoney > 0 ? (assumptions.fundingAmount / postMoney) * 100 : 0;
  const foundersOwnership = 100 - dilutionPercent;

  const chartData = [
    { name: 'Comps Method', value: compsValuation, color: '#6366f1' },
    { name: 'VC Method', value: vcMethodValuation, color: '#10b981' },
    { name: 'Average', value: fairValue, color: '#f59e0b' },
  ];

  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
    return `$${val.toFixed(0)}`;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Method 1 Card: Comps */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <ScaleIcon className="w-24 h-24 text-indigo-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ScaleIcon className="w-5 h-5 text-indigo-600" />
                Comparables Method
            </h3>
            <p className="text-sm text-slate-500 mt-1">Based on current market multiples for similar companies.</p>
            
            <div className="mt-6 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-slate-600 text-sm">Current Annual Run Rate (ARR)</span>
                    <span className="font-semibold text-slate-900">{formatCurrency(currentArr)}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-slate-600 text-sm">Market Revenue Multiple</span>
                    <span className="font-semibold text-indigo-600">{assumptions.valuationCompsMultiple}x</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                    <span className="text-slate-800 font-bold">Implied Valuation</span>
                    <span className="text-2xl font-bold text-indigo-600">{formatCurrency(compsValuation)}</span>
                </div>
            </div>
        </div>

        {/* Method 2 Card: VC Method */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <PresentationChartLineIcon className="w-24 h-24 text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <PresentationChartLineIcon className="w-5 h-5 text-emerald-600" />
                VC Method
            </h3>
            <p className="text-sm text-slate-500 mt-1">Working backwards from a successful exit scenario.</p>

             <div className="mt-6 space-y-2">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Proj. Exit Revenue (Yr 5)</span>
                    <span className="font-medium">{formatCurrency(assumptions.valuationExitRevenue)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Exit Multiple</span>
                    <span className="font-medium">{assumptions.valuationExitMultiple}x</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Terminal Value</span>
                    <span className="font-medium text-slate-900">{formatCurrency(terminalValue)}</span>
                </div>
                
                 <div className="flex justify-between items-center text-sm pt-1">
                    <span className="text-slate-600">Target ROI (Divisor)</span>
                    <span className="font-medium text-emerald-600">{assumptions.valuationTargetRoi}x</span>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <span className="text-slate-800 font-bold">Implied Valuation</span>
                    <span className="text-2xl font-bold text-emerald-600">{formatCurrency(vcMethodValuation)}</span>
                </div>
            </div>
        </div>
      </div>

      {/* Summary & Range */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visualization Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Valuation Range Comparison</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <XAxis type="number" tickFormatter={formatCurrency} />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip formatter={(val: number) => formatCurrency(val)} cursor={{fill: 'transparent'}} />
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Fundraising Impact Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5 text-amber-500" />
                Fundraising Impact
            </h3>
            <p className="text-xs text-slate-500 mb-6">Assuming average valuation of {formatCurrency(fairValue)}</p>

            <div className="space-y-4">
                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">Funding Amount</span>
                        <span className="font-semibold">{formatCurrency(assumptions.fundingAmount)}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                </div>

                <div>
                     <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">Dilution (Investor Equity)</span>
                        <span className="font-semibold text-red-500">{dilutionPercent.toFixed(1)}%</span>
                    </div>
                     <div className="w-full bg-slate-100 rounded-full h-2 flex overflow-hidden">
                        <div className="bg-red-400 h-2" style={{ width: `${dilutionPercent}%` }}></div>
                        <div className="bg-green-500 h-2" style={{ width: `${foundersOwnership}%` }}></div>
                    </div>
                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>Investor</span>
                        <span>Founders ({foundersOwnership.toFixed(1)}%)</span>
                    </div>
                </div>

                <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg">
                    <p className="text-xs text-amber-800 flex gap-2">
                        <InformationCircleIcon className="w-4 h-4 flex-shrink-0" />
                        Tip: Seed investors typically look for 15-25% ownership. {dilutionPercent > 25 ? "Your current dilution is high." : dilutionPercent < 10 && assumptions.fundingAmount > 0 ? "Dilution is very low (Founder friendly)." : "Dilution is within standard range."}
                    </p>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default ValuationView;