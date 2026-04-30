// Rule-based signal classifiers. These are heuristics, not predictions.
// Each check returns a level (bull/bear/neutral/na) and a one-line interpretation.
// Thresholds are defined in @/config/thresholds

import { SIGNAL_THRESHOLDS } from "@/config/thresholds";

export type SignalLevel = "bull" | "bear" | "neutral" | "na";

export interface Signal {
  level: SignalLevel;
  label: string;
  detail?: string;
}

const bull = (label: string, detail?: string): Signal => ({ level: "bull", label, detail });
const bear = (label: string, detail?: string): Signal => ({ level: "bear", label, detail });
const neutral = (label: string, detail?: string): Signal => ({ level: "neutral", label, detail });
const na = (label: string): Signal => ({ level: "na", label });

/**
 * Price vs Moving Average signal.
 * @param price - Current price
 * @param ma - Moving average value
 * @param name - Label for the MA (e.g., "50d MA")
 * @returns Signal indicating price position relative to MA
 */
export function sigMA(price?: number, ma?: number, name = "50d MA"): Signal {
  if (price == null || ma == null) return na(`${name} n/a`);
  const diff = ((price - ma) / ma) * 100;
  const detail = `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%`;
  const { bull: bullThreshold, bear: bearThreshold } = SIGNAL_THRESHOLDS.ma;
  if (diff >= bullThreshold) return bull(`Above ${name}`, detail);
  if (diff <= bearThreshold) return bear(`Below ${name}`, detail);
  return neutral(`At ${name}`, detail);
}

/**
 * 52-week range position signal.
 * @param price - Current price
 * @param high - 52-week high
 * @param low - 52-week low
 * @returns Signal indicating position within 52w range
 */
export function sig52w(price?: number, high?: number, low?: number): Signal {
  if (price == null || high == null || low == null) return na("52w range n/a");
  const fromHigh = ((price - high) / high) * 100;
  const rangePct = ((price - low) / (high - low)) * 100;
  const detail = `${rangePct.toFixed(0)}% of range`;
  const { atHigh, upperRange, midRange } = SIGNAL_THRESHOLDS.week52;
  if (fromHigh >= atHigh) return neutral("At 52w high", detail);
  if (fromHigh >= upperRange) return bull("Upper range", detail);
  if (fromHigh >= midRange) return neutral("Mid range", detail);
  return bear("Lower range", detail);
}

/**
 * P/E ratio valuation signal.
 * @param pe - Price-to-earnings ratio
 * @returns Signal indicating valuation level
 */
export function sigPE(pe?: number): Signal {
  if (pe == null) return na("P/E n/a");
  if (pe < 0) return bear("Unprofitable (P/E)", `${pe.toFixed(1)}x`);
  const { cheap, fair, rich } = SIGNAL_THRESHOLDS.pe;
  if (pe < cheap) return bull("Cheap P/E", `${pe.toFixed(1)}x`);
  if (pe < fair) return neutral("Fair P/E", `${pe.toFixed(1)}x`);
  if (pe < rich) return bear("Rich P/E", `${pe.toFixed(1)}x`);
  return bear("Very rich P/E", `${pe.toFixed(1)}x`);
}

/**
 * Forward P/E signal with earnings trend analysis.
 * @param fwd - Forward P/E ratio
 * @param trailing - Trailing P/E ratio for comparison
 * @returns Signal indicating forward valuation and earnings trend
 */
export function sigFwdPE(fwd?: number, trailing?: number): Signal {
  if (fwd == null) return na("Fwd P/E n/a");
  if (fwd < 0) return bear("Fwd earnings negative");
  const base = `${fwd.toFixed(1)}x`;
  const { improvementThreshold, deteriorationThreshold, low, fair } = SIGNAL_THRESHOLDS.fwdPe;
  if (trailing != null && trailing > 0) {
    const chg = ((fwd - trailing) / trailing) * 100;
    if (chg < improvementThreshold) return bull("Fwd P/E improving", `${base} (earnings rising)`);
    if (chg > deteriorationThreshold) return bear("Fwd P/E rising", `${base} (earnings falling)`);
  }
  if (fwd < low) return bull("Low Fwd P/E", base);
  if (fwd < fair) return neutral("Fair Fwd P/E", base);
  return bear("Rich Fwd P/E", base);
}

