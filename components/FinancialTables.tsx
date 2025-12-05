
import React, { useState } from 'react';
import { MonthlyData } from '../types';

interface Props {
  data: MonthlyData[];
}

interface TableCellProps {
  val: number;
  isCurrency?: boolean;
  isPercent?: boolean;
  bold?: boolean;
}

const TableCell: React.FC<TableCellProps> = ({ val, isCurrency = true, isPercent = false, bold = false }) => {
  let display = val.toLocaleString();
  if (isCurrency) display = `$${Math.round(val).toLocaleString()}`;
  if (isPercent) display = `${val.toFixed(1)}%`;
  
  // Check if negative (for red color)
  const isNegative = val < 0;

  return (
    <td className={`px-4 py-3 whitespace-nowrap text-sm text-right ${bold ? 'font-bold bg-slate-50' : 'text-slate-600'} ${isNegative ? 'text-red-600' : ''}`}>
      {display}
    </td>
  );
};

const FinancialTables: React.FC<Props> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'pnl' | 'revenue' | 'costs' | 'unit_economics'>('pnl');

  const TableRow = ({ label, prop, isCurrency = true, isPercent = false, bold = false, indent = false }: { label: string, prop: keyof MonthlyData, isCurrency?: boolean, isPercent?: boolean, bold?: boolean, indent?: boolean }) => (
    <tr className={`hover:bg-slate-50 ${bold ? 'border-t-2 border-slate-200' : 'border-b border-slate-100'}`}>
      <td className={`px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-700 sticky left-0 bg-white shadow-sm z-10 ${indent ? 'pl-8' : ''}`}>
        {label}
      </td>
      {data.map((m) => (
        <TableCell key={m.month} val={m[prop]} isCurrency={isCurrency} isPercent={isPercent} bold={bold} />
      ))}
    </tr>
  );

  const months = data.map(d => d.month);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex border-b border-slate-200 overflow-x-auto">
        <button onClick={() => setActiveTab('pnl')} className={`px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'pnl' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>P&L</button>
        <button onClick={() => setActiveTab('revenue')} className={`px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'revenue' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Revenue Model</button>
        <button onClick={() => setActiveTab('costs')} className={`px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'costs' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Cost Breakdown</button>
        <button onClick={() => setActiveTab('unit_economics')} className={`px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'unit_economics' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Unit Economics</button>
      </div>

      <div className="overflow-x-auto flex-1 scrollbar-hide">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider sticky left-0 bg-slate-50 z-20">Metric</th>
              {months.map(m => (
                <th key={m} className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[100px]">Month {m}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            
            {activeTab === 'pnl' && (
              <>
                <TableRow label="Total Revenue" prop="totalRevenue" bold />
                <TableRow label="Total COGS" prop="totalCogs" indent />
                <TableRow label="Gross Profit" prop="grossProfit" bold />
                <TableRow label="Gross Margin %" prop="grossMarginPercent" isCurrency={false} isPercent />
                
                <tr className="h-4 bg-slate-50/50"><td colSpan={13}></td></tr>
                
                <TableRow label="Sales & Marketing" prop="marketingSpend" indent />
                <TableRow label="R&D" prop="developmentSpend" indent />
                <TableRow label="G&A" prop="generalAdminSpend" indent />
                <TableRow label="Total OpEx" prop="totalOpex" bold />
                
                <tr className="h-4 bg-slate-50/50"><td colSpan={13}></td></tr>
                
                <TableRow label="EBITDA" prop="ebitda" bold />
                <TableRow label="EBITDA Margin" prop="ebitdaMargin" isCurrency={false} isPercent />

                <tr className="h-4 bg-slate-50/50"><td colSpan={13}></td></tr>
                
                <TableRow label="Cash (End of Month)" prop="cashEnd" bold />
                <TableRow label="Burn Rate" prop="burnRate" />
              </>
            )}

            {activeTab === 'revenue' && (
              <>
                 <TableRow label="Total Active Customers" prop="totalActiveCustomers" isCurrency={false} bold />
                 <TableRow label="New Customers" prop="newCustomers" isCurrency={false} indent />
                 
                 <tr className="h-4 bg-slate-50/50"><td colSpan={13}></td></tr>
                 
                 <TableRow label="Subscription Revenue" prop="totalMrr" indent />
                 <TableRow label="Transaction Revenue" prop="transactionRevenue" indent />
                 <TableRow label="Total Revenue" prop="totalRevenue" bold />
                 
                 <tr className="h-4 bg-slate-50/50"><td colSpan={13}></td></tr>
                 
                 <TableRow label="ARPU" prop="arpu" />
              </>
            )}

            {activeTab === 'costs' && (
              <>
                 <TableRow label="AI Inference (API)" prop="aiInferenceCost" bold />
                 <TableRow label="Transaction Costs" prop="transactionCost" bold />
                 <TableRow label="Hosting & Support (Other)" prop="otherCogs" />
                 <TableRow label="Marketing Spend" prop="marketingSpend" />
                 <TableRow label="Development Salaries" prop="developmentSpend" />
                 <TableRow label="Office & G&A" prop="generalAdminSpend" />
                 <TableRow label="Total Costs" prop="totalCosts" bold />
              </>
            )}

            {activeTab === 'unit_economics' && (
              <>
                 <TableRow label="ARPU" prop="arpu" bold />
                 <TableRow label="Realized CAC" prop="realizedCac" />
                 <TableRow label="LTV" prop="ltv" />
                 <TableRow label="LTV:CAC Ratio" prop="ltvCacRatio" isCurrency={false} bold />
                 <TableRow label="Payback Period (Months)" prop="paybackPeriod" isCurrency={false} />
              </>
            )}

          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FinancialTables;
