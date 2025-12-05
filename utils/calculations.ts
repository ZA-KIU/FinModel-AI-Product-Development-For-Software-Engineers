
import { FinancialAssumptions, MonthlyData } from "../types";

export const calculateModel = (assumptions: FinancialAssumptions): MonthlyData[] => {
  const data: MonthlyData[] = [];
  
  let currentActiveCustomers = assumptions.startingCustomers;
  let currentCash = assumptions.startingCash;
  let currentMarketingBudget = assumptions.marketingStartBudget;
  
  // Determine duration based on assumption, default to 12 if undefined
  const duration = assumptions.projectionMonths || 12;

  for (let i = 1; i <= duration; i++) {
    // 1. Growth & Customers
    const isChurnActive = i >= assumptions.churnStartMonth;
    const churnRatePercent = isChurnActive ? assumptions.monthlyChurnRate : 0;
    const churnRateDecimal = churnRatePercent / 100;
    
    // Simple growth logic: active * growth rate = new customers
    let newCustomers = Math.round(currentActiveCustomers * (assumptions.monthlyGrowthRate / 100));
    
    // Edge case: if starting with 0, add 1 to kickstart or use marketing driven growth
    if (currentActiveCustomers === 0 && newCustomers === 0 && assumptions.monthlyGrowthRate > 0) {
        newCustomers = 1;
    }

    const churnedCustomers = Math.round(currentActiveCustomers * churnRateDecimal);
    const netNewCustomers = newCustomers - churnedCustomers;
    const totalActiveCustomers = currentActiveCustomers + netNewCustomers;

    // 2. Revenue
    const mrrNew = newCustomers * assumptions.monthlyPrice;
    const mrrExisting = (currentActiveCustomers - churnedCustomers) * assumptions.monthlyPrice;
    const totalMrr = totalActiveCustomers * assumptions.monthlyPrice;
    
    // Transaction Revenue
    const monthlyTransactions = totalActiveCustomers * assumptions.avgTransactionsPerUser;
    const transactionRevenue = monthlyTransactions * assumptions.transactionRevenuePerUnit;
    
    const totalRevenue = totalMrr + transactionRevenue; 
    
    const arpu = totalActiveCustomers > 0 ? totalRevenue / totalActiveCustomers : 0;

    // 3. Costs
    
    // AI Inference Cost
    const costPerUserAi = (
      (assumptions.aiInputTokensPerUser * assumptions.aiInputCostPer1M) +
      (assumptions.aiOutputTokensPerUser * assumptions.aiOutputCostPer1M)
    ) / 1000000;
    const aiInferenceCost = totalActiveCustomers * costPerUserAi;

    // Transaction Costs (COGS)
    const transactionCost = monthlyTransactions * assumptions.transactionCostPerUnit;

    // Other COGS (Hosting, Payment Processing, Support) - % of Total Revenue
    const otherCogs = totalRevenue * (assumptions.cogsPercent / 100);
    
    const totalCogs = aiInferenceCost + transactionCost + otherCogs;
    const grossProfit = totalRevenue - totalCogs;
    const grossMarginPercent = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

    // OpEx
    if (i > 1) {
      currentMarketingBudget = currentMarketingBudget * (1 + assumptions.marketingBudgetGrowth / 100);
    }
    const marketingSpend = currentMarketingBudget;
    const developmentSpend = assumptions.developerSalary; // Simplification: fixed monthly
    const generalAdminSpend = assumptions.generalAdminCosts;
    
    const totalOpex = marketingSpend + developmentSpend + generalAdminSpend;
    const totalCosts = totalCogs + totalOpex;

    // 4. Unit Economics
    const realizedCac = newCustomers > 0 ? marketingSpend / newCustomers : 0;
    
    // LTV = (ARPU * Gross Margin %) / Churn Rate
    const effectiveChurn = churnRateDecimal === 0 ? 0.04 : churnRateDecimal; // default to 4% churn if 0 to avoid Infinity
    const grossMarginDecimal = grossMarginPercent / 100;
    const ltv = (arpu * grossMarginDecimal) / effectiveChurn;

    const ltvCacRatio = realizedCac > 0 ? ltv / realizedCac : 0;
    
    // Payback Period = CAC / (ARPU * Gross Margin)
    const marginPerUser = arpu * grossMarginDecimal;
    const paybackPeriod = marginPerUser > 0 ? realizedCac / marginPerUser : 0;

    // 5. P&L
    const ebitda = grossProfit - totalOpex;
    const ebitdaMargin = totalRevenue > 0 ? (ebitda / totalRevenue) * 100 : 0;

    // 6. Cash Flow
    const cashStart = currentCash;
    const funding = (i === assumptions.fundingMonth) ? assumptions.fundingAmount : 0;
    const cashIn = totalRevenue;
    const cashOut = totalCosts;
    const cashEnd = cashStart + cashIn - cashOut + funding;
    
    const burnRate = cashOut - cashIn; // Positive burn means losing money
    const runway = burnRate > 0 ? cashEnd / burnRate : 999; // 999 indicates infinite/profitable

    data.push({
      month: i,
      newCustomers,
      churnedCustomers,
      netNewCustomers,
      totalActiveCustomers,
      mrrNew,
      mrrExisting,
      totalMrr,
      transactionRevenue,
      totalRevenue,
      arpu,
      aiInferenceCost,
      transactionCost,
      otherCogs,
      totalCogs,
      grossProfit,
      grossMarginPercent,
      marketingSpend,
      developmentSpend,
      generalAdminSpend,
      totalOpex,
      totalCosts,
      ebitda,
      ebitdaMargin,
      cashStart,
      cashIn,
      cashOut,
      funding,
      cashEnd,
      burnRate,
      runway,
      realizedCac,
      ltv,
      ltvCacRatio,
      paybackPeriod
    });

    // Update state for next iteration
    currentActiveCustomers = totalActiveCustomers;
    currentCash = cashEnd;
  }

  return data;
};

export const exportToCSV = (data: MonthlyData[], assumptions: FinancialAssumptions) => {
    const rows = [
        ["Assumptions", "Value"],
        ["Projection Period", `${assumptions.projectionMonths || 12} Months`],
        ["Monthly Price", assumptions.monthlyPrice],
        ["Start Customers", assumptions.startingCustomers],
        ["Growth Rate (%)", assumptions.monthlyGrowthRate],
        ["Transactions/User", assumptions.avgTransactionsPerUser],
        ["Tx Revenue/Unit", assumptions.transactionRevenuePerUnit],
        ["Tx Cost/Unit", assumptions.transactionCostPerUnit],
        ["", ""],
        ["Month", "Total Revenue", "MRR", "Tx Revenue", "Total Costs", "Tx Costs", "AI Costs", "Gross Profit", "EBITDA", "Cash End", "Active Users", "LTV", "CAC"],
        ...data.map(d => [
            d.month,
            d.totalRevenue.toFixed(2),
            d.totalMrr.toFixed(2),
            d.transactionRevenue.toFixed(2),
            d.totalCosts.toFixed(2),
            d.transactionCost.toFixed(2),
            d.aiInferenceCost.toFixed(2),
            d.grossProfit.toFixed(2),
            d.ebitda.toFixed(2),
            d.cashEnd.toFixed(2),
            d.totalActiveCustomers,
            d.ltv.toFixed(2),
            d.realizedCac.toFixed(2)
        ])
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
        + rows.map(e => e.join(",")).join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `financial_model_${assumptions.projectionMonths || 12}mo.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