/**
 * EV/EBITDA valuation signal.
 * @param ev - Enterprise Value to EBITDA ratio
 * @returns Signal indicating valuation level
 */
export function sigEvEbitda(ev?: number): Signal {
  if (ev == null) return na("EV/EBITDA n/a");
  if (ev < 0) return bear("EBITDA negative");
  const { cheap, fair } = SIGNAL_THRESHOLDS.evEbitda;
  if (ev < cheap) return bull("Cheap EV/EBITDA", `${ev.toFixed(1)}x`);
  if (ev < fair) return neutral("Fair EV/EBITDA", `${ev.toFixed(1)}x`);
  return bear("Rich EV/EBITDA", `${ev.toFixed(1)}x`);
}

/**
 * Profit margin signal.
 * @param margin - Margin as decimal (e.g., 0.15 for 15%)
 * @param kind - Type of margin: gross, operating, or net
 * @returns Signal indicating margin health
 */
export function sigMargin(margin?: number, kind: "gross" | "op" | "net" = "op"): Signal {
  if (margin == null) return na(`${kind} margin n/a`);
  const pct = margin * 100;
  const label = kind === "gross" ? "Gross margin" : kind === "op" ? "Operating margin" : "Net margin";
  const detail = `${pct.toFixed(1)}%`;
  const thresholds = SIGNAL_THRESHOLDS.margin;
  const [low, hi] = thresholds[kind];
  if (pct >= hi) return bull(`${label} strong`, detail);
  if (pct >= low) return neutral(`${label} average`, detail);
  if (pct > 0) return bear(`${label} thin`, detail);
  return bear(`${label} negative`, detail);
}

/**
 * Revenue or earnings growth signal.
 * @param rate - Growth rate as decimal (e.g., 0.10 for 10%)
 * @param what - What is growing (Revenue, Earnings, etc.)
 * @returns Signal indicating growth trajectory
 */
export function sigGrowth(rate?: number, what = "Revenue"): Signal {
  if (rate == null) return na(`${what} growth n/a`);
  const pct = rate * 100;
  const detail = `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}% YoY`;
  const { accelerating, growing, flat, declining } = SIGNAL_THRESHOLDS.growth;
  if (pct >= accelerating) return bull(`${what} accelerating`, detail);
  if (pct >= growing) return bull(`${what} growing`, detail);
  if (pct >= flat) return neutral(`${what} flat`, detail);
  if (pct > declining) return bear(`${what} declining`, detail);
  return bear(`${what} shrinking`, detail);
}

/**
 * Analyst price target upside signal.
 * @param current - Current stock price
 * @param target - Consensus analyst target price
 * @returns Signal indicating upside potential
 */
export function sigAnalystUpside(current?: number, target?: number): Signal {
  if (current == null || target == null) return na("Analyst target n/a");
  const up = ((target - current) / current) * 100;
  const detail = `${up >= 0 ? "+" : ""}${up.toFixed(1)}% to target`;
  if (up >= SIGNAL_THRESHOLDS.analyst.bullish) return bull("Bullish analyst target", detail);
  if (up >= 0) return neutral("Target near price", detail);
  return bear("Target below price", detail);
}

/**
 * Analyst recommendation signal.
 * @param rec - Recommendation text (e.g., "Strong Buy")
 * @param score - Numeric score (1=strong buy, 5=sell)
 * @returns Signal indicating analyst consensus
 */
