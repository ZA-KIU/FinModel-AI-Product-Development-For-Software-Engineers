
import { GoogleGenAI, Type } from "@google/genai";
import { FinancialAssumptions } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const estimateAssumptions = async (description: string): Promise<Partial<FinancialAssumptions> | null> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key available for Gemini.");
    return null;
  }

  const prompt = `
    You are a venture capital CFO modeling early-stage startups. 
    Analyze the provided Business Model, Customer Type, and Strategy to estimate realistic monthly financial assumptions.

    ---
    CRITICAL COST & MODELING LOGIC:

    1. IF "AI Wrapper" or "GenAI Tool":
       - **COGS (Tokens)**: MUST be high. Assume heavy usage (e.g., 200k-1M tokens/user).
       - **OpEx**: Moderate developer costs, high marketing growth.
    
    2. IF "B2B Enterprise":
       - **Price**: High ($500+).
       - **OpEx**: High Developer Salary (needs senior engineers) and High G&A (Sales tools/legal).
       - **Growth**: Slower customer count growth, but high revenue impact.
       - **COGS**: Low (mostly hosting).

    3. IF "B2C Subscription" / "Mobile App":
       - **Price**: Low ($10-$50).
       - **OpEx**: High Marketing Start Budget (Ads are expensive).
       - **Churn**: High (5-10%).

    4. IF "Hybrid" or "Transaction" Model:
       - **Avg Transactions/User**: Estimate realistically (e.g. 5 for occasional, 100 for heavy API).
       - **Revenue/Tx**: The fee charged (e.g. $0.50 or $1).
       - **Cost/Tx**: The cost incurred (e.g. $0.10).

    ---
    Input Context: 
    "${description}"
    
    Return a JSON object with numeric values only. Ensure all costs are MONTHLY.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            monthlyPrice: { type: Type.NUMBER, description: "Average monthly subscription price in USD" },
            startingCustomers: { type: Type.NUMBER, description: "Estimated starting user base (e.g. 0 to 100)" },
            monthlyGrowthRate: { type: Type.NUMBER, description: "Monthly growth percentage (e.g., 10 for 10%)" },
            monthlyChurnRate: { type: Type.NUMBER, description: "Monthly churn percentage (e.g., 5 for 5%)" },
            cogsPercent: { type: Type.NUMBER, description: "Non-AI Cost of Goods Sold % (Hosting, Stripe fees)" },
            
            // Transaction Economics
            avgTransactionsPerUser: { type: Type.NUMBER, description: "Average transactions per user per month" },
            transactionRevenuePerUnit: { type: Type.NUMBER, description: "Revenue per transaction (fee)" },
            transactionCostPerUnit: { type: Type.NUMBER, description: "Cost per transaction (COGS)" },

            // AI Costs
            aiInputTokensPerUser: { type: Type.NUMBER, description: "Avg input tokens per user per month. High for AI apps." },
            aiOutputTokensPerUser: { type: Type.NUMBER, description: "Avg output tokens per user per month. High for AI apps." },
            aiInputCostPer1M: { type: Type.NUMBER, description: "Cost per 1M input tokens (e.g. 0.075)" },
            aiOutputCostPer1M: { type: Type.NUMBER, description: "Cost per 1M output tokens (e.g. 0.30)" },

            cac: { type: Type.NUMBER, description: "Target CAC Benchmark in USD" },
            developerSalary: { type: Type.NUMBER, description: "Total Monthly Developer Salaries (e.g. 1 dev = 5000, 2 devs = 10000)" },
            marketingStartBudget: { type: Type.NUMBER, description: "Initial monthly marketing budget in USD" },
            generalAdminCosts: { type: Type.NUMBER, description: "Monthly G&A costs (software, legal, office)" },
            startingCash: { type: Type.NUMBER, description: "Initial cash on hand in USD" },
            
            // Valuation
            valuationCompsMultiple: { type: Type.NUMBER, description: "Revenue Multiple for Comparable Companies (e.g., 5-15x)" },
            valuationExitRevenue: { type: Type.NUMBER, description: "Projected Annual Revenue at Exit (Year 5) in USD" },
            valuationExitMultiple: { type: Type.NUMBER, description: "Revenue Multiple at Exit (e.g., 6-12x)" },
            valuationTargetRoi: { type: Type.NUMBER, description: "Target ROI for Investors (e.g., 10-30x)" },
          },
          required: ["monthlyPrice", "monthlyGrowthRate", "monthlyChurnRate", "cogsPercent", "cac", "developerSalary", "marketingStartBudget"],
        },
      },
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error estimating assumptions:", error);
    return null;
  }
};
