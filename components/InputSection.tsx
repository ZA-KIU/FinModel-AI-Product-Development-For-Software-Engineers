
import React, { useState, useEffect } from 'react';
import { FinancialAssumptions } from '../types';
import { estimateAssumptions } from '../services/geminiService';
import { SparklesIcon, Cog6ToothIcon, ArrowRightIcon, CheckCircleIcon, CpuChipIcon, CalendarDaysIcon, BanknotesIcon } from '@heroicons/react/24/solid';

// --- Shared Components ---

const NumberInput = ({ 
  value, 
  onChange, 
  prefix, 
  suffix 
}: { 
  value: number, 
  onChange: (val: number) => void, 
  prefix?: string, 
  suffix?: string 
}) => {
  const [localValue, setLocalValue] = useState(value.toString());

  useEffect(() => {
    const parsed = parseFloat(localValue);
    if (parsed !== value) {
        if (localValue === '' && value === 0) {
            return; 
        }
        setLocalValue(value.toString());
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalValue(raw);
    const parsed = parseFloat(raw);
    onChange(isNaN(parsed) ? 0 : parsed);
  };

  return (
    <div className="relative rounded-md shadow-sm">
      {prefix && <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><span className="text-slate-500 sm:text-sm">{prefix}</span></div>}
      <input
        type="number"
        value={localValue}
        onChange={handleChange}
        step="0.01"
        className={`block w-full rounded-md border-slate-300 py-2 ${prefix ? 'pl-7' : 'pl-3'} ${suffix ? 'pr-12' : 'pr-3'} text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6`}
      />
      {suffix && <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3"><span className="text-slate-500 sm:text-sm">{suffix}</span></div>}
    </div>
  );
};

const InputField = ({ 
    label, 
    value, 
    onChange, 
    prefix = '', 
    suffix = '' 
}: { 
    label: string, 
    value: number, 
    onChange: (val: number) => void, 
    prefix?: string, 
    suffix?: string 
}) => (
  <div>
    <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
    <NumberInput value={value} onChange={onChange} prefix={prefix} suffix={suffix} />
  </div>
);

const InputGroup = ({ title, icon, children }: React.PropsWithChildren<{ title: string, icon?: React.ReactNode }>) => (
  <div className="mb-6 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
      {icon} {title}
    </h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {children}
    </div>
  </div>
);

// --- Wizard Types & Data ---

interface WizardState {
    businessModel: string;
    customerType: string;
    pricingTier: string;
    acquisitionChannel: string;
    description: string;
}

const INITIAL_WIZARD_STATE: WizardState = {
    businessModel: '',
    customerType: '',
    pricingTier: '',
    acquisitionChannel: '',
    description: ''
};

const WIZARD_STEPS = [
    {
        id: 'model',
        question: "What is your primary Business Model?",
        options: [
            { label: "B2B SaaS", value: "B2B SaaS", desc: "Selling software to other businesses." },
            { label: "B2C Subscription", value: "B2C Subscription", desc: "Selling apps/services to individuals." },
            { label: "AI Wrapper / Tool", value: "AI Wrapper", desc: "GenAI app consuming APIs." },
            { label: "Hybrid (Sub + Tx)", value: "Hybrid", desc: "SaaS + Transaction fees (Fintech, API)." },
            { label: "Marketplace", value: "Marketplace", desc: "Connecting buyers and sellers." },
        ]
    },
    {
        id: 'customer',
        question: "Who is your target customer?",
        options: [
            { label: "Enterprise", value: "Enterprise", desc: "Large contracts, long sales cycles." },
            { label: "SMB", value: "SMB", desc: "Small to medium businesses." },
            { label: "Prosumer", value: "Prosumer", desc: "Freelancers and power users." },
            { label: "Mass Consumer", value: "Consumer", desc: "General public." },
        ]
    },
    {
        id: 'pricing',
        question: "What is your estimated pricing tier?",
        options: [
            { label: "Low (<$20/mo)", value: "Low", desc: "Volume play (Netflix, Spotify)." },
            { label: "Mid ($20-$100/mo)", value: "Medium", desc: "Standard SaaS (Notion, Linear)." },
            { label: "High ($100-$1k/mo)", value: "High", desc: "Specialized tools." },
            { label: "Very High (>$1k/mo)", value: "Enterprise", desc: "Custom contracts." },
        ]
    },
    {
        id: 'channel',
        question: "Primary Acquisition Channel?",
        options: [
            { label: "Sales Led", value: "Sales", desc: "Cold outreach, demos, account executives." },
            { label: "Paid Ads", value: "Paid Marketing", desc: "Facebook, Google, LinkedIn Ads." },
            { label: "Content/SEO", value: "Organic", desc: "Blogs, organic search, social media." },
            { label: "Viral/PLG", value: "Product Led", desc: "Referrals, free tiers, word of mouth." },
        ]
    },
    {
        id: 'details',
        question: "Any specific details? (Mention if you have transaction costs)",
        isText: true
    }
];

// --- Main Component ---

interface Props {
  assumptions: FinancialAssumptions;
  setAssumptions: (a: FinancialAssumptions) => void;
}

const InputSection: React.FC<Props> = ({ assumptions, setAssumptions }) => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  
  // Wizard State
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardData, setWizardData] = useState<WizardState>(INITIAL_WIZARD_STATE);

  const updateField = (field: keyof FinancialAssumptions, val: number) => {
    setAssumptions({
      ...assumptions,
      [field]: val,
    });
  };

  const handleAiFill = async () => {
    setIsAiLoading(true);
    
    // Construct a rich description from wizard data
    const constructedPrompt = `
      Business Model: ${wizardData.businessModel}
      Target Customer: ${wizardData.customerType}
      Pricing Strategy: ${wizardData.pricingTier}
      Acquisition Channel: ${wizardData.acquisitionChannel}
      Specific Description: ${wizardData.description}
    `;

    const estimated = await estimateAssumptions(constructedPrompt);
    
    if (estimated) {
      setAssumptions({ ...assumptions, ...estimated });
      setShowAiModal(false);
      // Reset wizard
      setWizardStep(0);
      setWizardData(INITIAL_WIZARD_STATE);
    } else {
        alert("Could not generate assumptions. Check API Key or try again.");
    }
    setIsAiLoading(false);
  };

  const handleOptionSelect = (key: keyof WizardState, value: string) => {
      setWizardData(prev => ({ ...prev, [key]: value }));
      // Auto advance
      if (wizardStep < WIZARD_STEPS.length - 1) {
          setTimeout(() => setWizardStep(s => s + 1), 200);
      }
  };

  return (
    <div className="h-full overflow-y-auto p-4 bg-slate-50">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Cog6ToothIcon className="h-6 w-6 text-slate-600" />
            Assumptions
        </h2>
        <button 
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 py-1.5 rounded-full text-sm font-medium hover:opacity-90 transition shadow-md"
        >
            <SparklesIcon className="h-4 w-4" />
            AI Guide
        </button>
      </div>

      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200 shadow-sm">
          <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wider mb-2 flex items-center gap-2">
            <CalendarDaysIcon className="h-4 w-4" /> Projection Timeline
          </h3>
          <div className="flex bg-white rounded-md p-1 border border-blue-200 shadow-sm">
             {[12, 24, 36].map(months => (
                 <button
                    key={months}
                    onClick={() => updateField('projectionMonths', months)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all ${assumptions.projectionMonths === months ? 'bg-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}
                 >
                     {months} Months
                 </button>
             ))}
          </div>
      </div>

      <InputGroup title="Transaction Economics" icon={<BanknotesIcon className="h-4 w-4" />}>
        <InputField 
            label="Transactions / User / Mo" 
            value={assumptions.avgTransactionsPerUser} 
            onChange={(v) => updateField('avgTransactionsPerUser', v)} 
        />
        <InputField 
            label="Revenue / Tx (Fee)" 
            value={assumptions.transactionRevenuePerUnit} 
            onChange={(v) => updateField('transactionRevenuePerUnit', v)} 
            prefix="$" 
        />
        <InputField 
            label="Cost / Tx (COGS)" 
            value={assumptions.transactionCostPerUnit} 
            onChange={(v) => updateField('transactionCostPerUnit', v)} 
            prefix="$" 
        />
      </InputGroup>

      <InputGroup title="Pricing">
        <InputField 
            label="Monthly Subscription" 
            value={assumptions.monthlyPrice} 
            onChange={(v) => updateField('monthlyPrice', v)} 
            prefix="$" 
        />
        <InputField 
            label="Annual Discount" 
            value={assumptions.annualDiscountPercent} 
            onChange={(v) => updateField('annualDiscountPercent', v)} 
            suffix="%" 
        />
      </InputGroup>

      <InputGroup title="AI Cost Engineering" icon={<CpuChipIcon className="h-4 w-4" />}>
         <InputField 
            label="Input Tokens / User / Mo" 
            value={assumptions.aiInputTokensPerUser} 
            onChange={(v) => updateField('aiInputTokensPerUser', v)} 
        />
        <InputField 
            label="Output Tokens / User / Mo" 
            value={assumptions.aiOutputTokensPerUser} 
            onChange={(v) => updateField('aiOutputTokensPerUser', v)} 
        />
        <InputField 
            label="Cost per 1M Input" 
            value={assumptions.aiInputCostPer1M} 
            onChange={(v) => updateField('aiInputCostPer1M', v)} 
            prefix="$" 
        />
         <InputField 
            label="Cost per 1M Output" 
            value={assumptions.aiOutputCostPer1M} 
            onChange={(v) => updateField('aiOutputCostPer1M', v)} 
            prefix="$" 
        />
      </InputGroup>

      <InputGroup title="Growth">
        <InputField 
            label="Starting Customers" 
            value={assumptions.startingCustomers} 
            onChange={(v) => updateField('startingCustomers', v)} 
        />
        <InputField 
            label="Monthly Growth Rate" 
            value={assumptions.monthlyGrowthRate} 
            onChange={(v) => updateField('monthlyGrowthRate', v)} 
            suffix="%" 
        />
      </InputGroup>

      <InputGroup title="OpEx & COGS">
        <InputField 
            label="Other COGS % (Hosting)" 
            value={assumptions.cogsPercent} 
            onChange={(v) => updateField('cogsPercent', v)} 
            suffix="%" 
        />
        <InputField 
            label="Target CAC (Benchmark)" 
            value={assumptions.cac} 
            onChange={(v) => updateField('cac', v)} 
            prefix="$" 
        />
        <InputField 
            label="Dev Salaries (Total/Mo)" 
            value={assumptions.developerSalary} 
            onChange={(v) => updateField('developerSalary', v)} 
            prefix="$" 
        />
        <InputField 
            label="G&A Costs (Total/Mo)" 
            value={assumptions.generalAdminCosts} 
            onChange={(v) => updateField('generalAdminCosts', v)} 
            prefix="$" 
        />
        <InputField 
            label="Marketing Budget" 
            value={assumptions.marketingStartBudget} 
            onChange={(v) => updateField('marketingStartBudget', v)} 
            prefix="$" 
        />
        <InputField 
            label="Marketing Growth" 
            value={assumptions.marketingBudgetGrowth} 
            onChange={(v) => updateField('marketingBudgetGrowth', v)} 
            suffix="% MoM" 
        />
      </InputGroup>

      {/* AI Wizard Modal */}
      {showAiModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                    <div>
                        <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                            <SparklesIcon className="h-6 w-6 text-purple-600" />
                            Model Generator
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">Step {wizardStep + 1} of {WIZARD_STEPS.length}</p>
                    </div>
                    <div className="flex gap-1">
                        {WIZARD_STEPS.map((_, i) => (
                            <div key={i} className={`h-1.5 w-6 rounded-full ${i <= wizardStep ? 'bg-purple-600' : 'bg-slate-200'}`} />
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto">
                    <h4 className="text-lg font-semibold text-slate-900 mb-6">
                        {WIZARD_STEPS[wizardStep].question}
                    </h4>

                    {!WIZARD_STEPS[wizardStep].isText ? (
                        <div className="space-y-3">
                            {WIZARD_STEPS[wizardStep].options?.map((opt) => {
                                const currentKey = Object.keys(wizardData)[wizardStep] as keyof WizardState;
                                const isSelected = wizardData[currentKey] === opt.value;
                                
                                return (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleOptionSelect(currentKey, opt.value)}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between group
                                            ${isSelected 
                                                ? 'border-purple-600 bg-purple-50 shadow-md' 
                                                : 'border-slate-100 hover:border-purple-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        <div>
                                            <div className={`font-semibold ${isSelected ? 'text-purple-700' : 'text-slate-700'}`}>{opt.label}</div>
                                            <div className="text-xs text-slate-500 mt-1">{opt.desc}</div>
                                        </div>
                                        {isSelected && <CheckCircleIcon className="h-6 w-6 text-purple-600" />}
                                    </button>
                                )
                            })}
                        </div>
                    ) : (
                        <textarea 
                            className="w-full border-2 border-slate-200 rounded-xl p-4 text-sm h-32 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                            placeholder="e.g. We are building a payment gateway API for crypto."
                            value={wizardData.description}
                            onChange={(e) => setWizardData({...wizardData, description: e.target.value})}
                        />
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-100 flex justify-between items-center bg-slate-50 rounded-b-2xl">
                    <button 
                        onClick={() => {
                            if (wizardStep > 0) setWizardStep(s => s - 1);
                            else setShowAiModal(false);
                        }} 
                        className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition"
                    >
                        {wizardStep === 0 ? 'Cancel' : 'Back'}
                    </button>

                    <button 
                        onClick={() => {
                            if (wizardStep < WIZARD_STEPS.length - 1) {
                                setWizardStep(s => s + 1);
                            } else {
                                handleAiFill();
                            }
                        }}
                        disabled={isAiLoading}
                        className="px-6 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-purple-200 transition-all transform active:scale-95"
                    >
                        {isAiLoading ? 'Generating...' : (wizardStep === WIZARD_STEPS.length - 1 ? 'Generate Model' : 'Next')}
                        {!isAiLoading && <ArrowRightIcon className="h-4 w-4" />}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default InputSection;
