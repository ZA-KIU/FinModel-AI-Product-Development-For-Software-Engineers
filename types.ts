
export interface FinancialAssumptions {
  // Configuration
  projectionMonths: number; // 12, 24, or 36

  // Pricing
  monthlyPrice: number;
  annualDiscountPercent: number;
  
  // Growth
  startingCustomers: number;
  monthlyGrowthRate: number; // Percentage
  
  // Churn
  monthlyChurnRate: number; // Percentage
  churnStartMonth: number;
  
  // Transaction Economics (New)
  avgTransactionsPerUser: number; // e.g. 5 transfers/month
  transactionRevenuePerUnit: number; // e.g. $1 fee or % converted to $
  transactionCostPerUnit: number; // e.g. $0.50 provider fee
  
  // Costs (COGS)
  cogsPercent: number; // Now represents "Other COGS" (Hosting, Payment fees, Support)
  
  // AI Cost Engineering
  aiInputTokensPerUser: number; // Average input tokens per user/month
  aiOutputTokensPerUser: number; // Average output tokens per user/month
  aiInputCostPer1M: number; // Cost per 1 million input tokens (e.g., $0.15 for Flash)
  aiOutputCostPer1M: number; // Cost per 1 million output tokens (e.g., $0.60 for Flash)
  
  // Costs (OpEx)
  cac: number;
  developerSalary: number; // Monthly total
  marketingStartBudget: number;
  marketingBudgetGrowth: number; // % MoM
  generalAdminCosts: number; // Fixed monthly
  
  // Funding
  startingCash: number;
  fundingAmount: number;
  fundingMonth: number;

  // Valuation
  valuationCompsMultiple: number; // e.g., 10x Revenue
  valuationExitRevenue: number; // Target Annual Revenue at Exit (Year 5)
  valuationExitMultiple: number; // Multiple at exit (Year 5)
  valuationTargetRoi: number; // e.g., 10x-30x return
}

export interface MonthlyData {
  month: number;
  
  // Customers
  newCustomers: number;
  churnedCustomers: number;
  netNewCustomers: number;
  totalActiveCustomers: number;
  
  // Revenue
  mrrNew: number;
  mrrExisting: number;
  totalMrr: number;
  transactionRevenue: number; // New
  totalRevenue: number;
  arpu: number;
  
  // Costs
  aiInferenceCost: number; // Specific AI API costs
  transactionCost: number; // New
  otherCogs: number; // Hosting, Stripe, etc.
  totalCogs: number;
  grossProfit: number;
  grossMarginPercent: number;
  
  marketingSpend: number;
  developmentSpend: number;
  generalAdminSpend: number;
  totalOpex: number;
  totalCosts: number;
  
  // P&L
  ebitda: number;
  ebitdaMargin: number;
  
  // Cash
  cashStart: number;
  cashIn: number;
  cashOut: number;
  funding: number;
  cashEnd: number;
  burnRate: number;
  runway: number; // Months

  // Unit Economics
  realizedCac: number;
  ltv: number;
  ltvCacRatio: number;
  paybackPeriod: number; // Months
}

export const DEFAULT_ASSUMPTIONS: FinancialAssumptions = {
  projectionMonths: 12,
  monthlyPrice: 50,
  annualDiscountPercent: 10,
  startingCustomers: 10,
  monthlyGrowthRate: 20,
  monthlyChurnRate: 5,
  churnStartMonth: 3,
  cogsPercent: 10, // Reduced default since AI is now separate
  
  // Transaction Defaults
  avgTransactionsPerUser: 0,
  transactionRevenuePerUnit: 0,
  transactionCostPerUnit: 0,

  // AI Defaults (Gemini Flash approximate)
  aiInputTokensPerUser: 100000, 
  aiOutputTokensPerUser: 20000,
  aiInputCostPer1M: 0.075,
  aiOutputCostPer1M: 0.30,

  cac: 100, // Benchmark
  developerSalary: 5000,
  marketingStartBudget: 1000,
  marketingBudgetGrowth: 5,
  generalAdminCosts: 500,
  startingCash: 50000,
  fundingAmount: 0,
  fundingMonth: 0,
  // Valuation Defaults
  valuationCompsMultiple: 10,
  valuationExitRevenue: 5000000, // $5M in Year 5
  valuationExitMultiple: 8,
  valuationTargetRoi: 20, // 20x for Seed stage
};
