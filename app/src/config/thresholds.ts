// Centralized configuration for signal thresholds and constants
// These values are based on typical market volatility and valuation ranges

export const SIGNAL_THRESHOLDS = {
  // Moving average signals (percentage deviation)
  ma: {
    bull: 2,      // Price above MA by >= 2%
    bear: -2,     // Price below MA by >= 2%
  },
  
  // 52-week range signals (percentage from high)
  week52: {
    atHigh: -3,    // Within 3% of 52w high
    upperRange: -15, // Within 15% of high
    midRange: -35,   // Within 35% of high
  },
  
  // P/E ratio thresholds
  pe: {
    cheap: 12,    // P/E < 12 considered cheap
    fair: 22,     // P/E 12-22 considered fair
    rich: 40,     // P/E 22-40 considered rich
  },
  
  // Forward P/E thresholds
  fwdPe: {
    low: 15,
    fair: 25,
    improvementThreshold: -15, // Earnings improving by >15%
    deteriorationThreshold: 15, // Earnings falling by >15%
  },
  
  // EV/EBITDA thresholds
  evEbitda: {
    cheap: 10,
    fair: 18,
  },
  
  // Margin thresholds by type [low, high]
  margin: {
    gross: [20, 40],
    op: [8, 18],
    net: [5, 12],
  },
  
  // Growth rate thresholds (percentage YoY)
  growth: {
    accelerating: 15,
    growing: 5,
    flat: 0,
    declining: -10,
  },
  
  // Analyst upside thresholds (percentage)
  analyst: {
    bullish: 15,
  },
  
  // Analyst score thresholds (1=strong buy, 5=sell)
  analystScore: {
    strongBuy: 1.8,
    buy: 2.5,
    hold: 3.5,
  },
  
  // Debt-to-equity thresholds
  debtEquity: {
    low: 0.5,
    moderate: 1.5,
    high: 3,
  },
  
  // Dividend payout ratio thresholds (decimal)
  dividend: {
    stretched: 0.9,
    high: 0.6,
  },
  
  // Verdict calculation thresholds
  verdict: {
    minInformative: 3,           // Minimum signals needed for verdict
    bullishNetRatio: 0.4,        // Net bull signals / informative >= 40%
    bearishNetRatio: 0.4,        // Net bear signals / informative >= 40%
    minNetAbsolute: 2,           // Minimum absolute net difference
  },
} as const;

export const API_CONFIG = {
  baseUrl: "/api/v1",
  defaultProvider: "yfinance",
  retryAttempts: 3,
  retryDelayMs: 1000,
} as const;

export const QUERY_CONFIG = {
  staleTime: {
    quote: 5000,          // 5 seconds for real-time quotes
    profile: 3600000,     // 1 hour for company profile
    metrics: 300000,      // 5 minutes for metrics
    consensus: 300000,    // 5 minutes for analyst data
    news: 60000,          // 1 minute for news
    income: 3600000,      // 1 hour for financials
    historical: 300000,   // 5 minutes for price history
  },
  refetchInterval: {
    quote: 5000,          // Refetch quotes every 5 seconds
    default: false,       // Don't auto-refetch by default
  },
} as const;

export const UI_CONFIG = {
  maxSuggestions: 5,
  commandHistorySize: 20,
  newsItemsDefault: 5,
  fiscalYearsDefault: 5,
} as const;
