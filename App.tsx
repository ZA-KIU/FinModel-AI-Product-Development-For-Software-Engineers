
import React, { useState, useMemo } from 'react';
import { FinancialAssumptions, DEFAULT_ASSUMPTIONS } from './types';
import { calculateModel, exportToCSV } from './utils/calculations';
import InputSection from './components/InputSection';
import FinancialCharts from './components/FinancialCharts';
import FinancialTables from './components/FinancialTables';
import ValuationView from './components/ValuationView';
import { ChartBarIcon, TableCellsIcon, ArrowDownTrayIcon, PresentationChartLineIcon } from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [assumptions, setAssumptions] = useState<FinancialAssumptions>(DEFAULT_ASSUMPTIONS);
  const [viewMode, setViewMode] = useState<'dashboard' | 'tables' | 'valuation'>('dashboard');

  const monthlyData = useMemo(() => calculateModel(assumptions), [assumptions]);

  const handleExport = () => {
    exportToCSV(monthlyData, assumptions);
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans overflow-hidden">
      {/* Sidebar / Input Area - Fixed Width */}
      <div className="w-80 md:w-96 flex-shrink-0 bg-white border-r border-slate-200 h-full shadow-xl z-20 flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
           <h1 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
             FinModel AI
           </h1>
           <p className="text-xs text-slate-500 mt-1">{assumptions.projectionMonths || 12}-Month SaaS Projections</p>
        </div>
        <InputSection assumptions={assumptions} setAssumptions={setAssumptions} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setViewMode('dashboard')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'dashboard' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <ChartBarIcon className="h-4 w-4" />
              Dashboard
            </button>
            <button 
              onClick={() => setViewMode('tables')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'tables' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <TableCellsIcon className="h-4 w-4" />
              Spreadsheets
            </button>
            <button 
              onClick={() => setViewMode('valuation')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'valuation' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <PresentationChartLineIcon className="h-4 w-4" />
              Valuation
            </button>
          </div>

          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition shadow-lg"
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            Export to Sheets
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-6xl mx-auto">
            {viewMode === 'dashboard' && <FinancialCharts data={monthlyData} assumptions={assumptions} />}
            {viewMode === 'tables' && <FinancialTables data={monthlyData} />}
            {viewMode === 'valuation' && <ValuationView data={monthlyData} assumptions={assumptions} />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