export function sigAnalystRec(rec?: string, score?: number): Signal {
  if (!rec) return na("No analyst coverage");
  const up = rec.toUpperCase();
  const s = score ?? 3;
  const detail = `score ${s.toFixed(2)}/5 (1=strong buy)`;
  const { strongBuy, buy, hold } = SIGNAL_THRESHOLDS.analystScore;
  if (/STRONG.BUY/.test(up) || s <= strongBuy) return bull("Strong buy consensus", detail);
  if (/BUY/.test(up) || s <= buy) return bull("Buy consensus", detail);
  if (/HOLD|NEUTRAL/.test(up) || s <= hold) return neutral("Hold consensus", detail);
  return bear("Sell/underperform", detail);
}

/**
 * Debt-to-equity leverage signal.
 * @param de - Debt-to-equity ratio
 * @returns Signal indicating leverage level
 */
export function sigDebtEquity(de?: number): Signal {
  if (de == null) return na("D/E n/a");
  const detail = `${de.toFixed(2)}`;
  const { low, moderate, high } = SIGNAL_THRESHOLDS.debtEquity;
  if (de < low) return bull("Low leverage", detail);
  if (de < moderate) return neutral("Moderate leverage", detail);
  if (de < high) return bear("High leverage", detail);
  return bear("Very high leverage", detail);
}

/**
 * Dividend yield and payout sustainability signal.
 * @param yieldDec - Dividend yield as decimal (e.g., 0.03 for 3%)
 * @param payout - Payout ratio as decimal
 * @returns Signal indicating dividend attractiveness and safety
 */
export function sigDividend(yieldDec?: number, payout?: number): Signal {
  if (yieldDec == null || yieldDec === 0) return neutral("No dividend");
  const y = yieldDec * 100;
  const yLabel = `${y.toFixed(2)}% yield`;
  const { stretched, high } = SIGNAL_THRESHOLDS.dividend;
  if (payout != null) {
    const p = payout * 100;
    if (p > stretched * 100) return bear("Stretched payout", `${yLabel} · ${p.toFixed(0)}% payout`);
    if (p > high * 100) return neutral("High payout", `${yLabel} · ${p.toFixed(0)}% payout`);
    if (p > 0) return bull("Healthy payout", `${yLabel} · ${p.toFixed(0)}% payout`);
  }
  return neutral(yLabel);
}

export interface ScoreTally {
  bull: number;
  bear: number;
  neutral: number;
  na: number;
  net: number; // bull - bear
  verdict: "Bullish" | "Bearish" | "Mixed" | "Sparse";
}

/**
 * Tally signals into a score summary.
 * @param signals - Array of signals to tally
 * @returns ScoreTally with counts and verdict
 */
export function tally(signals: Signal[]): ScoreTally {
  const counts = { bull: 0, bear: 0, neutral: 0, na: 0 };
  for (const s of signals) counts[s.level]++;
  const informative = signals.length - counts.na;
  const net = counts.bull - counts.bear;
  let verdict: ScoreTally["verdict"] = "Mixed";
  const { minInformative, bullishNetRatio, bearishNetRatio, minNetAbsolute } = SIGNAL_THRESHOLDS.verdict;
  if (informative < minInformative) verdict = "Sparse";
  else if (net >= Math.max(minNetAbsolute, Math.ceil(informative * bullishNetRatio))) verdict = "Bullish";
  else if (net <= -Math.max(minNetAbsolute, Math.ceil(informative * bearishNetRatio))) verdict = "Bearish";
  return { ...counts, net, verdict };
}

export const levelColor = (lvl: SignalLevel) =>
  lvl === "bull" ? "up" : lvl === "bear" ? "down" : lvl === "neutral" ? "amber" : "text-term-muted";
export const levelDot = (lvl: SignalLevel) =>
  lvl === "bull" ? "bg-term-green" : lvl === "bear" ? "bg-term-red" : lvl === "neutral" ? "bg-term-amber" : "bg-term-muted";
