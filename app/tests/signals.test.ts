import { describe, it, expect } from 'vitest';
import {
  sigMA, sig52w, sigPE, sigFwdPE, sigEvEbitda, sigMargin, sigGrowth,
  sigAnalystUpside, sigAnalystRec, sigDebtEquity, sigDividend, tally
} from '../src/lib/signals';

describe('Signal Functions', () => {
  describe('sigMA', () => {
    it('returns bull signal when price is above MA by >2%', () => {
      const result = sigMA(102, 100, '50d MA');
      expect(result.level).toBe('bull');
      expect(result.label).toContain('Above');
      expect(result.detail).toBe('+2.0%');
    });

    it('returns bear signal when price is below MA by >2%', () => {
      const result = sigMA(97, 100, '50d MA');
      expect(result.level).toBe('bear');
      expect(result.label).toContain('Below');
      expect(result.detail).toBe('-3.0%');
    });

    it('returns neutral when price is within 2% of MA', () => {
      const result = sigMA(101, 100, '50d MA');
      expect(result.level).toBe('neutral');
      expect(result.label).toContain('At');
    });

    it('returns na when price or ma is null', () => {
      expect(sigMA(undefined, 100).level).toBe('na');
      expect(sigMA(100, undefined).level).toBe('na');
    });
  });

  describe('sigPE', () => {
    it('returns bull for cheap P/E < 12', () => {
      expect(sigPE(10).level).toBe('bull');
      expect(sigPE(10).label).toBe('Cheap P/E');
    });

    it('returns neutral for fair P/E 12-22', () => {
      expect(sigPE(15).level).toBe('neutral');
      expect(sigPE(15).label).toBe('Fair P/E');
    });

    it('returns bear for rich P/E 22-40', () => {
      expect(sigPE(30).level).toBe('bear');
      expect(sigPE(30).label).toBe('Rich P/E');
    });

    it('returns bear for very rich P/E > 40', () => {
      expect(sigPE(50).level).toBe('bear');
      expect(sigPE(50).label).toBe('Very rich P/E');
    });

    it('returns bear for negative P/E (unprofitable)', () => {
      expect(sigPE(-5).level).toBe('bear');
      expect(sigPE(-5).label).toContain('Unprofitable');
    });

    it('returns na when PE is null', () => {
      expect(sigPE(undefined).level).toBe('na');
    });
  });

  describe('sig52w', () => {
    it('returns neutral at 52w high (within 3%)', () => {
      const result = sig52w(98, 100, 50);
      expect(result.level).toBe('neutral');
      expect(result.label).toContain('52w high');
    });

    it('returns bull in upper range (within 15% of high)', () => {
      const result = sig52w(90, 100, 50);
      expect(result.level).toBe('bull');
      expect(result.label).toContain('Upper range');
    });

    it('returns neutral in mid range (within 35% of high)', () => {
      const result = sig52w(70, 100, 50);
      expect(result.level).toBe('neutral');
      expect(result.label).toContain('Mid range');
    });

    it('returns bear in lower range (>35% from high)', () => {
      const result = sig52w(50, 100, 50);
      expect(result.level).toBe('bear');
      expect(result.label).toContain('Lower range');
    });
  });

  describe('sigGrowth', () => {
    it('returns bull for accelerating growth >15%', () => {
      expect(sigGrowth(0.20, 'Revenue').level).toBe('bull');
      expect(sigGrowth(0.20, 'Revenue').label).toContain('accelerating');
    });

    it('returns bull for growing 5-15%', () => {
      expect(sigGrowth(0.10, 'Revenue').level).toBe('bull');
      expect(sigGrowth(0.10, 'Revenue').label).toContain('growing');
    });

    it('returns neutral for flat growth 0-5%', () => {
      expect(sigGrowth(0.02, 'Revenue').level).toBe('neutral');
      expect(sigGrowth(0.02, 'Revenue').label).toContain('flat');
    });

    it('returns bear for declining -10% to 0%', () => {
      expect(sigGrowth(-0.05, 'Revenue').level).toBe('bear');
      expect(sigGrowth(-0.05, 'Revenue').label).toContain('declining');
    });

    it('returns bear for shrinking <-10%', () => {
      expect(sigGrowth(-0.15, 'Revenue').level).toBe('bear');
      expect(sigGrowth(-0.15, 'Revenue').label).toContain('shrinking');
    });
  });

  describe('sigDebtEquity', () => {
    it('returns bull for low leverage <0.5', () => {
      expect(sigDebtEquity(0.3).level).toBe('bull');
      expect(sigDebtEquity(0.3).label).toBe('Low leverage');
    });

    it('returns neutral for moderate leverage 0.5-1.5', () => {
      expect(sigDebtEquity(1.0).level).toBe('neutral');
      expect(sigDebtEquity(1.0).label).toBe('Moderate leverage');
    });

    it('returns bear for high leverage 1.5-3', () => {
      expect(sigDebtEquity(2.0).level).toBe('bear');
      expect(sigDebtEquity(2.0).label).toBe('High leverage');
    });

    it('returns bear for very high leverage >3', () => {
      expect(sigDebtEquity(4.0).level).toBe('bear');
      expect(sigDebtEquity(4.0).label).toBe('Very high leverage');
    });
  });

  describe('tally', () => {
    it('returns Sparse verdict with fewer than 3 informative signals', () => {
      const signals = [
        { level: 'bull' as const, label: 'Test' },
        { level: 'na' as const, label: 'N/A' },
      ];
      const result = tally(signals);
      expect(result.verdict).toBe('Sparse');
    });

    it('returns Bullish when net >= 40% of informative signals', () => {
      const signals = [
        { level: 'bull' as const, label: 'Bull 1' },
        { level: 'bull' as const, label: 'Bull 2' },
        { level: 'bull' as const, label: 'Bull 3' },
        { level: 'bear' as const, label: 'Bear 1' },
      ];
      const result = tally(signals);
      expect(result.bull).toBe(3);
      expect(result.bear).toBe(1);
      expect(result.net).toBe(2);
      expect(result.verdict).toBe('Bullish');
    });

    it('returns Bearish when net <= -40% of informative signals', () => {
      const signals = [
        { level: 'bear' as const, label: 'Bear 1' },
        { level: 'bear' as const, label: 'Bear 2' },
        { level: 'bear' as const, label: 'Bear 3' },
        { level: 'bull' as const, label: 'Bull 1' },
      ];
      const result = tally(signals);
      expect(result.bull).toBe(1);
      expect(result.bear).toBe(3);
      expect(result.net).toBe(-2);
      expect(result.verdict).toBe('Bearish');
    });

    it('returns Mixed when signals are balanced', () => {
      const signals = [
        { level: 'bull' as const, label: 'Bull 1' },
        { level: 'bear' as const, label: 'Bear 1' },
        { level: 'neutral' as const, label: 'Neutral 1' },
        { level: 'neutral' as const, label: 'Neutral 2' },
      ];
      const result = tally(signals);
      expect(result.verdict).toBe('Mixed');
    });

    it('correctly counts all signal types', () => {
      const signals = [
        { level: 'bull' as const, label: 'Bull' },
        { level: 'bear' as const, label: 'Bear' },
        { level: 'neutral' as const, label: 'Neutral' },
        { level: 'na' as const, label: 'NA' },
      ];
      const result = tally(signals);
      expect(result.bull).toBe(1);
      expect(result.bear).toBe(1);
      expect(result.neutral).toBe(1);
      expect(result.na).toBe(1);
      expect(result.net).toBe(0);
    });
  });
});
